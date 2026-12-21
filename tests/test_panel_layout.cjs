/* Dependency-free state/DOM smoke for the responsive panel; real Chromium coverage
 * remains in test_panel.cjs. It deliberately does not pretend to validate CSS geometry. */
const assert=require("node:assert/strict");
const fs=require("node:fs");
const path=require("node:path");
const vm=require("node:vm");
class Node {
  constructor(tag="host") {
    this.tag=tag;this.children=[];this.attributes={};this.style={setProperty(name,value){this[name]=value;}};this.hidden=false;this.dataset={};
    this.className="";this.listeners={};this._text="";
    this.classList={toggle:(name,on)=>{
      const set=new Set(this.className.split(/\s+/).filter(Boolean));
      if(on===undefined)on=!set.has(name);
      if(on)set.add(name);else set.delete(name);this.className=[...set].join(" ");return on;
    },add:(name)=>this.classList.toggle(name,true)};
  }
  set textContent(value){this._text=String(value??"");this.children=[];}
  get textContent(){return this._text+this.children.map(n=>n.textContent).join("");}
  append(...nodes){for(const node of nodes){if(node.parent)node.parent.children=node.parent.children.filter(x=>x!==node);node.parent=this;this.children.push(node);}}
  replaceChildren(...nodes){this.children=[];this._text="";this.append(...nodes);}
  insertBefore(node,reference){this.append(node);if(reference){this.children.pop();this.children.splice(this.children.indexOf(reference),0,node);}}
  querySelector(tag){for(const node of this.children){if(node.tag===tag)return node;const child=node.querySelector(tag);if(child)return child;}return null;}
  setAttribute(name,value){this.attributes[name]=String(value);}
  getAttribute(name){return this.attributes[name]??null;}
  removeAttribute(name){delete this.attributes[name];}
  dispatchEvent(event){this.lastEvent=event;}
  toggleAttribute(name,on){if(on)this.setAttribute(name,"");else delete this.attributes[name];}
  hasAttribute(name){return Object.hasOwn(this.attributes,name);}
  addEventListener(name,fn){this.listeners[name]=fn;}
  attachShadow(){this.shadowRoot=new Node("shadow");return this.shadowRoot;}
  click(){this.listeners.click?.();this.onclick?.();}
}
class Option extends Node {constructor(text,value){super("option");this.textContent=text;this.value=value;}}
const registered=new Map(),storage=new Map();
const context={HTMLElement:Node,Option,document:{createElement:tag=>registered.has(tag)?new(registered.get(tag))():new Node(tag)},customElements:{get:name=>registered.get(name),define:(name,cls)=>registered.set(name,cls)},localStorage:{getItem:key=>storage.get(key),setItem:(key,value)=>storage.set(key,value)},window:{customCards:[],dispatchEvent(){},addEventListener(){},removeEventListener(){}},CustomEvent:class{constructor(type,options){this.type=type;this.detail=options?.detail;}},URL,Intl,Date,console};
vm.runInNewContext(fs.readFileSync(path.resolve(__dirname,"../custom_components/nl_radio/frontend/nl-radio-panel.js"),"utf8"),context);
const keys=["hero","controls","schedule","history","tracks","statistics","diagnostics"];
const station={station_key:"joe",station:"JOE",brand_name:"JOE",programme_supported:true};
const hass={language:"nl",user:{id:"fixture"},services:{nl_radio:{play_station:{}}},states:{
  "sensor.stream":{state:"https://radio.example/stream",attributes:{...station,nl_radio_kind:"stream"}},
  "sensor.now":{state:"Current",attributes:{...station,nl_radio_kind:"now_playing",title:"A track",artist:"Artist",artwork_source:"deezer",artwork_status:"available"}},
  "sensor.listening":{state:"4000",attributes:{nl_radio_kind:"listening",stations:{joe:{seconds:3600,sessions:2},other:{seconds:400,sessions:1},bad:{seconds:-10,sessions:4}}}},
}};
const key="nl-radio-panel-v1:fixture";
storage.set(key,JSON.stringify({favorites:["joe"],tracks:[{title:"Favorite",artist:"Artist"}],station:"joe",player:"media_player.room",order:keys,hidden:[],wide:["hero","controls","statistics","diagnostics"]}));
const panel=new(registered.get("nl-radio-panel-v23"))();
panel.hass=hass;
assert.ok(panel._diagnostics.textContent.includes("Albumhoes: Deezer"));
const visible=()=>keys.filter(k=>!panel._sections[k].hidden);
assert.deepEqual(visible(),["hero","controls","schedule"]);
assert.equal(panel._prefs.wide.length,0,"old default layout migrates to compact player");
assert.equal(panel._prefs.favorites[0],"joe");
assert.equal(panel._prefs.tracks[0].title,"Favorite");
assert.equal(panel._prefs.player,"media_player.room");
assert.equal(panel._detailTabs.hidden,false);
assert.equal(panel.shadowRoot.querySelector("header").querySelector("img").src,"/nl_radio/brand-nl-v15.png","header uses the new cache-independent asset");
// Appearance is stored separately from layout and follows effective HA dark mode.
const stylePanel=new(registered.get("nl-radio-panel-v23"))();
const styleHass={...hass,user:{id:"appearance"},themes:{darkMode:false}};
const styleKey="nl-radio-panel-v1:appearance";
stylePanel.hass=styleHass;
assert.equal(stylePanel.getAttribute("data-theme"),"day");
const dayBG=stylePanel.style["--studio-bg"];
stylePanel.hass={...styleHass,themes:{darkMode:true}};
assert.equal(stylePanel.getAttribute("data-theme"),"night");
assert.notEqual(stylePanel.style["--studio-bg"],dayBG);
stylePanel._settingsButton.click();
function findBy(node,predicate){if(predicate(node))return node;for(const child of node.children){const found=findBy(child,predicate);if(found)return found;}return null;}
const settingButton=label=>findBy(stylePanel._settings,n=>n.tag==="button"&&n.textContent===label);
settingButton("Dag").click();
assert.equal(stylePanel.getAttribute("data-theme"),"day");
stylePanel.hass={...styleHass,themes:{darkMode:true}};
assert.equal(stylePanel.getAttribute("data-theme"),"day","manual mode overrides HA");
const accent=findBy(stylePanel._settings,n=>n.getAttribute("aria-label")==="Primaire accentkleur");
const before=stylePanel.style["--studio-blue"];
accent.value="#e05000";accent.listeners.input();accent.listeners.change();
assert.notEqual(stylePanel.style["--studio-blue"],before);
assert.equal(JSON.parse(storage.get(styleKey)).appearance.primary,"#e05000");
stylePanel.hass={...styleHass,themes:{darkMode:true}};
assert.equal(findBy(stylePanel._settings,n=>n.getAttribute("aria-label")==="Primaire accentkleur"),accent,"polling must not rebuild color picker");
settingButton("Nacht").click();
assert.equal(stylePanel.getAttribute("data-theme"),"night");
stylePanel._full=true;stylePanel._applyLayout();
assert.equal(stylePanel.getAttribute("data-theme"),"night");
stylePanel._full=false;stylePanel._applyLayout();
const restoredStyle=new(registered.get("nl-radio-panel-v23"))();restoredStyle.hass=styleHass;
assert.equal(restoredStyle.getAttribute("data-theme"),"night");
assert.equal(restoredStyle._prefs.appearance.primary,"#e05000");
settingButton("Herstel standaardkleuren").click();
assert.equal(stylePanel._prefs.appearance.primary,"#78b3ff");
assert.equal(stylePanel._prefs.appearance.mode,"night","reset colors preserves selected mode");
settingButton("Volg systeem").click();
stylePanel.hass=styleHass;
assert.equal(stylePanel.getAttribute("data-theme"),"day");
settingButton("Indeling").click();
assert.ok(findBy(stylePanel._settings,n=>n.getAttribute("aria-label")==="Tonen Recent afgespeeld"));
assert.equal(findBy(stylePanel._settings,n=>n.type==="color"),null);
storage.set(styleKey,JSON.stringify({appearance:{mode:"bad",primary:"url(evil)",background:"#fff",secondary:"#FF00AA"}}));
const corrupt=new(registered.get("nl-radio-panel-v23"))();corrupt.hass=styleHass;
assert.equal(corrupt._prefs.appearance.mode,"system");
assert.equal(corrupt._prefs.appearance.primary,"#78b3ff");
assert.equal(corrupt._prefs.appearance.secondary,"#ff00aa");
const media={matches:false,addEventListener(_,fn){this.listener=fn;},removeEventListener(_,fn){if(this.listener===fn)this.listener=null;}};
context.window.matchMedia=()=>media;
const osPanel=new(registered.get("nl-radio-panel-v23"))();
osPanel.hass={...hass,user:{id:"os"}};
osPanel.connectedCallback();
assert.equal(osPanel.getAttribute("data-theme"),"day");
media.matches=true;media.listener();
assert.equal(osPanel.getAttribute("data-theme"),"night");
osPanel.disconnectedCallback();assert.equal(media.listener,null);
delete context.window.matchMedia;
const embedded=new(registered.get("nl-radio-panel-v23"))();
embedded.widget={kind:"now"};embedded.hass=styleHass;
assert.equal(embedded.getAttribute("data-theme"),null);
assert.equal(embedded.style["--studio-bg"],undefined);
const lum=c=>[1,3,5].map(i=>parseInt(c.slice(i,i+2),16)/255).map(v=>v<=.04045?v/12.92:((v+.055)/1.055)**2.4).reduce((a,v,i)=>a+v*[.2126,.7152,.0722][i],0);
const ratio=(a,b)=>(Math.max(lum(a),lum(b))+.05)/(Math.min(lum(a),lum(b))+.05);
for(const mode of ["day","night"])for(const color of ["#ffffff","#000000","#ff0000","#00ff00","#0000ff"]){
  stylePanel._prefs.appearance={mode,background:color,primary:color,secondary:color};stylePanel._applyAppearance();
  const c=x=>stylePanel.style["--studio-"+x];
  assert.ok(ratio(c("text"),c("raised"))>=4.5,mode+" main text contrast "+color);
  assert.ok(ratio(c("muted"),c("raised"))>=4.5,mode+" muted text contrast "+color);
  assert.ok(ratio(c("blue"),c("raised"))>=4.5,mode+" accent contrast "+color);
  assert.ok(ratio(c("red"),c("raised"))>=4.5,mode+" secondary contrast "+color);
  assert.ok(ratio(c("onAction"),c("action"))>=4.5,mode+" action text contrast "+color);
}
const fallback=hass.states["sensor.stream"].attributes;
fallback.station_logo="/nl_radio/brand.png?v=0.1.0-beta.13";
panel.hass=hass;
assert.equal(panel._hero.children[0].src,"/nl_radio/brand-nl-v15.png","old local image URLs resolve to the new brand");
assert.ok(panel._hero.children[0].className.includes("station-art"),"missing artwork marks the native-size logo fallback");
hass.states["sensor.now"].attributes.album_art="https://radio.example/art.jpg";
panel.hass=hass;
assert.ok(!panel._hero.children[0].className.includes("station-art"),"real artwork uses normal album-cover styling");
panel._hero.children[0].listeners.error();
assert.ok(panel._hero.children[0].className.includes("station-art"),"failed artwork gets fallback styling");
assert.equal(panel._hero.children[0].src,"/nl_radio/brand-nl-v15.png");
delete hass.states["sensor.now"].attributes.album_art;
panel.hass=hass;

