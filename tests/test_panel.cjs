const assert=require("node:assert/strict");
const {chromium}=require("playwright");
const path=require("node:path");
(async()=>{
  const browser=await chromium.launch({headless:true,...(process.env.CHROMIUM_PATH?{executablePath:process.env.CHROMIUM_PATH}:{}),args:["--no-sandbox"]});
  try {
    const page=await browser.newPage({viewport:{width:1200,height:900}});
    await page.route("https://nlradio.test/**",r=>r.fulfill({contentType:"text/html",body:"<html><body></body></html>"}));
    await page.route("https://nlradio.test/api/image_proxy/**",r=>r.fulfill({contentType:"image/png",body:Buffer.from("iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+a0yQAAAAASUVORK5CYII=","base64")}));
    await page.goto("https://nlradio.test/");
    await page.addScriptTag({path:path.resolve(__dirname,"../custom_components/nl_radio/frontend/nl-radio-panel.js")});
    await page.evaluate(()=>{
      window.calls=[];
      window.hass={language:"nl",user:{id:"test"},services:{nl_radio:{play_station:{}}},callService:async(...a)=>calls.push(a),states:{
        "sensor.stream":{state:"stream",attributes:{station_key:"joe",station:"JOE",brand_name:"JOE",nl_radio_kind:"stream"}},
        "sensor.stream2":{state:"stream",attributes:{station_key:"regional_utrecht",station:"Radio M Utrecht",brand_name:"Regionaal",nl_radio_kind:"stream",metadata_supported:false}},
        "sensor.now":{state:"track",attributes:{station_key:"joe",station:"JOE",nl_radio_kind:"now_playing",title:"<img src=x>",artist:"Artist",album_art:"javascript:alert(1)"}},
        "image.cover":{state:"2026-12-18T18:00:00Z",attributes:{station_key:"joe",station:"JOE",nl_radio_kind:"album_image",entity_picture:"/api/image_proxy/image.cover?token=abc"}},
        "sensor.programme":{state:"Show",attributes:{station_key:"joe",station:"JOE",nl_radio_kind:"programme",programme:"Show",presenters:["DJ"],next_programme:"Next",next_presenters:["Next DJ"],day_schedule:[{programme:"Show",presenters:["DJ"],start:"2026-12-18T16:00:00Z",end:"2026-12-18T19:00:00Z"}]}},
        "sensor.history":{state:"1",attributes:{station_key:"joe",station:"JOE",nl_radio_kind:"history",tracks:[{title:"Previous",artist:"Artist",started_at:"2026-12-18T17:00:00Z"}]}},
        "media_player.room":{state:"playing",attributes:{friendly_name:"Woonkamer",supported_features:20493,volume_level:.4,is_volume_muted:false}}
      }};
      window.panel=document.createElement("nl-radio-panel");panel.hass=hass;document.body.append(panel);
    });
    const panel=page.locator("nl-radio-panel");
    assert.equal(await panel.locator(".title").textContent(),"<img src=x>");
    assert.equal(await panel.locator(".title img").count(),0);
    const cover=panel.locator(".cover");
    const original=await cover.getAttribute("src");
    assert.match(original,/\/api\/image_proxy\/image.cover\?token=abc&v=/);
    await page.evaluate(()=>{hass.states["image.cover"].state="2026-12-18T18:01:00Z";panel.hass=hass;});
    assert.notEqual(await cover.getAttribute("src"),original);
    assert.match(await panel.locator(".program").textContent(),/Next DJ/);
    assert.match(await panel.locator(".twocol").textContent(),/Previous/);
    await panel.locator(".star").first().click();
    await panel.getByRole("button",{name:"Favorieten",exact:true}).click();
    assert.equal(await panel.locator(".station").count(),1);
    await page.evaluate(()=>{panel.remove();window.panel=document.createElement("nl-radio-panel");panel.hass=hass;document.body.append(panel);});
    await panel.getByRole("button",{name:"Favorieten",exact:true}).click();
    assert.equal(await panel.locator(".station").count(),1);
    await panel.locator("select").selectOption("media_player.room");
    await panel.getByRole("button",{name:"Afspelen",exact:true}).click();
    await panel.getByRole("button",{name:"Pauzeren",exact:true}).click();
    await panel.getByRole("button",{name:"Stoppen",exact:true}).click();
    await panel.locator("input[type=range]").evaluate(e=>{e.value="55";e.dispatchEvent(new Event("change"))});
    assert.deepEqual((await page.evaluate(()=>calls)).map(x=>x[1]),["play_station","media_pause","media_stop","volume_set"]);
    await panel.getByRole("button",{name:"Alle zenders",exact:true}).click();
    await panel.locator("input[type=search]").fill("Utrecht");
    await panel.locator(".stationpick").click();
    assert.match(await panel.locator(".title").textContent(),/alleen een audiostream/);
    assert.equal(await panel.locator(".station").count(),1);
    await page.setViewportSize({width:390,height:844});
    assert.ok(await panel.evaluate(e=>e.scrollWidth<=390));
    console.log("Control Center browser test passed: image state, safe text, schedules, history, favorites, search, playback, volume and mobile viewport.");
  } finally {await browser.close();}
})().catch(err=>{console.error(err);process.exitCode=1;});
