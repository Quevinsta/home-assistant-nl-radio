const assert=require("node:assert/strict");
const {webkit,chromium,devices}=require("playwright");
const path=require("node:path");
(async()=>{
  const engine=process.env.MOBILE_ENGINE==="chromium"?chromium:webkit;
  const browser=await engine.launch({headless:true,...(engine===chromium&&process.env.CHROMIUM_PATH?{executablePath:process.env.CHROMIUM_PATH,args:["--no-sandbox"]}:{})});
  try {
    const page=await browser.newPage({...devices["iPhone 13"],defaultBrowserType:undefined});
    await page.route("https://nlradio.test/**",r=>r.fulfill({contentType:"text/html",body:'<html><head><meta name="viewport" content="width=device-width, initial-scale=1"></head><body style="margin:0"></body></html>'}));
    await page.goto("https://nlradio.test/");
    await page.addScriptTag({path:path.resolve(__dirname,"../custom_components/nl_radio/frontend/nl-radio-panel.js")});
    await page.evaluate(()=>{
      window.calls=[];
      const states={};
      for(const [key,name] of [["joe","JOE"],["veronica","Radio Veronica"]])states["sensor."+key]={state:"stream",attributes:{station_key:key,station:name,brand_name:name,nl_radio_kind:"stream"}};
      for(const [key,name] of [["a","Keuken"],["b","Woonkamer"]])states["media_player."+key]={state:"playing",attributes:{friendly_name:name,supported_features:16384+1+4096+4+8,volume_level:.25,media_title:"Test"}};
      window.hass={language:"nl",user:{id:"multiroom-test"},themes:{darkMode:true},states,services:{nl_radio:{play_station:{}},media_player:{media_stop:{},media_pause:{},media_play:{},volume_set:{},volume_mute:{}}},callService:async(...a)=>calls.push(a)};
      window.panel=document.createElement("nl-radio-panel-v120");panel.hass=hass;document.body.append(panel);
    });
    const panel=page.locator("nl-radio-panel-v120");
    await panel.getByRole("button",{name:"Multiroom",exact:true}).tap();
    const a=panel.locator('[data-player="media_player.a"]'),b=panel.locator('[data-player="media_player.b"]');
    assert.equal(await a.isVisible(),true);assert.equal(await b.isVisible(),true);
    const ab=await a.boundingBox(),bb=await b.boundingBox();
    assert.ok(bb.y>=ab.y+ab.height-1,"mobile cards stack vertically");
    assert.ok(ab.x>=0&&ab.x+ab.width<=390+1,"card fits mobile viewport");
    const route=panel.locator('[data-source="radio"]');
    assert.equal(await route.locator(".multi-route-options").getAttribute("open"),null,"advanced route settings start closed");
    assert.equal(await a.locator("select").isVisible(),false,"individual station selector starts hidden");
    assert.equal(await panel.locator(".multi-toolbar").locator("select").isVisible(),false,"shared controls start hidden");
    assert.equal(await a.getByRole("checkbox").count(),0,"no ambiguous second selection on speaker cards");
    assert.equal(await route.isVisible(),false,"playback destinations are hidden by default");
    await panel.locator(".multi-destinations > summary").tap();
    await route.locator(".multi-route-choices").getByText("Keuken",{exact:true}).tap();
    assert.equal(await page.evaluate(()=>panel._prefs.player),"media_player.a");
    await route.locator(".multi-route-choices").getByText("Woonkamer",{exact:true}).tap();
    assert.deepEqual(await page.evaluate(()=>panel._prefs.extraPlayers),["media_player.b"]);
    assert.equal(await page.evaluate(()=>calls.length),0,"destination selection never starts playback");
    await route.locator(".multi-route-primary").getByText("Keuken",{exact:true}).tap();
    assert.equal(await page.evaluate(()=>panel._prefs.player),"media_player.b","unchecking the main speaker moves it to the remaining speaker");
    await route.locator(".multi-route-choices").getByText("Keuken",{exact:true}).tap();
    assert.deepEqual(await page.evaluate(()=>panel._prefs.extraPlayers),["media_player.a"]);
    assert.equal(await page.evaluate(()=>calls.length),0,"changing the primary never starts playback");
    await a.locator("summary").tap();
    await a.locator("select").selectOption("joe");
    assert.equal(await page.evaluate(()=>calls.length),0);
    await a.locator('[data-action="station"]').tap();
    assert.deepEqual(await page.evaluate(()=>calls.splice(0)),[["nl_radio","play_station",{station:"joe",media_player:"media_player.a"}]]);
    await page.evaluate(()=>{panel._prefs.volumeButtons=true;panel._save(["volumeButtons"]);panel._render();});
    assert.equal(await a.locator(".multi-volume input").isVisible(),false);
    const stepper=a.locator(".volume-stepper");
    assert.ok((await stepper.locator("button").first().boundingBox()).height>=44);
    await stepper.getByRole("button",{name:/Volume verhogen/}).tap();
    assert.deepEqual(await page.evaluate(()=>calls.splice(0)),[["media_player","volume_set",{volume_level:.26,entity_id:"media_player.a"}]]);
    await page.evaluate(()=>{hass.states["media_player.a"].attributes.volume_level=.26;panel.hass=hass;});
    await stepper.getByRole("button",{name:/Volume verlagen/}).tap();
    assert.deepEqual(await page.evaluate(()=>calls.splice(0)),[["media_player","volume_set",{volume_level:.25,entity_id:"media_player.a"}]]);
    const toolbar=panel.locator(".multi-toolbar");
    await toolbar.locator("summary").tap();
    await toolbar.getByRole("checkbox",{name:"Selecteer Keuken"}).check();
    await toolbar.getByRole("checkbox",{name:"Selecteer Woonkamer"}).check();
    await toolbar.locator("select").selectOption("veronica");
    await toolbar.locator('[data-action="station"]').tap();
    assert.deepEqual((await page.evaluate(()=>calls.splice(0))).map(x=>x[2].media_player).sort(),["media_player.a","media_player.b"]);
    await toolbar.locator('[data-action="media_stop"]').tap();
    assert.deepEqual((await page.evaluate(()=>calls.splice(0))).map(x=>x[2].entity_id).sort(),["media_player.a","media_player.b"]);
    await page.evaluate(()=>{panel.remove();window.panel=document.createElement("nl-radio-panel-v120");panel.hass=hass;document.body.append(panel);});
    assert.equal(await a.isVisible(),true,"remember Multiroom page");
    assert.equal(await page.evaluate(()=>calls.length),0,"restoration never starts playback");
    // Existing idle group + two loose speakers, matching the reported layout.
    await page.evaluate(()=>{
      const a="media_player.a",b="media_player.b",c="media_player.c",d="media_player.d";
      for(const [id,name] of [[a,"Platenkast"],[b,"Keuken"],[c,"Woonkamer"],[d,"Sonos Roam"]]){
        hass.states[id]={state:"idle",attributes:{friendly_name:name,supported_features:524288+16384+1+4096+4+8,volume_level:.03,group_members:[id]}};
      }
      hass.states[a].attributes.group_members=[a,b];hass.states[b].attributes.group_members=[a,b];
      hass.entities=Object.fromEntries([a,b,c,d].map(id=>[id,{platform:"sonos"}]));
      hass.services.media_player.join={};hass.services.media_player.unjoin={};panel.hass={...hass};
    });
    const group=panel.locator('[data-group="media_player.a"]');
    assert.equal(await group.isVisible(),true);
    assert.equal(await group.locator(".multi-member").count(),2);
    assert.equal(await group.locator(".multi-add-speaker select").count(),0,"no temporary selection to reset");
    const link=group.getByRole("button",{name:"Koppel Woonkamer · Platenkast"});
    assert.equal(await link.isEnabled(),true);
    await page.evaluate(()=>{hass.states["media_player.a"].attributes.media_title="Nieuw nummer";panel.hass={...hass};});
    await link.tap();
    assert.deepEqual(await page.evaluate(()=>calls.splice(0)),[["media_player","join",{entity_id:"media_player.a",group_members:["media_player.c"]}]]);
    // HA confirms actual grouping; no optimistic membership or duplicate requests.
    await page.evaluate(()=>{
      const ids=["media_player.a","media_player.b","media_player.c"];
      for(const id of ids)hass.states[id].attributes.group_members=ids;
      panel.hass={...hass};
    });
    assert.equal(await group.locator(".multi-member").count(),3);
    assert.equal(await link.count(),0);
    await group.getByRole("button",{name:"Loskoppelen Keuken"}).tap();
    assert.deepEqual(await page.evaluate(()=>calls.splice(0)),[["media_player","unjoin",{entity_id:"media_player.b"}]]);
    await page.evaluate(()=>{
      const id="media_player.d";hass.states[id].state="unavailable";panel.hass={...hass};
    });
    assert.equal(await group.getByRole("button",{name:"Koppel Sonos Roam · Platenkast"}).count(),0);
    const gb=await group.boundingBox();assert.ok(gb.x>=0&&gb.x+gb.width<=391,"compact group fits mobile");
    console.log("Multiroom browser test passed: mobile layout, direct grouping, metadata refresh, individual and shared commands, page persistence.");
  }finally{await browser.close();}
})().catch(error=>{console.error(error);process.exitCode=1;});