// The image and now-playing entities can arrive in either order.
const current=hass.states["sensor.now"].attributes;
current.artwork_key="old";
current.album_art="https://radio.example/old.jpg";
hass.states["image.cover"]={state:"old-time",attributes:{...station,nl_radio_kind:"album_image",artwork_key:"old",entity_picture:"/api/image_proxy/image.cover?token=abc"}};
panel.hass=hass;
assert.match(panel._hero.children[0].src,/image_proxy.*v=old-time-old/);
current.title="New track";current.artwork_key="new";
delete current.album_art;
panel.hass=hass;
assert.ok(panel._hero.children[0].className.includes("station-art"),"old proxy is hidden during track switch");
current.album_art="https://radio.example/new.jpg";
panel.hass=hass;
assert.equal(panel._hero.children[0].src,current.album_art);
hass.states["image.cover"].attributes.artwork_key="new";
panel.hass=hass;
assert.match(panel._hero.children[0].src,/image_proxy.*v=old-time-new/);
delete current.artist;
panel.hass=hass;
assert.ok(panel._hero.children[0].className.includes("station-art"),"no current track means no cover");
current.artist="Artist";current.title="A track";
delete current.artwork_key;delete current.album_art;delete hass.states["image.cover"];
panel.hass=hass;

// Each HA update must preserve the compact layout, even before fullscreen was used.
for(let i=0;i<6;i++){
  assert.ok(!panel._sections.hero.className.split(/\s+/).includes("wide"),"hero remains compact on refresh "+i);
  assert.ok(!panel._sections.controls.className.split(/\s+/).includes("wide"),"controls remain compact on refresh "+i);
  panel.hass={...hass,states:{...hass.states}};
}

