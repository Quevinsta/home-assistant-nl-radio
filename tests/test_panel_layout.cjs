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
const clockDate=iso=>class extends Date{constructor(...a){super(...(a.length?a:[iso]));}static now(){return new Date(iso).getTime();}};
const context={HTMLElement:Node,Option,document:{createElement:tag=>registered.has(tag)?new(registered.get(tag))():new Node(tag)},customElements:{get:name=>registered.get(name),define:(name,cls)=>registered.set(name,cls)},localStorage:{getItem:key=>storage.get(key),setItem:(key,value)=>storage.set(key,value)},window:{customCards:[],dispatchEvent(){},addEventListener(){},removeEventListener(){}},CustomEvent:class{constructor(type,options){this.type=type;this.detail=options?.detail;}},URL,Intl,Date:clockDate("2026-12-21T12:00:00Z"),console};
vm.runInNewContext(fs.readFileSync(path.resolve(__dirname,"../custom_components/nl_radio/frontend/nl-radio-panel.js"),"utf8"),context);
const keys=["hero","controls","schedule","history","tracks","statistics","diagnostics"];
const station={station_key:"joe",station:"JOE",brand_name:"JOE",programme_supported:true};
const hass={language:"nl",user:{id:"fixture"},services:{nl_radio:{play_station:{}}},states:{
  "sensor.stream":{state:"https://radio.example/stream",attributes:{...station,nl_radio_kind:"stream"}},
  "sensor.now":{state:"Current",attributes:{...station,nl_radio_kind:"now_playing",title:"A track",artist:"Artist",artwork_source:"deezer",artwork_status:"available"}},
  "sensor.listening":{state:"4000",attributes:{nl_radio_kind:"listening",stations:{joe:{seconds:3600,sessions:2},other:{seconds:400,sessions:1},bad:{seconds:-10,sessions:4}}}},
}};
// Support links never navigate automatically and do not appear in widgets or fullscreen.
const supportPanel=new(registered.get("nl-radio-panel-v123"))();
supportPanel.hass={...hass,user:{id:"support-fixture"}};
for(const link of [supportPanel._kofiIcon,supportPanel._kofiButton]){
  assert.equal(link.getAttribute("href"),"https://ko-fi.com/quevinsta");
  assert.equal(link.getAttribute("target"),"_blank");
  assert.equal(link.getAttribute("rel"),"noopener noreferrer");
  assert.equal(link.getAttribute("aria-label"),"Steun Quevinsta via Ko-fi");
  assert.equal(link.hidden,false);
}
supportPanel._full=true;supportPanel._applyLayout();
assert.equal(supportPanel._kofiIcon.hidden,true);assert.equal(supportPanel._kofiFooter.hidden,true);
supportPanel._full=false;supportPanel._applyLayout();
assert.equal(supportPanel._kofiIcon.hidden,false);assert.equal(supportPanel._kofiFooter.hidden,false);
supportPanel._mini=true;supportPanel._applyLayout();assert.equal(supportPanel._kofiFooter.hidden,true);
supportPanel._mini=false;supportPanel.hass={...hass,user:{id:"support-fixture"},language:"en"};
assert.equal(supportPanel._kofiButton.getAttribute("aria-label"),"Support Quevinsta on Ko-fi");
supportPanel.widget={kind:"now"};assert.equal(supportPanel._kofiIcon.hidden,true);assert.equal(supportPanel._kofiFooter.hidden,true);
// Verify volume steppers without a browser: exact service values, limits and settings.
const stepPanel=new(registered.get("nl-radio-panel-v121"))();
stepPanel.hass=hass;
let steps=[];
const stepSlider=new Node("input");stepSlider.value="20";stepSlider.disabled=false;
const stepRow=stepPanel._buildVolumeButtons(stepSlider,v=>steps.push(v));
stepPanel._syncVolumeButtons(stepSlider);
assert.equal(stepRow.hidden,true);
assert.equal(stepSlider.hidden,false);
stepPanel._prefs.volumeButtons=true;stepPanel._save(["volumeButtons"]);
stepPanel._syncVolumeButtons(stepSlider);
assert.equal(stepSlider.hidden,true);
assert.equal(stepRow.hidden,false);
stepSlider._stepper.up.click();stepSlider._stepper.down.click();
assert.deepEqual(steps,[21,20]);
stepSlider.value="100";stepPanel._syncVolumeButtons(stepSlider);
assert.equal(stepSlider._stepper.up.disabled,true);
stepSlider._stepper.up.click();assert.deepEqual(steps,[21,20]);
stepSlider.value="0";stepPanel._syncVolumeButtons(stepSlider);
assert.equal(stepSlider._stepper.down.disabled,true);
stepSlider._stepper.down.click();assert.deepEqual(steps,[21,20]);
const reopenedStepper=new(registered.get("nl-radio-panel-v121"))();reopenedStepper.hass=hass;
assert.equal(reopenedStepper._prefs.volumeButtons,true);
stepPanel._prefs.volumeButtons=false;stepPanel._save(["volumeButtons"]);
stepPanel._syncVolumeButtons(stepSlider);
assert.equal(stepRow.hidden,true);assert.equal(stepSlider.hidden,false);
// Only volume changes should bypass the full render; real metadata and other
// player changes must still use the standard update path.
const volumeState={...hass,user:{id:"volume-only"},states:{...hass.states,"media_player.volume":{state:"idle",attributes:{friendly_name:"Speaker",supported_features:4,volume_level:.4}}}};
storage.set("nl-radio-panel-v1:volume-only",JSON.stringify({player:"media_player.volume",volumeButtons:true}));
assert.ok(registered.get("nl-radio-panel-v122"),"previous panel tag remains compatible");
const volumePanel=new(registered.get("nl-radio-panel-v123"))();volumePanel.hass=volumeState;
let fullRenders=0;const originalRender=volumePanel._render.bind(volumePanel);
volumePanel._render=()=>{fullRenders++;originalRender();};
const withLevel={...volumeState,states:{...volumeState.states,"media_player.volume":{...volumeState.states["media_player.volume"],attributes:{...volumeState.states["media_player.volume"].attributes,volume_level:.41}}}};
volumePanel.hass=withLevel;
assert.equal(fullRenders,0,"volume-only state changes do not run the full renderer");
assert.equal(Number(volumePanel._volume.value),41);
assert.equal(volumePanel._volumeValue.textContent,"41%");
volumePanel.hass={...withLevel,states:{...withLevel.states,"media_player.volume":{...withLevel.states["media_player.volume"],state:"playing"}}};
assert.equal(fullRenders,1,"playback state changes still render");
const key="nl-radio-panel-v1:fixture";
storage.set(key,JSON.stringify({favorites:["joe"],tracks:[{title:"Favorite",artist:"Artist"}],station:"joe",player:"media_player.room",order:keys,hidden:[],wide:["hero","controls","statistics","diagnostics"]}));
const panel=new(registered.get("nl-radio-panel-v120"))();
const installedVersion=JSON.parse(fs.readFileSync(path.resolve(__dirname,"../custom_components/nl_radio/manifest.json"),"utf8")).version;
panel.panel={config:{version:installedVersion}};
panel.hass=hass;
assert.equal(panel._versionLabel.textContent,"v"+installedVersion);
assert.equal(panel._versionLabel.hidden,false);
panel.panel={config:{version:"1.0.0"}};
assert.equal(panel._versionLabel.textContent,"v1.0.0","version reacts to panel config updates");
panel.panel={};
assert.equal(panel._versionLabel.hidden,true,"no invented version if config is absent");
panel.panel={config:{version:installedVersion}};
assert.ok(panel._diagnostics.textContent.includes("Albumhoes: Deezer"));
assert.equal(panel._brandSelect.children[0].textContent,"Alle stations");
const visible=()=>keys.filter(k=>!panel._sections[k].hidden);
assert.deepEqual(visible(),["hero","controls","schedule"]);
assert.equal(panel._prefs.wide.length,0,"old default layout migrates to compact player");
assert.equal(panel._prefs.favorites[0],"joe");
assert.equal(panel._prefs.tracks[0].title,"Favorite");
assert.equal(panel._prefs.player,"media_player.room");
assert.equal(panel._detailTabs.hidden,false);
assert.equal(panel.shadowRoot.querySelector("header").querySelector("img").src,"/nl_radio/brand-nl-v15.png","header uses the new cache-independent asset");
// Appearance is stored separately from layout and follows effective HA dark mode.
const stylePanel=new(registered.get("nl-radio-panel-v120"))();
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
const restoredStyle=new(registered.get("nl-radio-panel-v120"))();restoredStyle.hass=styleHass;
assert.equal(restoredStyle.getAttribute("data-theme"),"night");
assert.equal(restoredStyle._prefs.appearance.primary,"#e05000");
settingButton("Herstel standaardkleuren").click();
assert.equal(stylePanel._prefs.appearance.primary,"#78b3ff");
assert.equal(stylePanel._prefs.appearance.mode,"night","reset colors preserves selected mode");
settingButton("Volg systeem").click();
stylePanel.hass=styleHass;
assert.equal(stylePanel.getAttribute("data-theme"),"day");
settingButton("Indeling").click();
assert.equal(findBy(stylePanel._settings,n=>n.getAttribute("aria-label")==="Tonen Geschiedenis"),null);
settingButton("Tabbladen").click();
assert.ok(findBy(stylePanel._settings,n=>n.getAttribute("aria-label")==="Tonen Geschiedenis"));
assert.equal(findBy(stylePanel._settings,n=>n.type==="color"),null);
storage.set(styleKey,JSON.stringify({appearance:{mode:"bad",primary:"url(evil)",background:"#fff",secondary:"#FF00AA"}}));
const corrupt=new(registered.get("nl-radio-panel-v120"))();corrupt.hass=styleHass;
assert.equal(corrupt._prefs.appearance.mode,"system");
assert.equal(corrupt._prefs.appearance.primary,"#78b3ff");
assert.equal(corrupt._prefs.appearance.secondary,"#ff00aa");
const media={matches:false,addEventListener(_,fn){this.listener=fn;},removeEventListener(_,fn){if(this.listener===fn)this.listener=null;}};
context.window.matchMedia=()=>media;
const osPanel=new(registered.get("nl-radio-panel-v120"))();
osPanel.hass={...hass,user:{id:"os"}};
osPanel.connectedCallback();
assert.equal(osPanel.getAttribute("data-theme"),"day");
media.matches=true;media.listener();
assert.equal(osPanel.getAttribute("data-theme"),"night");
osPanel.disconnectedCallback();assert.equal(media.listener,null);
delete context.window.matchMedia;
const embedded=new(registered.get("nl-radio-panel-v120"))();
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

// A healthy source without a current song is a radio programme, not an outage.
const originalNow=hass.states["sensor.now"];
const programmeState={...originalNow,attributes:{...originalNow.attributes,title:null,artist:null},state:"unknown"};
const heroTitle=()=>findBy(panel._hero,n=>n.className==="title").textContent;
hass.states["sensor.now"]=programmeState;
panel.hass=hass;
assert.equal(heroTitle(),"Radioprogramma");
panel.hass={...hass,language:"en"};
assert.equal(heroTitle(),"Radio programme");
panel.hass=hass;
for(const [kind,nl,en] of [["news","Nieuws","News"],["advertising","Reclame","Advertising"],["jingle","Jingle","Jingle"]]){
  hass.states["sensor.now"]={...programmeState,attributes:{...programmeState.attributes,broadcast_kind:kind}};
  panel.hass=hass;
  assert.equal(heroTitle(),nl);
  assert.ok(panel._hero.children[0].className.includes("station-art"));
  assert.equal(findBy(panel._hero,n=>n.className.includes("track-save")),null);
  panel.hass={...hass,language:"en"};
  assert.equal(heroTitle(),en);
}
hass.states["sensor.now"]={...programmeState,state:"unavailable",attributes:{...programmeState.attributes,broadcast_kind:"news"}};
panel.hass=hass;
assert.equal(heroTitle(),"Bron niet beschikbaar");
hass.states["sensor.now"]=programmeState;
panel.hass=hass;
assert.equal(heroTitle(),"Radioprogramma","source recovery refreshes the title");
hass.states["sensor.now"]=originalNow;
panel.hass=hass;
assert.equal(heroTitle(),"A track","current track replaces programme label");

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
const oldRegistry=new Map([["nl-radio-panel",stale],["nl-radio-panel-v15",stale],["nl-radio-panel-v16",stale],["nl-radio-panel-v17",stale],["nl-radio-panel-v20",stale],["nl-radio-panel-v22",stale],["nl-radio-panel-v23",stale],["nl-radio-panel-v24",stale],["nl-radio-panel-v26",stale],["nl-radio-panel-v28",stale],["nl-radio-panel-v110b1",stale],["nl-radio-panel-v110b2",stale],["nl-radio-panel-v110",stale],["nl-radio-panel-v112",stale],["nl-radio-panel-v120b11",stale]]);
vm.runInNewContext(fs.readFileSync(path.resolve(__dirname,"../custom_components/nl_radio/frontend/nl-radio-panel.js"),"utf8"),{
  ...context,customElements:{get:name=>oldRegistry.get(name),define:(name,cls)=>oldRegistry.set(name,cls)},window:{...context.window,customCards:[]}
});
assert.equal(oldRegistry.get("nl-radio-panel"),stale);
assert.notEqual(oldRegistry.get("nl-radio-panel-v120"),undefined);
assert.equal(oldRegistry.get("nl-radio-panel-v120b11"),stale);
assert.equal(oldRegistry.get("nl-radio-panel-v112"),stale);
assert.equal(oldRegistry.get("nl-radio-panel-v110b1"),stale);
assert.equal(oldRegistry.get("nl-radio-panel-v110b2"),stale);
assert.equal(oldRegistry.get("nl-radio-panel-v110"),stale);
// Station ranking is shared by the picker, favorites, and card editor.
const orderedRows=[
  ["radio_538","Radio 538","Radio 538",0],["radio_538_dance_department","538 Dance Department","Radio 538",1],
  ["radio_538_hitzone","538 Hitzone","Radio 538",1],
  ["npo_radio1","NPO Radio 1","NPO",0],["npo_radio2","NPO Radio 2","NPO",1],
  ["npo_3fm","NPO 3FM","NPO",2],["npo_klassiek","NPO Klassiek","NPO",3],
  ["npo_radio5","NPO Radio 5","NPO",4],["npo_funx","NPO FunX","NPO",5],["npo_blend","NPO Blend","NPO",6]
];
const orderStates=Object.fromEntries([...orderedRows].reverse().map(([id,name,brand,order])=>["sensor."+id,{state:"https://radio.example/"+id,attributes:{station_key:id,station:name,brand_name:brand,nl_radio_kind:"stream",station_order:order,stream_url:"https://radio.example/"+id}}]));
const orderedPanel=new(registered.get("nl-radio-panel-v120"))();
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
// Leaving and reopening the Control Center restores the exact selected station,
 // even if HA initially supplies only a partial state snapshot.
