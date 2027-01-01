const assert=require("node:assert/strict");
require("./test_panel_layout.cjs");
const {chromium}=require("playwright");
const path=require("node:path");
(async()=>{
  const browser=await chromium.launch({headless:true,...(process.env.CHROMIUM_PATH?{executablePath:process.env.CHROMIUM_PATH}:{}),args:["--no-sandbox"]});
  try {
    const page=await browser.newPage({viewport:{width:1200,height:900}});
    await page.route("https://nlradio.test/**",r=>r.fulfill({contentType:"text/html",body:"<html><body></body></html>"}));
    await page.route("https://nlradio.test/api/image_proxy/**",r=>r.fulfill({contentType:"image/png",body:Buffer.from("iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+a0yQAAAAASUVORK5CYII=","base64")}));
    await page.route("https://nlradio.test/nl_radio/brand-nl-v15.png",r=>r.fulfill({contentType:"image/png",path:path.resolve(__dirname,"../custom_components/nl_radio/brand/icon@2x.png")}));
    await page.goto("https://nlradio.test/");
    // Freeze the fixture at midday so overnight programmes cannot change its date assumptions.
    await page.clock.setFixedTime(new Date("2026-12-18T12:00:00Z"));
    // The earlier panel may already be registered by a cached resource.
    await page.evaluate(()=>customElements.define("nl-radio-panel",class extends HTMLElement {}));
    await page.addScriptTag({path:path.resolve(__dirname,"../custom_components/nl_radio/frontend/nl-radio-panel.js")});
    await page.evaluate(()=>{
      window.calls=[];
      window.hass={language:"nl",themes:{darkMode:true},user:{id:"test"},services:{nl_radio:{play_station:{},sleep_timer:{},cancel_sleep_timer:{}}},callService:async(...a)=>calls.push(a),states:{
        "sensor.stream":{state:"stream",attributes:{station_key:"joe",station:"JOE",brand_name:"JOE",nl_radio_kind:"stream"}},
        "sensor.stream2":{state:"stream",attributes:{station_key:"regional_utrecht",station:"Radio M Utrecht",brand_name:"Regionaal",nl_radio_kind:"stream",metadata_supported:false}},
        "sensor.now":{state:"track",attributes:{station_key:"joe",station:"JOE",nl_radio_kind:"now_playing",title:"<img src=x>",artist:"Artist",artwork_key:"fixture-cover",album_art:"javascript:alert(1)"}},
        "image.cover":{state:"2026-12-18T18:00:00Z",attributes:{station_key:"joe",station:"JOE",nl_radio_kind:"album_image",artwork_key:"fixture-cover",entity_picture:"/api/image_proxy/image.cover?token=abc"}},
        "sensor.programme":{state:"Show",attributes:{station_key:"joe",station:"JOE",nl_radio_kind:"programme",programme:"Show",presenters:["DJ"],next_programme:"Next",next_presenters:["Next DJ"],day_schedule:[{programme:"Show",presenters:["DJ"],start:"2026-12-18T16:00:00Z",end:"2026-12-18T19:00:00Z"}]}},
        "sensor.history":{state:"1",attributes:{station_key:"joe",station:"JOE",nl_radio_kind:"history",tracks:[{title:"Previous",artist:"Artist",started_at:"2026-12-18T17:00:00Z"}]}},
        "sensor.listening":{state:"3600",attributes:{nl_radio_kind:"listening",stations:{joe:{seconds:3600,sessions:2}},sleep_timers:{}}},
        "image.logo":{state:"2026-12-18T18:00:00Z",attributes:{station_key:"joe",station:"JOE",nl_radio_kind:"station_logo",entity_picture:"/api/image_proxy/image.logo?token=abc"}},
        "media_player.room":{state:"playing",attributes:{friendly_name:"Woonkamer",supported_features:20493,volume_level:.4,is_volume_muted:false,media_content_id:"https://radio.example/stream"}}
      }};
      const today=new Date(),tomorrow=new Date(today.getTime()+86400000);
      hass.states["sensor.programme"].attributes.available_schedule=[{programme:"Today show",presenters:["DJ"],start:today.toISOString(),end:new Date(today.getTime()+3600000).toISOString()},{programme:"Tomorrow show",presenters:["Tomorrow DJ"],start:tomorrow.toISOString(),end:new Date(tomorrow.getTime()+3600000).toISOString()}];
      window.panel=document.createElement("nl-radio-panel-v120");panel.panel={config:{version:"1.0.0"}};panel.hass=hass;document.body.append(panel);
    });
    const panel=page.locator("body > nl-radio-panel-v120");
    assert.equal(await panel.locator(".bar img").getAttribute("src"),"/nl_radio/brand-nl-v15.png");

    assert.equal(await panel.locator(".kofi-icon").getAttribute("href"),"https://ko-fi.com/quevinsta");
    assert.equal(await panel.locator(".kofi-button").getAttribute("rel"),"noopener noreferrer");
    assert.ok(await panel.locator(".kofi-icon").isVisible());
    assert.ok(await panel.locator(".kofi-footer").isVisible());
    await panel.evaluate(e=>{e._full=true;e._applyLayout();});
    assert.equal(await panel.locator(".kofi-icon").isVisible(),false);
    assert.equal(await panel.locator(".kofi-footer").isVisible(),false);
    await panel.evaluate(e=>{e._full=false;e._applyLayout();});
    assert.ok(await panel.locator(".kofi-icon").isVisible());
    assert.equal(await panel.locator(".version").textContent(),"v1.0.0");
    const placement=await panel.evaluate(e=>{const title=e.shadowRoot.querySelector("h1 span"),version=e.shadowRoot.querySelector(".version");return {title:title.getBoundingClientRect().right,version:version.getBoundingClientRect().left,size:parseFloat(getComputedStyle(version).fontSize),titleSize:parseFloat(getComputedStyle(title).fontSize)};});
    assert.ok(placement.version>=placement.title&&placement.size<placement.titleSize);
    // Reproduce a pure-black HA theme: the full panel retains the NL Radio palette.
    await page.evaluate(()=>{
      for(const token of ["primary-background-color","card-background-color","secondary-background-color","divider-color","primary-color"]) document.body.style.setProperty("--"+token,"#000000");
      document.body.style.setProperty("--primary-text-color","#ffffff");
      document.body.style.setProperty("--secondary-text-color","#999999");
    });
    const theme=await panel.evaluate(e=>{
      const css=selector=>getComputedStyle(e.shadowRoot.querySelector(selector));
      return {background:getComputedStyle(e).backgroundImage,hero:css(".hero").backgroundImage,controls:css(".player-box").backgroundImage,header:css(".bar").backgroundImage,search:css(".search").backgroundColor,muted:css(".hero .now-label").color,active:css(".detail-tabs .button[aria-pressed=true]").backgroundColor};
    });
    for(const surface of ["background","hero","controls","header"])assert.match(theme[surface],/gradient/,surface+" retains its studio gradient");
    assert.notEqual(theme.search,"rgb(0, 0, 0)","search does not inherit black theme");
    assert.notEqual(theme.active,"rgb(0, 0, 0)");
    assert.equal(await panel.getAttribute("data-theme"),"night");
    await panel.getByRole("button",{name:"Instellingen",exact:true}).click();
    await panel.getByRole("button",{name:"Dag",exact:true}).click();
    assert.equal(await panel.getAttribute("data-theme"),"day");
    const day=await panel.evaluate(e=>getComputedStyle(e).backgroundImage);
    assert.notEqual(day,theme.background);
    await panel.locator('input[aria-label="Primaire accentkleur"]').fill("#dd5500");
    assert.equal(await panel.evaluate(e=>JSON.parse(localStorage.getItem("nl-radio-panel-v1:test")).appearance.primary),"#dd5500");
    await panel.getByRole("button",{name:"Nacht",exact:true}).click();
    assert.equal(await panel.getAttribute("data-theme"),"night");
    await panel.getByRole("button",{name:"Volg systeem",exact:true}).click();
    await page.evaluate(()=>{hass.themes.darkMode=false;panel.hass={...hass};});
    assert.equal(await panel.getAttribute("data-theme"),"day");
    await page.evaluate(()=>{hass.themes.darkMode=true;panel.hass={...hass};});
    assert.equal(await panel.getAttribute("data-theme"),"night");
    await panel.getByRole("button",{name:"Herstel standaardkleuren",exact:true}).click();
    await panel.getByRole("button",{name:"Instellingen",exact:true}).click();

    assert.equal(await panel.locator(".title").textContent(),"<img src=x>");
    assert.equal(await panel.locator(".title img").count(),0);
    // Real browser geometry must remain stable across any number of HA updates.
    for(let i=0;i<6;i++){
      const hero=await panel.locator(".hero").boundingBox(),controls=await panel.locator(".player-box").boundingBox();
      assert.equal(hero.y,controls.y,"desktop cards stay on the same row");
      assert.ok(controls.x>=hero.x+hero.width,"desktop cards stay side by side");
      await page.evaluate(i=>{hass.states["sensor.now"].attributes.title="Refreshed track "+i;panel.hass={...hass,states:{...hass.states}};},i);
    }

    await page.evaluate(()=>{hass.states["sensor.now"].attributes.title="<img src=x>";panel.hass=hass;});
    const cover=panel.locator(".cover");
    const original=await cover.getAttribute("src");
    assert.match(original,/\/api\/image_proxy\/image.cover\?token=abc&v=/);
    await page.evaluate(()=>{hass.states["image.cover"].state="2026-12-18T18:01:00Z";panel.hass=hass;});
    assert.notEqual(await cover.getAttribute("src"),original);
    assert.match(await panel.locator(".program").textContent(),/Next DJ/);
    // Secondary information is one tab at a time; playback is always accessible.
    assert.equal(await panel.locator(".detail-pane:visible").count(),1);
    assert.equal(await panel.getByRole("button",{name:"Programmagids",exact:true}).getAttribute("aria-pressed"),"true");
    await panel.getByRole("button",{name:"Geschiedenis",exact:true}).click();
    assert.match(await panel.locator(".detail-pane:visible").textContent(),/Previous/);
    await panel.getByRole("button",{name:"Statistieken",exact:true}).click();
    assert.match(await panel.locator(".detail-pane:visible").textContent(),/1 h 0 min/);
    assert.equal(await panel.locator(".stat-metrics .stat-metric").count(),3);
    await panel.getByRole("button",{name:"Bronstatus",exact:true}).click();
    assert.match(await panel.locator(".detail-pane:visible").textContent(),/Alleen audio/);
    assert.equal(await panel.locator(".player-box").isVisible(),true);
    await panel.locator(".star").first().click();
    await panel.getByRole("button",{name:"Favorieten",exact:true}).click();
    assert.equal(await panel.locator(".station").count(),1);
    await page.evaluate(()=>{panel.remove();window.panel=document.createElement("nl-radio-panel-v120");panel.panel={config:{version:"1.0.0"}};panel.hass=hass;document.body.append(panel);});
    assert.equal(await panel.getByRole("button",{name:"Favorieten",exact:true}).getAttribute("aria-pressed"),"true");
    assert.equal(await panel.locator(".station").count(),1);
    await panel.locator(".controlgrid select").selectOption("media_player.room");
    await panel.getByRole("button",{name:"Afspelen",exact:true}).click();
    await panel.getByRole("button",{name:"Pauzeren",exact:true}).click();
    await panel.getByRole("button",{name:"Stoppen",exact:true}).click();
    await panel.locator("input[type=range]").evaluate(e=>{e.value="55";e.dispatchEvent(new Event("change"))});
    assert.deepEqual((await page.evaluate(()=>calls)).map(x=>x[1]),["play_station","media_pause","media_stop","volume_set"]);
    // Wheel is opt-in; disabled leaves page scrolling and service calls untouched.
    const wheelVolume=()=>panel.locator("#nlradio-volume").evaluate(e=>{
      const event=new WheelEvent("wheel",{deltaY:-120,bubbles:true,cancelable:true});
      e.dispatchEvent(event);return event.defaultPrevented;
    });
    const beforeWheel=await page.evaluate(()=>calls.length);
    assert.equal(await wheelVolume(),false);
    assert.equal(await page.evaluate(()=>calls.length),beforeWheel);
    await panel.getByRole("button",{name:"Instellingen",exact:true}).click();
    const wheelOption=panel.getByRole("checkbox",{name:"Volume aanpassen met muiswiel",exact:true});
    assert.equal(await wheelOption.isChecked(),false);
    await wheelOption.check();
    await panel.getByRole("button",{name:"Sluiten",exact:true}).click();
    assert.equal(await wheelVolume(),true);
    assert.deepEqual((await page.evaluate(()=>calls)).at(-1),["media_player","volume_set",{volume_level:.41,entity_id:"media_player.room"}]);
    await page.evaluate(()=>{panel.remove();window.panel=document.createElement("nl-radio-panel-v120");panel.panel={config:{version:"1.0.0"}};panel.hass=hass;document.body.append(panel);});
    await panel.getByRole("button",{name:"Instellingen",exact:true}).click();
    assert.equal(await wheelOption.isChecked(),true);
    await wheelOption.uncheck();
    await panel.getByRole("button",{name:"Sluiten",exact:true}).click();
    await panel.getByRole("button",{name:"Instellingen",exact:true}).click();
    const stepOption=panel.getByRole("checkbox",{name:"Volumeregeling met + en −",exact:true});
    assert.equal(await stepOption.isChecked(),false);
    await stepOption.check();
    await panel.getByRole("button",{name:"Sluiten",exact:true}).click();
    assert.equal(await panel.locator("#nlradio-volume").isVisible(),false);
    const radioUp=panel.locator(".volrow .volume-stepper").getByRole("button",{name:"Volume verhogen",exact:true});
    const radioDown=panel.locator(".volrow .volume-stepper").getByRole("button",{name:"Volume verlagen",exact:true});
    await page.evaluate(()=>{
      window.oldHero=panel._hero.firstChild;window.oldTab=panel._tabButtons.schedule;window.oldQuick=panel._quick.firstChild;
      window.originalCall=hass.callService;
      hass.callService=async(...args)=>{calls.push(args);if(args[1]==="volume_set")await new Promise(resolve=>window.releaseVolume=resolve);};
    });
    await radioUp.click();
    assert.deepEqual((await page.evaluate(()=>calls)).at(-1),["media_player","volume_set",{volume_level:.41,entity_id:"media_player.room"}]);
    assert.equal(await page.evaluate(()=>panel._busy),false,"a volume step must not make all playback controls busy");
    assert.equal(await panel.getByRole("button",{name:"Afspelen",exact:true}).isEnabled(),true);
    assert.equal(await page.evaluate(()=>panel._hero.firstChild===oldHero&&panel._tabButtons.schedule===oldTab&&panel._quick.firstChild===oldQuick),true);
    await page.evaluate(()=>{window.releaseVolume();hass.callService=originalCall;});
    await radioUp.waitFor({state:"visible"});

    await page.evaluate(()=>{hass.states["media_player.room"].attributes.volume_level=.41;panel.hass=hass;});
    await radioDown.click();
    assert.deepEqual((await page.evaluate(()=>calls)).at(-1),["media_player","volume_set",{volume_level:.4,entity_id:"media_player.room"}]);
    await page.evaluate(()=>{hass.states["media_player.room"].attributes.volume_level=0;panel.hass=hass;});
    assert.equal(await radioDown.isDisabled(),true);
    await page.evaluate(()=>{hass.states["media_player.room"].attributes.volume_level=1;panel.hass=hass;});
    assert.equal(await radioUp.isDisabled(),true);
    await page.evaluate(()=>{hass.states["media_player.room"].attributes.volume_level=.4;panel.remove();window.panel=document.createElement("nl-radio-panel-v123");panel.panel={config:{version:"1.2.3"}};panel.hass=hass;document.body.append(panel);});
    // Use the stable backwards-compatible tag for the rest of the established suite.
    await page.evaluate(()=>{if(!panel._prefs.volumeButtons)throw Error("volume preference not restored");panel.remove();window.panel=document.createElement("nl-radio-panel-v120");panel.panel={config:{version:"1.0.0"}};panel.hass=hass;document.body.append(panel);});
    assert.equal(await panel.locator("#nlradio-volume").isVisible(),false);
    await panel.getByRole("button",{name:"Instellingen",exact:true}).click();
    assert.equal(await stepOption.isChecked(),true);
    await stepOption.uncheck();
    await panel.getByRole("button",{name:"Sluiten",exact:true}).click();
    assert.equal(await panel.locator("#nlradio-volume").isVisible(),true);
    const afterWheel=await page.evaluate(()=>calls.length);
    assert.equal(await wheelVolume(),false);
    assert.equal(await page.evaluate(()=>calls.length),afterWheel);
    assert.equal(await panel.locator(".hero").evaluate(e=>{
      const event=new WheelEvent("wheel",{deltaY:120,bubbles:true,cancelable:true});
      e.dispatchEvent(event);return event.defaultPrevented;
    }),false);
    await panel.locator(".timer-details summary").click();
    await panel.getByRole("button",{name:"Timer starten",exact:true}).click();
    assert.equal((await page.evaluate(()=>calls)).at(-1)[1],"sleep_timer");
    await page.evaluate(()=>{hass.states["sensor.listening"].attributes.sleep_timers={"media_player.room":new Date(Date.now()+1800000).toISOString()};panel.hass=hass;});
    await panel.getByRole("button",{name:"Timer annuleren",exact:true}).click();
    assert.equal((await page.evaluate(()=>calls)).at(-1)[1],"cancel_sleep_timer");
    await panel.getByRole("button",{name:"Nummer bewaren",exact:true}).click();
    await panel.getByRole("button",{name:"Favoriete nummers",exact:true}).click();
    assert.match(await panel.locator(".favorite-row").textContent(),/Artist/);
    await panel.getByRole("button",{name:"Programmagids",exact:true}).click();
    await panel.locator(".daypick").selectOption({index:1});
    assert.match(await panel.locator(".line").first().textContent(),/Tomorrow show/);
    await panel.getByRole("button",{name:"Geschiedenis",exact:true}).click();
    await panel.getByRole("button",{name:"Instellingen",exact:true}).click();
    await panel.getByRole("button",{name:"Indeling",exact:true}).click();
    assert.equal(await panel.getByRole("checkbox",{name:"Tonen Geschiedenis"}).count(),0);
    await panel.getByRole("button",{name:"Tabbladen",exact:true}).click();
    await panel.getByRole("checkbox",{name:"Tonen Geschiedenis"}).uncheck();
    assert.equal(await panel.getByRole("button",{name:"Geschiedenis",exact:true}).count(),0);
    await panel.getByRole("button",{name:"Standaardtabbladen herstellen",exact:true}).click();
    await panel.getByRole("button",{name:"Instellingen",exact:true}).click();
    assert.equal(await panel.locator(".detail-pane:visible").count(),1);
    await panel.getByRole("button",{name:"Fullscreen",exact:true}).click();
    assert.ok(await panel.evaluate(e=>e.hasAttribute("full")));
    const artBox=await panel.locator(".hero .cover").evaluate(e=>{const r=e.getBoundingClientRect(),s=getComputedStyle(e);return {w:r.width,h:r.height,border:s.borderTopWidth,background:s.backgroundColor};});
    assert.ok(Math.abs(artBox.w-artBox.h)<2,"fullscreen artwork is square");
    assert.equal(artBox.border,"0px");
    assert.equal(artBox.background,"rgba(0, 0, 0, 0)");
    await panel.getByRole("button",{name:"Sluiten",exact:true}).click();
    await page.waitForFunction(()=>!document.fullscreenElement);
    assert.ok(!(await panel.evaluate(e=>e.hasAttribute("full"))));
    // Reproduce the actual Home Assistant structure: panel nested inside a shadow root.
    await page.evaluate(()=>{
      const host=document.createElement("div");host.id="ha-shadow-fixture";
      const shadow=host.attachShadow({mode:"open"});const p=document.createElement("nl-radio-panel-v120");
      p.hass=hass;shadow.append(p);document.body.append(host);
    });
    const nested=page.locator("#ha-shadow-fixture nl-radio-panel-v120");
    await nested.getByRole("button",{name:"Fullscreen",exact:true}).click();
    await page.waitForFunction(()=>document.querySelector("#ha-shadow-fixture").shadowRoot.fullscreenElement!==null);
    assert.ok(await nested.evaluate(e=>document.fullscreenElement!==e && e.getRootNode().fullscreenElement===e));
    await nested.getByRole("button",{name:"Sluiten",exact:true}).click();
    await page.waitForFunction(()=>!document.fullscreenElement);
    assert.ok(!(await nested.evaluate(e=>e.hasAttribute("full"))));
    await nested.getByRole("button",{name:"Fullscreen",exact:true}).click();
    await page.waitForFunction(()=>!!document.fullscreenElement);
    await page.evaluate(()=>document.exitFullscreen());
    await page.waitForFunction(()=>!document.querySelector("#ha-shadow-fixture").shadowRoot.querySelector("nl-radio-panel-v120").hasAttribute("full"));
    await page.evaluate(()=>document.querySelector("#ha-shadow-fixture").remove());

    await page.evaluate(()=>{for(const kind of ["now","cover","programme","stations","schedule","history","favorites","playback","statistics","status"]){const card=document.createElement("nl-radio-"+kind+"-card");card.setConfig({station:"joe",media_player:"media_player.room"});card.hass=hass;document.body.append(card);}});
    assert.equal(await page.locator("nl-radio-favorites-card").locator(".favorite-row").count(),1);
    assert.equal(await page.locator("nl-radio-cover-card").locator(".cover").count(),1);
    assert.equal(await page.locator("nl-radio-cover-card").locator(".hero").evaluate(e=>getComputedStyle(e).backgroundColor),"rgb(0, 0, 0)","standalone cards still respect the HA theme");

    // Unpinned cards follow a same-browser station change without waiting for HA polling.
    await page.evaluate(()=>{const card=document.createElement("nl-radio-now-card");card.id="unpinned";card.setConfig({});card.hass=hass;document.body.append(card);});
    await page.locator("nl-radio-stations-card").getByRole("button",{name:"Alle zenders",exact:true}).click();
    await page.locator("nl-radio-stations-card").getByRole("button",{name:"Radio M Utrecht",exact:true}).click();
    assert.match(await page.locator("#unpinned").locator(".title").textContent(),/Geen muziekmetadata beschikbaar/);
    await page.locator("nl-radio-stations-card").getByRole("button",{name:"JOE",exact:true}).click();
    // A compact playback card can select a station, manage shortcuts and optionally tune immediately.
    await page.evaluate(()=>{const card=document.createElement("nl-radio-playback-card");card.id="quick-card";card.style.display="block";card.style.width="300px";card.setConfig({media_player:"media_player.room"});card.hass=hass;document.body.append(card);window.quickCallCount=calls.length;});
    const quick=page.locator("#quick-card"),stationSelect=quick.locator(".card-station-row select");
    assert.equal(await stationSelect.isVisible(),true);
    await quick.locator(".card-search").fill("Utrecht");
    await stationSelect.selectOption("regional_utrecht");
    assert.equal(await page.evaluate(()=>calls.length),await page.evaluate(()=>quickCallCount));
    assert.match(await page.locator("#unpinned").locator(".title").textContent(),/Geen muziekmetadata beschikbaar/);
    const star=quick.locator(".card-favorite");
    const wasStarred=await star.getAttribute("aria-pressed")==="true";
    if(!wasStarred)await star.click();
    assert.equal(await quick.locator(".card-favorites").getByRole("button",{name:"Radio M Utrecht",exact:true}).getAttribute("aria-pressed"),"true");
    if(!wasStarred)await star.click();
    await page.evaluate(()=>document.querySelector("#quick-card").setConfig({media_player:"media_player.room",play_on_select:true}));
    await stationSelect.selectOption("joe");
    await page.waitForFunction(()=>calls.length===quickCallCount+1);
    assert.deepEqual(await page.evaluate(()=>calls.at(-1)),["nl_radio","play_station",{station:"joe",media_player:"media_player.room"}]);
    await page.evaluate(()=>{const card=document.querySelector("#quick-card");card.setConfig({media_player:"media_player.room",show_station_search:false,hide_single_player:true,show_sleep_timer:false,show_player_status:false,dynamic_controls:true});const restricted={...hass,states:{...hass.states,"sensor.card_filter":{state:"ok",attributes:{nl_radio_kind:"listening",visible_media_players:["media_player.room"]}},"media_player.room":{...hass.states["media_player.room"],state:"playing"}}};card.hass=restricted;});
    assert.equal(await quick.locator(".card-search").isVisible(),false);
    assert.equal(await quick.locator(".timer-details").isVisible(),false);
    assert.equal(await quick.locator(".status-line").isVisible(),false);
    assert.equal(await quick.locator("#nlradio-player").isVisible(),false);
    assert.equal(await quick.getByRole("button",{name:"Afspelen",exact:true}).isVisible(),false);
    await page.evaluate(()=>{const card=document.querySelector("#quick-card");card.hass={...hass,states:{...hass.states,"media_player.room":{...hass.states["media_player.room"],state:"idle"}}};});
    assert.equal(await quick.getByRole("button",{name:"Afspelen",exact:true}).isVisible(),true);
    assert.equal(await quick.getByRole("button",{name:"Pauzeren",exact:true}).isVisible(),false);
    assert.ok(await quick.locator(".card-picker").evaluate(e=>e.scrollWidth<=e.clientWidth+2),"compact station picker fits mobile card");
    await page.evaluate(()=>{for(const card of document.querySelectorAll("body> :not(nl-radio-panel-v120)"))card.remove();});
    await panel.getByRole("button",{name:"Alle zenders",exact:true}).click();
    await panel.locator("input[type=search]").fill("Utrecht");
    await panel.locator(".stationpick").click();
    assert.match(await panel.locator(".title").textContent(),/Geen muziekmetadata beschikbaar/);
    assert.equal(await panel.locator(".hero .cover").evaluate(e=>getComputedStyle(e).objectFit),"scale-down","station image never stretches a favicon");
    assert.equal(await panel.locator(".station").count(),1);
    // Route navigation can create a fresh element before all HA sensors arrive.
    await page.evaluate(()=>{panel.remove();window.panel=document.createElement("nl-radio-panel-v120");panel.hass={...hass,states:{"sensor.stream":hass.states["sensor.stream"]}};document.body.append(panel);});
    assert.match(await panel.locator(".hero").textContent(),/Gekozen station niet beschikbaar/);
    assert.equal(await panel.getByRole("button",{name:"Afspelen",exact:true}).isDisabled(),true);
    await page.evaluate(()=>{panel.hass=hass;});
    assert.equal(await panel.getByRole("button",{name:"Radio M Utrecht",exact:true}).getAttribute("aria-pressed"),"true");
    assert.match(await panel.locator(".hero").textContent(),/Radio M Utrecht/);
    assert.match(await panel.locator(".selected-station").textContent(),/Geselecteerde zenderRadio M Utrecht/);
    // Populate enough earlier stations to force an actual scroll on return.
    await page.evaluate(()=>{
      for(let i=0;i<24;i++)hass.states["sensor.extra_"+i]={state:"stream",attributes:{station_key:"extra_"+i,station:"Extra "+i,brand_name:"AAA",nl_radio_kind:"stream"}};
      panel.remove();window.panel=document.createElement("nl-radio-panel-v120");panel.panel={config:{version:"1.0.0"}};panel.hass=hass;document.body.append(panel);
    });
    const selectionVisible=()=>panel.evaluate(e=>{const list=e.shadowRoot.querySelector(".station-list"),row=e.shadowRoot.querySelector(".station.selected"),a=list.getBoundingClientRect(),b=row.getBoundingClientRect();return b.top>=a.top-1&&b.bottom<=a.bottom+1;});
    assert.ok(await selectionVisible(),"restored station scrolled into the station list viewport");
    await panel.locator(".brand-filter").selectOption("JOE");
    assert.equal(await panel.locator(".station.selected").count(),0);
    assert.match(await panel.locator(".selected-station").textContent(),/Radio M Utrecht/);
    await panel.getByRole("button",{name:"Toon geselecteerde zender: Radio M Utrecht"}).click();
    assert.ok(await selectionVisible(),"explicit locate clears excluding filter and scrolls the selected row into view");
    await page.evaluate(()=>{for(let i=0;i<24;i++)delete hass.states["sensor.extra_"+i];panel.hass=hass;});
    await page.setViewportSize({width:390,height:844});
    assert.equal(await panel.locator(".version").isVisible(),true);
    const mobilePlacement=await panel.evaluate(e=>{const title=e.shadowRoot.querySelector("h1 span"),version=e.shadowRoot.querySelector(".version");return {title:title.getBoundingClientRect().bottom,version:version.getBoundingClientRect().top};});
    assert.ok(mobilePlacement.version>=mobilePlacement.title,"version sits below the title on narrow screens");
    assert.ok(await panel.evaluate(e=>e.scrollWidth<=390));
    assert.equal(await panel.locator(".finder").isVisible(),false);
    await panel.getByRole("button",{name:"Zenders",exact:true}).click();
    assert.equal(await panel.locator(".finder").isVisible(),true);
    await panel.locator(".brand-filter").selectOption("JOE");
    await panel.locator("input[type=search]").fill("JOE");
    await panel.locator(".stationpick").click();
    assert.equal(await panel.locator(".finder").isVisible(),false);
    assert.equal(await panel.locator(".detail-pane:visible").count(),1);
    await page.evaluate(()=>{hass.language="en";panel.hass=hass;});
    assert.equal(await panel.getByRole("button",{name:"Programme guide",exact:true}).count(),1);
    await panel.getByRole("button",{name:"History",exact:true}).click();
    assert.match(await panel.locator(".detail-pane:visible").textContent(),/Previous/);
    // Mobile Sonos grouping uses live HA group membership, not the station picker.
    await page.evaluate(()=>{
      hass.entities={"media_player.room":{platform:"sonos"},"media_player.kitchen":{platform:"sonos"}};
      hass.states["media_player.room"].attributes.supported_features|=524288;
      hass.states["media_player.room"].attributes.group_members=["media_player.room"];
      hass.states["media_player.kitchen"]={state:"idle",attributes:{friendly_name:"Kitchen",supported_features:524288,group_members:["media_player.kitchen"]}};
      hass.services.media_player={join:{},unjoin:{}};
      panel.hass=hass;
    });
    await panel.getByRole("button",{name:"Sonos",exact:true}).click();
    await panel.getByRole("combobox",{name:"Group leader"}).selectOption("media_player.room");
    await panel.getByRole("button",{name:"Join: Kitchen",exact:true}).click();
    assert.deepEqual((await page.evaluate(()=>calls)).at(-1),["media_player","join",{entity_id:"media_player.room",group_members:["media_player.kitchen"]}]);
    await page.evaluate(()=>{for(const id of ["room","kitchen"])hass.states["media_player."+id].attributes.group_members=["media_player.room","media_player.kitchen"];panel.hass=hass;});
    await panel.getByRole("button",{name:"Unjoin: Kitchen",exact:true}).click();
    assert.deepEqual((await page.evaluate(()=>calls)).at(-1),["media_player","unjoin",{entity_id:"media_player.kitchen"}]);
    assert.ok(await panel.evaluate(e=>e.scrollWidth<=390));
    await page.evaluate(()=>{hass.states["media_player.room"].attributes.group_members=["media_player.room"];hass.states["media_player.kitchen"].attributes.group_members=["media_player.kitchen"];hass.states["media_player.kitchen"].attributes.supported_features|=4;hass.states["media_player.kitchen"].attributes.volume_level=.2;panel.hass=hass;});
    assert.equal(await panel.locator(".speaker-picker").isVisible(),false);
    await panel.getByRole("button",{name:"Multiroom",exact:true}).click();
    await panel.locator(".multi-destinations > summary").click();
    await panel.locator('[data-source="radio"] .speaker-option').filter({hasText:"Kitchen"}).locator('input[type="checkbox"]').check();
    await panel.getByRole("button",{name:"Radio",exact:true}).click();
    await panel.getByRole("button",{name:"Play",exact:true}).click();
    assert.deepEqual((await page.evaluate(()=>calls)).slice(-2),[["nl_radio","play_station",{station:"joe",media_player:"media_player.room"}],["nl_radio","play_station",{station:"joe",media_player:"media_player.kitchen"}]]);
    await panel.getByRole("button",{name:"Multiroom",exact:true}).click();
    await panel.locator('[data-source="radio"] .multi-route-options summary').click();
    await panel.getByRole("checkbox",{name:"Automatically group on playback"}).check();
    await panel.getByRole("button",{name:"Radio",exact:true}).click();
    await panel.getByRole("button",{name:"Play",exact:true}).click();
    assert.deepEqual((await page.evaluate(()=>calls)).slice(-2),[["media_player","join",{entity_id:"media_player.room",group_members:["media_player.kitchen"]}],["nl_radio","play_station",{station:"joe",media_player:"media_player.room"}]]);
    assert.ok(await panel.evaluate(e=>e.scrollWidth<=390));
    await page.clock.setFixedTime(new Date("2026-12-25T10:00:00Z"));
    await page.evaluate(()=>{panel.hass=hass;});
    assert.equal(await panel.getAttribute("data-holiday"),"christmas");
    assert.ok(await panel.evaluate(e=>e.scrollWidth<=390));
    await panel.getByRole("button",{name:"Settings",exact:true}).click();
    const holidaySelect=panel.getByRole("combobox",{name:"Holiday theme"});
    await holidaySelect.selectOption("normal");
    assert.equal(await panel.getAttribute("data-holiday"),null);
    await page.clock.setFixedTime(new Date("2026-07-01T10:00:00Z"));
    for(const choice of ["christmas","eve","newyear"]){await holidaySelect.selectOption(choice);assert.equal(await panel.getAttribute("data-holiday"),choice);assert.ok(await panel.evaluate(e=>e.scrollWidth<=390));}
    // Holiday effects must never reuse the tricolor pseudo-element or detach the hat.
    await page.evaluate(()=>{panel._settings.hidden=true;panel._prefs.appearance.holidayMotion=true;});
    for(const width of [390,1200,1920]){
      await page.setViewportSize({width,height:900});
      for(const layout of ["standard","mini","full"]){
        await page.evaluate(layout=>{panel._mini=layout==="mini";panel._full=layout==="full";panel._applyLayout();},layout);
        for(const [choice,animation] of [["christmas","nl-holiday-snow"],["eve","nl-holiday-spark"],["newyear","nl-holiday-confetti"]]){
          // Set each theme directly to exercise layout without repeatedly opening settings.
          await page.evaluate(choice=>{panel._prefs.appearance.holidayMode=choice;panel._applyAppearance();},choice);
          const effect=await panel.evaluate(e=>{
            const root=e.shadowRoot,header=root.querySelector(".bar"),logo=root.querySelector(".bar-brand img"),hat=root.querySelector(".holiday-hat"),layer=root.querySelector(".holiday-particles"),parts=[...layer.children];
            const h=header.getBoundingClientRect(),l=logo.getBoundingClientRect(),t=hat.getBoundingClientRect(),stripe=getComputedStyle(header,"::after");
            return {position:getComputedStyle(header).position,stripe:{content:stripe.content,height:stripe.height,left:stripe.left,right:stripe.right,bottom:stripe.bottom,animation:stripe.animationName},clip:getComputedStyle(layer).overflow,pointer:getComputedStyle(layer).pointerEvents,hatVisible:getComputedStyle(hat).display!=="none",hatAnchored:t.top>=h.top-1&&t.bottom>l.top&&t.top<l.top&&t.left<l.right&&t.right>l.left,animations:parts.map(p=>getComputedStyle(p).animationName),delays:new Set(parts.map(p=>getComputedStyle(p).animationDelay)).size,overflow:e.scrollWidth>e.clientWidth+1};
          });
          assert.equal(effect.position,"sticky");
          assert.deepEqual(effect.stripe,{content:'""',height:"3px",left:"0px",right:"0px",bottom:"0px",animation:"none"});
          assert.equal(effect.clip,"hidden");assert.equal(effect.pointer,"none");
          assert.equal(effect.hatVisible,choice==="christmas");
          if(choice==="christmas")assert.ok(effect.hatAnchored,`hat overlaps logo within header on ${width}px/${layout}`);
          assert.ok(effect.animations.every(a=>a===animation));assert.ok(effect.delays>5);assert.ok(!effect.overflow);
        }
      }
    }
    await page.emulateMedia({reducedMotion:"reduce"});
    assert.equal(await panel.locator(".holiday-particle").first().evaluate(e=>getComputedStyle(e).animationName),"none");
    await page.emulateMedia({reducedMotion:"no-preference"});
    await page.evaluate(()=>{panel._prefs.appearance.holidayMotion=false;panel._applyAppearance();});
    assert.equal(await panel.locator(".holiday-particle").first().evaluate(e=>getComputedStyle(e).animationName),"none");
    await page.evaluate(()=>{panel._prefs.appearance.holidayMode="auto";panel._full=false;panel._mini=false;panel._applyLayout();panel._applyAppearance();});
    assert.equal(await panel.getAttribute("data-holiday"),null);
    assert.equal(await panel.locator(".holiday-particles").isVisible(),false);
    await page.setViewportSize({width:390,height:900});
    // Standalone cards don't inherit the tabbed layout.
    await page.evaluate(()=>{const card=document.createElement("nl-radio-history-card");card.setConfig({station:"joe"});card.hass=hass;document.body.append(card);});
    assert.equal(await page.locator("nl-radio-history-card").locator(".detail-pane:visible").count(),1);
    assert.match(await page.locator("nl-radio-history-card").locator(".detail-pane:visible").textContent(),/Previous/);
    // Spotify loads the library on entry, without playback or search.
    await page.setViewportSize({width:1200,height:900});
    await page.evaluate(()=>{
      window.spotifyCalls=[];
      // Explicitly select the optional all-playlists view for the existing library tests.
      panel._prefs.musicPlaylistSource="all";panel._save(["musicPlaylistSource"]);
      hass.language="nl";
      hass.entities={"media_player.room":{platform:"music_assistant",config_entry_id:"ma-entry"}};
      hass.states["media_player.room"].attributes.supported_features|=512|131072|1|2|4|8|16|32|4096|16384;
      Object.assign(hass.states["media_player.room"],{state:"playing"});
      Object.assign(hass.states["media_player.room"].attributes,{media_title:"Current music",media_artist:"Current artist",media_album_name:"Current album",media_duration:240,media_position:80,volume_level:.4});
      hass.states["sensor.stream"].attributes.station_color=[255,0,0];
      hass.services.music_assistant={search:{},play_media:{}};
      hass.callWS=async msg=>{
        if(msg.type==="frontend/get_user_data")return {};
        spotifyCalls.push(msg);
        if(msg.type==="nl_radio/spotify_playlist_tracks"&&msg.media_content_id==="library://playlist/7")return {next_offset:null,children:[{title:"First song",media_class:"track",media_content_id:"library://track/42",can_play:true},{title:"Second song",media_class:"track",media_content_id:"library://track/43",can_play:true}]};
        if(msg.type==="media_player/browse_media"){
          if(msg.media_content_id==="playlists")return {children:[{title:"My playlist",media_class:"playlist",media_content_id:"library://playlist/7",can_play:true,can_expand:true}]};
          if(msg.media_content_id==="library://playlist/7")return {children:[{title:"First song",media_class:"track",media_content_id:"library://track/42",can_play:true},{title:"Second song",media_class:"track",media_content_id:"library://track/43",can_play:true}]};
          throw Error("invalid browse");
        }
        return {response:{tracks:[
          {name:"Exact track",uri:"spotify://track/1234567890123456789012",artists:[{name:"Artist"}]},
          {name:"Library track",uri:"library://track/42"},{name:"Other provider",uri:"deezer://track/1234567890123456789012"},
          {name:"Invalid",uri:"spotify://track/not-valid"},
          {name:"Library mapping",uri:"library://track/123",provider_mappings:[{provider_domain:"spotify",item_id:"abcdefghijklmnopqrstuv"}]}
        ]}};
      };
      hass.callService=async(...args)=>spotifyCalls.push(args);
      panel.hass={...hass};
    });
    await panel.getByRole("button",{name:"Spotify",exact:true}).click();
    await panel.locator(".spotify").getByText("My playlist",{exact:true}).waitFor();
    assert.equal(await panel.locator(".music-mode button").first().getAttribute("aria-pressed"),"true");
    assert.equal(await panel.locator(".music-mode button").first().innerText(),"Mijn bibliotheek");
    assert.equal(await page.evaluate(()=>spotifyCalls.length),1);
    assert.equal(await page.evaluate(()=>spotifyCalls[0].media_content_id),"playlists");
    await panel.locator(".music-player-card").getByText("Current music",{exact:true}).waitFor();
    assert.equal(await panel.locator(".music-player-card input[aria-label=Volume]").inputValue(),"40");
    assert.equal(await panel.locator(".music-player-card input[aria-label=Afspeelpositie]").inputValue(),"80");
    const musicColor=await panel.evaluate(e=>e.style.getPropertyValue("--studio-blue"));
    await page.evaluate(()=>{panel._prefs.stationColors=true;hass.states["sensor.stream"].attributes.station_color=[0,0,255];panel.hass={...hass};});
    assert.equal(await panel.evaluate(e=>e.style.getPropertyValue("--studio-blue")),musicColor);
    assert.equal(await page.evaluate(()=>JSON.parse(localStorage.getItem("nl-radio-panel-v1:test")).musicPage),"spotify");

    // Spotify fullscreen uses the existing display and never switches to radio.
    for(const width of [1200,390]){
      await page.setViewportSize({width,height:900});
      await panel.getByRole("button",{name:"Fullscreen",exact:true}).click();
      await panel.getByRole("button",{name:"Sluiten",exact:true}).waitFor();
      assert.equal(await panel.locator(".music-player-card").isVisible(),true);
      assert.equal(await panel.locator(".music-player-actions").isVisible(),false);
      assert.equal(await panel.locator(".music-mode").isVisible(),false);
      assert.equal(await panel.locator(".wrap").isVisible(),false);
      assert.equal(await panel.locator(".music-player-card h3").innerText(),"Current music");
      assert.ok(await panel.evaluate(e=>e.scrollWidth<=e.clientWidth+1));
      await panel.getByRole("button",{name:"Sluiten",exact:true}).click();
      await panel.locator(".music-mode").waitFor();
      assert.equal(await panel.locator(".wrap").isVisible(),false);
    }
    await page.setViewportSize({width:1200,height:900});
    await panel.getByRole("button",{name:"Instellingen",exact:true}).click();
    await panel.getByText("Vormgeving Spotify",{exact:true}).waitFor();
    assert.equal(await panel.locator(".settings-tabs").evaluate(e=>getComputedStyle(e).gridTemplateColumns.split(" ").length),4);
    await page.setViewportSize({width:390,height:900});
    assert.equal(await panel.locator(".settings-tabs").evaluate(e=>getComputedStyle(e).gridTemplateColumns.split(" ").length),2);
    await page.setViewportSize({width:1200,height:900});

    const spotifyRadioPrefs=await page.evaluate(()=>JSON.stringify(panel._prefs.appearance));
    await panel.locator(".appearance input[aria-label='Primaire accentkleur']").fill("#bb55ee");
    assert.equal(await page.evaluate(()=>panel._prefs.musicAppearance.primary),"#bb55ee");
    assert.equal(await page.evaluate(()=>JSON.stringify(panel._prefs.appearance)),spotifyRadioPrefs);
    await panel.getByRole("button",{name:"Dag",exact:true}).click();
    assert.equal(await panel.getAttribute("data-theme"),"day");
    await panel.getByRole("button",{name:"Herstel standaardkleuren",exact:true}).click();
    await panel.getByRole("button",{name:"Volg systeem",exact:true}).click();
    assert.equal(await page.evaluate(()=>panel._prefs.musicAppearance.primary),"#1ed760");
    // Radio's holiday preference is shared; Spotify retains its own base colors.
    const sharedHoliday=panel.getByRole("combobox",{name:"Feestdagenthema"});
    await sharedHoliday.selectOption("christmas");
    assert.equal(await panel.getAttribute("data-holiday"),"christmas");
    assert.equal(await panel.locator(".holiday-hat").isVisible(),true);
    assert.equal(await page.evaluate(()=>panel._prefs.appearance.holidayMode),"christmas");
    await sharedHoliday.selectOption("eve");assert.equal(await panel.getAttribute("data-holiday"),"eve");
    await sharedHoliday.selectOption("newyear");assert.equal(await panel.getAttribute("data-holiday"),"newyear");
    await sharedHoliday.selectOption("normal");assert.equal(await panel.getAttribute("data-holiday"),null);
    await sharedHoliday.selectOption("auto");

    await panel.getByRole("button",{name:"Instellingen",exact:true}).click();
    assert.equal(await page.evaluate(()=>spotifyCalls.length),1,"display changes are read-only");
    await panel.locator(".music-mode").getByRole("button",{name:"Zoeken",exact:true}).click();
    await panel.getByRole("searchbox",{name:"Zoek op nummer, artiest, album of playlist"}).fill("Song");
    await panel.locator(".spotify-form").getByRole("button",{name:"Zoeken",exact:true}).click();
    await panel.locator(".spotify").getByText("Exact track",{exact:true}).waitFor();
    assert.equal(await panel.locator(".spotify .favorite-row").count(),3);
    assert.equal(await panel.locator(".wrap").isVisible(),false);
    assert.equal(await panel.locator(".spotify").getByText("Music Assistant-bibliotheek",{exact:false}).count(),1);
    assert.equal(await panel.locator(".spotify").getByText("Other provider").count(),0);
    assert.equal(await panel.locator(".spotify a").first().getAttribute("href"),"https://open.spotify.com/track/1234567890123456789012");
    await panel.locator(".spotify .favorite-row").first().getByRole("button",{name:"Afspelen",exact:true}).click();
    await panel.locator(".spotify").getByText("Afspeelopdracht verzonden").waitFor();
    const spotify=await page.evaluate(()=>spotifyCalls);
    assert.equal(spotify[1].service_data.config_entry_id,"ma-entry");
    assert.equal(spotify[1].return_response,true);
    assert.deepEqual(spotify[2],["music_assistant","play_media",{entity_id:"media_player.room",media_id:"spotify://track/1234567890123456789012",media_type:"track",enqueue:"replace"}]);
    await panel.getByRole("button",{name:"Mijn bibliotheek",exact:true}).click();
    await panel.locator(".spotify").getByText("My playlist",{exact:true}).waitFor();
    await panel.locator(".music-open-tile .music-artwork").click();
    await panel.locator(".spotify").getByText("First song",{exact:true}).waitFor();
    assert.equal(await panel.locator(".playlist-items .favorite-row").count(),2);
    assert.equal(await page.evaluate(()=>spotifyCalls.length),4);
    const sortTracks=panel.getByRole("combobox",{name:"Sorteer nummers",exact:true}),trackNames=()=>panel.locator(".playlist-items .spotify-info strong").allTextContents();
    assert.equal(await sortTracks.inputValue(),"original");
    assert.deepEqual(await trackNames(),["First song","Second song"]);
    await sortTracks.selectOption("nameDesc");assert.deepEqual(await trackNames(),["Second song","First song"]);
    await sortTracks.selectOption("reverse");assert.deepEqual(await trackNames(),["Second song","First song"]);
    await sortTracks.selectOption("original");assert.deepEqual(await trackNames(),["First song","Second song"]);
    assert.equal(await sortTracks.locator('option[value="added"]').isDisabled(),true);
    assert.equal(await page.evaluate(()=>spotifyCalls.length),4,"sorting must not send commands");

    await panel.locator(".playlist-items .favorite-row").first().getByRole("button",{name:"Afspelen",exact:true}).click();
    await panel.locator(".spotify").getByText("Afspeelopdracht verzonden").waitFor();
    assert.equal(await page.evaluate(()=>spotifyCalls[4][2].media_id),"library://track/42");
    await page.setViewportSize({width:390,height:900});
    assert.ok(await panel.evaluate(e=>e.scrollWidth<=e.clientWidth+1));
    await panel.getByRole("button",{name:"Terug",exact:true}).click();
    await panel.locator(".spotify").getByText("My playlist",{exact:true}).waitFor();
    await panel.locator(".music-player-card").getByRole("button",{name:"Volgend nummer"}).click();
    assert.equal(await page.evaluate(()=>spotifyCalls.at(-1)[1]),"media_next_track");
    // Shuffle uses the server queue, including playlists beyond the displayed page.
    await page.evaluate(()=>{
      hass.services.media_player={shuffle_set:{}};
      hass.states["media_player.room"].attributes.supported_features|=32768;
      hass.states["media_player.room"].attributes.shuffle=false;
      hass.states["media_player.kitchen"]={state:"playing",attributes:{friendly_name:"Keuken",supported_features:32768|512|1|4|8|16|32|4096|16384,volume_level:.3,shuffle:false}};
      hass.entities["media_player.kitchen"]={platform:"music_assistant",config_entry_id:"ma-entry"};
      hass.states["media_player.tv"]={state:"idle",attributes:{friendly_name:"Televisie",supported_features:32768|512}};
      hass.entities["media_player.tv"]={platform:"other"};
      panel.hass={...hass};
      spotifyCalls.length=0;
    });
    const musicPlayer=panel.locator(".music-player-card");
    assert.equal(await musicPlayer.locator(".speaker-picker").count(),0);
    await panel.getByRole("button",{name:"Multiroom",exact:true}).click();
    const spotifyRoute=panel.locator('[data-source="spotify"]');
    assert.equal(await spotifyRoute.getByRole("checkbox",{name:"Televisie"}).count(),0);
    await spotifyRoute.getByRole("checkbox",{name:"Keuken"}).check();
    await panel.getByRole("button",{name:"Spotify",exact:true}).click();
    assert.deepEqual(await page.evaluate(()=>JSON.parse(localStorage.getItem("nl-radio-panel-v1:test")).musicExtraPlayers),["media_player.kitchen"]);
    assert.equal(await page.evaluate(()=>spotifyCalls.length),0,"selection does not automatically play or group");
    await musicPlayer.getByRole("button",{name:"Shuffle",exact:true}).click();
    await page.waitForFunction(()=>spotifyCalls.length===2);
    assert.deepEqual(await page.evaluate(()=>spotifyCalls),["room","kitchen"].map(id=>["media_player","shuffle_set",{entity_id:"media_player."+id,shuffle:true}]));
    await page.evaluate(()=>{for(const id of ["room","kitchen"])hass.states["media_player."+id].attributes.shuffle=true;panel.hass={...hass};});
    assert.equal(await musicPlayer.getByRole("button",{name:"Shuffle",exact:true}).getAttribute("aria-pressed"),"true");
    await musicPlayer.getByRole("button",{name:"Shuffle",exact:true}).click();
    await page.waitForFunction(()=>spotifyCalls.length===4);
    assert.ok(await page.evaluate(()=>spotifyCalls.slice(2).every(c=>c[2].shuffle===false)));
    await panel.locator(".spotify .favorite-row").filter({hasText:"My playlist"}).getByRole("button",{name:"Shuffle afspelen"}).click();
    await panel.locator(".spotify").getByText("Afspeelopdracht verzonden").waitFor();
    assert.deepEqual(await page.evaluate(()=>spotifyCalls.slice(4).filter(c=>c[0]==="music_assistant").map(c=>c[2].entity_id).sort()),["media_player.kitchen","media_player.room"]);
    assert.ok(await page.evaluate(()=>spotifyCalls.slice(4).filter(c=>c[0]==="music_assistant").every(c=>c[2].media_id==="library://playlist/7")));
    await panel.locator(".spotify .favorite-row").filter({hasText:"My playlist"}).getByRole("button",{name:"Openen",exact:true}).click();
    await panel.locator(".music-detail").getByRole("button",{name:"Shuffle afspelen"}).click();
    await panel.locator(".spotify").getByText("Afspeelopdracht verzonden").waitFor();
    await page.evaluate(()=>{hass.states["media_player.room"].attributes.group_members=["media_player.room","media_player.kitchen"];hass.states["media_player.kitchen"].attributes.group_members=["media_player.room","media_player.kitchen"];panel.hass={...hass};spotifyCalls.length=0;});
    await musicPlayer.getByRole("button",{name:"Volgend nummer"}).click();
    await page.waitForFunction(()=>spotifyCalls.length===1);
    assert.deepEqual(await page.evaluate(()=>spotifyCalls[0]),["media_player","media_next_track",{entity_id:"media_player.room"}]);
    await page.evaluate(()=>{hass.states["media_player.kitchen"].state="unavailable";panel.hass={...hass};});
    assert.equal(await panel.locator(".music-detail").getByRole("button",{name:"Shuffle afspelen"}).isDisabled(),true);
    await page.evaluate(()=>{hass.states["media_player.kitchen"].state="playing";panel.hass={...hass};});
    // Large library: same-size tiles, missing art, long names, and scroll retention
    // through pending and completed commands, refresh, and drill-down/back.
    await page.evaluate(()=>{
      const previous=hass.callWS;
      hass.callWS=async msg=>{
        if(msg.type==="media_player/browse_media"&&msg.media_content_id==="playlists")
          return {children:Array.from({length:32},(_,i)=>({title:"Playlist "+i+" — A very long collection title that should not squeeze the text",media_class:"playlist",media_content_id:"library://playlist/"+(100+i),can_play:true,can_expand:true,...(i%2?{thumbnail:"/api/image_proxy/image.cover?token=abc"}:{})}))};
        if(msg.type==="media_player/browse_media"&&msg.media_content_id.startsWith("library://playlist/"))
          return {children:Array.from({length:60},(_,i)=>({title:"Track "+i,media_class:"track",media_content_id:"library://track/"+(100+i),can_play:true}))};
        return previous(msg);
      };
      panel.hass={...hass};
      panel._spotifyModel().detail=[];panel._spotifyModel().libraryLoaded=false;panel._spotifyModel().library=[];
      panel._loadMusicLibrary();
    });
    await panel.locator(".music-tile").last().waitFor();
    assert.equal(await panel.locator(".music-tile").count(),32);
    for(const width of [1200,390]){
      await page.setViewportSize({width,height:900});
      const geometry=await panel.evaluate(e=>{const tiles=[...e.shadowRoot.querySelectorAll(".music-tile")],rect=n=>n.getBoundingClientRect();return {overflow:e.scrollWidth>e.clientWidth+1,infoWidths:tiles.map(n=>rect(n.querySelector(".spotify-info")).width),artWidths:tiles.map(n=>rect(n.querySelector(".music-artwork")).width)};});
      assert.equal(geometry.overflow,false);
      assert.ok(geometry.infoWidths.every(w=>w>=100),"titles retain a usable width");
      assert.ok(geometry.artWidths.every(w=>w>=100),"missing and present art have reserved space");
    }
    const playlistNames=()=>panel.locator(".music-tile .spotify-info strong").allTextContents();
    const beforeOrder=await playlistNames(),beforeOrderCalls=await page.evaluate(()=>spotifyCalls.length);
    await panel.getByRole("button",{name:"Volgorde aanpassen",exact:true}).click();
    const targetName=beforeOrder[5];
    await panel.getByRole("button",{name:"Naar bovenaan: "+targetName,exact:true}).click();
    assert.equal((await playlistNames())[0],targetName);
    await panel.getByRole("button",{name:"Omlaag: "+targetName,exact:true}).click();
    assert.equal((await playlistNames())[1],targetName);
    await panel.getByRole("button",{name:"Omhoog: "+targetName,exact:true}).click();
    assert.equal((await playlistNames())[0],targetName);
    assert.equal(await page.evaluate(()=>spotifyCalls.length),beforeOrderCalls,"ordering must not send playback or browse commands");
    assert.equal(await page.evaluate(()=>JSON.parse(localStorage.getItem("nl-radio-panel-v1:test")).musicPlaylistOrder[0]),"library://playlist/105");
    await panel.getByRole("button",{name:"Klaar",exact:true}).click();
    await page.evaluate(()=>panel._loadMusicLibrary());
    assert.equal((await playlistNames())[0],targetName,"refresh preserves order");
    await panel.getByRole("button",{name:"Volgorde aanpassen",exact:true}).click();
    await panel.getByRole("button",{name:"Oorspronkelijke volgorde",exact:true}).click();
    await panel.getByRole("button",{name:"Klaar",exact:true}).click();
    assert.deepEqual(await playlistNames(),beforeOrder);
    // Provider folders expose imported Spotify playlists under library IDs.
    await page.evaluate(()=>{
      const previous=hass.callWS,folder=(path,title)=>({media_class:"directory",media_content_type:"folder",media_content_id:JSON.stringify([path,title]),title,can_expand:true});
      const provider=folder("spotify--fixture://","Spotify account"),playlists=folder("spotify--fixture://playlists","Playlists");
      hass.callWS=async msg=>{
        if(msg.type==="media_player/browse_media"){
          if(!msg.media_content_id)return {children:[provider,folder("other://","Other provider")]};
          if(msg.media_content_id===provider.media_content_id)return {children:[playlists]};
          if(msg.media_content_id===playlists.media_content_id)return {children:[{title:"Spotify imported",media_class:"playlist",media_content_id:"library://playlist/105",can_play:true,can_expand:true}]};
        }
        return previous(msg);
      };panel.hass={...hass};
    });
    // A user with no saved source opens Spotify-only by default.
    await page.evaluate(()=>{const key="nl-radio-panel-v1:test",prefs=JSON.parse(localStorage.getItem(key));delete prefs.musicPlaylistSource;localStorage.setItem(key,JSON.stringify(prefs));panel.remove();window.panel=document.createElement("nl-radio-panel-v120");panel.hass=hass;document.body.append(panel);});
    await page.waitForFunction(()=>!panel._spotifyModel().busy);
    assert.equal(await panel.getByRole("button",{name:"Alleen Spotify",exact:true}).getAttribute("aria-pressed"),"true");
    assert.deepEqual(await playlistNames(),["Spotify imported"]);
    assert.equal(await panel.locator(".music-tile .spotify-info .muted").textContent(),"Playlist · Spotify");
    await page.evaluate(()=>{panel.remove();window.panel=document.createElement("nl-radio-panel-v120");panel.hass=hass;document.body.append(panel);});
    await page.waitForFunction(()=>!panel._spotifyModel().busy);
    assert.equal(await panel.getByRole("button",{name:"Alleen Spotify",exact:true}).getAttribute("aria-pressed"),"true");
    assert.deepEqual(await playlistNames(),["Spotify imported"]);
    await panel.getByRole("button",{name:"Alle playlists",exact:true}).click();
    await page.waitForFunction(()=>!panel._spotifyModel().busy);
    assert.deepEqual(await playlistNames(),beforeOrder);
    const lateTile=panel.locator(".music-tile").nth(24),latePlay=lateTile.getByRole("button",{name:"Afspelen",exact:true});
    await latePlay.scrollIntoViewIfNeeded();
    const scrollBefore=await panel.evaluate(e=>e.scrollTop);
    assert.ok(scrollBefore>300);
    await latePlay.click();
    await panel.locator(".spotify").getByText("Afspeelopdracht verzonden").waitFor();
    assert.ok(Math.abs((await panel.evaluate(e=>e.scrollTop))-scrollBefore)<15,"playback preserves scroll");
    await page.evaluate(()=>panel._loadMusicLibrary());
    assert.ok(Math.abs((await panel.evaluate(e=>e.scrollTop))-scrollBefore)<15,"refresh preserves scroll");
    const openLate=lateTile.locator(".music-open-tile .spotify-info");await openLate.scrollIntoViewIfNeeded();
    const parentScroll=await panel.evaluate(e=>e.scrollTop),playCount=await page.evaluate(()=>spotifyCalls.filter(c=>Array.isArray(c)&&c[1]==="play_media").length);await openLate.click();
    await panel.locator(".music-track-row").last().waitFor();
    assert.equal(await panel.locator(".music-track-row").count(),50);
    assert.equal(await page.evaluate(()=>spotifyCalls.filter(c=>Array.isArray(c)&&c[1]==="play_media").length),playCount,"opening by title must not start playback");
    const lateTrack=panel.locator(".music-track-row").nth(40).getByRole("button",{name:"Afspelen",exact:true});await lateTrack.scrollIntoViewIfNeeded();
    const trackScroll=await panel.evaluate(e=>e.scrollTop);await lateTrack.click();
    await panel.locator(".spotify").getByText("Afspeelopdracht verzonden").waitFor();
    assert.ok(Math.abs((await panel.evaluate(e=>e.scrollTop))-trackScroll)<15,"track playback preserves scroll");
    // Recreating the complete HA panel must reopen the collection from its ID
    // and recover sorting, not trigger playback. Back still restores parent.
    await panel.getByRole("combobox",{name:"Sorteer nummers",exact:true}).selectOption("reverse");
    const reopenCount=await page.evaluate(()=>spotifyCalls.filter(c=>Array.isArray(c)&&c[1]==="play_media").length);
    await page.evaluate(()=>{panel.remove();window.panel=document.createElement("nl-radio-panel-v120");panel.hass=hass;document.body.append(panel);});
    await page.waitForFunction(()=>panel._spotifyModel().detail.length===1&&!panel._spotifyModel().busy);
    assert.equal(await panel.locator(".music-detail h3").textContent(),beforeOrder[24]);
    assert.equal(await panel.getByRole("combobox",{name:"Sorteer nummers",exact:true}).inputValue(),"reverse");
    assert.equal(await panel.locator(".music-track-row .spotify-info strong").first().textContent(),"Track 59");
    assert.equal(await page.evaluate(()=>spotifyCalls.filter(c=>Array.isArray(c)&&c[1]==="play_media").length),reopenCount);
    await panel.getByRole("button",{name:"Terug",exact:true}).click();
    assert.ok(Math.abs((await panel.evaluate(e=>e.scrollTop))-parentScroll)<15,"back restores collection scroll");
    assert.equal(await page.evaluate(()=>JSON.parse(localStorage.getItem("nl-radio-panel-v1:test")).musicCollection),null);
    await panel.locator(".music-tile").nth(24).locator(".music-open-tile").click();
    await page.waitForFunction(()=>!panel._spotifyModel().busy);
    assert.equal(await panel.getByRole("combobox",{name:"Sorteer nummers",exact:true}).inputValue(),"reverse");
    await page.evaluate(()=>{const original=hass.callService;hass.callService=async(...args)=>{
      if(args[1]==="play_media"&&"shuffle" in args[2])throw Error("Unsupported field");
      return original(...args);
    };panel.hass={...hass};});
    const sortedStart=await page.evaluate(()=>spotifyCalls.filter(c=>Array.isArray(c)&&c[1]==="play_media").length);
    await panel.getByRole("button",{name:"Alles afspelen",exact:true}).click();
    await panel.locator(".spotify").getByText("Afspeelopdracht verzonden").waitFor();
    const sortedBatches=await page.evaluate(start=>spotifyCalls.filter(c=>Array.isArray(c)&&c[1]==="play_media").slice(start).map(c=>c[2].media_id),sortedStart);
    assert.ok(sortedBatches.every(batch=>batch.length<=25));
    assert.equal(sortedBatches.flat()[0],"library://track/159");
    assert.equal(sortedBatches.flat().at(-1),"library://track/100");
    // Simulated slow queue: library and search navigation must remain available
    // both before and after the immediate stop command.
    await page.evaluate(()=>{
      const previous=hass.callService;hass.callService=async(...args)=>{
        const result=await previous(...args);
        if(args[1]==="play_media"&&args[2].enqueue==="replace")await new Promise(resolve=>window.finishQueue=resolve);
        return result;
      };panel.hass={...hass};
    });
    const slowStart=await page.evaluate(()=>spotifyCalls.length);
    await panel.getByRole("button",{name:"Alles afspelen",exact:true}).click();
    await page.waitForFunction(()=>typeof window.finishQueue==="function");
    assert.equal(await panel.locator(".music-mode").getByRole("button",{name:"Mijn bibliotheek",exact:true}).isEnabled(),true);
    assert.equal(await panel.getByRole("button",{name:"Terug",exact:true}).isEnabled(),true);
    await panel.getByRole("button",{name:"Stoppen",exact:true}).click();
    await panel.getByText("Stopopdracht verstuurd; laatste verzoek wordt afgerond…",{exact:true}).waitFor();
    await panel.getByRole("button",{name:"Terug",exact:true}).click();
    assert.equal(await panel.locator(".spotify-filters").getByRole("button",{name:"Album",exact:true}).isEnabled(),true);
    assert.equal(await panel.locator(".music-tile").first().locator(".music-open-tile").isEnabled(),true);
    assert.equal(await panel.locator(".music-tile").first().getByRole("button",{name:"Afspelen",exact:true}).isEnabled(),false);
    await page.evaluate(()=>{window.finishQueue();delete window.finishQueue;});
    await page.waitForFunction(()=>!panel._spotifyModel().playBusy);
    const slowCalls=await page.evaluate(start=>spotifyCalls.slice(start).filter(Array.isArray),slowStart);
    assert.equal(slowCalls.filter(c=>c[1]==="play_media").length,1,"no new batches after stop");
    assert.ok(slowCalls.some(c=>c[1]==="media_stop"));
    assert.equal(await panel.locator(".music-tile").first().getByRole("button",{name:"Afspelen",exact:true}).isEnabled(),true);

    // Category changes must not clamp the viewport to the top when the old
    // tiles disappear while the next request is pending, or for empty results.
    await page.evaluate(()=>{
      const previous=hass.callWS;hass.callWS=async msg=>{
        if(msg.type==="media_player/browse_media"&&msg.media_content_id==="albums"){
          spotifyCalls.push(msg);return new Promise(resolve=>window.finishAlbumBrowse=()=>resolve({children:[]}));
        }return previous(msg);
      };panel.hass={...hass};
      const filters=panel.shadowRoot.querySelector(".spotify-filters");
      panel.scrollTop+=filters.getBoundingClientRect().top-panel.getBoundingClientRect().top-100;
    });
    const categoryScroll=await panel.evaluate(e=>e.scrollTop);
    assert.ok(categoryScroll>100);
    await panel.locator(".spotify-filters").getByRole("button",{name:"Album",exact:true}).click();
    await page.waitForFunction(()=>typeof window.finishAlbumBrowse==="function");
    assert.ok(Math.abs((await panel.evaluate(e=>e.scrollTop))-categoryScroll)<15,"pending category preserves scroll");
    await page.evaluate(()=>{window.finishAlbumBrowse();delete window.finishAlbumBrowse;});
    await page.waitForFunction(()=>!panel._spotifyModel().busy);
    const finalCategory=await panel.evaluate(e=>({scroll:e.scrollTop,max:Math.max(0,e.scrollHeight-e.clientHeight),held:e.shadowRoot.querySelector(".spotify").style.getPropertyValue("--music-min-height"),gap:(()=>{const box=e.shadowRoot.querySelector(".spotify");return box.getBoundingClientRect().bottom-box.lastElementChild.getBoundingClientRect().bottom;})()}));
    assert.equal(finalCategory.held,"0px","temporary height must be released");
    assert.ok(finalCategory.gap<80,"no artificial blank area below short results");
    assert.ok(Math.abs(finalCategory.scroll-Math.min(categoryScroll,finalCategory.max))<15,"empty category clamps to natural scroll range");
    await panel.locator(".spotify-filters").getByRole("button",{name:"Playlist",exact:true}).click();
    await page.waitForFunction(()=>!panel._spotifyModel().busy);
    await page.evaluate(()=>{const previous=hass.callWS;hass.callWS=async msg=>{if(msg.type==="media_player/browse_media"&&msg.media_content_id==="albums"){spotifyCalls.push(msg);return {children:[]};}return previous(msg);};panel.hass={...hass};});

    await panel.locator(".music-mode").getByRole("button",{name:"Zoeken",exact:true}).click();
    await panel.locator(".spotify-filters").getByRole("button",{name:"Album",exact:true}).click();
    await page.waitForFunction(()=>!panel._spotifyModel().busy);
    await page.evaluate(()=>{panel.remove();window.panel=document.createElement("nl-radio-panel-v120");panel.hass=hass;document.body.append(panel);});
    assert.equal(await panel.locator(".music-mode").getByRole("button",{name:"Zoeken",exact:true}).getAttribute("aria-pressed"),"true");
    assert.equal(await panel.locator(".spotify-filters").getByRole("button",{name:"Album",exact:true}).getAttribute("aria-pressed"),"true");
    await panel.locator(".music-mode").getByRole("button",{name:"Mijn bibliotheek",exact:true}).click();
    await page.waitForFunction(()=>!panel._spotifyModel().busy);
    await panel.locator(".spotify-filters").getByRole("button",{name:"Album",exact:true}).click();
    await page.waitForFunction(()=>!panel._spotifyModel().busy);
    await page.evaluate(()=>{panel.remove();window.panel=document.createElement("nl-radio-panel-v120");panel.hass=hass;document.body.append(panel);});
    assert.equal(await panel.locator(".music-mode").getByRole("button",{name:"Mijn bibliotheek",exact:true}).getAttribute("aria-pressed"),"true");
    assert.equal(await panel.locator(".spotify-filters").getByRole("button",{name:"Album",exact:true}).getAttribute("aria-pressed"),"true");
    assert.equal(await page.evaluate(()=>spotifyCalls.at(-1).media_content_id),"albums");
    await panel.getByRole("button",{name:"Radio",exact:true}).click();
    assert.equal(await panel.locator(".wrap").isVisible(),true);
    assert.equal(await page.evaluate(()=>JSON.parse(localStorage.getItem("nl-radio-panel-v1:test")).musicPage),"radio");
    // Mobile playlist chooser: explicit destination, no playback, no horizontal overflow.
    await page.setViewportSize({width:390,height:900});
    await page.evaluate(()=>{
      hass.user={...hass.user,is_admin:true};const previous=hass.callWS;
      hass.callWS=async msg=>{
        if(msg.type==="nl_radio/spotify_editable_playlists"){spotifyCalls.push(msg);return {playlists:[{uri:"library://playlist/7",name:"Mijn playlist"}]};}
        if(msg.type==="nl_radio/spotify_playlist_add_track"){spotifyCalls.push(msg);return {submitted:true};}
        return previous(msg);
      };panel.hass={...hass};
    });
    await panel.getByRole("button",{name:"Spotify",exact:true}).click();
    await panel.locator(".music-mode").getByRole("button",{name:"Zoeken",exact:true}).click();
    await page.evaluate(()=>{const m=panel._spotifyModel();m.results=[{name:"Testnummer",kind:"track",uri:"spotify--abc://track/1234567890123456789012"}];panel._renderSpotify();spotifyCalls.length=0;});
    await panel.getByRole("button",{name:"Toevoegen aan afspeellijst: Testnummer"}).click();
    const picker=panel.locator(".music-playlist-chooser");
    await picker.getByRole("combobox",{name:"Kies een Spotify-afspeellijst"}).selectOption("library://playlist/7");
    assert.ok(await panel.evaluate(e=>e.scrollWidth<=e.clientWidth+1));
    await picker.getByRole("button",{name:"Toevoegen",exact:true}).click();
    await picker.getByText("Toevoegverzoek verzonden.",{exact:false}).waitFor();
    assert.deepEqual(await page.evaluate(()=>spotifyCalls),[
      {type:"nl_radio/spotify_editable_playlists",entity_id:"media_player.room"},
      {type:"nl_radio/spotify_playlist_add_track",entity_id:"media_player.room",playlist_uri:"library://playlist/7",track_uri:"spotify--abc://track/1234567890123456789012"}
    ]);
    await page.evaluate(()=>{delete hass.services.music_assistant;panel.hass={...hass};});
    assert.equal(await panel.getByRole("button",{name:"Spotify",exact:true}).count(),0);
    console.log("Control Center browser test passed: native images, safe text, multi-day guide, track favorites, layout, fullscreen, ten cards, shared selection, timer controls, search, playback, volume and mobile viewport.");
  } finally {await browser.close();}
})().catch(err=>{console.error(err);process.exitCode=1;});