// Unsupported theme channel has no guide tab even when a stale sensor exists.
hass.states["sensor.theme"]={state:"https://radio.example/theme",attributes:{station_key:"radio_538_hitzone",station:"538 Hitzone",brand_name:"Radio 538",nl_radio_kind:"stream",programme_supported:false}};
hass.states["sensor.theme_programme"]={state:"unknown",attributes:{station_key:"radio_538_hitzone",station:"538 Hitzone",nl_radio_kind:"programme"}};
panel._prefs.station="radio_538_hitzone";panel._save(["station"]);panel.hass=hass;
assert.equal(panel._tabButtons.schedule.hidden,true);
assert.equal(panel._sections.schedule.hidden,true);
assert.deepEqual(visible(),["hero","controls","history"]);
panel._prefs.station="joe";panel._save(["station"]);panel.hass=hass;
assert.equal(panel._tabButtons.schedule.hidden,false,"supported guide stays available even during a source outage");
panel._tabButtons.schedule.click();
assert.deepEqual(visible(),["hero","controls","schedule"]);

panel._tabButtons.history.click();
assert.deepEqual(visible(),["hero","controls","history"]);
panel.hass={...hass,states:{...hass.states}};
assert.deepEqual(visible(),["hero","controls","history"],"HA updates retain active tab");
panel._tabButtons.statistics.click();
assert.match(panel._statistics.textContent,/1 h 6 min/);
assert.match(panel._statistics.textContent,/3Afspeelsessies/);
panel._prefs.hidden=["statistics"];panel._applyLayout();
assert.deepEqual(visible(),["hero","controls","schedule"]);
assert.equal(panel._tabButtons.statistics.hidden,true);
panel._stationToggle.click();assert.equal(panel.hasAttribute("mobile-finder"),true);
panel._stationToggle.click();assert.equal(panel.hasAttribute("mobile-finder"),false);
panel._full=true;panel._applyLayout();assert.deepEqual(visible(),["hero"]);assert.equal(panel._detailTabs.hidden,true);
panel._full=false;panel._applyLayout();assert.deepEqual(visible(),["hero","controls","schedule"]);
panel.widget={kind:"history"};assert.deepEqual(visible(),["history"]);assert.equal(panel._detailTabs.hidden,true);
panel.widget={kind:"stations"};assert.deepEqual(visible(),[]);assert.equal(panel._finder.hidden,false);
panel.widget=null;panel._prefs.hidden=["schedule","history","tracks","statistics","diagnostics"];panel._applyLayout();assert.deepEqual(visible(),["hero","controls"]);assert.equal(panel._detailTabs.hidden,true);
panel.hass={...hass,language:"en"};assert.equal(panel._tabButtons.schedule.textContent.includes("Programme guide"),true);
storage.set(key,JSON.stringify({wide:["hero"],layoutVersion:2}));
const custom=new(registered.get("nl-radio-panel"))();custom.hass=hass;assert.equal(custom._prefs.wide[0],"hero","custom width retained");
for(let i=0;i<4;i++){
  assert.ok(custom._sections.hero.className.split(/\s+/).includes("wide"),"custom wide setting survives refresh");
  assert.ok(!custom._sections.controls.className.split(/\s+/).includes("wide"));
  custom.hass={...hass,states:{...hass.states}};
}
panel._prefs.hidden=["controls"];panel._applyLayout();
assert.ok(panel._sections.hero.className.split(/\s+/).includes("wide"),"single visible primary card fills row");
panel._prefs.hidden=[];panel._applyLayout();
assert.ok(!panel._sections.hero.className.split(/\s+/).includes("wide"),"two visible primary cards restore compact layout");

