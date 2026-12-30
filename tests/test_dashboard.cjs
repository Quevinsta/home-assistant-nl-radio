/* Browser fixture for the bundled dashboard card (no Home Assistant required).
 * Run: npm install --no-save playwright && npx playwright install chromium
 * node tests/test_dashboard.cjs
 */
const assert = require("node:assert/strict");
const { chromium } = require("playwright");
const path = require("node:path");
(async () => {
  const browser = await chromium.launch({headless:true,
    ...(process.env.CHROMIUM_PATH ? {executablePath:process.env.CHROMIUM_PATH} : {}),args:["--no-sandbox"]});
  try {
    const page = await browser.newPage({viewport:{width:400,height:900}});
    await page.setContent('<style>body{background:#101820;color:white;--primary-text-color:#fff;--secondary-text-color:#adb8c0;--secondary-background-color:#202b36;--divider-color:#38434d;--primary-color:#148bc2} ha-card{display:block;background:#182330;border-radius:12px}</style>');
    await page.addScriptTag({path:path.resolve(__dirname,"../custom_components/nl_radio/frontend/nl-radio-card.js")});
    await page.evaluate(()=>{
      window.calls=[]; window.reject=false;
      window.states={
        "sensor.renamed_stream":{state:"https://example.test/stream",attributes:{station_key:"joe",station:"JOE",brand_name:"JOE",nl_radio_kind:"stream",stream_url:"https://example.test/stream"}},
        "sensor.other_stream":{state:"https://example.test/other",attributes:{station_key:"kink",station:"KINK",brand_name:"KINK",nl_radio_kind:"stream",stream_url:"https://example.test/other"}},
        "sensor.removed_stream":{state:"unavailable",attributes:{station_key:"removed",station:"Removed",nl_radio_kind:"stream",stream_url:"https://example.test/removed"}},
        "sensor.renamed_now":{state:"Track",attributes:{station_key:"joe",station:"JOE",nl_radio_kind:"now_playing",title:"<img src=x onerror=alert(1)>",artist:"Artist",album_art:"javascript:alert(1)"}},
        "sensor.renamed_programme":{state:"Morning show",attributes:{station_key:"joe",station:"JOE",nl_radio_kind:"programme",programme:"Morning show",presenters:["DJ One","DJ Two"],next_programme:"Afternoon show",next_started_at:"2026-12-15T12:00:00Z"}},
        "sensor.renamed_history":{state:"2",attributes:{station_key:"joe",station:"JOE",nl_radio_kind:"history",tracks:[{title:"Track A",artist:"Artist A",started_at:"2026-12-15T12:01:00Z"},{title:"Track B",artist:"Artist B",started_at:"2026-12-15T11:57:00Z"}]}},
        "media_player.room":{state:"idle",attributes:{friendly_name:"Woonkamer"}},
        "media_player.offline":{state:"unavailable",attributes:{friendly_name:"Offline"}},
      };
      window.hass={language:"nl",states:window.states,services:{nl_radio:{play_station:{}},media_player:{media_stop:{}}},
        callService:async(...args)=>{window.calls.push(args);if(window.reject)throw Error("test");}};
      window.card=document.createElement("nl-radio-card");card.setConfig({station:"joe",media_player:"media_player.room",history_limit:1});card.hass=hass;document.body.append(card);
    });
    const check = (selector,expected) => page.locator("nl-radio-card").locator(selector).textContent().then(x=>assert.equal(x,expected));
    await check(".song","<img src=x onerror=alert(1)>");
    await check(".programme-title","Morning show");
    await check(".programme-dj","DJ One, DJ Two");
    assert.match(await page.locator("nl-radio-card .programme-next").textContent(),/Afternoon show/);
    assert.equal(await page.locator("nl-radio-card .song img").count(),0);
    assert.equal(await page.locator("nl-radio-card .cover img").getAttribute("src"),null);
    assert.equal(await page.locator("nl-radio-card .row").count(),1);
    assert.equal(await page.locator("nl-radio-card optgroup").count(),2);
    assert.equal(await page.locator("nl-radio-card option[value=removed]").count(),0);
    assert.equal(await page.locator("nl-radio-card option[value='media_player.offline']").count(),0);
    await page.locator("nl-radio-card .play").click();
    await page.locator("nl-radio-card .stop").click();
    assert.deepEqual(await page.evaluate(()=>calls),[["nl_radio","play_station",{station:"joe",media_player:"media_player.room"}],["media_player","media_stop",{entity_id:"media_player.room"}]]);
    for(const [kind,nl] of [["news","Nieuws"],["advertising","Reclame"],["jingle","Jingle"],[null,"Radioprogramma"]]){
      await page.evaluate(kind=>{const n=states["sensor.renamed_now"];n.state="unknown";n.attributes.broadcast_kind=kind;card.hass={...hass};},kind);
      await check(".song",nl);
    }
    await page.evaluate(()=>{states["sensor.renamed_now"].state="unavailable";card.hass={...hass};});
    await check(".song","Niet beschikbaar");
    await check(".programme-title","Morning show");
    assert.equal(await page.locator("nl-radio-card .row").count(),1);
    assert.equal(await page.locator("nl-radio-card .play").isEnabled(),true);
    await page.evaluate(()=>{window.reject=true;});
    await page.locator("nl-radio-card .play").click();
    await check(".error","Bediening mislukt. Controleer de mediaspeler.");
    await page.locator("nl-radio-card select").first().selectOption("kink");
    assert.equal(await page.locator("nl-radio-card .history .row").count(),0);
    assert.equal(await page.locator("nl-radio-card .programme").isVisible(),false);
    await page.evaluate(()=>{card.hass={...hass,language:"en"};});
    await check(".song","Unavailable");
    assert.equal(await page.locator("nl-radio-card select").first().inputValue(),"kink");
    await page.evaluate(()=>{card.setConfig({station:"joe",history_limit:0});card.hass=hass;});
    assert.equal(await page.locator("nl-radio-card .history").isVisible(),false);
    assert.equal(await page.locator("nl-radio-card .play").isEnabled(),false);
    await page.evaluate(()=>{
      const editor=customElements.get("nl-radio-card").getConfigElement();
      editor.setConfig({type:"custom:nl-radio-card"});editor.hass=hass;
      editor.addEventListener("config-changed",e=>window.edited=e.detail.config);
      document.body.append(editor);
    });
    await page.locator("nl-radio-card-editor select").first().selectOption("kink");
    assert.equal(await page.evaluate(()=>edited.station),"kink");
    await page.locator("nl-radio-card-editor select").nth(1).selectOption("media_player.room");
    assert.equal(await page.evaluate(()=>edited.media_player),"media_player.room");
    assert.equal(await page.evaluate(()=>edited.station),"kink");
    await page.evaluate(()=>{card.setConfig({station:"joe",compact:true,show_artwork:false,show_programme:false,show_controls:false,history_limit:0});card.style.width="230px";card.hass=hass;});
    assert.equal(await page.locator("nl-radio-card .cover").isVisible(),false);
    assert.equal(await page.locator("nl-radio-card .programme").isVisible(),false);
    assert.equal(await page.locator("nl-radio-card .buttons").isVisible(),false);
    assert.equal(await page.locator("nl-radio-card").evaluate(e=>e.hasAttribute("compact")),true);
    const width=await page.locator("nl-radio-card").evaluate(el=>el.scrollWidth);
    assert.ok(width<=400);
    await page.evaluate(()=>{window.reject=false;card.setConfig({station:"joe",show_controls:false,play_on_select:true,hide_single_player:true});card.hass=hass;window.beforeAuto=calls.length;});
    assert.equal(await page.locator("nl-radio-card .buttons").isVisible(),false);
    assert.equal(await page.locator("nl-radio-card select").nth(1).isVisible(),false);
    assert.equal(await page.evaluate(()=>calls.length),await page.evaluate(()=>beforeAuto));
    await page.locator("nl-radio-card select").first().selectOption("kink");
    await page.waitForFunction(()=>calls.length===beforeAuto+1);
    assert.deepEqual(await page.evaluate(()=>calls.at(-1)),["nl_radio","play_station",{station:"kink",media_player:"media_player.room"}]);
    console.log("Dashboard browser test passed: grouped stations, renamed entities, escaped metadata, safe artwork, actions, failures, outage, history, translations, editor and mobile layout.");
  } finally {await browser.close();}
})().catch(err=>{console.error(err);process.exitCode=1;});
