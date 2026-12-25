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
      window.panel=document.createElement("nl-radio-panel-v120b16");panel.hass=hass;document.body.append(panel);
    });
    const panel=page.locator("nl-radio-panel-v120b16");
    await panel.getByRole("button",{name:"Multiroom",exact:true}).tap();
    const a=panel.locator('[data-player="media_player.a"]'),b=panel.locator('[data-player="media_player.b"]');
    assert.equal(await a.isVisible(),true);assert.equal(await b.isVisible(),true);
    const ab=await a.boundingBox(),bb=await b.boundingBox();
    assert.ok(bb.y>=ab.y+ab.height-1,"mobile cards stack vertically");
    assert.ok(ab.x>=0&&ab.x+ab.width<=390+1,"card fits mobile viewport");
    await a.locator("select").selectOption("joe");
    assert.equal(await page.evaluate(()=>calls.length),0);
    await a.locator('[data-action="station"]').tap();
    assert.deepEqual(await page.evaluate(()=>calls.splice(0)),[["nl_radio","play_station",{station:"joe",media_player:"media_player.a"}]]);
    await a.getByRole("checkbox").check();await b.getByRole("checkbox").check();
    const toolbar=panel.locator(".multi-toolbar");
    await toolbar.locator("select").selectOption("veronica");
    await toolbar.locator('[data-action="station"]').tap();
    assert.deepEqual((await page.evaluate(()=>calls.splice(0))).map(x=>x[2].media_player).sort(),["media_player.a","media_player.b"]);
    await toolbar.locator('[data-action="media_stop"]').tap();
    assert.deepEqual((await page.evaluate(()=>calls.splice(0))).map(x=>x[2].entity_id).sort(),["media_player.a","media_player.b"]);
    await page.evaluate(()=>{panel.remove();window.panel=document.createElement("nl-radio-panel-v120b16");panel.hass=hass;document.body.append(panel);});
    assert.equal(await a.isVisible(),true,"remember Multiroom page");
    assert.equal(await page.evaluate(()=>calls.length),0,"restoration never starts playback");
    console.log("Multiroom browser test passed: mobile layout, individual and shared commands, page persistence.");
  }finally{await browser.close();}
})().catch(error=>{console.error(error);process.exitCode=1;});