assert.equal(context.window.customCards.length,10);
// A stale earlier definition must never prevent v18 registration.
const stale = class extends Node {};
const oldRegistry=new Map([["nl-radio-panel",stale],["nl-radio-panel-v15",stale],["nl-radio-panel-v16",stale],["nl-radio-panel-v17",stale],["nl-radio-panel-v20",stale],["nl-radio-panel-v22",stale]]);
vm.runInNewContext(fs.readFileSync(path.resolve(__dirname,"../custom_components/nl_radio/frontend/nl-radio-panel.js"),"utf8"),{
  ...context,customElements:{get:name=>oldRegistry.get(name),define:(name,cls)=>oldRegistry.set(name,cls)},window:{...context.window,customCards:[]}
});
assert.equal(oldRegistry.get("nl-radio-panel"),stale);
assert.notEqual(oldRegistry.get("nl-radio-panel-v23"),undefined);
// Station ranking is shared by the picker, favorites, and card editor.
const orderedRows=[
  ["radio_538","Radio 538","Radio 538",0],["radio_538_dance_department","538 Dance Department","Radio 538",1],
  ["radio_538_hitzone","538 Hitzone","Radio 538",1],
  ["npo_radio1","NPO Radio 1","NPO",0],["npo_radio2","NPO Radio 2","NPO",1],
  ["npo_3fm","NPO 3FM","NPO",2],["npo_klassiek","NPO Klassiek","NPO",3],
  ["npo_radio5","NPO Radio 5","NPO",4],["npo_funx","NPO FunX","NPO",5],["npo_blend","NPO Blend","NPO",6]
];
const orderStates=Object.fromEntries([...orderedRows].reverse().map(([id,name,brand,order])=>["sensor."+id,{state:"https://radio.example/"+id,attributes:{station_key:id,station:name,brand_name:brand,nl_radio_kind:"stream",station_order:order,stream_url:"https://radio.example/"+id}}]));
const orderedPanel=new(registered.get("nl-radio-panel-v23"))();
orderedPanel.hass={...hass,user:{id:"ordering"},states:orderStates};
const expectedOrder=["npo_radio1","npo_radio2","npo_3fm","npo_klassiek","npo_radio5","npo_funx","npo_blend","radio_538","radio_538_dance_department","radio_538_hitzone"];
assert.deepEqual(Array.from(orderedPanel._data.stations,s=>s.key),expectedOrder);
orderedPanel._prefs.favorites=["radio_538_hitzone","radio_538"];orderedPanel._filter=true;orderedPanel._renderList();
assert.deepEqual(orderedPanel._list.children.filter(n=>n.className.startsWith("station")).map(n=>n.children[0].textContent),["Radio 538","538 Hitzone"]);
// Brand and favorite filters compose, and accent-insensitive search works.
orderedPanel._filter=false;orderedPanel._brand="NPO";orderedPanel._query="Radio 2";orderedPanel._renderList();
assert.deepEqual(orderedPanel._list.children.filter(n=>n.className.startsWith("station")).map(n=>n.children[0].textContent),["NPO Radio 2"]);
orderedPanel._brand="Radio 538";orderedPanel._query="";orderedPanel._filter=true;orderedPanel._renderList();
assert.equal(orderedPanel._list.children.filter(n=>n.className.startsWith("station")).length,2);
orderedPanel._brand="Unknown";orderedPanel._renderList();assert.equal(orderedPanel._brand,"");
orderedPanel._filter=false;orderedPanel._query="eEN";orderedPanel._data.stations=[{key:"one",name:"Één",brand:"Test"}];orderedPanel._renderList();assert.equal(orderedPanel._list.children.filter(n=>n.className.startsWith("station")).length,1);
const activePanel=new(registered.get("nl-radio-panel-v23"))();
const activeHass={...hass,user:{id:"active-player"},states:{...orderStates,
  "media_player.room":{state:"playing",attributes:{friendly_name:"Room"}},
  "sensor.listening":{state:"0",attributes:{nl_radio_kind:"listening",active_players:{"media_player.room":{station_key:"radio_538"}}}}
}};
activePanel.hass=activeHass;activePanel._prefs.player="media_player.room";activePanel._render();
assert.equal(activePanel._playingStation.hidden,false);activePanel._playingStation.click();
assert.equal(activePanel._prefs.station,"radio_538");assert.equal(activePanel._playingStation.hidden,true);
activeHass.states["media_player.room"].state="paused";activePanel._prefs.station="npo_radio2";activePanel._render();
assert.equal(activePanel._playingStation.hidden,true);
activePanel.widget={kind:"playback",station:"removed",media_player:"media_player.room"};activePanel.hass=activeHass;
assert.equal(activePanel._player.disabled,true);assert.equal(activePanel._play.disabled,true);
activePanel.widget={kind:"statistics"};assert.equal(activePanel._statistics.hidden,false);
activePanel.widget={kind:"status"};assert.equal(activePanel._diagnostics.hidden,false);
const editor=new(registered.get("nl-radio-widget-editor"))();
editor.setConfig({type:"custom:nl-radio-playback-card",station:"radio_538"});editor.hass=activeHass;
assert.equal(editor.shadowRoot.children.filter(n=>n.tag==="label").length,2);
assert.equal(editor.shadowRoot.querySelector("select").value,"radio_538");
// Execute the real collection function used by the legacy Lovelace card and
// its editor in the isolated test context, without requiring Chromium.
const cardCode=fs.readFileSync(path.resolve(__dirname,"../custom_components/nl_radio/frontend/nl-radio-card.js"),"utf8");
vm.runInNewContext(cardCode.replace("  class NLRadioCard extends HTMLElement", "  globalThis.testRadioData=radioData;globalThis.testTrackArtwork=trackArtwork;\n  class NLRadioCard extends HTMLElement"),context);
assert.deepEqual(Array.from(context.testRadioData(orderStates).streams,s=>s.id),expectedOrder);

