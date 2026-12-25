const assert=require("node:assert/strict");
const {chromium,webkit,devices}=require("playwright");
const path=require("node:path");
async function testMobileScroll(browser){
  const context=await browser.newContext({...devices["iPhone 13"],viewport:{width:390,height:744}});
  const page=await context.newPage();
  try{
    await page.route("https://nlradio-mobile.test/**",r=>r.fulfill({contentType:"text/html",body:'<!doctype html><meta name="viewport" content="width=device-width, initial-scale=1"><style>html,body{height:100%;margin:0}</style>'}));
    await page.goto("https://nlradio-mobile.test/");
    await page.addScriptTag({path:path.resolve(__dirname,"../custom_components/nl_radio/frontend/nl-radio-panel.js")});
    // Test the normal, height-constrained panel and HA wrappers owning scroll
    // (including an ancestor beyond a shadow root). The requests are metadata
    // only: no real player or music service is accessed.
    for(const owner of ["panel","ancestor","document"]){
      await page.evaluate(owner=>{
        document.body.replaceChildren();localStorage.clear();
        const prefs={musicPage:"spotify",musicMode:"library",musicLibraryKind:"playlist",musicPlaylistSource:"all",musicPlayer:"media_player.room"};
        localStorage.setItem("nl-radio-panel-v1:mobile",JSON.stringify(prefs));
        window.mobileCalls=[];window.pendingMobile=null;
        const items=kind=>Array.from({length:32},(_,i)=>({title:kind+" "+i,media_class:kind,media_content_id:"library://"+kind+"/"+(i+1),can_play:true,can_expand:true}));
        window.panel=document.createElement("nl-radio-panel-v120b16");
        panel.hass={language:"nl",user:{id:"mobile"},entities:{"media_player.room":{platform:"music_assistant",config_entry_id:"ma-entry"}},
          services:{music_assistant:{search:{},play_media:{}},media_player:{shuffle_set:{}}},
          states:{"media_player.room":{state:"idle",attributes:{friendly_name:"Woonkamer",supported_features:512|131072|16384|32768|4096|4,volume_level:.4}}},
          callService:async(...args)=>mobileCalls.push(args),
          callWS:async msg=>{
            if(msg.type==="frontend/get_user_data")return {};
            if(msg.type==="media_player/browse_media"){
              if(msg.media_content_id==="playlists")return {children:items("playlist")};
              if(msg.media_content_id==="albums"||msg.media_content_id==="artists")return new Promise(resolve=>window.pendingMobile=empty=>resolve({children:empty?[]:items(msg.media_content_id.slice(0,-1))}));
              if(msg.media_content_id.startsWith("library://playlist/"))return {children:items("track")};
            }
            throw Error("Unexpected request "+msg.type);
          }};
        if(owner==="panel"){
          document.body.append(panel);window.scroller=panel;
        }else if(owner==="ancestor"){
          const shell=document.createElement("div");shell.style.cssText="height:100%;overflow:auto";document.body.append(shell);
          const wrapper=document.createElement("div");shell.append(wrapper);wrapper.attachShadow({mode:"open"}).append(panel);
          panel.style.cssText+=";height:auto;overflow:visible";window.scroller=shell;
        }else{
          panel.style.cssText+=";height:auto;overflow:visible";document.body.append(panel);window.scroller=document.scrollingElement;
        }
      },owner);
      const root=page.locator("nl-radio-panel-v120b16");
      await root.locator(".music-tile").last().waitFor();
      const position=()=>page.evaluate(()=>scroller.scrollTop);
      const settle=()=>page.evaluate(()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r))));
      const showFilters=()=>page.evaluate(()=>{
        const filters=panel.shadowRoot.querySelector(".spotify-filters"),top=scroller===document.scrollingElement?0:scroller.getBoundingClientRect().top;
        scroller.scrollTop+=filters.getBoundingClientRect().top-top-130;
      });
      const checkScroll=async(before,message)=>{await settle();const now=await position();assert.ok(Math.abs(now-before)<15,owner+": "+message+" (was "+before+", now "+now+")");};
      await showFilters();await settle();
      const before=await position();assert.ok(before>150,owner+": fixture must actually scroll");
      await root.locator(".spotify-filters").getByRole("button",{name:"Album",exact:true}).tap();
      await page.waitForFunction(()=>typeof pendingMobile==="function");await checkScroll(before,"pending category retains position");
      await page.evaluate(()=>{pendingMobile(false);pendingMobile=null;});await root.locator(".music-tile").last().waitFor();
      await checkScroll(before,"populated category retains position after loading");
      const tile=root.locator(".music-tile").nth(20),play=tile.getByRole("button",{name:"Afspelen",exact:true});
      await play.scrollIntoViewIfNeeded();const playScroll=await position();assert.ok(playScroll>before);
      await play.tap();await root.getByText("Afspeelopdracht verzonden",{exact:true}).waitFor();await checkScroll(playScroll,"touch playback retains position");
      await showFilters();await settle();
      await root.locator(".spotify-filters").getByRole("button",{name:"Artiest",exact:true}).tap();
      await page.waitForFunction(()=>typeof pendingMobile==="function");
      // A person who scrolls during loading must not be sent back to their
      // earlier position when the asynchronous request completes.
      await page.evaluate(()=>{scroller.scrollTop=Math.max(0,scroller.scrollTop-80);});const moved=await position();
      await page.evaluate(()=>{pendingMobile(false);pendingMobile=null;});await root.locator(".music-tile").last().waitFor();await checkScroll(moved,"manual scroll during load wins");
      await showFilters();await settle();
      await root.locator(".spotify-filters").getByRole("button",{name:"Album",exact:true}).tap();
      await page.waitForFunction(()=>typeof pendingMobile==="function");const beforeEmpty=await position();
      await page.evaluate(()=>{pendingMobile(true);pendingMobile=null;});await page.waitForFunction(()=>!panel._spotifyModel().busy);
      await settle();
      const result=await page.evaluate(()=>({scroll:scroller.scrollTop,max:scroller.scrollHeight-scroller.clientHeight,hold:panel._spotify.hasAttribute("data-scroll-hold"),gap:panel._spotify.getBoundingClientRect().bottom-panel._spotify.lastElementChild.getBoundingClientRect().bottom}));
      assert.equal(result.hold,false);assert.ok(result.gap<80);assert.ok(Math.abs(result.scroll-Math.min(beforeEmpty,result.max))<15,owner+": short results clamp naturally");
    }
    console.log("Mobile touch scroll tests passed: panel, HA shadow ancestor and document.");
  }finally{await context.close();}
}
(async()=>{
  const browser=process.env.NL_RADIO_TEST_WEBKIT==="1"?await webkit.launch({headless:true}):await chromium.launch({headless:true,...(process.env.CHROMIUM_PATH?{executablePath:process.env.CHROMIUM_PATH}:{}),args:["--no-sandbox"]});
  try{await testMobileScroll(browser);}finally{await browser.close();}
})().catch(error=>{console.error(error);process.exitCode=1;});
