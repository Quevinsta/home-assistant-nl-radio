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
      const states={};
      for(let i=0;i<94;i++){
        const key="station_"+i;
        states["sensor."+key]={state:"stream",attributes:{station_key:key,station:"Station "+String(i).padStart(2,"0"),brand_name:"AAA",nl_radio_kind:"stream"}};
      }
      states["sensor.veronica"]={state:"stream",attributes:{station_key:"veronica",station:"Radio Veronica",brand_name:"Veronica",nl_radio_kind:"stream"}};
      window.panel=document.createElement("nl-radio-panel-v120b18");
      panel.hass={language:"nl",themes:{darkMode:true},user:{id:"mobile"},states,services:{},callService:async()=>{}};
      document.body.append(panel);
    });
    const panel=page.locator("nl-radio-panel-v120b18");
    const finder=panel.locator(".finder"), search=panel.locator(".search"), list=panel.locator(".station-list"), brand=panel.locator(".brand-filter");
    await panel.getByRole("button",{name:"Zenders",exact:true}).tap();
    assert.equal(await finder.isVisible(),true);
    assert.equal(await search.evaluate(e=>e.getRootNode().activeElement===e),false,"keyboard not opened automatically");
    for(const control of [search,brand]){
      const size=await control.evaluate(e=>({height:e.getBoundingClientRect().height,font:parseFloat(getComputedStyle(e).fontSize)}));
      assert.ok(size.height>=44&&size.font>=16,JSON.stringify(size));
    }
    assert.ok((await list.boundingBox()).height>=240,"enough vertical room for multiple stations");
    await list.evaluate(e=>e.scrollTop=e.scrollHeight);
    await search.fill("Station 0");
    assert.equal(await list.evaluate(e=>e.scrollTop),0,"search begins at first result");
    assert.equal(await panel.locator(".stationpick").count(),10);
    await search.fill("");
    await brand.selectOption("Veronica");
    assert.equal(await panel.locator(".stationpick").count(),1);
    await panel.locator(".station .star").tap();
    await panel.getByRole("button",{name:"Favorieten",exact:true}).tap();
    assert.equal(await panel.locator(".stationpick").count(),1);
    await page.getByRole("button",{name:"Radio Veronica",exact:true}).tap();
    assert.equal(await finder.isVisible(),false);
    assert.match(await panel.locator(".hero").textContent(),/Radio Veronica/);
    await panel.getByRole("button",{name:"Zenders",exact:true}).tap();
    assert.match(await panel.locator(".selected-station").textContent(),/Radio Veronica/);
    console.log("Mobile station picker passed: 95 stations, touch targets, iOS input size, search scroll reset, filters, favorites and selection.");
  } finally {await browser.close();}
})().catch(error=>{console.error(error);process.exitCode=1;});