const oldImage={state:"old",attributes:{artwork_key:"old",entity_picture:"/api/image_proxy/image.cover?token=abc"}};
assert.equal(context.testTrackArtwork({artist:"America",title:"A Horse With No Name",artwork_key:"new"},oldImage),"");
assert.equal(context.testTrackArtwork({artist:"America",title:"A Horse With No Name",artwork_key:"new",album_art:"https://radio.example/correct.jpg"},oldImage),"https://radio.example/correct.jpg");
assert.match(context.testTrackArtwork({artist:"America",title:"A Horse With No Name",artwork_key:"old"},oldImage),/image_proxy/);
assert.equal(context.testTrackArtwork({artwork_key:"old"},oldImage),"");
const cardStates={...orderStates,"image.logo":{state:"ok",attributes:{station_key:"radio_538",station:"Radio 538",nl_radio_kind:"station_logo",entity_picture:"/api/image_proxy/image.logo?token=abc"}}};
assert.equal(context.testRadioData(cardStates).streams.find(s=>s.id==="radio_538").logo,"/api/image_proxy/image.logo?token=abc");
const legacyCard=new(registered.get("nl-radio-card"))();
legacyCard.setConfig({station:"radio_538",compact:true,show_artwork:false,show_programme:false,show_controls:false,history_limit:0});
legacyCard.hass={...hass,states:cardStates};
assert.equal(legacyCard.hasAttribute("compact"),true);
assert.equal(legacyCard._cover.hidden,true);assert.equal(legacyCard._programmeSection.hidden,true);
assert.equal(legacyCard._playerField.hidden,true);assert.equal(legacyCard._buttons.hidden,true);assert.equal(legacyCard._historySection.hidden,true);
legacyCard.setConfig({station:"radio_538"});
assert.equal(legacyCard.hasAttribute("compact"),false);assert.equal(legacyCard._cover.hidden,false);assert.equal(legacyCard._buttons.hidden,false);
assert.throws(()=>legacyCard.setConfig({compact:"yes"}),/boolean/);
const legacyEditor=new(registered.get("nl-radio-card-editor"))();
legacyEditor.setConfig({type:"custom:nl-radio-card"});legacyEditor.hass={...hass,states:cardStates};
const compactCheck=findBy(legacyEditor.shadowRoot,n=>n.type==="checkbox");
compactCheck.checked=true;compactCheck.listeners.change();
assert.equal(legacyEditor.lastEvent.detail.config.compact,true);
const widgetSelect=editor.shadowRoot.querySelector("select");widgetSelect.value="";widgetSelect.listeners.change();assert.equal(editor.lastEvent.detail.config.station,undefined);