const newPanel=()=>new(registered.get("nl-radio-panel-v120"))();
// Favorites filter survives recreation; all-stations resets it, per user.
const filterHass={...hass,user:{id:"filter-user"},states:orderStates};
const firstFilter=newPanel();firstFilter.hass=filterHass;
firstFilter._favorites.click();
const restoredFilter=newPanel();restoredFilter.hass=filterHass;
assert.equal(restoredFilter._favorites.getAttribute("aria-pressed"),"true");
assert.equal(restoredFilter._list.children.filter(n=>n.className.startsWith("station")).length,0,"empty favorites stay selected");
const otherFilterUser=newPanel();otherFilterUser.hass={...filterHass,user:{id:"another-filter-user"}};
assert.equal(otherFilterUser._all.getAttribute("aria-pressed"),"true");
restoredFilter._all.click();
const resetFilter=newPanel();resetFilter.hass=filterHass;
assert.equal(resetFilter._all.getAttribute("aria-pressed"),"true");
const returnHass={...hass,user:{id:"returning-user"},states:orderStates};
const beforeLeave=newPanel();beforeLeave.hass=returnHass;
findBy(beforeLeave._list,n=>n.className==="stationpick"&&n.textContent==="538 Hitzone").click();
assert.equal(JSON.parse(storage.get("nl-radio-panel-v1:returning-user")).station,"radio_538_hitzone");
const afterReturn=newPanel();afterReturn.hass={...returnHass,states:{"sensor.npo_radio1":orderStates["sensor.npo_radio1"]}};
assert.equal(afterReturn._prefs.station,"radio_538_hitzone");
assert.ok(afterReturn._hero.textContent.includes("Gekozen station niet beschikbaar"));
assert.equal(afterReturn._play.disabled,true);
afterReturn.hass=returnHass;
assert.equal(afterReturn._prefs.station,"radio_538_hitzone");
assert.ok(afterReturn._hero.textContent.includes("538 Hitzone"));
assert.equal(findBy(afterReturn._list,n=>n.className==="stationpick"&&n.textContent==="538 Hitzone").getAttribute("aria-pressed"),"true");
assert.equal(afterReturn._selection.hidden,false);
assert.ok(afterReturn._selection.textContent.includes("Geselecteerde zender"));
assert.ok(afterReturn._selection.textContent.includes("538 Hitzone"));
assert.ok(findBy(afterReturn._selectedRow,n=>n.className==="selection-check"));
// Scroll only the inner list on initial restore, not on every HA update.
afterReturn._list.clientHeight=200;afterReturn._list.scrollTop=0;afterReturn._list.getBoundingClientRect=()=>({top:100,bottom:300});
afterReturn._selectedRow.getBoundingClientRect=()=>({top:450,bottom:490,height:40});
afterReturn._revealSelected();assert.equal(afterReturn._list.scrollTop,270);
afterReturn._list.scrollTop=23;afterReturn.hass=returnHass;assert.equal(afterReturn._list.scrollTop,23,"polling preserves manual scrolling");
afterReturn._brand="NPO";afterReturn._query="Radio 1";afterReturn._filter=true;afterReturn._renderList();
assert.equal(afterReturn._selectedRow,null);
assert.ok(afterReturn._selection.textContent.includes("538 Hitzone"),"selected station stays visible outside filters");
afterReturn._list.clientHeight=0;
afterReturn._selection.click();
assert.equal(afterReturn._prefs.station,"radio_538_hitzone");
assert.equal(afterReturn._brand,"");assert.equal(afterReturn._query,"");assert.equal(afterReturn._filter,false);
assert.ok(afterReturn._selectedRow.className.includes("selected"));
afterReturn.hass={...returnHass,language:"en"};
assert.ok(afterReturn._selection.textContent.includes("Selected station"));
afterReturn.hass=returnHass;
const otherUser=newPanel();otherUser.hass={...returnHass,user:{id:"other-user"}};
assert.equal(otherUser._prefs.station,"npo_radio1");
const pinned=newPanel();pinned.widget={kind:"now-playing",station:"radio_538"};pinned.hass=returnHass;
assert.equal(pinned._prefs.station,"radio_538");
assert.equal(JSON.parse(storage.get("nl-radio-panel-v1:returning-user")).station,"radio_538_hitzone");
// Some private browsers block writes but still return stale stored values.
const originalSet=context.localStorage.setItem,originalGet=context.localStorage.getItem;
context.localStorage.setItem=()=>{throw Error("Storage blocked");};
findBy(afterReturn._list,n=>n.className==="stationpick"&&n.textContent==="Radio 538").click();
const volatileReturn=newPanel();volatileReturn.hass=returnHass;
assert.equal(volatileReturn._prefs.station,"radio_538");
context.localStorage.getItem=()=>{throw Error("Storage blocked");};
const blockedReturn=newPanel();blockedReturn.hass=returnHass;
assert.equal(blockedReturn._prefs.station,"radio_538");
context.localStorage.setItem=originalSet;context.localStorage.getItem=originalGet;
const activePanel=new(registered.get("nl-radio-panel-v120"))();
const activeHass={...hass,user:{id:"active-player"},states:{...orderStates,
  "media_player.room":{state:"playing",attributes:{friendly_name:"Room"}},
  "sensor.listening":{state:"0",attributes:{nl_radio_kind:"listening",active_players:{"media_player.room":{station_key:"radio_538"}}}}
}};
activePanel.hass=activeHass;activePanel._prefs.player="media_player.room";activePanel._render();
assert.equal(activePanel._playingStation.hidden,false);activePanel._playingStation.click();
assert.equal(activePanel._prefs.station,"radio_538");assert.equal(activePanel._playingStation.hidden,true);
// The status line uses the same active_players mapping as AWTRIX and M1.
assert.equal(activePanel._status.textContent,"Status mediaspeler: playing · Radio 538");
for(const [key,name,uri,album] of [
  ["veronica_veronica","Radio Veronica","library://radio/23","Radio Veronica"],
  ["100nl_100pnl","100% NL","builtin://radio/https://stream.100p.nl/100pnl","100%NL FM Stream"]
]){
  activeHass.states["sensor.switch_"+key]={state:"stream",attributes:{station_key:key,station:name,brand_name:name,nl_radio_kind:"stream"}};
  Object.assign(activeHass.states["media_player.room"].attributes,{supported_features:4109,media_content_id:uri,media_content_type:"music",media_album_name:album});
  activeHass.states["sensor.listening"].attributes.active_players["media_player.room"]={station_key:key,station:name};
  activePanel.hass=activeHass;activePanel._prefs.player="media_player.room";activePanel._render();
  assert.equal(activePanel._status.textContent,"Status mediaspeler: playing · "+name);
}
activeHass.states["media_player.room"].state="paused";activePanel._prefs.station="npo_radio2";activePanel._render();
assert.equal(activePanel._playingStation.hidden,true);
activePanel.widget={kind:"playback",station:"removed",media_player:"media_player.room"};activePanel.hass=activeHass;
assert.equal(activePanel._player.disabled,true);assert.equal(activePanel._play.disabled,true);
activePanel.widget={kind:"statistics"};assert.equal(activePanel._statistics.hidden,false);
activePanel.widget={kind:"status"};assert.equal(activePanel._diagnostics.hidden,false);
const editor=new(registered.get("nl-radio-widget-editor"))();
editor.setConfig({type:"custom:nl-radio-playback-card",station:"radio_538"});editor.hass=activeHass;
assert.equal(editor.shadowRoot.children.filter(n=>n.tag==="label").length,10);
assert.equal(editor.shadowRoot.querySelector("select").value,"radio_538");
// Compact controls do not change defaults or launch audio on rendering.
const compactPanel=new(registered.get("nl-radio-panel-v120"))();
compactPanel.widget={kind:"playback",hide_single_player:true,dynamic_controls:true,show_station_search:false,show_sleep_timer:false,show_player_status:false};
const compactHass={...hass,user:{id:"compact-player"},states:{...orderStates,"media_player.room":{state:"playing",attributes:{friendly_name:"Room",supported_features:4109}}}};
compactPanel.hass=compactHass;
assert.equal(compactPanel._prefs.player,"media_player.room");assert.equal(compactPanel._playerBox.hidden,true);
assert.equal(compactPanel._cardSearch.hidden,true);assert.equal(compactPanel._timerDetails.hidden,true);assert.equal(compactPanel._status.hidden,true);
assert.equal(compactPanel._play.hidden,true);assert.equal(compactPanel._pause.hidden,false);
compactHass.states["media_player.room"].state="idle";compactPanel.hass=compactHass;
assert.equal(compactPanel._play.hidden,false);assert.equal(compactPanel._pause.hidden,true);assert.equal(compactPanel._stop.hidden,true);
compactPanel.widget={kind:"playback"};assert.equal(compactPanel._playerBox.hidden,false);assert.equal(compactPanel._cardSearch.hidden,false);assert.equal(compactPanel._timerDetails.hidden,false);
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
  // The shared installation filter applies to both cards and the Control Center.
  const allowedPlayer="media_player.allowed", hiddenPlayer="media_player.hidden";
  const filterStates={...orderStates,
    [allowedPlayer]:{state:"idle",attributes:{friendly_name:"Allowed speaker",supported_features:4097}},
    [hiddenPlayer]:{state:"playing",attributes:{friendly_name:"Hidden speaker",supported_features:4097}},
    "sensor.filter_listening":{state:"0",attributes:{nl_radio_kind:"listening",visible_media_players:[allowedPlayer]}}};
  const filterCalls=[],filterHass={...hass,states:filterStates,user:{id:"filter"},callService:async(...a)=>filterCalls.push(a)};
  storage.set("nl-radio-panel-v1:filter",JSON.stringify({player:hiddenPlayer,station:"npo_radio2"}));
  const filtered=newPanel();filtered.hass=filterHass;
  assert.deepEqual(Array.from(filtered._data.players,p=>p.id),[allowedPlayer]);
  assert.equal(filtered._player.value,"");
  assert.equal(filtered._play.disabled,true);
  await filtered._call("nl_radio","play_station",{station:"npo_radio2"});
  assert.equal(filterCalls.length,0);
  assert.equal(filtered._prefs.player,hiddenPlayer,"hidden preference is retained, not silently switched");
  const filteredCard=new(registered.get("nl-radio-card"))();
  filteredCard.setConfig({station:"npo_radio2",media_player:hiddenPlayer});filteredCard.hass=filterHass;
  assert.deepEqual(Array.from(filteredCard._playerSelect.children,n=>n.value),["",allowedPlayer]);
  assert.equal(filteredCard._play.disabled,true);
  await filteredCard._action("play");assert.equal(filterCalls.length,0);
  const filteredWidget=new(registered.get("nl-radio-playback-card"))();
  filteredWidget.setConfig({station:"npo_radio2",media_player:hiddenPlayer});filteredWidget.hass=filterHass;
  // Widget's panel uses the same collected view and fixed selection validation.
  assert.deepEqual(Array.from(filteredWidget._inner._data.players,p=>p.id),[allowedPlayer]);
  assert.equal(filteredWidget._inner._play.disabled,true);
  filterStates["sensor.filter_listening"].state="unavailable";
  filtered.hass=filterHass;filteredCard.hass=filterHass;
  assert.deepEqual(Array.from(filtered._data.players,p=>p.id),[allowedPlayer],"temporarily unavailable listening state retains filter attributes");
  assert.equal(filteredCard._play.disabled,true);
  filterStates["sensor.filter_listening"].state="0";
  filterStates[allowedPlayer].state="unavailable";filtered.hass=filterHass;
  assert.equal(filtered._data.players.length,0);
  assert.match(filtered._status.textContent,/Geen gekozen mediaspelers/);
  filterStates[allowedPlayer].state="idle";filterStates["sensor.filter_listening"].attributes.visible_media_players=[];
  filtered.hass=filterHass;filteredCard.hass=filterHass;
  assert.equal(filtered._selectedPlayer().id,hiddenPlayer);
  assert.equal(filteredCard._playerSelect.value,hiddenPlayer);
  delete filterStates["sensor.filter_listening"];filtered.hass=filterHass;
  assert.equal(filtered._data.players.length,2,"legacy sensor without selection still shows every player");
  // Native Sonos and MA entities may represent the same hardware; never mix them.
  const calls=[],sonosPanel=newPanel();
  const ids={main:"media_player.platenkast_2",kitchen:"media_player.keuken_2",room:"media_player.woonkamer_3",native:"media_player.sonos_platenkast",other:"media_player.sonos_keuken",tv:"media_player.tv",off:"media_player.offline",virtual:"media_player.mass_group",nonSonos:"media_player.mass_other_brand"};
  const speaker=(name,group,features=524288,state="idle",extra={})=>({state,attributes:{friendly_name:name,supported_features:features,group_members:group,...extra}});
  const groupStates={...orderStates,
    [ids.main]:speaker("Platenkast",[ids.main,ids.kitchen],524288,"playing"),
    [ids.kitchen]:speaker("Keuken",[ids.main,ids.kitchen]),
    [ids.room]:speaker("Woonkamer",[]),
    [ids.native]:speaker("Platenkast",[ids.native]),
    [ids.other]:speaker("Keuken",[ids.other]),
    [ids.tv]:speaker("TV",[],524288),
    [ids.off]:speaker("Offline",[],524288,"unavailable"),
    [ids.virtual]:speaker("Virtual",[],524288,"idle",{mass_player_type:"group"}),
    [ids.nonSonos]:speaker("Other brand",[])
  };
  const registry=Object.fromEntries(Object.values(ids).map(id=>[id,{platform:id===ids.tv?"cast":[ids.native,ids.other].includes(id)?"sonos":"music_assistant"}]));
  for(const id of [ids.main,ids.kitchen,ids.room,ids.virtual,ids.off])registry[id].device_id="sonos-device";
  registry[ids.nonSonos].device_id="other-device";
  const groupHass={...hass,states:groupStates,entities:registry,devices:{"sonos-device":{manufacturer:"Sonos"},"other-device":{manufacturer:"Other brand"}},user:{id:"groups"},services:{...hass.services,media_player:{join:{},unjoin:{}}},callService:async(...a)=>calls.push(JSON.parse(JSON.stringify(a)))};
  storage.set("nl-radio-panel-v1:groups",JSON.stringify({player:ids.main,station:"npo_radio2"}));
  sonosPanel.hass=groupHass;
  assert.equal(sonosPanel._tabButtons.sonos.hidden,false);
  assert.equal(sonosPanel._sections.sonos.hidden,true);
  sonosPanel._tabButtons.sonos.click();
  assert.equal(sonosPanel._sections.sonos.hidden,false);
  assert.equal(sonosPanel._sections.schedule.hidden,true);
  assert.equal(sonosPanel._sonos.querySelector("select").value,ids.main);
  assert.equal(sonosPanel._groupModel().peers.length,3);
  assert.equal(calls.length,0,"render does not change any speaker group");
  // The hidden leader's topology is still used to avoid promoting a member.
  const limitedGroupStates={...groupStates,"sensor.speaker_filter":{state:"0",attributes:{nl_radio_kind:"listening",visible_media_players:[ids.kitchen,ids.room]}}};
  const limitedGroupPanel=newPanel();limitedGroupPanel.hass={...groupHass,states:limitedGroupStates};
  assert.deepEqual(Array.from(limitedGroupPanel._groupModel().leaders,p=>p.id),[ids.room]);
  limitedGroupPanel._groupLeaderOverride=ids.room;limitedGroupPanel._renderSonos();
  assert.ok(!limitedGroupPanel._groupModel().peers.some(p=>p.id===ids.main));
  assert.equal(limitedGroupPanel._groupModel().topologyPeers.length,3);
  await limitedGroupPanel._changeGroup(ids.room,ids.main,"join");
  assert.equal(calls.length,0,"hidden targets cannot be grouped through NL Radio");
  limitedGroupStates["sensor.speaker_filter"].attributes.visible_media_players=[ids.tv];limitedGroupPanel.hass={...groupHass,states:limitedGroupStates};
  assert.equal(limitedGroupPanel._tabButtons.sonos.hidden,true);

  assert.ok(findBy(sonosPanel._sonos,n=>n.getAttribute("aria-label")==="Loskoppelen: Keuken"));
  assert.ok(findBy(sonosPanel._sonos,n=>n.getAttribute("aria-label")==="Koppelen: Woonkamer"));
  await sonosPanel._changeGroup(ids.main,ids.room,"join");
  assert.deepEqual(calls.pop(),["media_player","join",{entity_id:ids.main,group_members:[ids.room]}]);
  groupStates[ids.main].attributes.group_members=[ids.main,ids.kitchen,ids.room];
  groupStates[ids.room].attributes.group_members=[ids.main,ids.kitchen,ids.room];
  sonosPanel.hass=groupHass;
  assert.ok(findBy(sonosPanel._sonos,n=>n.getAttribute("aria-label")==="Loskoppelen: Woonkamer"));
  await sonosPanel._changeGroup(ids.main,ids.kitchen,"unjoin");
  assert.deepEqual(calls.pop(),["media_player","unjoin",{entity_id:ids.kitchen}]);
  await sonosPanel._changeGroup(ids.main,ids.native,"join");
  await sonosPanel._changeGroup(ids.main,ids.main,"unjoin");
  await sonosPanel._changeGroup(ids.main,ids.room,"join");
  assert.equal(calls.length,0,"cross-integration, self and redundant commands are blocked");
  const leadPick=sonosPanel._sonos.querySelector("select");leadPick.value=ids.native;leadPick.listeners.change();
  assert.equal(sonosPanel._prefs.player,ids.main,"group selection does not change playback selection");
  assert.equal(sonosPanel._prefs.station,"npo_radio2");
  assert.equal(sonosPanel._groupModel().peers.length,2);
  await sonosPanel._changeGroup(ids.native,ids.other,"join");
  assert.deepEqual(calls.pop(),["media_player","join",{entity_id:ids.native,group_members:[ids.other]}]);
  sonosPanel.hass={...groupHass,callService:async()=>{throw Error("group rejected");}};
  await sonosPanel._changeGroup(ids.native,ids.other,"join");
  assert.ok(sonosPanel._sonos.textContent.includes("De groepswijziging is niet gelukt."));
  sonosPanel.hass={...groupHass,services:{...groupHass.services,media_player:{}}};
  assert.equal(findBy(sonosPanel._sonos,n=>n.getAttribute("aria-label")==="Koppelen: Keuken").disabled,true);
  sonosPanel.hass={...groupHass,language:"en"};
  assert.ok(findBy(sonosPanel._sonos,n=>n.getAttribute("aria-label")==="Join: Keuken"));
  sonosPanel.hass={...groupHass,entities:{}};
  assert.equal(sonosPanel._tabButtons.sonos.hidden,true);
  // A Music Assistant installation with no actual Sonos hardware must not show the tab.
  sonosPanel.hass={...groupHass,entities:{[ids.nonSonos]:registry[ids.nonSonos]},states:{[ids.nonSonos]:groupStates[ids.nonSonos]}};
  assert.equal(sonosPanel._tabButtons.sonos.hidden,true);
  sonosPanel._settingsTab="tabs";sonosPanel._renderSettings();
  assert.equal(findBy(sonosPanel._settings,n=>n.getAttribute("aria-label")==="Tonen Sonos"),null);
  // Sonos via MA only is recognized by device manufacturer or native identifier.
  sonosPanel.hass={...groupHass,entities:{[ids.main]:registry[ids.main],[ids.room]:registry[ids.room]}};
  assert.equal(sonosPanel._tabButtons.sonos.hidden,false);
  sonosPanel._renderSettings();
  assert.ok(findBy(sonosPanel._settings,n=>n.getAttribute("aria-label")==="Tonen Sonos"));
  sonosPanel.hass={...groupHass,entities:{[ids.main]:registry[ids.main],[ids.room]:registry[ids.room]},devices:{"sonos-device":{identifiers:[["sonos","fixture"]]}}};
  assert.equal(sonosPanel._tabButtons.sonos.hidden,false);
  sonosPanel.hass={...groupHass,entities:{[ids.main]:registry[ids.main],[ids.room]:registry[ids.room]},devices:{"sonos-device":{manufacturer:"Music Assistant"}}};
  assert.equal(sonosPanel._tabButtons.sonos.hidden,true);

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
  // Mini player overrides hidden playback/hero settings without altering them.
  panel._prefs.hidden=["hero","controls"];panel._miniButton.click();
  assert.equal(panel.hasAttribute("mini"),true);
  assert.equal(panel._hero.hidden,false);assert.equal(panel._controls.hidden,false);
  assert.equal(panel._finder.hidden,true);assert.equal(panel._detailTabs.hidden,true);
  panel._miniButton.click();assert.equal(panel.hasAttribute("mini"),false);
  assert.equal(panel._hero.hidden,true);assert.equal(panel._controls.hidden,true);

  // Period selection uses the calendar data, not the pre-beta lifetime totals.
  const statisticsPanel=new(registered.get("nl-radio-panel-v120"))();
  const statHass={...hass,user:{id:"periods"},states:{...hass.states,
    "sensor.listening":{state:"4000",attributes:{...hass.states["sensor.listening"].attributes,
    periods:{today:{joe:{seconds:60,sessions:1}}},listening_history:[{station:"joe",seconds:60,started:"2026-12-21T11:00:00Z"}]}}}};
  statisticsPanel.hass=statHass;const period=statisticsPanel._statistics.querySelector("select");
  period.value="today";period.onchange();
  assert.equal(statisticsPanel._period,"today");
  assert.ok(statisticsPanel._statistics.textContent.includes("0 h 1 min"));
  assert.ok(!statisticsPanel._statistics.textContent.includes("1 h 0 min"));
  assert.ok(statisticsPanel._statistics.textContent.includes("Recente luistersessies"));
  let exported;statisticsPanel._downloadCSV=(rows,name)=>exported={rows:JSON.parse(JSON.stringify(rows)),name};
  findBy(statisticsPanel._statistics,n=>n.tag==="button"&&n.textContent==="CSV exporteren").click();
  assert.equal(exported.name,"nl-radio-listening-today.csv");assert.deepEqual(exported.rows[1],["JOE","joe",60,1,"today"]);
  findBy(statisticsPanel._statistics,n=>n.tag==="button"&&n.textContent==="Sessies exporteren").click();
  assert.equal(exported.name,"nl-radio-sessions.csv");assert.equal(exported.rows[1][3],60);

  // Account-scoped synchronization: opt-in, remote merge and a second device.
  let remote=null;const requests=[];
  const syncHass={...hass,user:{id:"sync"},callWS:async msg=>{
    requests.push(msg.type);assert.equal(msg.key,"nl_radio_preferences_v1");
    if(msg.type==="frontend/get_user_data")return {value:remote};
    if(msg.type==="frontend/set_user_data")remote=JSON.parse(JSON.stringify(msg.value));
  }};
  const syncPanel=new(registered.get("nl-radio-panel-v120"))();
  syncPanel.hass=syncHass;await new Promise(setImmediate);
  assert.equal(syncPanel._syncState,"off");assert.equal(remote,null);
  syncPanel._prefs.favorites=["joe"];syncPanel._save(["favorites"]);
  await syncPanel._toggleSync();assert.equal(remote.enabled,true);
  assert.deepEqual(remote.prefs.favorites,["joe"]);assert.ok(!("player" in remote.prefs));
  syncPanel._prefs.appearance.primary="#112233";syncPanel._prefs.appearance.holidayMode="eve";syncPanel._save(["appearance"]);await syncPanel._syncQueue;
  assert.equal(remote.prefs.appearance.primary,"#112233");
  storage.delete("nl-radio-panel-v1:sync");
  const secondDevice=new(registered.get("nl-radio-panel-v120"))();
  secondDevice.hass=syncHass;await new Promise(setImmediate);
  assert.equal(secondDevice._syncState,"on");assert.equal(secondDevice._prefs.appearance.primary,"#112233");assert.equal(secondDevice._prefs.appearance.holidayMode,"eve");
  assert.equal(secondDevice._prefs.favorites[0],"joe");
  await secondDevice._toggleSync();assert.equal(remote.enabled,false);
  assert.equal(secondDevice._prefs.favorites[0],"joe");
  const rejected=new(registered.get("nl-radio-panel-v120"))();
  rejected.hass={...hass,user:{id:"sync-error"},callWS:async()=>{throw Error("offline");}};
  await new Promise(setImmediate);assert.equal(rejected._syncState,"error");
  // Beta 28: quick presets, follow playback, actual recent listening, colors,
  // portable settings, and independent speaker volume.
  const quickCalls=[],quickPanel=newPanel(),room="media_player.quick_room",hidden="media_player.quick_hidden";
  const quickStates={...orderStates,
    "sensor.npo_radio2":{...orderStates["sensor.npo_radio2"],attributes:{...orderStates["sensor.npo_radio2"].attributes,station_color:[255,35,35]}},
    [room]:{state:"playing",attributes:{friendly_name:"Quick room",supported_features:4,volume_level:.2}},
    [hidden]:{state:"idle",attributes:{friendly_name:"Hidden",supported_features:4,volume_level:.3}},
    "sensor.quick_listening":{state:"100",attributes:{nl_radio_kind:"listening",visible_media_players:[room],active_players:{[room]:{station_key:"npo_radio2"}},stations:{npo_radio2:{seconds:100,sessions:1}},listening_history:[{station:"npo_radio2",seconds:100,started:"2026-12-21T11:00:00Z"},{station:"npo_radio2",seconds:10},{station:"npo_radio1",seconds:0}]}}
  };
  const quickHass={...hass,states:quickStates,user:{id:"quick"},callService:async(...a)=>quickCalls.push(JSON.parse(JSON.stringify(a)))};
  storage.set("nl-radio-panel-v1:quick",JSON.stringify({station:"npo_radio1",player:room,favorites:["npo_radio1","npo_radio2"]}));
  quickPanel.hass=quickHass;
  assert.equal(quickPanel._prefs.station,"npo_radio1","automatic follow is off by default");
  assert.ok(findBy(quickPanel._list,n=>n.className==="live-badge"));
  assert.deepEqual(Array.from(quickPanel._recentStations(),s=>s.key),["npo_radio2"]);
  assert.ok(quickPanel._suggestedStations().some(s=>s.key==="npo_3fm"));
  assert.ok(!quickPanel._suggestedStations().some(s=>s.key==="npo_radio2"));
  quickPanel._prefs.followRadio=true;quickPanel._save(["followRadio"]);quickPanel._render();
  assert.equal(quickPanel._prefs.station,"npo_radio2");
  assert.ok(quickPanel._hero.textContent.includes("Live op gekozen speaker"));
  assert.equal(quickCalls.length,0,"follow never issues playback");
  quickPanel._pickStation("npo_radio1");quickPanel.hass=quickHass;
  assert.equal(quickPanel._prefs.station,"npo_radio1","manual browsing survives unchanged playback");
  quickStates["sensor.quick_listening"].attributes.active_players[room].station_key="npo_3fm";
  quickPanel.hass=quickHass;assert.equal(quickPanel._prefs.station,"npo_3fm");
  quickPanel._prefs.followRadio=false;quickPanel._save(["followRadio"]);quickPanel._pickStation("npo_radio2");
  const originalAccent=quickPanel._prefs.appearance.primary,originalPalette=quickPanel.style["--studio-blue"];
  quickPanel._prefs.stationColors=true;quickPanel._save(["stationColors"]);quickPanel._render();
  assert.notEqual(quickPanel.style["--studio-blue"],originalPalette);
  assert.equal(quickPanel._prefs.appearance.primary,originalAccent);
  quickPanel._savePreset();quickPanel._savePreset();assert.equal(quickPanel._prefs.presets.length,1);
  quickPanel._pickStation("npo_radio1");
  await quickPanel._playPreset(quickPanel._prefs.presets[0]);
  assert.deepEqual(quickCalls.pop(),["nl_radio","play_station",{station:"npo_radio2",media_player:room}]);
  assert.equal(quickPanel._prefs.station,"npo_radio2");
  await quickPanel._playPreset({station:"npo_radio2",player:hidden});assert.equal(quickCalls.length,0);
  quickPanel._moveFavorite("npo_radio2",-1);quickPanel._filter=true;quickPanel._renderList();
  assert.deepEqual(quickPanel._list.children.filter(n=>n.className.startsWith("station")).map(n=>n.children[0].textContent),["NPO Radio 2","NPO Radio 1"]);
  let backup;quickPanel._downloadFile=(data,name,type)=>backup={data,name,type};quickPanel._exportPreferences();
  assert.equal(backup.name,"nl-radio-preferences.json");
  const exportedPrefs=JSON.parse(backup.data).prefs;
  assert.ok(!("station" in exportedPrefs)&&!("player" in exportedPrefs)&&!("listening_history" in exportedPrefs));
  assert.equal(exportedPrefs.presets[0].player,room);
  assert.throws(()=>quickPanel._parsePreferences('{"format":"unrelated"}'));
  const malicious=JSON.parse(backup.data);malicious.prefs.presets[0].player="switch.unsafe";
  assert.throws(()=>quickPanel._parsePreferences(JSON.stringify(malicious)));
  quickPanel._prefs.presets=[];quickPanel._save(["presets"]);await quickPanel._readImport({size:backup.data.length,text:async()=>backup.data});
  assert.equal(quickPanel._prefs.presets.length,0,"review is required before import");
  quickPanel._applyImport();assert.equal(quickPanel._prefs.presets.length,1);
  assert.equal(quickCalls.length,0,"import never plays radio");
  const restoredQuick=newPanel();restoredQuick.hass=quickHass;assert.equal(restoredQuick._prefs.stationColors,true);
  assert.equal(restoredQuick._prefs.presets.length,1);
  quickStates["sensor.quick_listening"].attributes.visible_media_players=[hidden];quickPanel.hass=quickHass;
  await quickPanel._playPreset(quickPanel._prefs.presets[0]);assert.equal(quickCalls.length,0,"formerly visible preset is blocked after filtering");

  const volumePanel=newPanel(),volumeCalls=[],volumeStates={...orderStates,
    [ids.native]:speaker("Leader",[ids.native,ids.other],524292,"playing",{volume_level:.2}),
    [ids.other]:speaker("Member",[ids.native,ids.other],524292,"playing",{volume_level:.3})};
  const volumeHass={...groupHass,user:{id:"volume"},states:volumeStates,services:{media_player:{join:{},unjoin:{},volume_set:{}}},callService:async(...a)=>volumeCalls.push(JSON.parse(JSON.stringify(a)))};
  storage.set("nl-radio-panel-v1:volume",JSON.stringify({station:"npo_radio2",player:ids.native}));
  volumePanel.hass=volumeHass;
  const slider=volumePanel._sonosVolumeInputs.get(ids.other).slider;
  volumeStates[ids.other].attributes.volume_level=.42;volumePanel.hass=volumeHass;
  assert.equal(volumePanel._sonosVolumeInputs.get(ids.other).slider,slider,"volume state does not rebuild slider");
  assert.equal(Number(slider.value),42);
  // Wheel sends a bounded one-percentage-point change through the same Sonos service.
  const wheel=async(slider,deltaY,extra={})=>{
    let prevented=false;
    await slider.listeners.wheel({deltaY,deltaX:0,cancelable:true,preventDefault(){prevented=true;},...extra});
    return prevented;
  };
  assert.equal(volumePanel._prefs.volumeWheel,false);
  assert.equal(await wheel(slider,-120),false);
  assert.equal(Number(slider.value),42);assert.equal(volumeCalls.length,0);
  volumePanel._prefs.volumeWheel=true;volumePanel._save(["volumeWheel"]);
  const restoredWheel=newPanel();restoredWheel.hass=volumeHass;
  assert.equal(restoredWheel._prefs.volumeWheel,true);
  assert.equal(await wheel(slider,-120),true);
  assert.deepEqual(volumeCalls.pop(),["media_player","volume_set",{entity_id:ids.other,volume_level:.43}]);
  assert.equal(await wheel(slider,120),true);
  assert.deepEqual(volumeCalls.pop(),["media_player","volume_set",{entity_id:ids.other,volume_level:.41}]);
  assert.equal(await wheel(slider,-120,{ctrlKey:true}),false);
  assert.equal(await wheel(slider,0,{deltaX:120}),false);
  assert.equal(await wheel(slider,-120,{cancelable:false}),false);
  slider.disabled=true;assert.equal(await wheel(slider,-120),false);slider.disabled=false;
  slider.value="100";assert.equal(await wheel(slider,-120),true);
  slider.value="0";assert.equal(await wheel(slider,120),true);
  assert.equal(volumeCalls.length,0);
  await volumePanel._setSonosVolume(ids.other,35);
  assert.deepEqual(volumeCalls.pop(),["media_player","volume_set",{entity_id:ids.other,volume_level:.35}]);
  await volumePanel._setSonosVolume(ids.other,101);assert.equal(volumeCalls.length,0);
  volumeStates["sensor.filter"]={state:"0",attributes:{nl_radio_kind:"listening",visible_media_players:[ids.native]}};
  volumePanel.hass=volumeHass;await volumePanel._setSonosVolume(ids.other,50);assert.equal(volumeCalls.length,0);
  // v1.1.0: independent multi-player commands, optional safe grouping and holiday dates.
  const multi=newPanel(),multiCalls=[],a="media_player.a",b="media_player.b",c="media_player.c";
  const mp=(name,group,features=524288+16384+4096+8+4+1)=>({state:"playing",attributes:{friendly_name:name,group_members:group,supported_features:features,volume_level:.25}});
  const mStates={...orderStates,[a]:mp("A",[a]),[b]:mp("B",[b]),[c]:mp("C",[c])};
  const mHass={...hass,user:{id:"multi"},states:mStates,entities:{[a]:{platform:"sonos"},[b]:{platform:"sonos"},[c]:{platform:"cast"}},services:{nl_radio:{play_station:{}},media_player:{join:{},volume_set:{}}},callService:async(...args)=>multiCalls.push(JSON.parse(JSON.stringify(args)))};
  storage.set("nl-radio-panel-v1:multi",JSON.stringify({station:"npo_radio2",player:a,presets:[{station:"npo_radio1",player:a}]}));
  multi.hass=mHass;
  assert.equal(multi._speakerPicker.hidden,true);assert.equal(multi._radioRouteLink.hidden,false);
  await multi._setPage("multiroom");const radioRoute=findBy(multi._multiroom,n=>n.dataset.source==="radio");
  const extra=findBy(radioRoute,n=>n.className==="speaker-option"&&n.textContent==="B").children[0];extra.checked=true;extra.onchange();
  await multi._setPage("radio");
  assert.deepEqual(Array.from(multi._selectionIds()),[a,b]);assert.equal(multiCalls.length,0);
  assert.equal(multi._speakerVolumes.hidden,true);
  await multi._call("nl_radio","play_station",{station:"npo_radio2"});
  assert.deepEqual(multiCalls.splice(0),[["nl_radio","play_station",{station:"npo_radio2",media_player:a}],["nl_radio","play_station",{station:"npo_radio2",media_player:b}]]);
  await multi._call("media_player","volume_set",{volume_level:.4});
  assert.deepEqual(multiCalls.splice(0),[["media_player","volume_set",{volume_level:.4,entity_id:a}],["media_player","volume_set",{volume_level:.4,entity_id:b}]]);
  assert.equal(await wheel(multi._volume,-120),false);
  assert.equal(multiCalls.length,0);
  multi._prefs.volumeWheel=true;multi._save(["volumeWheel"]);
  assert.equal(await wheel(multi._volume,-120),true);
  assert.deepEqual(multiCalls.splice(0),[["media_player","volume_set",{volume_level:.26,entity_id:a}],["media_player","volume_set",{volume_level:.26,entity_id:b}]]);
  await multi._setPage("multiroom");
  const multiSlider=multi._multiVolumes.find(v=>v.ids.length===1&&v.ids[0]===b).slider;
  multi._prefs.volumeWheel=false;multi._save(["volumeWheel"]);
  assert.equal(await wheel(multiSlider,-120),false);assert.equal(multiCalls.length,0);
  multi._prefs.volumeWheel=true;multi._save(["volumeWheel"]);
  assert.equal(await wheel(multiSlider,-120),true);
  assert.deepEqual(multiCalls.splice(0),[["media_player","volume_set",{entity_id:b,volume_level:.26}]]);
  await multi._multiAction([b],"volume_set",24);
  assert.deepEqual(multiCalls.pop(),["media_player","volume_set",{entity_id:b,volume_level:.24}]);await multi._setPage("radio");
  await multi._setSelectedVolume(b,60);assert.deepEqual(multiCalls.pop(),["media_player","volume_set",{entity_id:b,volume_level:.6}]);
  await multi._call("media_player","media_stop");assert.equal(multiCalls.splice(0).length,2);
  multi._savePreset();multi._savePreset();
  assert.equal(multi._prefs.presets.length,2);
  const restoredMulti=newPanel();restoredMulti.hass=mHass;assert.deepEqual(Array.from(restoredMulti._selectionIds()),[a,b]);
  assert.deepEqual(Array.from(restoredMulti._prefs.presets[1].extraPlayers),[b]);
  await restoredMulti._playPreset(restoredMulti._prefs.presets[0]);
  assert.equal(multiCalls.splice(0).length,1);assert.deepEqual(Array.from(restoredMulti._selectionIds()),[a]);
  await restoredMulti._playPreset(restoredMulti._prefs.presets[1]);assert.equal(multiCalls.splice(0).length,2);
  multi.hass=mHass;multi._prefs.autoGroup=true;multi._save(["autoGroup"]);multi._render();
  await multi._call("nl_radio","play_station",{station:"npo_radio2"});
  assert.deepEqual(multiCalls.splice(0),[["media_player","join",{entity_id:a,group_members:[b]}],["nl_radio","play_station",{station:"npo_radio2",media_player:a}]]);
  mStates[a].attributes.group_members=[a,b];mStates[b].attributes.group_members=[a,b];multi.hass=mHass;
  await multi._call("nl_radio","play_station",{station:"npo_radio2"});assert.deepEqual(multiCalls.splice(0),[["nl_radio","play_station",{station:"npo_radio2",media_player:a}]]);
  mStates[a].attributes.group_members=[a,b,c];multi.hass=mHass;assert.equal(multi._play.disabled,true);
  await multi._call("nl_radio","play_station",{station:"npo_radio2"});assert.equal(multiCalls.length,0,"never change unselected group members");
  mStates[a].attributes.group_members=[a];mStates[b].attributes.group_members=[b];multi.hass=mHass;
  multi._prefs.extraPlayers=[c];multi._save(["extraPlayers"]);multi._render();assert.equal(multi._play.disabled,true,"cross-platform group blocked");
  multi._prefs.extraPlayers=[b];multi._prefs.autoGroup=false;multi._save(["extraPlayers","autoGroup"]);mStates[b].state="unavailable";multi.hass=mHass;
  assert.equal(multi._play.disabled,true);assert.deepEqual(Array.from(multi._selectionIds()),[a,b]);await multi._call("nl_radio","play_station",{station:"npo_radio2"});assert.equal(multiCalls.length,0);
  mStates[b].state="playing";multi.hass=mHass;multi._prefs.autoGroup=true;multi._save(["autoGroup"]);multi.hass={...mHass,callService:async(...args)=>{multiCalls.push(args);throw Error("join failed");}};
  await multi._call("nl_radio","play_station",{station:"npo_radio2"});assert.equal(multiCalls.length,1);assert.equal(multiCalls.pop()[1],"join");assert.equal(multi._failed,true);
  const cardOnly=newPanel();cardOnly.widget={kind:"playback",media_player:a};cardOnly.hass=mHass;assert.deepEqual(Array.from(cardOnly._selectionIds()),[a]);assert.equal(cardOnly._speakerPicker.hidden,true);
  // Dashboard station picker: manual preview, favorites, opt-in playback and safe multi-target selection.
  const quick=newPanel(),cardCalls=[],cardStates={...mStates,[a]:mp("A",[a]),[b]:mp("B",[b])};
  const cardHass={...mHass,user:{id:"quick-card"},states:cardStates,callService:async(...args)=>cardCalls.push(JSON.parse(JSON.stringify(args)))};
  storage.set("nl-radio-panel-v1:quick-card",JSON.stringify({station:"npo_radio2",player:a,favorites:["npo_radio1"],extraPlayers:[b],autoGroup:false}));
  quick.widget={kind:"playback"};quick.hass=cardHass;
  assert.equal(quick._cardPicker.hidden,false);
  assert.equal(quick._cardStation.value,"npo_radio2");
  await quick._chooseCardStation("npo_radio1");assert.equal(quick._prefs.station,"npo_radio1");assert.equal(cardCalls.length,0);
  quick._cardSearch.value="radio 2";quick._cardSearch.listeners.input();
  assert.ok(findBy(quick._cardStation,n=>n.tag==="option"&&n.value==="npo_radio2"));
  assert.equal(quick._cardStation.value,"npo_radio1");
  quick._toggleCardFavorite();assert.equal(quick._cardFavorites.hidden,true);
  quick._toggleCardFavorite();assert.equal(quick._cardFavorites.hidden,false);
  quick.widget={kind:"playback",play_on_select:true};
  await quick._chooseCardStation("npo_radio2");assert.deepEqual(cardCalls.splice(0),[["nl_radio","play_station",{station:"npo_radio2",media_player:a}]]);
  quick.widget={kind:"playback",play_on_select:true,multiple_players:true};
  assert.equal(quick._speakerPicker.hidden,false);
  await quick._chooseCardStation("npo_radio1");assert.deepEqual(cardCalls.splice(0),[["nl_radio","play_station",{station:"npo_radio1",media_player:a}],["nl_radio","play_station",{station:"npo_radio1",media_player:b}]]);
  cardStates[b].state="unavailable";quick.hass=cardHass;
  await quick._chooseCardStation("npo_radio2");assert.equal(cardCalls.length,0);
  cardStates[b].state="playing";quick.hass=cardHass;
  cardStates["sensor.active"]={state:"0",attributes:{nl_radio_kind:"listening",active_players:{[a]:{station_key:"npo_radio1"}}}};
  quick.widget={kind:"playback",follow_playing:true,play_on_select:true};quick.hass=cardHass;
  assert.equal(quick._prefs.station,"npo_radio1");assert.equal(cardCalls.length,0);
  quick.widget={kind:"playback",station:"npo_radio2",media_player:a,play_on_select:true,multiple_players:true};quick.hass=cardHass;
  assert.equal(quick._cardPicker.hidden,true);assert.equal(quick._speakerPicker.hidden,true);assert.deepEqual(Array.from(quick._selectionIds()),[a]);
  await quick._chooseCardStation("npo_radio1");assert.equal(cardCalls.length,0);
  const tabPanel=newPanel();tabPanel.hass={...hass,user:{id:"tab-order-test"}};
  tabPanel._editTabs.click();assert.equal(tabPanel._settingsTab,"tabs");
  const orderBefore=Array.from(tabPanel._prefs.order),upLabel=tabPanel._t.up+": "+tabPanel._t.recentTab;
  const up=findBy(tabPanel._settings,n=>n.getAttribute("aria-label")===upLabel);assert.ok(up);up.click();
  assert.equal(tabPanel._prefs.order[2],"history");assert.equal(tabPanel._detailTabs.children[0],tabPanel._tabButtons.history);
  const reopened=newPanel();reopened.hass={...hass,user:{id:"tab-order-test"}};assert.equal(reopened._prefs.order[2],"history");
  findBy(tabPanel._settings,n=>n.tag==="button"&&n.textContent===tabPanel._t.resetTabs).click();
  assert.deepEqual(Array.from(tabPanel._prefs.order),orderBefore);
  const historyLabel=tabPanel._t.show+" "+tabPanel._t.recentTab;
  const tabVisibility=findBy(tabPanel._settings,n=>n.getAttribute("aria-label")===historyLabel);
  assert.ok(tabVisibility);tabVisibility.checked=false;tabVisibility.onchange();
  tabPanel._settingsTab="layout";tabPanel._renderSettings();
  assert.equal(findBy(tabPanel._settings,n=>n.getAttribute("aria-label")===historyLabel),null);
  const mainVisibility=findBy(tabPanel._settings,n=>n.getAttribute("aria-label")===tabPanel._t.show+" "+tabPanel._t.now);
  assert.ok(mainVisibility);mainVisibility.checked=false;mainVisibility.onchange();
  findBy(tabPanel._settings,n=>n.tag==="button"&&n.textContent===tabPanel._t.reset).click();
  assert.equal(tabPanel._prefs.hidden.includes("history"),true);assert.equal(tabPanel._prefs.hidden.includes("hero"),false);
  tabPanel._prefs.hidden.push("hero");tabPanel._settingsTab="tabs";tabPanel._renderSettings();
  assert.equal(findBy(tabPanel._settings,n=>n.getAttribute("aria-label")===tabPanel._t.show+" "+tabPanel._t.now),null);
  findBy(tabPanel._settings,n=>n.tag==="button"&&n.textContent===tabPanel._t.resetTabs).click();
  assert.equal(tabPanel._prefs.hidden.includes("history"),false);assert.equal(tabPanel._prefs.hidden.includes("hero"),true);

  // Spotify: service/visible-player gating, exact provider URI, explicit playback,
  // config-entry fallback, failed searches and stale responses after account change.
  const sp=newPanel(),spCalls=[],spPlayer="media_player.spotify_test",spState={...hass.states,[spPlayer]:{state:"idle",attributes:{friendly_name:"Spotify speaker",supported_features:512|131072}}};
  const spHass={...hass,user:{id:"spotify-test"},states:spState,entities:{[spPlayer]:{platform:"music_assistant"}},services:{...hass.services,music_assistant:{search:{},play_media:{}}},callWS:async msg=>{
    if(msg.type==="frontend/get_user_data")return {};
    spCalls.push(JSON.parse(JSON.stringify(msg)));
    if(msg.type==="config/entity_registry/get")return {config_entry_id:"ma-entry"};
    if(msg.type==="nl_radio/spotify_playlist_tracks"&&msg.media_content_id==="library://playlist/7")return {next_offset:null,children:[
        {title:"Zed Artist - First",media_class:"track",media_content_id:"library://track/42",can_play:true},
        {title:"Alpha Artist - Second",media_class:"track",media_content_id:"spotify://track/1234567890123456789012",can_play:true},
        {title:"Zed Artist - First",media_class:"track",media_content_id:"library://track/42",can_play:true},
        {title:"Other provider track",media_class:"track",media_content_id:"deezer://track/123",can_play:true}
    ]};
    if(msg.type==="media_player/browse_media"){
      if(msg.media_content_id==="playlists")return {children:[{title:"My playlist",media_class:"playlist",media_content_id:"library://playlist/7",can_play:true,can_expand:true}]};
      if(msg.media_content_id==="library://playlist/7")return {children:[
        {title:"Zed Artist - First",media_class:"track",media_content_id:"library://track/42",can_play:true},
        {title:"Alpha Artist - Second",media_class:"track",media_content_id:"spotify://track/1234567890123456789012",can_play:true},
        {title:"Zed Artist - First",media_class:"track",media_content_id:"library://track/42",can_play:true},
        {title:"Other provider track",media_class:"track",media_content_id:"deezer://track/123",can_play:true}
      ]};
      throw Error("not found");
    }
    return {response:{tracks:[{name:"Track",uri:"spotify://track/1234567890123456789012"},{name:"Instance",uri:"spotify--abc123://track/zyxwvutsrqponmlkjihgfe"},{name:"Library",uri:"library://track/55"},{name:"Other",uri:"deezer://track/1234567890123456789012"},{name:"Mapped",uri:"library://track/99",provider_mappings:[{provider_domain:"spotify",item_id:"abcdefghijklmnopqrstuv"}]},{name:"Wrong type",uri:"spotify://album/1234567890123456789012"}]}};
  },callService:async(...args)=>spCalls.push(JSON.parse(JSON.stringify(args)))};
  storage.set("nl-radio-panel-v1:spotify-test",JSON.stringify({musicMode:"search",musicPlaylistSource:"all"}));
  sp.hass=spHass;
  assert.equal(sp._pageNav.hidden,false);assert.equal(sp._spotify.hidden,true);assert.equal(spCalls.length,0);
  sp._setMusicPage(true);assert.equal(sp._wrap.hidden,true);assert.equal(sp._spotify.hidden,false);assert.equal(sp._spotifyModel().kind,"all");
  sp._spotifyModel().query="Song";sp._spotifyModel().artist="Artist";sp._spotifyModel().kind="track";
  await sp._searchSpotify();
  assert.equal(spCalls[0].entity_id,spPlayer);assert.equal(spCalls[1].service_data.artist,"Artist");
  assert.equal(sp._spotifyModel().results.length,4);
  assert.equal(sp._spotifyModel().results[1].uri,"spotify--abc123://track/zyxwvutsrqponmlkjihgfe");
  assert.equal(sp._spotifyModel().results[3].uri,"library://track/55");
  assert.equal(sp._spotifyModel().results[2].uri,"library://track/99");assert.equal(sp._spotifyModel().results[2].spotify,"spotify://track/abcdefghijklmnopqrstuv");
  await sp._playSpotify({uri:"spotify://track/1234567890123456789012",kind:"track"});assert.equal(spCalls.length,2);
  await sp._playSpotify(sp._spotifyModel().results[0]);
  assert.deepEqual(spCalls[2],["music_assistant","play_media",{entity_id:spPlayer,media_id:"spotify://track/1234567890123456789012",media_type:"track",enqueue:"replace"}]);
  await sp._playSpotify(sp._spotifyModel().results[2]);assert.equal(spCalls[3][2].media_id,"library://track/99");
  sp.hass={...spHass,callService:async(...args)=>{spCalls.push(JSON.parse(JSON.stringify(args)));if(!args[2].media_id.startsWith("https://"))throw Error("media not found");}};
  const failed=sp._spotifyModel().results[0];await sp._playSpotify(failed);assert.equal(sp._spotifyModel().retry,failed);assert.equal(spCalls.length,5);
  await sp._playSpotify(failed,true);assert.equal(spCalls[5][2].media_id,"https://open.spotify.com/track/1234567890123456789012");assert.equal(sp._spotifyModel().playStatus,"spotifySent");
  sp.hass=spHass;sp._spotifyModel().mode="library";
  await sp._loadMusicLibrary();
  assert.deepEqual(spCalls[6],{type:"media_player/browse_media",entity_id:spPlayer,media_content_type:"playlist",media_content_id:"playlists"});
  const playlist=sp._spotifyModel().library[0];assert.equal(playlist.name,"My playlist");
  const openTile=findBy(sp._spotify,n=>n.tag==="button"&&n.className==="music-open-tile");
  assert.equal(openTile.getAttribute("aria-label"),"Openen: My playlist");
  assert.ok(findBy(openTile,n=>n.className==="music-artwork"));
  assert.ok(findBy(openTile,n=>n.className==="spotify-info"),"title and cover share a navigation button");
  await openTile.listeners.click();
  assert.equal(spCalls[7].media_content_id,"library://playlist/7");
  const items=sp._spotifyModel().detail[0].items;
  assert.deepEqual(Array.from(items,x=>x.name),["Zed Artist - First","Alpha Artist - Second","Zed Artist - First","Other provider track"]);
  assert.equal(items[3].canPlay,false);assert.equal(spCalls.length,8);
  const originalNames=Array.from(items,x=>x.name);
  const displayedTracks=()=>{const found=[];const walk=n=>{if(n.className.includes("music-track-row"))found.push(n.querySelector("strong").textContent);for(const child of n.children)walk(child);};walk(sp._spotify);return found;};
  const sortBy=mode=>{const pick=findBy(sp._spotify,n=>n.tag==="select"&&n.getAttribute("aria-label")==="Sorteer nummers");pick.value=mode;pick.onchange();};
  assert.deepEqual(displayedTracks(),originalNames);
  sortBy("nameAsc");assert.deepEqual(displayedTracks(),[originalNames[0],originalNames[2],originalNames[3],originalNames[1]]);
  sortBy("nameDesc");assert.deepEqual(displayedTracks(),[originalNames[1],originalNames[3],originalNames[0],originalNames[2]]);
  sortBy("artistAsc");assert.deepEqual(displayedTracks(),[originalNames[1],originalNames[0],originalNames[2],originalNames[3]]);
  sortBy("reverse");assert.deepEqual(displayedTracks(),[...originalNames].reverse());
  sortBy("original");assert.deepEqual(displayedTracks(),originalNames);
  assert.deepEqual(Array.from(items,x=>x.name),originalNames,"sorting never mutates playlist contents");
  assert.equal(spCalls.length,8,"sorting sends no playback or browse commands");
  assert.equal(findBy(sp._spotify,n=>n.tag==="option"&&n.value==="added").disabled,true);

  await sp._playSpotify(items[0]);assert.equal(spCalls[8][2].media_id,"library://track/42");
  sp.scrollTop=650;
  await sp._playSpotify(playlist);assert.equal(spCalls[9][2].media_id,"library://playlist/7");
  assert.equal(sp.scrollTop,650,"playback preserves music scroll state");
  assert.ok(findBy(sp._spotify,n=>n.className.includes("music-track-row")));
  assert.ok(findBy(sp._spotify,n=>n.className==="music-artwork"),"missing covers reserve a placeholder");
  const back=findBy(sp._spotify,n=>n.tag==="button"&&n.textContent===sp._t.musicBack);
  back.click();assert.equal(sp.scrollTop,0,"back restores parent scroll");
  assert.ok(findBy(sp._spotify,n=>n.className.includes("music-tile")));

  // Reorder only library collections; stable IDs survive a new panel and refresh.
  const second={...playlist,uri:"library://playlist/8",name:"Second"};
  const third={...playlist,uri:"library://playlist/9",name:"Third"};
  const newPlaylist={...playlist,uri:"library://playlist/10",name:"New"};
  const model=sp._spotifyModel();model.library=[playlist,second,third];model.reorderPlaylists=true;
  const reorderCalls=spCalls.length;
  sp._movePlaylist(third,"top");
  assert.deepEqual(Array.from(sp._orderedPlaylists(model.library),x=>x.name),["Third","My playlist","Second"]);
  sp._movePlaylist(third,1);
  assert.deepEqual(Array.from(sp._orderedPlaylists(model.library),x=>x.name),["My playlist","Third","Second"]);
  assert.deepEqual(Array.from(sp._orderedPlaylists([newPlaylist,third,second,playlist]),x=>x.name),["My playlist","Third","Second","New"]);
  sp.hass=spHass;
  assert.equal(sp._prefs.musicPlaylistOrder[1],"library://playlist/9");
  assert.equal(spCalls.length,reorderCalls);
  sp._prefs.musicPlaylistOrder=[];sp._save(["musicPlaylistOrder"]);model.reorderPlaylists=false;
  const savedRadio=sp._prefs.station;sp._setMusicPage(false);assert.equal(sp._wrap.hidden,false);assert.equal(sp._spotify.hidden,true);
  sp.hass={...spHass,callWS:async()=>{throw Error("unavailable");}};
  await sp._searchSpotify();assert.equal(sp._spotifyModel().status,"spotifyError");assert.equal(sp._spotifyModel().results.length,0);
  assert.equal(sp._prefs.station,savedRadio);
  sp.hass={...spHass,services:hass.services};assert.equal(sp._pageNav.hidden,true);assert.equal(sp._wrap.hidden,false);
  assert.equal(sp._spotifyState,null);
  // Music page and speaker are browser/user preferences, not radio selection.
  // Legacy preferences default to the library; opening restores the selected category.
  const viewCalls=[],viewHass={...spHass,user:{id:"music-view-test"},callWS:async msg=>{
    if(msg.type==="frontend/get_user_data")return {};
    viewCalls.push(msg);return {children:[]};
  }};
  storage.set("nl-radio-panel-v1:music-view-test",JSON.stringify({musicPlaylistSource:"all"}));
  const firstView=newPanel();firstView.hass=viewHass;
  assert.equal(firstView._spotifyModel().mode,"library");assert.equal(viewCalls.length,0);
  await firstView._setMusicPage(true);
  await Promise.resolve();
  assert.equal(viewCalls[0].media_content_id,"playlists");assert.equal(firstView._spotifyModel().libraryLoaded,true);
  findBy(firstView._spotify,n=>n.tag==="button"&&n.textContent==="Album").click();
  await Promise.resolve();assert.equal(viewCalls.at(-1).media_content_id,"albums");
  const restoredView=newPanel();restoredView.hass=viewHass;
  await Promise.resolve();assert.equal(restoredView._spotifyModel().mode,"library");assert.equal(restoredView._spotifyModel().libraryKind,"album");
  assert.equal(viewCalls.at(-1).media_content_id,"albums");
  findBy(restoredView._spotify,n=>n.tag==="button"&&n.textContent==="Zoeken").click();
  findBy(restoredView._spotify,n=>n.tag==="button"&&n.textContent==="Artiest").click();
  const priorViewCalls=viewCalls.length,restoredSearch=newPanel();restoredSearch.hass=viewHass;
  assert.equal(restoredSearch._spotifyModel().mode,"search");assert.equal(restoredSearch._spotifyModel().kind,"artist");assert.equal(viewCalls.length,priorViewCalls);
  findBy(restoredSearch._spotify,n=>n.tag==="button"&&n.textContent==="Mijn bibliotheek").click();
  await Promise.resolve();assert.equal(restoredSearch._spotifyModel().libraryKind,"album");assert.equal(viewCalls.at(-1).media_content_id,"albums");
  // Spotify-only uses the provider-specific folder, even for anonymous library IDs.
  const sourceCalls=[],folder=(path,title)=>({media_class:"directory",media_content_type:"folder",media_content_id:JSON.stringify([path,title]),title,can_expand:true});
  const provider=folder("spotify--fixture://","Spotify"),playlistFolder=folder("spotify--fixture://playlists","Playlists");
  const sourceHass={...spHass,user:{id:"music-source-test"},callWS:async msg=>{
    if(msg.type==="frontend/get_user_data")return {};
    sourceCalls.push(msg);
    if(msg.media_content_id==="playlists")return {children:[{title:"Generic MA",media_class:"playlist",media_content_id:"library://playlist/8",can_play:true}]};
    if(!msg.media_content_id)return {children:[provider,folder("other://","Other")]};
    if(msg.media_content_id===provider.media_content_id)return {children:[playlistFolder]};
    if(msg.media_content_id===playlistFolder.media_content_id)return {children:[{title:"Imported from Spotify",media_class:"playlist",media_content_id:"library://playlist/9",can_play:true,can_expand:true}]};
    throw Error("unexpected browse");
  }};
  const sourcePanel=newPanel();sourcePanel.hass=sourceHass;
  const sourceModel=sourcePanel._spotifyModel();assert.equal(sourceModel.playlistSource,"spotify");
  await sourcePanel._setMusicPage(true);for(let i=0;i<20&&sourceModel.busy;i++)await Promise.resolve();
  assert.equal(sourceModel.busy,false);
  assert.deepEqual(Array.from(sourceModel.library,row=>[row.name,row.uri,row.spotifyProvider]),[["Imported from Spotify","library://playlist/9",true]]);
  assert.equal(sourceCalls.at(-1).media_content_id,playlistFolder.media_content_id);
  const restoredSource=newPanel();restoredSource.hass=sourceHass;assert.equal(restoredSource._spotifyModel().playlistSource,"spotify");
  sourceModel.playlistSource="all";sourcePanel._rememberMusicView(sourceModel);sourceModel.libraryLoaded=false;await sourcePanel._loadMusicLibrary();
  assert.equal(sourceModel.library[0].name,"Generic MA");
  const restoredAll=newPanel();restoredAll.hass=sourceHass;assert.equal(restoredAll._spotifyModel().playlistSource,"all");
  sourceModel.playlistSource="spotify";sourcePanel._rememberMusicView(sourceModel);sourceModel.libraryLoaded=false;
  // HA 2026.12 root has only a generic library; use the local attribution command.
  sourcePanel.hass={...sourceHass,callWS:async msg=>{
    if(msg.type==="media_player/browse_media"&&!msg.media_content_id)return {children:[{title:"Playlists",media_content_id:"playlists",media_content_type:"music_assistant",can_expand:true}]};
    if(msg.media_content_id==="playlists")return {children:[
      {title:"Generic MA",media_class:"playlist",media_content_id:"library://playlist/8",can_play:true},
      {title:"Imported from Spotify",media_class:"playlist",media_content_id:"library://playlist/9",can_play:true,can_expand:true},
    ]};
    if(msg.type==="nl_radio/spotify_playlist_ids"){
      assert.equal(msg.entity_id,spPlayer);assert.deepEqual(Array.from(msg.uris),["library://playlist/8","library://playlist/9"]);
      return {uris:["library://playlist/9","library://playlist/100"]};
    }
    throw Error("unexpected command");
  }};
  await sourcePanel._loadMusicLibrary();for(let i=0;i<30&&sourceModel.busy;i++)await Promise.resolve();
  assert.deepEqual(Array.from(sourceModel.library,row=>[row.name,row.uri,row.spotifyProvider]),[["Imported from Spotify","library://playlist/9",true]]);
  sourcePanel.hass={...sourceHass,callWS:async msg=>{
    if(msg.media_content_id==="playlists")return {children:[{title:"Unknown provider",media_class:"playlist",media_content_id:"library://playlist/8"}]};
    if(msg.type==="nl_radio/spotify_playlist_ids")throw Error("unsupported");
    return {children:[]};
  }};
  await sourcePanel._loadMusicLibrary();for(let i=0;i<30&&sourceModel.busy;i++)await Promise.resolve();assert.equal(sourceModel.browseStatus,"musicSpotifyPlaylistUnavailable");assert.equal(sourceModel.library.length,0);
  // An existing but empty provider folder must not suppress the generic library.
  sourcePanel.hass={...sourceHass,callWS:async msg=>{
    if(msg.type==="media_player/browse_media"&&!msg.media_content_id)return {children:[provider]};
    if(msg.media_content_id===provider.media_content_id)return {children:[playlistFolder]};
    if(msg.media_content_id===playlistFolder.media_content_id)return {children:[]};
    if(msg.media_content_id==="playlists")return {children:[{title:"Spotify restored",media_class:"playlist",media_content_id:"library://playlist/9",can_play:true,can_expand:true}]};
    if(msg.type==="nl_radio/spotify_playlist_ids")return {uris:["library://playlist/9"]};
    throw Error("unexpected command");
  }};
  await sourcePanel._loadMusicLibrary();
  assert.deepEqual(Array.from(sourceModel.library,row=>row.name),["Spotify restored"]);
  sourcePanel.hass={...sourceHass,callWS:async msg=>{
    if(msg.media_content_id==="playlists")return {children:[{title:"Other provider",media_class:"playlist",media_content_id:"library://playlist/8"}]};
    if(msg.type==="nl_radio/spotify_playlist_ids")return {uris:[]};
    return {children:[]};
  }};
  await sourcePanel._loadMusicLibrary();
  assert.equal(sourceModel.browseStatus,"musicSpotifyPlaylistUnconfirmed");
  assert.equal(sourceModel.library.length,0);
  const largePlaylist={name:"Large playlist",kind:"playlist",uri:"library://playlist/9",canPlay:true,canExpand:true};
  sourceModel.library=[largePlaylist];sourceModel.browseStatus="";
  const offsets=[];
  sourcePanel.hass={...sourceHass,callWS:async msg=>{
    if(msg.type!=="nl_radio/spotify_playlist_tracks")throw Error("unexpected command");
    offsets.push(msg.offset);
    const count=Math.max(0,Math.min(500,1500-msg.offset));
    return {next_offset:count===500?msg.offset+count:null,children:Array.from({length:count},(_,i)=>({title:"Artist - Track "+(msg.offset+i+1),media_class:"track",media_content_id:"library://track/"+(msg.offset+i+1),can_play:true}))};
  }};
  await sourcePanel._browseMusic(largePlaylist);
  assert.deepEqual(offsets,[0,500,1000,1500]);
  assert.equal(sourceModel.detail[0].items.length,1500);
  assert.equal(sourceModel.detail[0].partial,false);
  const largeSort=findBy(sourcePanel._spotify,n=>n.tag==="select"&&n.getAttribute("aria-label")==="Sorteer nummers");
  largeSort.value="reverse";largeSort.onchange();
  assert.equal(findBy(sourcePanel._spotify,n=>n.className.includes("music-track-row")).querySelector("strong").textContent,"Artist - Track 1500");
  assert.equal(sourceModel.detail[0].items[0].name,"Artist - Track 1");
  const orderedCommands=[];
  // Older HA rejects the optional shuffle field and large requests. Require
  // a separate shuffle command and check the complete ordered queue.
  const sortedHass={...sourcePanel._hass,states:{...sourcePanel._hass.states,[spPlayer]:{...sourcePanel._hass.states[spPlayer],attributes:{...sourcePanel._hass.states[spPlayer].attributes,supported_features:512|131072|32768,shuffle:true}}},services:{...sourcePanel._hass.services,media_player:{shuffle_set:{}}},callService:async(...args)=>{
    if(args[1]==="play_media"){assert.ok(!("shuffle" in args[2]));assert.ok(args[2].media_id.length<=25);}
    orderedCommands.push(JSON.parse(JSON.stringify(args)));
  }};
  sourcePanel.hass=sortedHass;
  await sourcePanel._playSpotify(largePlaylist);
  assert.equal(sourceModel.playStatus,"spotifySent");
  assert.equal(orderedCommands.length,61);
  assert.deepEqual(orderedCommands[0],["media_player","shuffle_set",{entity_id:spPlayer,shuffle:false}]);
  const reverseCommands=orderedCommands.slice(1).map(x=>x[2]);
  assert.ok(reverseCommands.every(x=>x.media_type==="track"));
  assert.equal(reverseCommands[0].enqueue,"replace");assert.ok(reverseCommands.slice(1).every(x=>x.enqueue==="add"));
  const reverseQueue=reverseCommands.flatMap(x=>x.media_id);
  assert.equal(reverseQueue.length,1500);
  assert.equal(reverseQueue[0],"library://track/1500");assert.equal(reverseQueue.at(-1),"library://track/1");
  orderedCommands.length=0;
  await sourcePanel._playSpotify(sourceModel.detail[0].items[1498]);
  const suffix=orderedCommands.slice(1).flatMap(x=>x[2].media_id);
  assert.equal(suffix[0],"library://track/1499");assert.equal(suffix.length,1499);
  let batches=0;
  sourcePanel.hass={...sortedHass,callService:async(...args)=>{if(args[1]==="play_media"&&++batches===2)throw Error("append failed");}};
  await sourcePanel._playSpotify(largePlaylist);assert.equal(sourceModel.playStatus,"musicQueuePartial");assert.equal(batches,2);
  // Hold an append in flight: transport stays usable, but starting another
  // playlist remains blocked. Stop sends immediately, cancels future batches
  // and compensates for a late in-flight write.
  let finishAppend,appendStarted;
  const appendReady=new Promise(resolve=>{appendStarted=resolve;});
  const queueCalls=[];
  const busyHass={...sortedHass,states:{...sortedHass.states,[spPlayer]:{state:"playing",attributes:{...sortedHass.states[spPlayer].attributes,supported_features:512|131072|32768|1|2|4|8|16|32|4096|16384,media_duration:240,media_position:5,volume_level:.3}}},callService:async(...a)=>{
    queueCalls.push(a);
    if(a[1]==="play_media"&&a[2].enqueue==="add"){appendStarted();await new Promise(resolve=>{finishAppend=resolve;});}
  }};
  sourcePanel.hass=busyHass;
  const loading=sourcePanel._playSpotify(largePlaylist);
  await appendReady;
  assert.equal(sourceModel.busy,false);assert.equal(sourceModel.playBusy,true);
  assert.equal(sourceModel.queueAppending,true);
  for(const key of ["previous","play","stop","next","shuffle","mute"])assert.equal(sourcePanel._musicControls.buttons[key].disabled,false,key);
  assert.equal(sourcePanel._musicControls.volume.disabled,false);
  assert.equal(sourcePanel._musicControls.position.disabled,false);
  await sourcePanel._musicTransport("play");await sourcePanel._musicTransport("volume",25);
  assert.ok(queueCalls.some(a=>a[1]==="media_pause"));
  assert.ok(queueCalls.some(a=>a[1]==="volume_set"&&a[2].volume_level===.25));
  // Navigation stays available before stop, even during an append.
  const savedLargeDetail=sourceModel.detail[0];
  const library=findBy(sourcePanel._spotify,n=>n.tag==="button"&&n.textContent==="Mijn bibliotheek");
  const searchMode=findBy(sourcePanel._spotify,n=>n.tag==="button"&&n.textContent==="Zoeken");
  const queueBack=findBy(sourcePanel._spotify,n=>n.tag==="button"&&n.textContent==="Terug");
  assert.equal(library.disabled,false);assert.equal(searchMode.disabled,false);assert.equal(queueBack.disabled,false);
  assert.equal(findBy(sourcePanel._spotify,n=>n.tag==="button"&&n.textContent==="Alles afspelen").disabled,true);
  queueBack.click();assert.equal(sourceModel.detail.length,0);
  assert.equal(findBy(sourcePanel._spotify,n=>n.tag==="button"&&n.className==="music-open-tile").disabled,false);
  const albumTab=findBy(sourcePanel._spotify,n=>n.tag==="button"&&n.textContent==="Album");
  assert.equal(albumTab.disabled,false);
  let finishAlbum;
  sourcePanel._hass.callWS=async msg=>{
    if(msg.media_content_id==="albums")return new Promise(resolve=>{finishAlbum=()=>resolve({children:[{title:"Album fixture",media_class:"album",media_content_id:"library://album/7",can_play:true,can_expand:true}]});});
    throw Error("unexpected browse");
  };
  albumTab.click();
  assert.equal(sourceModel.busy,true);assert.equal(sourceModel.playBusy,true);
  const stopping=sourcePanel._musicTransport("stop");
  await stopping;
  assert.equal(queueCalls.filter(a=>a[1]==="media_stop").length,1,"stop must not wait for append");
  assert.equal(sourceModel.busy,true);assert.equal(sourceModel.playBusy,true);
  assert.equal(sourceModel.queueCancelling,true);assert.equal(sourceModel.queueStopSent,true);
  assert.equal(sourcePanel._musicControls.buttons.stop.disabled,false);
  finishAppend();await loading;
  assert.equal(queueCalls.filter(a=>a[1]==="media_stop").length,2,"late append gets a compensating stop");
  assert.equal(queueCalls.filter(a=>a[1]==="play_media").length,2);
  assert.equal(queueCalls.at(-1)[1],"media_stop");
  assert.equal(sourceModel.busy,true,"playback completion must not release an active browse");assert.equal(sourceModel.playBusy,false);assert.equal(sourceModel.queueAppending,false);
  finishAlbum();for(let i=0;i<20&&sourceModel.busy;i++)await Promise.resolve();
  assert.equal(sourceModel.library[0].name,"Album fixture");assert.equal(sourceModel.busy,false);
  assert.equal(sourcePanel._musicControls.buttons.play.disabled,false);
  // Restore fixture collection for the next sorted-queue test.
  sourceModel.library=[largePlaylist];sourceModel.libraryKind="playlist";sourceModel.detail=[savedLargeDetail];sourcePanel._renderSpotify();
  // Initial replace can remain pending even when HA already reports playing.
  let finishReplace,replaceStarted;
  const replaceReady=new Promise(resolve=>{replaceStarted=resolve;});
  const initialCalls=[];
  sourcePanel.hass={...busyHass,callService:async(...a)=>{
    initialCalls.push(a);
    if(a[1]==="play_media"){replaceStarted();await new Promise(resolve=>{finishReplace=resolve;});}
  }};
  const starting=sourcePanel._playSpotify(largePlaylist);
  await replaceReady;
  assert.equal(sourceModel.queueAppending,true);
  for(const key of ["previous","play","stop","next","shuffle","mute"])assert.equal(sourcePanel._musicControls.buttons[key].disabled,false,key);
  // An unrelated transport request must not lock Stop.
  let finishPause;
  const pauseCalls=sourcePanel._hass.callService;
  sourcePanel._hass.callService=async(...a)=>{if(a[1]==="media_pause"){initialCalls.push(a);await new Promise(resolve=>{finishPause=resolve;});}else await pauseCalls(...a);};
  const pausing=sourcePanel._musicTransport("play");
  assert.equal(sourcePanel._musicControls.buttons.stop.disabled,false);
  await sourcePanel._musicTransport("stop");
  assert.equal(initialCalls.filter(a=>a[1]==="media_stop").length,1);
  assert.equal(findBy(sourcePanel._spotify,n=>n.tag==="button"&&n.textContent==="Mijn bibliotheek").disabled,false);
  assert.equal(findBy(sourcePanel._spotify,n=>n.tag==="button"&&n.textContent==="Terug").disabled,false);
  finishPause();await pausing;
  finishReplace();await starting;
  assert.equal(initialCalls.filter(a=>a[1]==="play_media").length,1);
  assert.equal(initialCalls.filter(a=>a[1]==="media_stop").length,2);
  assert.equal(sourceModel.busy,false);
  // Browsing another category during a running, non-cancelled queue must
  // not interrupt playback or change the captured track order.
  let continueReplace,continueStarted;
  const continueReady=new Promise(resolve=>{continueStarted=resolve;});
  const continueCalls=[];
  sourcePanel.hass={...busyHass,callWS:async msg=>{
    if(msg.media_content_id==="albums")return {children:[{title:"Other album",media_class:"album",media_content_id:"library://album/8",can_play:true}]};
    throw Error("unexpected browse");
  },callService:async(...a)=>{
    if(a[1]==="play_media"){continueCalls.push(a[2]);if(a[2].enqueue==="replace"){continueStarted();await new Promise(resolve=>{continueReplace=resolve;});}}
  }};
  const continuing=sourcePanel._playSpotify(largePlaylist);
  await continueReady;
  findBy(sourcePanel._spotify,n=>n.tag==="button"&&n.textContent==="Terug").click();
  findBy(sourcePanel._spotify,n=>n.tag==="button"&&n.textContent==="Album").click();
  for(let i=0;i<20&&sourceModel.busy;i++)await Promise.resolve();
  assert.equal(sourceModel.library[0].name,"Other album");
  assert.equal(sourceModel.playBusy,true);
  continueReplace();await continuing;
  assert.equal(continueCalls.length,60);
  assert.deepEqual(continueCalls.flatMap(x=>x.media_id),reverseQueue);
  assert.equal(sourceModel.library[0].name,"Other album");assert.equal(sourceModel.playStatus,"spotifySent");
  sourceModel.library=[largePlaylist];sourceModel.libraryKind="playlist";sourceModel.detail=[savedLargeDetail];
  sourcePanel.hass=sortedHass;sourcePanel._renderSpotify();
  const largeOriginal=findBy(sourcePanel._spotify,n=>n.tag==="select"&&n.getAttribute("aria-label")==="Sorteer nummers");
  largeOriginal.value="original";largeOriginal.onchange();
  assert.equal(findBy(sourcePanel._spotify,n=>n.className.includes("music-track-row")).querySelector("strong").textContent,"Artist - Track 1");
  sourceModel.detail=[];
  sourcePanel.hass={...sourceHass,callWS:async msg=>{
    if(msg.offset>0)throw Error("older server");
    return {next_offset:500,children:[{title:"Partial playlist track",media_class:"track",media_content_id:"library://track/1",can_play:true}]};
  }};
  await sourcePanel._browseMusic(largePlaylist);
  assert.equal(sourceModel.detail[0].partial,true);
  assert.equal(findBy(sourcePanel._spotify,n=>n.tag==="select"&&n.getAttribute("aria-label")==="Sorteer nummers").disabled,true);
  // Reload the panel from the same user preferences without reusing its
  // in-memory collection. Resolve a fresh row and retain sort, never play.
  const navigationKey="nl-radio-panel-v1:music-navigation",navigationCalls=[];
  const navigationHass={...spHass,user:{id:"music-navigation"},callService:async(...a)=>navigationCalls.push(a),callWS:async msg=>{
    if(msg.type==="frontend/get_user_data")return {};
    if(msg.media_content_id==="playlists")return {children:[{title:"Fresh playlist",media_class:"playlist",media_content_id:"library://playlist/9",can_play:true,can_expand:true}]};
    if(msg.type==="nl_radio/spotify_playlist_tracks")return {next_offset:null,children:[{title:"First",media_class:"track",media_content_id:"library://track/1",can_play:true},{title:"Second",media_class:"track",media_content_id:"library://track/2",can_play:true}]};
    throw Error("unexpected browse");
  }};
  storage.set(navigationKey,JSON.stringify({musicPage:"spotify",musicPlayer:spPlayer,musicPlaylistSource:"all"}));
  const navigation=newPanel();navigation.hass=navigationHass;await navigation._loadMusicLibrary();
  for(let i=0;i<30&&navigation._spotifyModel().busy;i++)await Promise.resolve();
  await navigation._openMusicCollection(navigation._spotifyModel().library[0]);
  const navigationSort=findBy(navigation._spotify,n=>n.tag==="select"&&n.getAttribute("aria-label")==="Sorteer nummers");
  navigationSort.value="reverse";navigationSort.onchange();
  const savedNavigation=JSON.parse(storage.get(navigationKey)).musicCollection;
  assert.equal(savedNavigation.path[0].uri,"library://playlist/9");
  assert.equal(savedNavigation.path[0].trackSort,"reverse");
  assert.equal(savedNavigation.path[0].items,undefined);
  const reopenedNavigation=newPanel();reopenedNavigation.hass=navigationHass;
  for(let i=0;i<50&&(reopenedNavigation._spotifyModel().busy||!reopenedNavigation._spotifyModel().detail.length);i++)await Promise.resolve();
  assert.equal(reopenedNavigation._spotifyModel().detail[0].row.name,"Fresh playlist");
  assert.equal(reopenedNavigation._spotifyModel().detail[0].trackSort,"reverse");
  assert.equal(findBy(reopenedNavigation._spotify,n=>n.className.includes("music-track-row")).querySelector("strong").textContent,"Second");
  assert.equal(navigationCalls.length,0);
  findBy(reopenedNavigation._spotify,n=>n.tag==="button"&&n.textContent==="Terug").click();
  assert.equal(JSON.parse(storage.get(navigationKey)).musicCollection,null);
  assert.equal(JSON.parse(storage.get(navigationKey)).musicTrackSorts[0].sort,"reverse");
  await reopenedNavigation._openMusicCollection(reopenedNavigation._spotifyModel().library[0]);
  assert.equal(reopenedNavigation._spotifyModel().detail[0].trackSort,"reverse");
  findBy(reopenedNavigation._spotify,n=>n.tag==="button"&&n.textContent==="Terug").click();
  const afterBack=newPanel();afterBack.hass=navigationHass;
  for(let i=0;i<50&&(afterBack._spotifyModel().busy||!afterBack._spotifyModel().libraryLoaded);i++)await Promise.resolve();
  await afterBack._openMusicCollection(afterBack._spotifyModel().library[0]);
  assert.equal(afterBack._spotifyModel().detail[0].trackSort,"reverse");
  assert.equal(navigationCalls.length,0);

  storage.set(navigationKey,JSON.stringify({musicPage:"spotify",musicPlayer:spPlayer,musicPlaylistSource:"all",musicCollection:{...savedNavigation,path:[{kind:"playlist",uri:"https://invalid.example/playlist"}]}}));
  const invalidNavigation=newPanel();invalidNavigation.hass=navigationHass;
  assert.equal(invalidNavigation._spotifyModel().restoreCollection,null);
  const playing={...spHass,states:{...spHass.states,[spPlayer]:{state:"playing",attributes:{friendly_name:"Spotify speaker",supported_features:512|131072|1|2|4|8|16|32|4096|16384,media_title:"Current music",media_artist:"Artist",media_album_name:"Album",entity_picture:"https://example.com/album.jpg",media_duration:200,media_position:30,media_position_updated_at:"2026-12-21T11:59:50Z",volume_level:.4}}}};
  playing.states["sensor.stream"]={...playing.states["sensor.stream"],attributes:{...playing.states["sensor.stream"].attributes,station_color:[255,0,0]}};
  sp.hass=playing;sp._prefs.stationColors=true;sp._save(["stationColors"]);sp._render();
  const radioAccent=sp.style["--studio-blue"],navAccent=sp._bar.style["--studio-blue"];
  assert.notEqual(radioAccent,navAccent);
  await sp._setMusicPage(true);
  const musicAccent=sp.style["--studio-blue"];
  assert.notEqual(musicAccent,radioAccent);assert.equal(sp._bar.style["--studio-blue"],musicAccent);
  assert.equal(sp._musicControls.title.textContent,"Current music");assert.equal(sp._musicControls.artist.textContent,"Artist");
  assert.equal(sp._musicControls.position.value,"40");assert.equal(sp._musicControls.duration.textContent,"3:20");
  assert.equal(sp._musicControls.volume.value,"40");assert.equal(sp._musicControls.buttons.next.disabled,false);
  const screenCalls=spCalls.length;
  sp.scrollTop=321;await sp._toggleFull();assert.equal(sp.hasAttribute("full"),true);
  assert.equal(sp.hasAttribute("music-view"),true);assert.equal(sp._spotify.hidden,false);assert.equal(sp._wrap.hidden,true);
  assert.equal(sp._fullButton.hidden,false);assert.equal(sp._fullButton.title,"Sluiten");assert.equal(sp._musicControls.title.textContent,"Current music");
  await sp._toggleFull();assert.equal(sp.hasAttribute("full"),false);assert.equal(sp._spotify.hidden,false);assert.equal(sp.scrollTop,321);
  assert.equal(spCalls.length,screenCalls,"fullscreen changes no playback");
  const radioPrefs=JSON.stringify(sp._prefs.appearance);
  sp._settingsTab="appearance";sp._renderSettings();
  const color=findBy(sp._settings,n=>n.getAttribute("aria-label")===sp._t.primaryAccent);
  color.value="#bb55ee";color.listeners.change();
  assert.equal(sp._prefs.musicAppearance.primary,"#bb55ee");assert.notEqual(sp.style["--studio-blue"],musicAccent);
  assert.equal(JSON.stringify(sp._prefs.appearance),radioPrefs);
  const day=findBy(sp._settings,n=>n.tag==="button"&&n.textContent===sp._t.dayMode);day.click();
  assert.equal(sp.getAttribute("data-theme"),"day");
  const savedTheme=newPanel();savedTheme.hass=playing;
  assert.equal(savedTheme._prefs.musicAppearance.primary,"#bb55ee");assert.equal(savedTheme.getAttribute("data-theme"),"day");
  findBy(sp._settings,n=>n.tag==="button"&&n.textContent===sp._t.resetAppearance).click();
  findBy(sp._settings,n=>n.tag==="button"&&n.textContent===sp._t.systemMode).click();
  assert.equal(sp._prefs.musicAppearance.primary,"#1ed760");assert.equal(sp.style["--studio-blue"],musicAccent);
  // Existing beta 8 Spotify prefs opted out by default: Radio's shared holiday
  // selection now controls Spotify (including fullscreen) regardless of that flag.
  sp._prefs.musicAppearance.holidayMode="normal";
  sp._prefs.appearance.holidayMode="auto";
  for(const [iso,wanted] of [["2026-12-24T12:00:00Z","christmas"],["2026-12-31T12:00:00Z","eve"],["2027-01-01T12:00:00Z","newyear"]]){
    context.Date=clockDate(iso);sp._applyAppearance();
    assert.equal(sp.getAttribute("data-holiday"),wanted);
    await sp._toggleFull();assert.equal(sp.getAttribute("data-holiday"),wanted);await sp._toggleFull();
  }
  sp._prefs.appearance.holidayMode="normal";sp._applyAppearance();assert.equal(sp.getAttribute("data-holiday"),null);
  const sharedSelect=findBy(sp._settings,n=>n.getAttribute("aria-label")==="Feestdagenthema");
  sharedSelect.value="eve";sharedSelect.onchange();assert.equal(sp._prefs.appearance.holidayMode,"eve");
  await sp._setMusicPage(false);assert.equal(sp.getAttribute("data-holiday"),"eve");
  await sp._setMusicPage(true);assert.equal(sp.getAttribute("data-holiday"),"eve");
  sp._prefs.appearance.holidayMode="auto";context.Date=clockDate("2026-12-21T12:00:00Z");sp._applyAppearance();
  const spotifyVolume=sp._musicControls.volume;
  const beforeSpotifyWheel=spCalls.length;
  assert.equal(await wheel(spotifyVolume,-120),false);
  assert.equal(spCalls.length,beforeSpotifyWheel);
  const spotifyWheelOption=findBy(sp._settings,n=>n.getAttribute("aria-label")==="Volume aanpassen met muiswiel");
  spotifyWheelOption.checked=true;spotifyWheelOption.onchange();
  assert.equal(await wheel(spotifyVolume,-120),true);
  assert.deepEqual(spCalls.at(-1),["media_player","volume_set",{entity_id:spPlayer,volume_level:.41}]);
  spotifyWheelOption.checked=false;spotifyWheelOption.onchange();
  assert.equal(await wheel(spotifyVolume,-120),false);
  const c0=spCalls.length;
  await sp._musicTransport("next");await sp._musicTransport("previous");await sp._musicTransport("play");await sp._musicTransport("volume",55);await sp._musicTransport("seek",100);await sp._musicTransport("mute");
  assert.deepEqual(spCalls.slice(c0),[
    ["media_player","media_next_track",{entity_id:spPlayer}],["media_player","media_previous_track",{entity_id:spPlayer}],["media_player","media_pause",{entity_id:spPlayer}],["media_player","volume_set",{entity_id:spPlayer,volume_level:.55}],["media_player","media_seek",{entity_id:spPlayer,seek_position:100}],["media_player","volume_mute",{entity_id:spPlayer,is_volume_muted:true}]
  ]);
  const changed={...playing,states:{...playing.states,"sensor.stream":{...playing.states["sensor.stream"],attributes:{...playing.states["sensor.stream"].attributes,station_color:[0,0,255]}}}};
  sp.hass=changed;assert.equal(sp.style["--studio-blue"],musicAccent);assert.equal(sp._bar.style["--studio-blue"],musicAccent);
  const reopenedMusic=newPanel();reopenedMusic.hass=changed;assert.equal(reopenedMusic._spotify.hidden,false);assert.equal(reopenedMusic._radioPageButton.getAttribute("aria-pressed"),"false");
  reopenedMusic.hass={...changed,services:hass.services};assert.equal(reopenedMusic._wrap.hidden,false);
  reopenedMusic.hass=changed;assert.equal(reopenedMusic._spotify.hidden,false,"restore music after temporary service outage");
  await reopenedMusic._setMusicPage(false);const reopenedRadio=newPanel();reopenedRadio.hass=changed;assert.equal(reopenedRadio._spotify.hidden,true);assert.notEqual(reopenedRadio.style["--studio-blue"],musicAccent);
  const otherAccount=newPanel();otherAccount.hass={...changed,user:{id:"spotify-other-account"}};assert.equal(otherAccount._spotify.hidden,true);
  const controls=reopenedRadio._musicControls;
  reopenedRadio.hass={...changed,states:{...changed.states,[spPlayer]:{state:"idle",attributes:{friendly_name:"Spotify speaker",supported_features:512|131072,media_title:"Stale title"}}}};
  assert.equal(reopenedRadio._musicControls.title.textContent,"Er wordt niets afgespeeld");assert.equal(reopenedRadio._musicControls.seekRow.hidden,true);assert.equal(reopenedRadio._musicControls.buttons.next.disabled,true);
  const noAction=spCalls.length;await reopenedRadio._musicTransport("next");assert.equal(spCalls.length,noAction);
  // Playlist edits use a separate admin-only, explicit and exact request.
  const editPanel=newPanel(),editCalls=[];
  const editHass={...spHass,user:{id:"playlist-editor",is_admin:true},callWS:async msg=>{
    if(msg.type==="frontend/get_user_data")return {};
    editCalls.push(msg);
    if(msg.type==="nl_radio/spotify_editable_playlists")return {playlists:[{uri:"library://playlist/42",name:"Mine"},{uri:"bad",name:"Invalid"}]};
    if(msg.type==="nl_radio/spotify_playlist_add_track")return {submitted:true};
    throw Error("Unexpected request");
  },callService:async(...a)=>editCalls.push(a)};
  storage.set("nl-radio-panel-v1:playlist-editor",JSON.stringify({musicMode:"search",musicPlayer:spPlayer}));
  editPanel.hass=editHass;await editPanel._setMusicPage(true);
  const em=editPanel._spotifyModel(),found={name:"Found",kind:"track",uri:"spotify--abc123://track/1234567890123456789012",spotify:"spotify--abc123://track/1234567890123456789012"};
  em.mode="search";em.results=[found,{name:"Unknown provider",kind:"track",uri:"library://track/88"}];editPanel._renderSpotify();
  assert.ok(findBy(editPanel._spotify,n=>n.getAttribute("aria-label")==="Toevoegen aan afspeellijst: Found"));
  assert.equal(findBy(editPanel._spotify,n=>n.getAttribute("aria-label")==="Toevoegen aan afspeellijst: Unknown provider"),null);
  await editPanel._chooseMusicPlaylist(found);
  assert.equal(em.playlistAdd.playlists.length,1);assert.equal(editCalls.length,1);
  await editPanel._submitMusicPlaylist(em,em.playlistAdd);assert.equal(editCalls.length,1,"explicit destination required");
  const chooser=findBy(editPanel._spotify,n=>n.className==="music-playlist-chooser");
  const destination=chooser.querySelector("select");destination.value="library://playlist/42";destination.onchange();
  const request=em.playlistAdd;await editPanel._submitMusicPlaylist(em,request);
  assert.deepEqual(JSON.parse(JSON.stringify(editCalls[1])),{type:"nl_radio/spotify_playlist_add_track",entity_id:spPlayer,playlist_uri:"library://playlist/42",track_uri:found.uri});
  assert.equal(request.status,"musicPlaylistSubmitted");assert.equal(em.busy,false);assert.equal(em.playBusy,false);
  await editPanel._submitMusicPlaylist(em,request);assert.equal(editCalls.length,2,"no duplicate submit");
  editPanel.hass={...editHass,user:{id:"playlist-editor",is_admin:false}};
  assert.equal(findBy(editPanel._spotify,n=>n.getAttribute("aria-label")==="Toevoegen aan afspeellijst: Found"),null);
  await editPanel._chooseMusicPlaylist(found);assert.equal(editCalls.length,2,"non-admin cannot open editor");
  // Music speaker selection, queue shuffle and failure handling.
  const secondMusic="media_player.spotify_kitchen",multiMusic=newPanel(),musicMultiCalls=[];
  const musicMultiHass={...playing,user:{id:"music-multi"},entities:{...playing.entities,[secondMusic]:{platform:"music_assistant"}},services:{...playing.services,media_player:{shuffle_set:{}}},states:{...playing.states,[spPlayer]:{...playing.states[spPlayer],attributes:{...playing.states[spPlayer].attributes,supported_features:512|131072|32768|32|4|8|1|4096,shuffle:false}},[secondMusic]:{state:"playing",attributes:{friendly_name:"Kitchen",supported_features:512|32768|32|4|8|1|4096,shuffle:false,volume_level:.2}}},callService:async(...a)=>musicMultiCalls.push(JSON.parse(JSON.stringify(a)))};
  storage.set("nl-radio-panel-v1:music-multi",JSON.stringify({musicPage:"spotify",musicMode:"search",musicPlayer:spPlayer,musicExtraPlayers:[secondMusic,secondMusic,spPlayer,"invalid"]}));
  multiMusic.hass=musicMultiHass;assert.deepEqual(Array.from(multiMusic._spotifyModel().extraPlayers),[secondMusic]);
  assert.equal(findBy(multiMusic._spotify,n=>n.className==="speaker-picker"),null);
  await multiMusic._setPage("multiroom");
  const musicRoute=()=>findBy(multiMusic._multiroom,n=>n.dataset.source==="spotify");
  const radioDestination=()=>findBy(multiMusic._multiroom,n=>n.dataset.source==="radio");
  assert.equal(musicRoute().hidden,false,"Multiroom opened from Spotify shows only Spotify destinations");
  assert.equal(radioDestination().hidden,true);
  const sourceTabs=()=>findBy(multiMusic._multiroom,n=>n.className==="multi-source-tabs");
  sourceTabs().children[0].click();assert.equal(musicRoute().hidden,true);assert.equal(radioDestination().hidden,false);
  sourceTabs().children[1].click();assert.equal(musicRoute().hidden,false);assert.equal(radioDestination().hidden,true);
  assert.equal(musicMultiCalls.length,0,"changing source never starts playback");
  const restoredRoute=newPanel();restoredRoute.hass=musicMultiHass;
  assert.equal(findBy(restoredRoute._multiroom,n=>n.dataset.source==="spotify").hidden,false,"last Multiroom source survives reopening");
  const kitchen=()=>findBy(musicRoute(),n=>n.className==="speaker-option"&&n.textContent==="Kitchen").children[0];
  assert.equal(kitchen().checked,true);kitchen().checked=false;kitchen().onchange();assert.equal(multiMusic._musicSelection().ids.length,1);
  kitchen().checked=true;kitchen().onchange();assert.deepEqual(Array.from(multiMusic._musicSelection().ids),[spPlayer,secondMusic]);assert.equal(musicMultiCalls.length,0);
  assert.deepEqual(Array.from(multiMusic._prefs.extraPlayers),[],"Radio destination is independent");
  await multiMusic._setPage("spotify");
  await multiMusic._musicTransport("shuffle");assert.deepEqual(musicMultiCalls.map(c=>c[2]),[{entity_id:spPlayer,shuffle:true},{entity_id:secondMusic,shuffle:true}]);
  for(const id of [spPlayer,secondMusic])musicMultiHass.states[id].attributes.shuffle=true;
  multiMusic.hass={...musicMultiHass};assert.equal(multiMusic._musicControls.buttons.shuffle.getAttribute("aria-pressed"),"true");
  await multiMusic._musicTransport("shuffle");assert.ok(musicMultiCalls.slice(2).every(c=>c[2].shuffle===false));
  const mixPlaylist={kind:"playlist",name:"Mix",uri:"library://playlist/7",canPlay:true};
  multiMusic._spotifyModel().results=[mixPlaylist];musicMultiCalls.length=0;await multiMusic._playSpotify(mixPlaylist,false,true);
  for(const id of [spPlayer,secondMusic]){const calls=musicMultiCalls.filter(c=>c[2].entity_id===id);assert.deepEqual(calls.map(c=>c[1]),["shuffle_set","play_media"]);assert.equal(calls[1][2].media_id,"library://playlist/7");}
  assert.equal(multiMusic._spotifyModel().playStatus,"spotifySent");
  let finishMultiQueue,startedMultiQueue;
  const multiQueueReady=new Promise(resolve=>{startedMultiQueue=resolve;});
  multiMusic.hass={...musicMultiHass,callService:async(...a)=>{musicMultiCalls.push(a);if(a[1]==="play_media"&&a[2].entity_id===spPlayer){startedMultiQueue();await new Promise(resolve=>{finishMultiQueue=resolve;});}}};
  musicMultiCalls.length=0;const runningMultiQueue=multiMusic._playSpotify(mixPlaylist);await multiQueueReady;
  await multiMusic._setPage("multiroom");
  assert.equal(musicRoute().querySelector("select").disabled,true);
  assert.equal(kitchen().disabled,true);
  const centralStop=findBy(musicRoute(),n=>n.tag==="button"&&n.textContent==="Spotify stoppen");
  assert.equal(centralStop.disabled,false);centralStop.click();
  for(let i=0;i<15&&multiMusic._musicStopBusy;i++)await Promise.resolve();
  assert.ok(musicMultiCalls.some(a=>a[1]==="media_stop"&&a[2].entity_id===spPlayer));
  finishMultiQueue();await runningMultiQueue;
  assert.equal(musicRoute().querySelector("select").disabled,false);
  assert.equal(findBy(musicRoute(),n=>n.tag==="button"&&n.textContent==="Spotify stoppen"),null);
  await multiMusic._setPage("spotify");
  musicMultiHass.states[spPlayer].attributes.group_members=[spPlayer,secondMusic];musicMultiHass.states[secondMusic].attributes.group_members=[spPlayer,secondMusic];multiMusic.hass={...musicMultiHass};musicMultiCalls.length=0;
  await multiMusic._musicTransport("next");assert.deepEqual(musicMultiCalls,[["media_player","media_next_track",{entity_id:spPlayer}]]);
  musicMultiHass.states[secondMusic].state="unavailable";multiMusic.hass={...musicMultiHass};musicMultiCalls.length=0;await multiMusic._playSpotify(mixPlaylist,false,true);assert.equal(musicMultiCalls.length,0);assert.equal(multiMusic._musicControls.buttons.stop.disabled,false);await multiMusic._musicTransport("stop");assert.deepEqual(musicMultiCalls,[["media_player","media_stop",{entity_id:spPlayer}]]);
  musicMultiHass.states[secondMusic].state="playing";delete musicMultiHass.states[spPlayer].attributes.group_members;delete musicMultiHass.states[secondMusic].attributes.group_members;
  multiMusic.hass={...musicMultiHass,callService:async(...a)=>{if(a[2].entity_id===secondMusic)throw Error("Unavailable");musicMultiCalls.push(a);}};await multiMusic._playSpotify(mixPlaylist,false,true);assert.equal(multiMusic._spotifyModel().playStatus,"musicPartial");assert.equal(multiMusic._spotifyModel().retry,null);
  // Date cutovers follow Amsterdam time; reduced-motion and manual off are independent.
  const holiday=newPanel();holiday.hass={...hass,user:{id:"holiday"},themes:{darkMode:true}};
  const baseColor=holiday._prefs.appearance.primary,baseTone=holiday.style["--studio-blue"];
  for(const [iso,wanted] of [["2026-12-23T22:59:59Z",null],["2026-12-23T23:00:00Z","christmas"],["2026-12-26T22:59:59Z","christmas"],["2026-12-26T23:00:00Z",null],["2026-12-30T23:00:00Z","eve"],["2026-12-31T23:00:00Z","newyear"],["2027-01-01T23:00:00Z",null]]){
    context.Date=clockDate(iso);holiday._applyAppearance();assert.equal(holiday.getAttribute("data-holiday"),wanted);
  }
  assert.equal(holiday.style["--studio-blue"],baseTone);
  context.Date=clockDate("2026-12-25T10:00:00Z");holiday._applyAppearance();assert.equal(holiday.getAttribute("data-holiday"),"christmas");assert.notEqual(holiday.style["--studio-blue"],baseTone);assert.equal(holiday._prefs.appearance.primary,baseColor);
  holiday._prefs.appearance.holidayMotion=false;holiday._applyAppearance();assert.equal(holiday.hasAttribute("data-holiday-motion"),false);
  holiday._prefs.appearance.mode="day";holiday._full=true;holiday._applyLayout();assert.equal(holiday.getAttribute("data-theme"),"day");assert.equal(holiday.getAttribute("data-holiday"),"christmas");
  holiday._prefs.appearance.holidayMode="normal";holiday._applyAppearance();assert.equal(holiday.hasAttribute("data-holiday"),false);
  holiday._full=false;holiday._applyLayout();holiday._settingsButton.click();
  const selectTheme=value=>{const select=findBy(holiday._settings,n=>n.getAttribute("aria-label")==="Feestdagenthema");assert.ok(select);select.value=value;select.onchange();};
  context.Date=clockDate("2026-07-01T10:00:00Z");
  for(const [choice,shown] of [["christmas","christmas"],["eve","eve"],["newyear","newyear"],["normal",null],["auto",null]]){
    selectTheme(choice);assert.equal(holiday.getAttribute("data-holiday"),shown);assert.equal(holiday._prefs.appearance.primary,baseColor);
    assert.equal(JSON.parse(storage.get("nl-radio-panel-v1:holiday")).appearance.holidayMode,choice);
  }
  selectTheme("eve");holiday._full=true;holiday._applyLayout();assert.equal(holiday.getAttribute("data-holiday"),"eve");holiday._full=false;holiday._mini=true;holiday._applyLayout();assert.equal(holiday.getAttribute("data-holiday"),"eve");holiday._mini=false;
  const restoredHoliday=newPanel();restoredHoliday.hass={...hass,user:{id:"holiday"},themes:{darkMode:true}};assert.equal(restoredHoliday.getAttribute("data-holiday"),"eve");
  const reset=findBy(holiday._settings,n=>n.tag==="button"&&n.textContent==="Herstel standaardkleuren");reset.click();assert.equal(holiday._prefs.appearance.holidayMode,"eve");
  selectTheme("auto");context.Date=clockDate("2026-12-31T12:00:00Z");holiday._applyAppearance();assert.equal(holiday.getAttribute("data-holiday"),"eve");selectTheme("normal");assert.equal(holiday.getAttribute("data-holiday"),null);
  storage.set("nl-radio-panel-v1:oldholiday",JSON.stringify({appearance:{holidays:false,holidayMotion:false,primary:"#123456"}}));
  const oldHoliday=newPanel();oldHoliday.hass={...hass,user:{id:"oldholiday"}};assert.equal(oldHoliday._prefs.appearance.holidayMode,"normal");assert.equal(oldHoliday._prefs.appearance.primary,"#123456");assert.equal(oldHoliday.getAttribute("data-holiday"),null);
  storage.set("nl-radio-panel-v1:badholiday",JSON.stringify({appearance:{holidayMode:"bad",holidays:true}}));
  const badHoliday=newPanel();badHoliday.hass={...hass,user:{id:"badholiday"}};assert.equal(badHoliday._prefs.appearance.holidayMode,"auto");assert.equal(badHoliday.getAttribute("data-holiday"),"eve");
  const holidayExport=JSON.parse(JSON.stringify(holiday._prefs));const holidayFields=["favorites","tracks","order","hidden","wide","layoutVersion","appearance","stationColors","favoriteOrder","presets","followRadio"];
  const holidayBackup={format:"nl-radio-preferences",version:1,prefs:Object.fromEntries(holidayFields.map(k=>[k,holidayExport[k]]))};
  holidayBackup.prefs.appearance.holidayMode="newyear";assert.equal(holiday._parsePreferences(JSON.stringify(holidayBackup)).appearance.holidayMode,"newyear");
  delete holidayBackup.prefs.appearance.holidayMode;holidayBackup.prefs.appearance.holidays=false;assert.equal(holiday._parsePreferences(JSON.stringify(holidayBackup)).appearance.holidayMode,"normal");
  context.Date=clockDate("2026-12-21T12:00:00Z");
  // Issue #11: distinct player commands, independent source drafts, and safe group targeting.
  const roomPanel=newPanel(),roomCalls=[],ra="media_player.alpha",rb="media_player.beta";
  const roomStates={...hass.states,[ra]:mp("Alpha",[ra]),[rb]:mp("Beta",[rb])};
  const roomHass={...hass,user:{id:"room-page"},states:roomStates,entities:{[ra]:{platform:"sonos"},[rb]:{platform:"sonos"}},services:{nl_radio:{play_station:{}},media_player:{media_stop:{},media_pause:{},media_play:{},volume_set:{},join:{},unjoin:{}}},callService:async(...a)=>roomCalls.push(JSON.parse(JSON.stringify(a)))};
  roomPanel.hass=roomHass;assert.deepEqual(Array.from(roomPanel._pageNav.children),[roomPanel._radioPageButton,roomPanel._multiPageButton,roomPanel._spotifyPageButton],"Radio, Multiroom, Spotify in that order");assert.equal(roomPanel._hasMultiroom(),true);assert.equal(roomPanel._hasSpotify(),false);
  await roomPanel._setPage("multiroom");assert.equal(roomPanel._multiroom.hidden,false);assert.equal(roomPanel._wrap.hidden,true);
  assert.equal(roomCalls.length,0);
  await roomPanel._multiAction([ra],"station","joe");assert.deepEqual(roomCalls.splice(0),[["nl_radio","play_station",{station:"joe",media_player:ra}]]);
  roomPanel._multiChecked.add(ra);roomPanel._multiChecked.add(rb);
  await roomPanel._multiAction([ra,rb],"volume_set",42,true);assert.equal(roomCalls.length,2);assert.ok(roomCalls.every(x=>x[2].volume_level===.42));roomCalls.length=0;
  await roomPanel._multiJoinTo(ra,rb);assert.deepEqual(roomCalls.splice(0),[["media_player","join",{entity_id:ra,group_members:[rb]}]]);
  await roomPanel._multiGrouping();assert.deepEqual(roomCalls.splice(0),[["media_player","join",{entity_id:ra,group_members:[rb]}]]);
  roomStates[ra].attributes.group_members=[ra,rb];roomStates[rb].attributes.group_members=[ra,rb];roomPanel.hass=roomHass;
  const actualGroup=findBy(roomPanel._multiroom,n=>n.dataset.group===ra);
  assert.ok(actualGroup,"confirmed speakers appear in a single group card");
  assert.ok(findBy(actualGroup,n=>n.dataset.player===rb));
  const rc="media_player.gamma";roomStates[rc]=mp("Gamma",[rc]);roomStates[rc].state="idle";roomStates[ra].state="idle";roomStates[rb].state="idle";roomHass.entities[rc]={platform:"sonos"};roomPanel.hass={...roomHass};
  let groupCard=findBy(roomPanel._multiroom,n=>n.dataset.group===ra);
  assert.ok(groupCard);
  assert.equal(findBy(groupCard,n=>n.tag==="select"&&n.getAttribute("aria-label")==="Speaker toevoegen · Alpha"),null);
  const connect=()=>findBy(findBy(roomPanel._multiroom,n=>n.dataset.group===ra),n=>n.dataset.joinPlayer===rc);
  assert.ok(connect());roomStates[ra].attributes.media_title="New title";roomPanel.hass={...roomHass};
  connect().click();for(let i=0;i<8&&roomPanel._multiGroupingBusy;i++)await Promise.resolve();
  assert.deepEqual(roomCalls.splice(0),[["media_player","join",{entity_id:ra,group_members:[rc]}]]);
  roomStates[rc].state="unavailable";roomPanel.hass={...roomHass};assert.equal(connect(),null);
  delete roomStates[rc];delete roomHass.entities[rc];roomStates[ra].state="playing";roomStates[rb].state="playing";roomPanel.hass=roomHass;
  await roomPanel._multiJoinTo(ra,rb);assert.equal(roomCalls.length,0);
  await roomPanel._multiAction([rb],"media_stop");await roomPanel._multiAction([ra],"media_stop",undefined,true);assert.equal(roomCalls.length,0);
  await roomPanel._multiAction([ra,rb],"media_stop",undefined,true);assert.deepEqual(roomCalls.splice(0),[["media_player","media_stop",{entity_id:ra}]]);
  await roomPanel._multiGrouping(rb);assert.deepEqual(roomCalls.splice(0),[["media_player","unjoin",{entity_id:rb}]]);
  roomPanel._prefs.multiHidden=[rb];roomPanel._save(["multiHidden"]);assert.equal(roomPanel._multiModel().visible.length,1);
  await roomPanel._multiAction([rb],"volume_set",50);assert.equal(roomCalls.length,0);
  const reopenedRoom=newPanel();reopenedRoom.hass=roomHass;assert.equal(reopenedRoom._multiroom.hidden,false);assert.equal(reopenedRoom._multiModel().visible.length,1);
  assert.equal(roomCalls.length,0);
  console.log("Panel state tests passed: legacy prefs migration, station restore, visible selection and list scrolling, unavailable guard, Sonos/MA grouping, one active detail, HA refresh, listening totals, hidden tabs, fullscreen, stale registration, mobile picker, embedded cards, translations, miniplayer, period statistics, CSV, account synchronization and shared speaker visibility.");
})().catch(err=>{console.error(err);process.exitCode=1;});