(async()=>{
  const shadowRoot={fullscreenElement:null};
  panel.getRootNode=()=>shadowRoot;
  let exits=0;
  context.document.exitFullscreen=async()=>{exits++;shadowRoot.fullscreenElement=null;context.document.fullscreenElement=null;};
  // Native request resolves but the document retargets the owner to HA,
  // and even the panel's own (slotted) root does not expose it.
  panel.requestFullscreen=async()=>{context.document.fullscreenElement={tag:"home-assistant"};};
  await panel._toggleFull();
  assert.equal(panel._nativeFull,true);
  await panel._leaveFull();
  assert.equal(exits,1,"native fullscreen exits even when both roots retarget the element");
  assert.equal(panel.hasAttribute("full"),false);
  panel._full=true;panel._applyLayout();context.document.fullscreenElement={tag:"unrelated"};
  await panel._leaveFull();
  assert.equal(exits,1,"CSS-only fallback doesn't exit an unrelated fullscreen");
  assert.equal(panel.hasAttribute("full"),false);
  context.document.fullscreenElement=null;
  await panel._toggleFull();
  context.document.exitFullscreen=async()=>{throw new Error("temporarily denied");};
  await panel._leaveFull();
  assert.equal(panel.hasAttribute("full"),true,"failed native exit keeps close button available");
  context.document.exitFullscreen=async()=>{context.document.fullscreenElement=null;};
  await panel._leaveFull();
  assert.equal(panel.hasAttribute("full"),false);
  console.log("Panel state tests passed: legacy prefs migration, one active detail, HA refresh, listening totals, hidden tabs, fullscreen, stale registration, mobile picker, embedded cards, translations.");
})().catch(err=>{console.error(err);process.exitCode=1;});
