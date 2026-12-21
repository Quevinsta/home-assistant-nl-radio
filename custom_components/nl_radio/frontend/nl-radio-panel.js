/* Native Home Assistant panel: no extra network API, audio proxy or dependency. */
(() => {
  const PANEL_TAG="nl-radio-panel-v19";
  if (customElements.get(PANEL_TAG)) return;
  const strings = {
    nl: {title:"NL Radio", search:"Zoek een radiozender", all:"Alle zenders", favorites:"Favorieten", empty:"Geen zenders gevonden", player:"Mediaspeler", choose:"Kies een mediaspeler", now:"Nu op de radio", noTrack:"Geen actuele nummerinformatie", noMetadata:"Geen muziekmetadata beschikbaar", programme:"Programma", next:"Hierna", schedule:"Dagprogrammering", noSchedule:"Geen dagprogrammering beschikbaar", history:"Recent afgespeeld", noHistory:"Nog geen nummers opgeslagen", play:"Afspelen", stop:"Stoppen", pause:"Pauzeren", resume:"Hervatten", mute:"Dempen", volume:"Volume", playerStatus:"Status mediaspeler", error:"Bediening mislukt. Controleer de mediaspeler.", star:"Favoriet", noPlayer:"Selecteer eerst een mediaspeler", noStation:"Configureer eerst radiozenders in NL Radio", regional:"Regionaal", stations:"zenders"},
    en: {title:"NL Radio", search:"Search radio stations", all:"All stations", favorites:"Favorites", empty:"No stations found", player:"Media player", choose:"Choose a media player", now:"Now on air", noTrack:"No current track information", noMetadata:"No music metadata available", programme:"Programme", next:"Up next", schedule:"Day schedule", noSchedule:"No schedule available", history:"Recently played", noHistory:"No tracks recorded yet", play:"Play", stop:"Stop", pause:"Pause", resume:"Resume", mute:"Mute", volume:"Volume", playerStatus:"Media player status", error:"Playback failed. Check the media player.", star:"Favorite", noPlayer:"Choose a media player first", noStation:"Configure radio stations in NL Radio first", regional:"Regional", stations:"stations"}
  };
  Object.assign(strings.nl,{settings:"Indeling",fullscreen:"Fullscreen",exit:"Sluiten",saveTrack:"Nummer bewaren",removeTrack:"Verwijder favoriet",tracks:"Favoriete nummers",noFavorites:"Nog geen favoriete nummers",statistics:"Luisterstatistieken",noStats:"Nog geen herkenbare afspeelgegevens",diagnostics:"Bronstatus",timer:"Slaaptimer",startTimer:"Timer starten",cancelTimer:"Timer annuleren",minutes:"min",timerUntil:"Stopt om",compact:"Compact",wide:"Breed",show:"Tonen",up:"Omhoog",down:"Omlaag",reset:"Standaard herstellen",noSource:"Geen actuele muziek",offline:"Bron niet beschikbaar",online:"Actuele muziek",streamOnly:"Alleen audio",noCover:"Geen albumhoes",cover:"Albumhoes",scheduleDay:"Dag",noProgramme:"Geen programma-informatie",stationList:"Zenderlijst"});
  Object.assign(strings.en,{settings:"Layout",fullscreen:"Fullscreen",exit:"Close",saveTrack:"Save track",removeTrack:"Remove favorite",tracks:"Favorite tracks",noFavorites:"No favorite tracks yet",statistics:"Listening statistics",noStats:"No recognized listening data yet",diagnostics:"Source status",timer:"Sleep timer",startTimer:"Start timer",cancelTimer:"Cancel timer",minutes:"min",timerUntil:"Stops at",compact:"Compact",wide:"Wide",show:"Show",up:"Move up",down:"Move down",reset:"Restore defaults",noSource:"No current music",offline:"Source unavailable",online:"Current music",streamOnly:"Audio only",noCover:"No album cover",cover:"Album cover",scheduleDay:"Day",noProgramme:"No programme information",stationList:"Station list"});
  const sectionDefaults=["hero","controls","schedule","history","tracks","statistics","diagnostics"];
  Object.assign(strings.nl,{chooseStation:"Zenders",details:"Radio-informatie",recentTab:"Geschiedenis",scheduleTab:"Programmagids",trackTab:"Favoriete nummers",statsTab:"Statistieken",statusTab:"Bronstatus",closeSettings:"Sluiten",playbackTitle:"Afspeelbediening",totalTime:"Totale luistertijd",totalSessions:"Afspeelsessies",listenedStations:"Beluisterde zenders"});
  Object.assign(strings.en,{chooseStation:"Stations",details:"Radio information",recentTab:"History",scheduleTab:"Programme guide",trackTab:"Favorite tracks",statsTab:"Statistics",statusTab:"Source status",closeSettings:"Close",playbackTitle:"Playback",totalTime:"Total listening time",totalSessions:"Playback sessions",listenedStations:"Stations listened to"});
  const detailKeys=["schedule","history","tracks","statistics","diagnostics"];
  const detailLabels={schedule:"scheduleTab",history:"recentTab",tracks:"trackTab",statistics:"statsTab",diagnostics:"statusTab"};
  const detailIcons={schedule:"mdi:calendar-clock",history:"mdi:history",tracks:"mdi:heart-outline",statistics:"mdi:chart-bar",diagnostics:"mdi:signal"};
  const legacyWide=["hero","controls","statistics","diagnostics"];
  const defaultWide=[];
  const sectionLabel={hero:"now",controls:"player",schedule:"schedule",history:"history",tracks:"tracks",statistics:"statistics",diagnostics:"diagnostics",finder:"stationList"};
  const defaults=()=>({favorites:[],tracks:[],station:"",player:"",order:[...sectionDefaults],hidden:[],wide:[...defaultWide],layoutVersion:2});
  const prefKey=h=>"nl-radio-panel-v1:"+text(h?.user?.id);
  const readPrefs=key=>{try{const p=JSON.parse(localStorage.getItem(key)||"{}"),out=defaults();for(const k of ["favorites","hidden","wide"])if(Array.isArray(p[k]))out[k]=p[k].filter(v=>typeof v==="string");if(p.layoutVersion!==2&&JSON.stringify(p.wide)===JSON.stringify(legacyWide))out.wide=[...defaultWide];if(Array.isArray(p.order))out.order=[...new Set([...p.order.filter(x=>sectionDefaults.includes(x)),...sectionDefaults])];if(Array.isArray(p.tracks))out.tracks=p.tracks.filter(r=>r&&typeof r.title==="string"&&typeof r.artist==="string").slice(0,200);out.station=text(p.station);out.player=text(p.player);return out;}catch{return defaults();}};
  const trackKey=r=>JSON.stringify([text(r.artist).trim().toLowerCase(),text(r.title).trim().toLowerCase()]);
  const dateKey=value=>{const d=new Date(value);if(!value||!Number.isFinite(d.getTime()))return "";const p=new Intl.DateTimeFormat("en-CA",{timeZone:"Europe/Amsterdam",year:"numeric",month:"2-digit",day:"2-digit"}).formatToParts(d);return ["year","month","day"].map(k=>p.find(x=>x.type===k).value).join("-");};
  const dayLabel=(day,lang)=>new Date(day+"T12:00:00Z").toLocaleDateString(lang,{weekday:"short",day:"numeric",month:"short",timeZone:"Europe/Amsterdam"});
  const make = (tag, cls, value) => {
    const node = document.createElement(tag); if (cls) node.className = cls;
    if (value !== undefined) node.textContent = value; return node;
  };
  const text = value => typeof value === "string" ? value : "";
  const distinctPresenters = (values,title) => Array.isArray(values)?values.filter(n=>text(n).trim()&&text(n).trim().toLowerCase()!==text(title).trim().toLowerCase()):[];
  const available = s => s && !["unknown","unavailable"].includes(s.state);
  const icon = value => {const e=make("ha-icon");e.setAttribute("icon",value);return e;};
  const BRAND_IMAGE="/nl_radio/brand-nl-v15.png";
  const safeImage = value => {
    if (typeof value !== "string") return "";
    if (/^\/nl_radio\/brand(?:-nl(?:-v15)?)?\.png(?:\?v=\d+\.\d+\.\d+(?:-beta\.\d+)?)?$/.test(value)) return BRAND_IMAGE;
    if (/^\/api\/image_proxy\/image\.[a-z0-9_]+(?:\?.*)?$/.test(value)) return value;
    try {const u=new URL(value);return u.protocol==="https:"&&!u.username&&!u.password?u.href:"";}catch{return "";}
  };
  const image = (url, cls, alt, fallback=BRAND_IMAGE) => {
    const n=make("img",cls);n.alt=alt||"";n.loading="lazy";n.referrerPolicy="no-referrer";
    n.src=safeImage(url)||fallback;
    n.addEventListener("error",()=>{if(!n.dataset.fallback){n.dataset.fallback="1";if(cls==="cover")n.classList.add("station-art");n.src=safeImage(fallback)||BRAND_IMAGE;}else n.style.visibility="hidden";});
    return n;
  };
  function collect(states) {
    const stations=[], now=new Map(), history=new Map(), schedule=new Map(), covers=new Map(), logos=new Map(), players=[];let listening={};
    for(const [id,s] of Object.entries(states||{})){
      const a=s.attributes||{};
      if(id.startsWith("media_player.")&&available(s)) players.push({id,s,name:a.friendly_name||id});
      if(a.nl_radio_kind==="listening"&&available(s))listening=a;
      if(!a.station_key||!a.station||(!id.startsWith("sensor.")&&!id.startsWith("image."))) continue;
      const key=a.station_key;
      if(a.nl_radio_kind==="stream"&&available(s)) stations.push({key,name:a.station,brand:a.brand_name||a.station,order:Number.isInteger(a.station_order)?a.station_order:999,logo:a.station_logo,metadata:a.metadata_supported!==false,programme:a.programme_supported});
      if(a.nl_radio_kind==="now_playing") now.set(key,s);
      if(a.nl_radio_kind==="history") history.set(key,s);
      if(a.nl_radio_kind==="programme") schedule.set(key,s);
      if(a.nl_radio_kind==="album_image") covers.set(key,s);
      if(a.nl_radio_kind==="station_logo"&&available(s))logos.set(key,s);
    }
    for(const s of stations)if(logos.has(s.key))s.logo=logos.get(s.key).attributes.entity_picture||s.logo;
    stations.sort((a,b)=>a.brand.localeCompare(b.brand)||a.order-b.order||a.name.localeCompare(b.name));
    players.sort((a,b)=>a.name.localeCompare(b.name));
    return {stations,now,history,schedule,covers,players,listening};
  }
  const clock=(value,lang)=>{const d=new Date(value);return value&&Number.isFinite(d.getTime())?d.toLocaleTimeString(lang,{hour:"2-digit",minute:"2-digit",timeZone:"Europe/Amsterdam"}):"";};
  const attrs=s=>available(s)?s.attributes||{}:{};
  const supported=(p,flag)=>Boolean((Number(p?.s?.attributes?.supported_features)||0)&flag);
  class NLRadioPanel extends HTMLElement {
    constructor(){super();this.attachShadow({mode:"open"});this._prefs=defaults();this._query="";this._filter=false;this._busy=false;this._detail="schedule";this._mobileFinder=false;this._full=false;}
    connectedCallback(){this._onPrefs=e=>{if(e.detail?.key!==this._key||e.detail?.source===this)return;this._prefs=readPrefs(this._key);if(this._embed?.station)this._prefs.station=this._embed.station;if(this._embed?.media_player)this._prefs.player=this._embed.media_player;this._render();};window.addEventListener("nl-radio-prefs",this._onPrefs);this._fullscreenChange=()=>{if(this._nativeFull&&!this._nativeElement()){this._nativeFull=false;this._full=false;this._applyLayout();}};this._fullscreenEscape=e=>{if(e.key==="Escape"&&this._full&&!this._nativeElement())this._leaveFull();};document.addEventListener?.("fullscreenchange",this._fullscreenChange);document.addEventListener?.("webkitfullscreenchange",this._fullscreenChange);document.addEventListener?.("keydown",this._fullscreenEscape);}
    disconnectedCallback(){if(this._onPrefs)window.removeEventListener("nl-radio-prefs",this._onPrefs);if(this._fullscreenChange){document.removeEventListener?.("fullscreenchange",this._fullscreenChange);document.removeEventListener?.("webkitfullscreenchange",this._fullscreenChange);}if(this._fullscreenEscape)document.removeEventListener?.("keydown",this._fullscreenEscape);}
    set hass(value){
      this._hass=value;
      const key=prefKey(value);
      if(this._key!==key){this._key=key;this._prefs=readPrefs(key);} else {const p=readPrefs(key);this._prefs.tracks=p.tracks;if(p.station&&!this._embed?.station)this._prefs.station=p.station;if(p.player&&!this._embed?.media_player)this._prefs.player=p.player;}
      if(this._embed?.station)this._prefs.station=this._embed.station;
      if(this._embed?.media_player)this._prefs.player=this._embed.media_player;
      if(!this._built) this._build();this._render();
    }
    set widget(config){this._embed=config;this.toggleAttribute("embedded",!!config);if(this._built)this._render();}
    set panel(value){this._panel=value;} set narrow(value){this.toggleAttribute("narrow",!!value);}
    set route(value){this._route=value;}
    _save(fields){try{const latest=readPrefs(this._key);for(const k of fields||Object.keys(this._prefs))latest[k]=this._prefs[k];localStorage.setItem(this._key,JSON.stringify(latest));window.dispatchEvent(new CustomEvent("nl-radio-prefs",{detail:{key:this._key,source:this}}));}catch{}}
    _button(label,action,ico){const b=make("button","button");b.type="button";if(ico)b.append(icon(ico));b.append(make("span","",label));b.addEventListener("click",action);return b;}
    _build(){
      this._built=true;
      const style=make("style");style.textContent=`
        :host{display:block;color:var(--primary-text-color,#e8ebf2);font-family:var(--paper-font-body1_-_font-family,system-ui,sans-serif);height:100%;overflow:auto;background:var(--primary-background-color,#10151d)}
        *{box-sizing:border-box}button,input,select{font:inherit;color:inherit}button{cursor:pointer}button:disabled{opacity:.42;cursor:default}
        .bar{position:sticky;top:0;z-index:2;display:flex;align-items:center;gap:12px;padding:12px 20px;background:var(--app-header-background-color,var(--card-background-color,#171e29));border-bottom:1px solid var(--divider-color,#303747)}
        .bar img{width:36px;height:36px;border-radius:8px}.bar h1{font-size:21px;margin:0;font-weight:650}.bar .sub{color:var(--secondary-text-color,#a0a9b8);margin-left:auto;font-size:12px}
        .wrap{display:grid;grid-template-columns:minmax(260px,350px) minmax(0,1fr);gap:20px;max-width:1460px;margin:auto;padding:22px}
        .box{background:var(--card-background-color,#1a2330);border:1px solid var(--divider-color,#303747);border-radius:16px;padding:18px;min-width:0}
        .finder{position:sticky;top:78px;align-self:start;max-height:calc(100vh - 98px);overflow:auto}.search{width:100%;padding:12px;border:1px solid var(--divider-color,#303747);border-radius:10px;background:var(--secondary-background-color,#151c27)}
        .filters{display:flex;gap:8px;margin:12px 0}.button{display:inline-flex;align-items:center;justify-content:center;gap:6px;border:1px solid var(--divider-color,#384456);background:var(--secondary-background-color,#263141);padding:9px 13px;border-radius:10px;min-height:40px}.button[aria-pressed=true],.primary{background:var(--primary-color,#1686d9);color:var(--text-primary-color,#fff);border-color:transparent}.button ha-icon{--mdc-icon-size:20px}
        .group{font-size:12px;text-transform:uppercase;letter-spacing:.07em;color:var(--secondary-text-color,#a0a9b8);margin:18px 0 7px;font-weight:650}
        .station{display:flex;align-items:center;gap:10px;border:1px solid transparent;border-radius:10px;padding:8px 7px;margin:3px 0;min-width:0}.station.selected{border-color:var(--primary-color,#1686d9);background:var(--secondary-background-color,#263141)}.stationpick{background:none;border:0;text-align:left;display:flex;align-items:center;gap:10px;padding:0;flex:1;min-width:0}.stationpick span{overflow:hidden;text-overflow:ellipsis;white-space:nowrap;font-weight:550}.logo{width:38px;height:38px;border-radius:8px;object-fit:contain;background:var(--secondary-background-color,#e9e9e9)}.star{background:none;border:0;padding:7px;min-height:38px;font-size:20px;color:var(--secondary-text-color,#a0a9b8)}.star.on{color:#e9a23b}
        .main{display:grid;gap:16px;align-content:start;min-width:0}.hero{display:grid;grid-template-columns:minmax(110px,210px) minmax(0,1fr);gap:22px;align-items:center}.cover{aspect-ratio:1;width:100%;object-fit:contain;border-radius:13px;background:var(--secondary-background-color,#263141)}.tag{display:flex;align-items:center;gap:8px;color:var(--secondary-text-color,#a0a9b8);font-size:13px}.tag .logo{width:30px;height:30px}.title{font-size:clamp(23px,3vw,38px);font-weight:700;line-height:1.12;overflow-wrap:anywhere;margin:14px 0 5px}.artist{font-size:19px;color:var(--secondary-text-color,#a0a9b8);overflow-wrap:anywhere}.program{margin-top:14px;font-size:14px;line-height:1.5}.muted{color:var(--secondary-text-color,#a0a9b8);font-size:13px}
        .controls{display:flex;flex-wrap:wrap;gap:9px;margin-top:16px}.controlgrid{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1fr);gap:18px}.select{display:block;width:100%;margin-top:6px;background:var(--secondary-background-color,#151c27);border:1px solid var(--divider-color,#303747);border-radius:10px;padding:9px}.volrow{display:flex;align-items:center;gap:10px;margin-top:10px}.volrow input{width:100%;accent-color:var(--primary-color,#1686d9);min-width:0}
        .twocol{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:16px}.section-title{font-size:18px;font-weight:650;margin:0 0 14px}.line{display:grid;grid-template-columns:74px minmax(0,1fr);gap:12px;padding:11px 0;border-bottom:1px solid var(--divider-color,#303747)}.line:last-child{border-bottom:0}.line.current{color:var(--primary-color,#1686d9)}.line strong{overflow-wrap:anywhere}.line .muted{margin-top:4px}.notice{font-size:14px;color:var(--error-color,#d66);margin-top:8px}.empty{padding:18px 0;color:var(--secondary-text-color,#a0a9b8)}
        .main{grid-template-columns:repeat(2,minmax(0,1fr))}.main>.wide{grid-column:1/-1}.wrap.no-finder{grid-template-columns:1fr}.settings{max-width:1460px;margin:12px auto;padding:16px;display:grid;gap:6px}.settings-row{display:flex;gap:6px;align-items:center;flex-wrap:wrap;border-bottom:1px solid var(--divider-color,#303747);padding:6px}.settings-row>span{flex:1;min-width:100px}.settings-row button{min-height:32px;padding:4px 8px}.bar .button{min-height:34px;padding:6px 9px}.track-save{margin-top:12px}.timer{display:flex;gap:8px;align-items:center;flex-wrap:wrap;margin-top:12px}.timer input{max-width:74px;padding:6px;border-radius:8px;background:var(--secondary-background-color);border:1px solid var(--divider-color)}.timer .muted{flex-basis:100%}.favorite-row{display:flex;gap:8px;align-items:center;justify-content:space-between;border-bottom:1px solid var(--divider-color);padding:8px 0}.favorite-row>div{min-width:0;overflow-wrap:anywhere}.diag-row{display:flex;gap:8px;align-items:center;justify-content:space-between;padding:8px 0;border-bottom:1px solid var(--divider-color)}.daypick{margin-bottom:8px}.stat-row{display:flex;justify-content:space-between;padding:8px 0;border-bottom:1px solid var(--divider-color)}[hidden]{display:none!important}
        :host([full]){position:fixed;inset:0;z-index:10000;height:100dvh;background:var(--primary-background-color,#10151d)}:host([full]) .wrap{grid-template-columns:1fr;max-width:1400px;min-height:calc(100dvh - 70px);align-items:center}:host([full]) .main{display:block}:host([full]) .hero{grid-template-columns:minmax(0,1fr) minmax(0,1fr);gap:30px;border:0;background:transparent}:host([full]) .cover{max-height:70vh}:host([full]) .title{font-size:clamp(28px,5vw,68px)}:host([full]) .artist{font-size:clamp(18px,3vw,34px)}:host([full]) .program{font-size:clamp(15px,2vw,24px)}
        :host([embedded]){height:auto;overflow:visible;background:transparent}:host([embedded]) .bar{display:none}:host([embedded]) .wrap{display:block;padding:0;max-width:none}:host([embedded]) .main{display:block}:host([embedded]) .box{border-radius:var(--ha-card-border-radius,12px);background:var(--ha-card-background,var(--card-background-color));border-color:var(--ha-card-border-color,var(--divider-color));box-shadow:var(--ha-card-box-shadow)}:host([embedded]) .hero{display:flex;flex-direction:column;align-items:stretch}:host([embedded]) .cover{max-width:220px;align-self:center}:host([embedded][view="cover"]) .hero>div{display:none}:host([embedded][view="programme"]) .hero .cover,:host([embedded][view="programme"]) .hero .title,:host([embedded][view="programme"]) .hero .artist,:host([embedded][view="programme"]) .hero .now-label,:host([embedded][view="programme"]) .hero .track-save{display:none}:host([embedded]) .finder{position:static;max-height:360px}
        @media(max-width:850px){.wrap{grid-template-columns:1fr;padding:12px;gap:12px}.finder{position:static;max-height:360px}.main{gap:12px;grid-template-columns:1fr}.twocol{grid-template-columns:1fr}.bar{padding:10px 12px}.hero{grid-template-columns:minmax(96px,145px) 1fr;gap:13px}.box{padding:14px}.title{font-size:24px}.artist{font-size:17px}}@media(max-width:580px){:host([full]) .hero{grid-template-columns:1fr;gap:16px}:host([full]) .cover{max-height:48vh}.bar{flex-wrap:wrap}}@media(max-width:420px){.controlgrid{grid-template-columns:1fr}.hero{grid-template-columns:100px 1fr}.button{padding:8px}.bar .sub{display:none}}

        /* Radio studio: two compact work areas and one detail view, not a long dashboard. */
        :host(:not([embedded])){
          /* NL Radio has its own studio palette. HA themes (including pure black)
             must not flatten the panel into a monochrome view. Cards stay theme-native. */
          --studio-bg:#0d1b32;
          --studio-card:#172c48;
          --studio-line:#365373;
          --studio-muted:#b8cde4;
          --studio-text:#f2f7ff;
          --studio-blue:#78b3ff;
          --studio-red:#ff8a91;
          background:radial-gradient(ellipse at 85% 0%,#283e6f 0%,transparent 53%),linear-gradient(145deg,#132944 0%,var(--studio-bg) 57%,#152940 100%);
          color:var(--studio-text);color-scheme:dark;position:relative;
        }
        :host(:not([embedded])) :is(.wrap,.bar,.settings){
          --primary-text-color:var(--studio-text);
          --secondary-text-color:var(--studio-muted);
          --primary-color:var(--studio-blue);
          --text-primary-color:#fff;
          --secondary-background-color:#10253f;
          --divider-color:var(--studio-line);
          --error-color:#ffadb4;
        }
        :host(:not([embedded])) .bar{position:sticky;top:0;gap:10px;padding:10px 18px;min-height:62px;background:linear-gradient(105deg,#163556 0%,#1d3e67 66%,#472d4d 100%);border-bottom:1px solid #456181;box-shadow:0 6px 24px #07142666}
        :host(:not([embedded])) .bar::after{content:"";position:absolute;inset:auto 0 0;height:3px;background:linear-gradient(90deg,#e85a66 0 33.333%,#e6ecf5 33.333% 66.667%,#4a91f1 66.667% 100%);pointer-events:none}
        :host(:not([embedded])) .bar img{width:39px;height:39px;border-radius:11px}
        :host(:not([embedded])) .bar h1{font-size:21px;font-weight:780;letter-spacing:-.045em;line-height:1.1;white-space:nowrap;margin-right:auto}
        :host(:not([embedded])) .bar .sub{margin-left:0;white-space:nowrap;font-variant-numeric:tabular-nums}
        :host(:not([embedded])) .bar .button{border-radius:8px;min-height:38px;background:#142c49;border-color:#587291;padding:7px 10px}
        :host(:not([embedded])) .bar .station-toggle{display:none}
        :host(:not([embedded])) .wrap{grid-template-columns:clamp(235px,25%,315px) minmax(0,1fr);gap:14px;padding:14px;max-width:1680px}
        :host(:not([embedded])) .wrap.no-finder{grid-template-columns:1fr}
        :host(:not([embedded])) .box{border-radius:14px;border:1px solid var(--studio-line);background:linear-gradient(145deg,#203b59,var(--studio-card) 86%);padding:14px;box-shadow:0 8px 22px #08152946}
        :host(:not([embedded])) .finder{top:76px;max-height:calc(100dvh - 152px);display:flex;flex-direction:column;min-height:0;overflow:hidden;padding:12px;background:linear-gradient(165deg,#203e5c,#142b45 65%)}
        :host(:not([embedded])) .finder .search{min-height:39px;padding:9px 10px;border-radius:8px}
        :host(:not([embedded])) .filters{gap:6px;margin:9px 0}
        :host(:not([embedded])) .filters .button{flex:1;padding:5px 7px;font-size:12px;min-height:34px}
        :host(:not([embedded])) .station-list{overflow:auto;min-height:0;overscroll-behavior:contain;scrollbar-width:thin;padding-right:3px}
        :host(:not([embedded])) .group{font-size:10px;letter-spacing:.09em;margin:12px 0 5px;color:#a6c8fb;border-bottom:1px solid #365373;padding-bottom:4px}
        :host(:not([embedded])) .station{padding:5px 6px;margin:2px 0;border-radius:8px;gap:4px}
        :host(:not([embedded])) .station.selected{border-color:var(--studio-blue);background:#294f7b;box-shadow:inset 3px 0 #8dbdff}
        :host(:not([embedded])) .stationpick{gap:8px;font-size:13px}
        :host(:not([embedded])) .station .logo{width:30px;height:30px;border-radius:6px}
        :host(:not([embedded])) .star{font-size:18px;padding:3px 5px;min-height:32px}
        :host(:not([embedded])) .main{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:12px;align-content:start}
        :host(:not([embedded])) .main>.wide,:host(:not([embedded])) .main>.detail-tabs,:host(:not([embedded])) .main>.detail-pane{grid-column:1/-1}
        :host(:not([embedded])) .hero{position:relative;grid-template-columns:minmax(108px,166px) minmax(0,1fr);gap:17px;align-content:center;overflow:hidden;border-top:3px solid #ee7381;background:radial-gradient(ellipse at 5% 0%,#3e527b 0%,transparent 65%),linear-gradient(125deg,#2c476a,#1a3353 72%,#283956)}
        :host(:not([embedded])) .hero .cover{border-radius:10px;object-fit:contain;max-height:180px;align-self:center;box-shadow:0 8px 20px #07142770;border:1px solid #7891b44d}
        :host(:not([embedded])) .hero .tag{font-size:12px;font-weight:650;gap:7px}
        :host(:not([embedded])) .hero .tag .logo{width:24px;height:24px}
        :host(:not([embedded])) .hero .now-label{margin-top:7px;font-size:10px;text-transform:uppercase;letter-spacing:.09em;color:var(--studio-red);font-weight:750}
        :host(:not([embedded])) .hero .title{font-size:clamp(18px,2.1vw,29px);font-weight:770;letter-spacing:-.035em;margin:5px 0 2px;line-height:1.18}
        :host(:not([embedded])) .hero .artist{font-size:15px}
        :host(:not([embedded])) .hero .program{font-size:12px;line-height:1.35;margin-top:8px}
        :host(:not([embedded])) .hero .program .muted{font-size:11px}
        :host(:not([embedded])) .hero .track-save{font-size:11px;min-height:28px;padding:4px 7px;margin-top:8px}
        :host(:not([embedded])) .button{border-radius:8px;font-size:13px;min-height:35px;padding:7px 10px}
        :host(:not([embedded])) .button.primary{background:linear-gradient(135deg,#2863cd,#244da2);color:#fff;border-color:#77a9f9;box-shadow:0 3px 12px #112c68a0}
        :host(:not([embedded])) .player-box{background:linear-gradient(150deg,#214366,#1a3150 72%);border-top:3px solid #649ef4}
        :host(:not([embedded])) .button[aria-pressed=true]:not(.primary){background:#315c8b;color:#fff;border-color:#79aafa}
        :host(:not([embedded])) .button:not(:disabled):hover{border-color:#9fcbff;filter:brightness(1.13)}
        :host(:not([embedded])) .station:not(.selected):hover{background:#234260}
        :host(:not([embedded])) .search::placeholder{color:#abc2db}
        :host(:not([embedded])) .player-box .section-title{font-size:14px;margin:0 0 10px}
        :host(:not([embedded])) .controlgrid{gap:10px;grid-template-columns:minmax(0,1fr)}
        :host(:not([embedded])) .player-box.wide .controlgrid{grid-template-columns:1fr 1fr}
        :host(:not([embedded])) .select{padding:7px 9px;margin-top:3px;border-radius:7px;font-size:13px}
        :host(:not([embedded])) .volrow{margin-top:4px}
        :host(:not([embedded])) .controls{gap:6px;margin-top:9px}
        :host(:not([embedded])) .player-box .muted{font-size:11px}
        :host(:not([embedded])) .player-box .status-line{margin-top:6px}
        :host(:not([embedded])) .notice:empty{display:none}
        :host(:not([embedded])) .timer{margin-top:9px;gap:6px;padding-top:8px;border-top:1px solid var(--studio-line)}
        :host(:not([embedded])) .timer .button{min-height:29px;font-size:11px;padding:4px 7px}
        :host(:not([embedded])) .timer input{max-width:58px;font-size:12px;padding:5px}
        :host(:not([embedded])) .timer .muted:empty{display:none}
        :host(:not([embedded])) .detail-tabs{display:flex;align-items:center;gap:4px;overflow-x:auto;scrollbar-width:thin;padding:4px;background:#142a45;border:1px solid #466185;border-radius:11px;margin-bottom:-6px}
        :host(:not([embedded])) .detail-tabs .button{border:0;background:transparent;white-space:nowrap;flex:1;min-width:max-content;min-height:33px;padding:6px 9px;color:var(--studio-muted);font-size:12px}
        :host(:not([embedded])) .detail-tabs .button[aria-pressed=true]{color:#fff;background:#315b89;box-shadow:inset 0 -3px #8dbdff}
        :host(:not([embedded])) .detail-pane{max-height:clamp(210px,calc(100dvh - 480px),520px);overflow:auto;overscroll-behavior:contain;scrollbar-width:thin}
        :host(:not([embedded])) .detail-pane .section-title{font-size:15px;margin-bottom:8px}
        :host(:not([embedded])) .detail-pane .line{padding:8px 0;grid-template-columns:70px minmax(0,1fr);gap:9px;font-size:13px}
        :host(:not([embedded])) .detail-pane .line.current{color:#c6e1ff;background:#2c5077;border-radius:8px;box-shadow:inset 3px 0 #ef8590;padding-left:9px}
        :host(:not([embedded])) .detail-pane .line .muted{font-size:12px;margin-top:2px}
        :host(:not([embedded])) .detail-pane .daypick{max-width:220px}
        :host(:not([embedded])) .stat-metrics{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:7px;margin:6px 0 12px}
        :host(:not([embedded])) .stat-metric{display:flex;flex-direction:column;gap:4px;padding:10px;border:1px solid var(--studio-line);border-radius:8px;min-width:0;background:linear-gradient(145deg,#2c5079,#1c3a5b)}
        :host(:not([embedded])) .stat-metric strong{font-size:clamp(14px,2vw,22px);font-variant-numeric:tabular-nums;letter-spacing:-.03em}
        :host(:not([embedded])) .stat-metric .muted{font-size:11px}
        :host(:not([embedded])) .stat-row{display:grid;grid-template-columns:minmax(0,1fr) auto;gap:5px;font-size:13px}
        :host(:not([embedded])) .stat-track{grid-column:1/-1;background:var(--studio-line);height:4px;border-radius:4px;overflow:hidden}
        :host(:not([embedded])) .stat-fill{height:100%;background:linear-gradient(90deg,#5c91eb,#89c1ff);border-radius:4px}
        :host(:not([embedded])) .detail-pane .empty{padding:18px 0;font-size:13px}
        :host(:not([embedded])) .settings{position:absolute;top:62px;right:14px;z-index:5;width:min(560px,calc(100% - 28px));max-height:calc(100dvh - 130px);overflow:auto;background:#1b3655;box-shadow:0 12px 45px #0008;margin:6px 0;padding:14px}
        :host(:not([embedded])) .settings-row{font-size:13px}
        :host(:not([embedded])) .settings-head{display:flex;align-items:center;justify-content:space-between}
        :host(:not([embedded])) button:focus-visible,:host(:not([embedded])) select:focus-visible,:host(:not([embedded])) input:focus-visible{outline:2px solid var(--studio-blue);outline-offset:2px}
        :host(:not([embedded])[full]){position:fixed;inset:0;height:100dvh}
        :host(:not([embedded])[full]) .wrap{grid-template-columns:1fr;min-height:calc(100dvh - 66px);align-items:center;max-width:1400px}
        :host(:not([embedded])[full]) .main{display:block}
        :host(:not([embedded])[full]) .hero{grid-template-columns:minmax(0,1fr) minmax(0,1fr);gap:30px;border:0;background:transparent;box-shadow:none}
        :host(:not([embedded])[full]) .hero .cover{width:min(100%,67dvh);height:auto;max-height:none;aspect-ratio:1;align-self:center;justify-self:center;object-fit:contain;background:transparent;border:0;box-shadow:none;border-radius:12px}
        :host(:not([embedded])[full]) .hero .title{font-size:clamp(30px,5vw,68px)}
        :host(:not([embedded])[full]) .hero .artist{font-size:clamp(18px,3vw,34px)}
        :host(:not([embedded])[full]) .hero .program{font-size:clamp(15px,2vw,24px)}
        :host(:not([embedded])[full]) .hero .program .muted{font-size:clamp(13px,1.5vw,18px)}
        @media(max-width:1100px){
          :host(:not([embedded])) .main{grid-template-columns:1fr}
          :host(:not([embedded])) .player-box .controlgrid{grid-template-columns:1fr 1fr}
          :host(:not([embedded])) .detail-pane{max-height:clamp(210px,calc(100dvh - 600px),440px)}
        }
        @media(max-width:850px){
          :host(:not([embedded])) .wrap{grid-template-columns:1fr;padding:10px;gap:10px}
          :host(:not([embedded])) .bar{gap:7px;padding:8px 10px;min-height:55px;flex-wrap:nowrap}
          :host(:not([embedded])) .bar .station-toggle{display:inline-flex}
          :host(:not([embedded])) .bar .sub{display:none}
          :host(:not([embedded])) .finder{position:static;max-height:min(350px,48dvh)}
          :host(:not([embedded]):not([mobile-finder])) .finder{display:none}
          :host(:not([embedded])) .detail-pane{max-height:330px}
          :host(:not([embedded])) .settings{top:55px}
        }
        @media(max-width:480px){
          :host(:not([embedded])) .bar h1{font-size:19px}
          :host(:not([embedded])) .bar img{width:32px;height:32px}
          :host(:not([embedded])) .bar .button{min-width:36px;padding:5px}
          :host(:not([embedded])) .bar .button span{display:none}
          :host(:not([embedded])) .detail-tabs{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));overflow:visible}
          :host(:not([embedded])) .detail-tabs .button{min-width:0;white-space:normal;font-size:11px;padding:5px 4px;gap:4px;min-height:36px}
          :host(:not([embedded])) .detail-tabs .button ha-icon{--mdc-icon-size:16px;flex-shrink:0}
          :host(:not([embedded])) .hero{grid-template-columns:94px minmax(0,1fr);gap:11px;padding:12px}
          :host(:not([embedded])) .hero .title{font-size:21px}
          :host(:not([embedded])) .box{padding:12px}
          :host(:not([embedded])) .controls .button{flex:1;font-size:11px;min-width:0;padding:5px;gap:3px}
          :host(:not([embedded])) .controls .button ha-icon{--mdc-icon-size:16px}
          :host(:not([embedded])[full]) .hero{grid-template-columns:1fr;gap:14px}
          :host(:not([embedded])[full]) .hero .cover{width:min(100%,42dvh);max-height:none}
        }
        :host(:not([embedded])[narrow]) .wrap{grid-template-columns:1fr}
        :host(:not([embedded])[narrow]) .bar .station-toggle{display:inline-flex}
        :host(:not([embedded])[narrow]) .finder{position:static;max-height:min(350px,48dvh)}
        :host(:not([embedded])[narrow]:not([mobile-finder])) .finder{display:none}
        :host(:not([embedded])[narrow]) .main{grid-template-columns:1fr}
        /* Never stretch a tiny station favicon to album-cover size. */
        :host .hero .cover.station-art{object-fit:scale-down}
        :host(:not([embedded])) .hero .cover.station-art{object-fit:scale-down}
        :host(:not([embedded])[full]) .hero .cover.station-art{object-fit:scale-down}
      `;
      const bar=make("header","bar");bar.append(image(BRAND_IMAGE,"", ""),make("h1","","NL Radio"));this._count=make("span","sub");this._settingsButton=this._button("",()=>{this._settings.hidden=!this._settings.hidden;this._renderSettings();this._applyLayout();},"mdi:tune");this._fullButton=this._button("",()=>{this._toggleFull();},"mdi:fullscreen");this._stationToggle=this._button("",()=>{this._mobileFinder=!this._mobileFinder;this._applyLayout();},"mdi:radio");this._stationToggle.classList.add("station-toggle");bar.append(this._count,this._stationToggle,this._settingsButton,this._fullButton);this._settings=make("section","box settings");this._settings.hidden=true;
      const wrap=this._wrap=make("div","wrap"),finder=this._finder=make("aside","box finder"), filters=make("div","filters");
      this._search=make("input","search");this._search.type="search";this._search.addEventListener("input",()=>{this._query=this._search.value;this._renderList();});
      this._all=this._button("",()=>{this._filter=false;this._renderList();});this._favorites=this._button("",()=>{this._filter=true;this._renderList();},"mdi:star");
      filters.append(this._all,this._favorites);this._list=make("div","station-list");finder.append(this._search,filters,this._list);
      const main=this._main=make("main","main");this._hero=make("section","box hero");
      const controls=this._controls=make("section","box player-box"),cg=make("div","controlgrid"),pbox=make("div"),vbox=make("div");this._playerLabel=make("label","muted");this._player=make("select","select");this._player.id="nlradio-player";this._playerLabel.htmlFor=this._player.id;this._player.addEventListener("change",()=>{this._prefs.player=this._player.value;this._save(["player"]);this._render();});pbox.append(this._playerLabel,this._player);
      this._volumeLabel=make("label","muted");this._volume=make("input");this._volume.type="range";this._volume.min="0";this._volume.max="100";this._volume.id="nlradio-volume";this._volumeLabel.htmlFor=this._volume.id;this._volume.addEventListener("change",()=>this._call("media_player","volume_set",{volume_level:Number(this._volume.value)/100}));this._volumeValue=make("span","muted");const volrow=make("div","volrow");volrow.append(this._volume,this._volumeValue);vbox.append(this._volumeLabel,volrow);cg.append(pbox,vbox);
      const buttons=make("div","controls");this._play=this._button("",()=>this._call("nl_radio","play_station",{station:this._prefs.station}),"mdi:play");this._play.classList.add("primary");this._pause=this._button("",()=>this._call("media_player",this._selectedPlayer()?.s.state==="paused"?"media_play":"media_pause"),"mdi:pause");this._stop=this._button("",()=>this._call("media_player","media_stop"),"mdi:stop");this._mute=this._button("",()=>this._call("media_player","volume_mute",{is_volume_muted:!this._selectedPlayer()?.s.attributes.is_volume_muted}),"mdi:volume-off");buttons.append(this._play,this._pause,this._stop,this._mute);this._status=make("div","muted status-line");this._error=make("div","notice");this._error.setAttribute("role","status");this._controlTitle=make("h2","section-title");controls.append(this._controlTitle,cg,buttons,this._status,this._error);
      this._timer=make("div","timer");this._timerLabel=make("label","muted");this._timerInput=make("input");this._timerInput.type="number";this._timerInput.min="1";this._timerInput.max="180";this._timerInput.value="30";this._timerInput.id="nlradio-timer";this._timerLabel.htmlFor=this._timerInput.id;
      this._timerStart=this._button("",()=>{const min=Number(this._timerInput.value);if(Number.isInteger(min)&&min>=1&&min<=180)this._call("nl_radio","sleep_timer",{minutes:min});});this._timerCancel=this._button("",()=>this._call("nl_radio","cancel_sleep_timer"));this._timerStatus=make("div","muted");this._timer.append(this._timerLabel,this._timerInput,this._timerStart,this._timerCancel,this._timerStatus);controls.append(this._timer);
      this._schedule=make("section","box");this._history=make("section","box");this._tracks=make("section","box");this._statistics=make("section","box");this._diagnostics=make("section","box");this._sections={hero:this._hero,controls,schedule:this._schedule,history:this._history,tracks:this._tracks,statistics:this._statistics,diagnostics:this._diagnostics};this._detailTabs=make("nav","detail-tabs");this._tabButtons={};for(const key of detailKeys){const b=this._button("",()=>{this._detail=key;this._applyLayout();},detailIcons[key]);this._tabButtons[key]=b;this._detailTabs.append(b);this._sections[key].classList.add("detail-pane");}main.append(this._hero,controls,this._detailTabs,...detailKeys.map(k=>this._sections[k]));wrap.append(finder,main);this.shadowRoot.append(style,bar,this._settings,wrap);
      this.addEventListener("keydown",e=>{if(e.key==="Escape"&&this._full)this._leaveFull();});
    }
    _selectedPlayer(){return this._data?.players.find(p=>p.id===this._prefs.player);}
    _render(){
      if(!this._hass||!this._built)return;
      this._lang=(this._hass.language||"en").startsWith("nl")?"nl":"en";this._t=strings[this._lang];this._data=collect(this._hass.states);
      if(!this._data.stations.some(s=>s.key===this._prefs.station))this._prefs.station=this._data.stations[0]?.key||"";
      this._count.textContent=this._data.stations.length+" "+this._t.stations;this._search.placeholder=this._t.search;this._search.setAttribute("aria-label",this._t.search);
      this._renderList();this._renderDetails();this._renderControls();this._renderExtras();this._applyLayout();if(!this._settings.hidden)this._renderSettings();
    }
    _renderList(){
      const t=this._t, q=this._query.trim().toLocaleLowerCase(), f=this._prefs.favorites;
      this._all.textContent=t.all;this._favorites.textContent=t.favorites;
      this._all.setAttribute("aria-pressed",String(!this._filter));this._favorites.setAttribute("aria-pressed",String(this._filter));
      let rows=this._data.stations.filter(s=>(!this._filter||f.includes(s.key))&&(!q||(s.name+" "+s.brand).toLocaleLowerCase().includes(q)));
      const sig=JSON.stringify([rows,this._filter,this._prefs.station,f,this._lang]);if(sig===this._listSig)return;this._listSig=sig;
      this._list.replaceChildren();let group=null;
      for(const s of rows){if(group!==s.brand){group=s.brand;this._list.append(make("div","group",group==="Regionaal"?t.regional:group));}
        const row=make("div","station"+(this._prefs.station===s.key?" selected":""));const pick=make("button","stationpick");pick.type="button";pick.setAttribute("aria-pressed",String(this._prefs.station===s.key));pick.append(image(s.logo,"logo",""),make("span","",s.name));pick.onclick=()=>{this._prefs.station=s.key;this._day="";this._mobileFinder=false;this._save(["station"]);this._render();};
        const star=make("button","star"+(f.includes(s.key)?" on":""),f.includes(s.key)?"★":"☆");star.type="button";star.title=t.star+" · "+s.name;star.setAttribute("aria-label",star.title);star.setAttribute("aria-pressed",String(f.includes(s.key)));star.onclick=()=>{this._prefs.favorites=f.includes(s.key)?f.filter(x=>x!==s.key):[...f,s.key];this._save(["favorites"]);this._renderList();};
        row.append(pick,star);this._list.append(row);
      }
      if(!rows.length)this._list.append(make("div","empty",t.empty));
    }
    _renderDetails(){
      const s=this._data.stations.find(x=>x.key===this._prefs.station),t=this._t,key=s?.key;
      const a=attrs(this._data.now.get(key)),p=this._data.schedule.get(key)?.state!=="unavailable"?(this._data.schedule.get(key)?.attributes||{}):{},h=attrs(this._data.history.get(key)),c=attrs(this._data.covers.get(key));
      const imageState=this._data.covers.get(key), imagePath=a.artist&&a.title&&a.artwork_key&&a.artwork_key===c.artwork_key?safeImage(c.entity_picture):"";
      const trackArt=a.artist&&a.title?safeImage(a.album_art):"";
      const hasArt=Boolean(imagePath||trackArt);const art=(imagePath?imagePath+(imagePath.includes("?")?"&":"?")+"v="+encodeURIComponent(imageState.state+"-"+a.artwork_key):"")||trackArt||safeImage(s?.logo)||BRAND_IMAGE;
      const sig=JSON.stringify([s,a.artist,a.title,art,hasArt,p.programme,p.description,p.presenters,p.next_programme,p.next_presenters,this._lang,this._prefs.tracks,this._embed?.kind]);
      if(this._heroSig!==sig){this._heroSig=sig;this._hero.replaceChildren();const info=make("div"),tag=make("div","tag");tag.append(image(s?.logo,"logo",""),make("span","",s?.name||t.noStation));info.append(tag,make("div","muted now-label",t.now),make("div","title",text(a.title)||(s?.metadata===false?t.noMetadata:t.noTrack)),make("div","artist",text(a.artist)));
        if(p.programme){const pr=make("div","program",p.programme);if(p.description)pr.append(make("div","muted",text(p.description)));const presenters=distinctPresenters(p.presenters,p.programme),next=distinctPresenters(p.next_presenters,p.next_programme);if(presenters.length)pr.append(make("div","muted",presenters.join(", ")));if(p.next_programme)pr.append(make("div","muted",t.next+": "+p.next_programme+(next.length?" · "+next.join(", "):"")));info.append(pr);}
        else if(this._embed?.kind==="programme")info.append(make("div","program",t.noProgramme));
        if(a.title&&a.artist){const saved=this._prefs.tracks.some(r=>trackKey(r)===trackKey(a));const b=this._button(saved?t.removeTrack:t.saveTrack,()=>this._toggleTrack({...a,station:s?.name}),saved?"mdi:heart":"mdi:heart-outline");b.classList.add("track-save");info.append(b);}
        if(this._embed?.kind==="cover"&&!hasArt){this._hero.append(make("span","empty",t.noCover));}else {const cover=image(art,"cover","",safeImage(s?.logo)||BRAND_IMAGE);cover.classList.toggle("station-art",!hasArt);this._hero.append(cover,info);}}
      const allSchedule=Array.isArray(p.available_schedule)?p.available_schedule:(Array.isArray(p.day_schedule)?p.day_schedule:[]),today=dateKey(new Date()),days=[...new Set([today,...allSchedule.flatMap(r=>[dateKey(r.start),dateKey(new Date(new Date(r.end).getTime()-1))]).filter(d=>d&&d>=today)])].sort();if(!days.includes(this._day))this._day=today;
      const schedule=allSchedule.filter(r=>dateKey(r.start)<=this._day&&dateKey(new Date(new Date(r.end).getTime()-1))>=this._day),history=Array.isArray(h.tracks)?h.tracks:[];
      const renderRows=(target,title,rows,empty,fn)=>{target.replaceChildren(make("h2","section-title",title));if(!rows.length)target.append(make("div","empty",empty));for(const r of rows)target.append(fn(r));};
      const scheduleSig=JSON.stringify([key,schedule,p.programme,this._lang,days,this._day]);if(scheduleSig!==this._scheduleSig){this._scheduleSig=scheduleSig;renderRows(this._schedule,t.schedule,schedule,t.noSchedule,r=>{const line=make("div","line"+(r.programme===p.programme&&r.start===p.started_at?" current":""));const info=make("div");info.append(make("strong","",text(r.programme)),make("div","muted",distinctPresenters(r.presenters,r.programme).join(", ")));line.append(make("div","muted",clock(r.start,this._lang)+" – "+clock(r.end,this._lang)),info);return line;});const pick=make("select","select daypick");pick.setAttribute("aria-label",t.scheduleDay);for(const d of days)pick.append(new Option(dayLabel(d,this._lang),d));pick.value=this._day;pick.onchange=()=>{this._day=pick.value;this._renderDetails();};this._schedule.insertBefore(pick,this._schedule.children[1]||null);if(key==="bnr_nieuwsradio"){const source=make("div","muted",this._lang==="nl"?"Bron: Oorboekje (geplande programmering)":"Source: Oorboekje (published schedule)");this._schedule.append(source);}}
      const hs=JSON.stringify([history,this._lang,this._prefs.tracks]);if(hs!==this._historySig){this._historySig=hs;renderRows(this._history,t.history,history,t.noHistory,r=>{const line=make("div","line"),info=make("div");info.append(make("strong","",text(r.title)),make("div","muted",text(r.artist)));const fav=this._button(this._prefs.tracks.some(x=>trackKey(x)===trackKey(r))?"♥":"♡",()=>this._toggleTrack({...r,station:s?.name}));fav.title=t.saveTrack;fav.setAttribute("aria-label",t.saveTrack+": "+text(r.title));info.append(fav);line.append(make("span","muted",(r.started_at?"":"~ ")+clock(r.started_at||r.observed_at,this._lang)),info);return line;});}
    }
    _renderControls(){
      const t=this._t,p=this._selectedPlayer(),sig=JSON.stringify([this._data.players.map(x=>[x.id,x.name]),this._lang]);
      if(sig!==this._playersSig){this._playersSig=sig;this._player.replaceChildren(new Option(t.choose,""));for(const x of this._data.players)this._player.append(new Option(x.name,x.id));}
      this._player.value=p?.id||"";this._controlTitle.textContent=t.playbackTitle;this._controlTitle.hidden=!!this._embed;this._playerLabel.textContent=t.player;this._volumeLabel.textContent=t.volume;
      if(this.shadowRoot.activeElement!==this._volume)this._volume.value=Math.round((p?.s.attributes.volume_level??0)*100);
      this._volumeValue.textContent=p?this._volume.value+"%":"—";
      this._volume.disabled=this._busy||!supported(p,4);this._play.disabled=this._busy||!p||!this._prefs.station||!this._hass.services?.nl_radio?.play_station;
      this._pause.disabled=this._busy||!supported(p,p?.s.state==="paused"?16384:1);this._stop.disabled=this._busy||!supported(p,4096);this._mute.disabled=this._busy||!supported(p,8);
      for(const [b,name] of [[this._play,t.play],[this._pause,p?.s.state==="paused"?t.resume:t.pause],[this._stop,t.stop],[this._mute,t.mute]])b.querySelector("span").textContent=name;
      this._mute.setAttribute("aria-pressed",String(!!p?.s.attributes.is_volume_muted));
      this._timerLabel.textContent=t.timer+" ("+t.minutes+")";this._timerStart.querySelector("span").textContent=t.startTimer;this._timerCancel.querySelector("span").textContent=t.cancelTimer;const until=this._data.listening.sleep_timers?.[p?.id];this._timerStart.disabled=this._busy||!p||p.s.state!=="playing"||!p.s.attributes.media_content_id||!this._hass.services?.nl_radio?.sleep_timer;this._timerCancel.disabled=this._busy||!until||!this._hass.services?.nl_radio?.cancel_sleep_timer;this._timerStatus.textContent=until?t.timerUntil+" "+clock(until,this._lang):"";
      this._status.textContent=p?t.playerStatus+": "+p.s.state:t.noPlayer;this._error.textContent=this._failed?t.error:"";
    }
    _nativeElement(){return document.fullscreenElement||document.webkitFullscreenElement||null;}
    _ownsNativeFullscreen(){
      // A fulfilled request belongs to this panel even when the browser retargets
      // fullscreenElement to an HA ancestor or a slotted shadow host.
      return !!this._nativeElement()&&(!!this._nativeFull||this._nativeElement()===this||this.getRootNode?.()?.fullscreenElement===this);
    }
    async _leaveFull(){
      const owns=this._ownsNativeFullscreen()||!!(this._full&&this._requestingFull&&this._nativeElement());
      const exit=document.exitFullscreen||document.webkitExitFullscreen;
      // Exit before changing layout. Never depend on fullscreenElement === panel.
      this._full=false;
      if(owns&&exit){
        try{await exit.call(document);}catch{if(this._nativeElement()){this._full=true;this._applyLayout();return;}}
      }
      this._nativeFull=false;this._applyLayout();
    }
    async _toggleFull(){
      if(this._full||this._ownsNativeFullscreen())return this._leaveFull();
      this._full=true;this._settings.hidden=true;this._applyLayout();
      const request=this.requestFullscreen||this.webkitRequestFullscreen;
      if(request&&!this._nativeElement()){
        this._requestingFull=true;
        try{
          await request.call(this);
          this._nativeFull=!!this._nativeElement();
          if(!this._full&&this._nativeFull)await this._leaveFull();
        }catch{/* CSS fullscreen remains available if native fullscreen is denied. */}
        finally{this._requestingFull=false;}
      }
    }
    _toggleTrack(row){if(!row.title||!row.artist)return;const tracks=readPrefs(this._key).tracks,key=trackKey(row);this._prefs.tracks=tracks.some(r=>trackKey(r)===key)?tracks.filter(r=>trackKey(r)!==key):[{title:text(row.title),artist:text(row.artist),station:text(row.station)},...tracks].slice(0,200);this._save(["tracks"]);this._render();}
    _renderExtras(){
      const t=this._t,tracks=this._prefs.tracks;const sig=JSON.stringify([tracks,this._lang]);if(sig!==this._tracksSig){this._tracksSig=sig;this._tracks.replaceChildren(make("h2","section-title",t.tracks));if(!tracks.length)this._tracks.append(make("div","empty",t.noFavorites));for(const r of tracks){const row=make("div","favorite-row"),info=make("div");info.append(make("strong","",r.title),make("div","muted",r.artist+(r.station?" · "+r.station:"")));const remove=this._button("×",()=>this._toggleTrack(r));remove.setAttribute("aria-label",t.removeTrack+": "+r.title);row.append(info,remove);this._tracks.append(row);}}
      const stats=Object.entries(this._data.listening.stations||{}).filter(([,r])=>Number.isFinite(r?.seconds)&&r.seconds>=0&&Number.isFinite(r?.sessions)&&r.sessions>=0).sort((a,b)=>b[1].seconds-a[1].seconds);
      const ss=JSON.stringify([stats,this._lang]);if(ss!==this._statsSig){this._statsSig=ss;this._statistics.replaceChildren(make("h2","section-title",t.statistics));if(!stats.length)this._statistics.append(make("div","empty",t.noStats));else{
        const time=seconds=>Math.floor(seconds/3600)+" h "+Math.floor(seconds%3600/60)+" min";
        const totals=stats.reduce((v,[,r])=>({seconds:v.seconds+r.seconds,sessions:v.sessions+r.sessions}),{seconds:0,sessions:0});
        const metrics=make("div","stat-metrics");for(const [value,label] of [[time(totals.seconds),t.totalTime],[String(totals.sessions),t.totalSessions],[String(stats.length),t.listenedStations]]){const metric=make("div","stat-metric");metric.append(make("strong","",value),make("span","muted",label));metrics.append(metric);}this._statistics.append(metrics);
        const max=stats[0][1].seconds||1;for(const [id,r] of stats.slice(0,20)){const row=make("div","stat-row"),name=this._data.stations.find(s=>s.key===id)?.name||id;const track=make("div","stat-track"),fill=make("div","stat-fill");fill.style.width=Math.max(0,Math.min(100,r.seconds/max*100))+"%";track.setAttribute("aria-hidden","true");track.append(fill);row.append(make("strong","",name),make("span","muted",time(r.seconds)+" · "+r.sessions+" ×"),track);this._statistics.append(row);}
      }}
      const status=this._data.stations.map(s=>{const n=this._data.now.get(s.key);return [s.name,s.metadata===false?t.streamOnly:!n||n.state==="unavailable"?t.offline:available(n)?t.online:t.noSource];});const ds=JSON.stringify(status);if(ds!==this._diagSig){this._diagSig=ds;const wasOpen=this._diagnostics.querySelector("details")?.open;this._diagnostics.replaceChildren(make("h2","section-title",t.diagnostics));const details=make("details");details.open=!!wasOpen;const counts=[t.online,t.offline,t.noSource,t.streamOnly].map(label=>label+": "+status.filter(x=>x[1]===label).length);details.append(make("summary","muted",counts.join(" · ")));this._diagnostics.append(details);for(const [name,value] of status){const row=make("div","diag-row");row.append(make("strong","",name),make("span","muted",value));details.append(row);}}
    }
    _applyLayout(){
      if(!this._t)return;const t=this._t,kind=this._embed?.kind,embedded=!!this._embed;
      this.toggleAttribute("full",!!this._full&&!embedded);this.setAttribute("view",kind||"panel");
      this._settingsButton.querySelector("span").textContent=t.settings;this._fullButton.querySelector("span").textContent=this._full?t.exit:t.fullscreen;this._stationToggle.querySelector("span").textContent=t.chooseStation;
      for(const [b,label] of [[this._settingsButton,t.settings],[this._fullButton,this._full?t.exit:t.fullscreen],[this._stationToggle,t.chooseStation]]){b.setAttribute("aria-label",label);b.title=label;}
      this.toggleAttribute("mobile-finder",this._mobileFinder);
      this._stationToggle.setAttribute("aria-expanded",String(this._mobileFinder));this._stationToggle.hidden=!!this._full||this._prefs.hidden.includes("finder");
      this._settingsButton.setAttribute("aria-expanded",String(!this._settings.hidden));this._settingsButton.hidden=!!this._full;this._finder.hidden=embedded?kind!=="stations":this._full||this._prefs.hidden.includes("finder");
      this._wrap.classList.toggle("no-finder",this._finder.hidden);this._main.hidden=embedded&&kind==="stations";
      const mapped={now:"hero",cover:"hero",programme:"hero",schedule:"schedule",history:"history",favorites:"tracks",playback:"controls"}[kind];
      const top=this._prefs.order.filter(k=>!detailKeys.includes(k));const details=this._prefs.order.filter(k=>detailKeys.includes(k));
      const station=this._data?.stations.find(s=>s.key===this._prefs.station);
      // A known guide remains available during a temporary source outage.
      // The sensor-map fallback supports HA states from older integration versions.
      const hasGuide=!!station&&(station.programme??this._data.schedule.has(station.key));
      const visibleDetails=details.filter(k=>!this._prefs.hidden.includes(k)&&(k!=="schedule"||hasGuide));
      if(!visibleDetails.includes(this._detail))this._detail=visibleDetails[0]||"";
      const orderSig=this._prefs.order.join(",");if(orderSig!==this._orderSig){this._orderSig=orderSig;for(const key of top)this._main.append(this._sections[key]);this._main.append(this._detailTabs);for(const key of details){this._detailTabs.append(this._tabButtons[key]);this._main.append(this._sections[key]);}}
      this._detailTabs.hidden=embedded||this._full||!visibleDetails.length;this._detailTabs.setAttribute("aria-label",t.details);
      for(const key of details){const b=this._tabButtons[key];b.querySelector("span").textContent=t[detailLabels[key]];b.hidden=!visibleDetails.includes(key);b.setAttribute("aria-pressed",String(key===this._detail));}
      const visibleTop=top.filter(k=>!this._prefs.hidden.includes(k));
      for(const key of this._prefs.order){const n=this._sections[key];n.hidden=embedded?key!==mapped:this._full?key!=="hero":this._prefs.hidden.includes(key)||(detailKeys.includes(key)&&key!==this._detail);// Always pass a boolean: an undefined force argument toggles DOMTokenList on every render.
        const wide=this._prefs.wide.includes(key)||(!detailKeys.includes(key)&&visibleTop.length===1)||(key==="hero"&&!!this._full);
        n.classList.toggle("wide",wide);}
    }
    _renderSettings(){const t=this._t;if(!t)return;const sig=JSON.stringify([this._prefs.order,this._prefs.hidden,this._prefs.wide,this._lang]);if(sig===this._layoutSig)return;this._layoutSig=sig;const heading=make("div","settings-head");heading.append(make("h2","section-title",t.settings),this._button(t.closeSettings,()=>{this._settings.hidden=true;this._applyLayout();}));this._settings.replaceChildren(heading);for(const k of ["finder",...this._prefs.order.filter(k=>!detailKeys.includes(k)),...this._prefs.order.filter(k=>detailKeys.includes(k))]){const row=make("div","settings-row");row.append(make("span","",t[sectionLabel[k]]));const vis=make("input");vis.type="checkbox";vis.checked=!this._prefs.hidden.includes(k);vis.setAttribute("aria-label",t.show+" "+t[sectionLabel[k]]);vis.onchange=()=>{this._prefs.hidden=vis.checked?this._prefs.hidden.filter(x=>x!==k):[...this._prefs.hidden,k];this._save(["hidden"]);this._applyLayout();this._renderSettings();};row.append(vis);if(k!=="finder"){const size=make("select");size.append(new Option(t.compact,"compact"),new Option(t.wide,"wide"));size.value=this._prefs.wide.includes(k)?"wide":"compact";size.setAttribute("aria-label",t[sectionLabel[k]]+" "+t.wide);size.onchange=()=>{this._prefs.wide=size.value==="wide"?[...new Set([...this._prefs.wide,k])]:this._prefs.wide.filter(x=>x!==k);this._save(["wide","layoutVersion"]);this._applyLayout();this._renderSettings();};if(!detailKeys.includes(k))row.append(size);for(const [label,step] of [[t.up,-1],[t.down,1]]){const b=this._button(label,()=>{const group=this._prefs.order.filter(x=>detailKeys.includes(x)===detailKeys.includes(k)),i=this._prefs.order.indexOf(k),other=group[group.indexOf(k)+step],j=this._prefs.order.indexOf(other);if(j<0)return;[this._prefs.order[i],this._prefs.order[j]]=[this._prefs.order[j],this._prefs.order[i]];this._save(["order"]);this._applyLayout();this._renderSettings();});const group=this._prefs.order.filter(x=>detailKeys.includes(x)===detailKeys.includes(k));b.disabled=!group[group.indexOf(k)+step];row.append(b);}}this._settings.append(row);}this._settings.append(this._button(t.reset,()=>{this._prefs.order=[...sectionDefaults];this._prefs.hidden=[];this._prefs.wide=[...defaultWide];this._save(["order","hidden","wide","layoutVersion"]);this._applyLayout();this._renderSettings();}));}
    async _call(domain,service,data={}){
      const p=this._selectedPlayer();if(!p||this._busy)return;this._busy=true;this._failed=false;this._renderControls();
      try{await this._hass.callService(domain,service,{...data,[domain==="nl_radio"?"media_player":"entity_id"]:p.id});}catch{this._failed=true;}finally{this._busy=false;this._renderControls();}
    }
  }
  customElements.define(PANEL_TAG,NLRadioPanel);
  if(!customElements.get("nl-radio-panel"))customElements.define("nl-radio-panel",class extends NLRadioPanel {});
  const cards={now:["Nu op de radio","Now playing"],cover:["Albumhoes","Album cover"],programme:["Radioprogramma en DJ","Programme and DJ"],stations:["Zenderkiezer","Station picker"],schedule:["Programmagids","Programme guide"],history:["Recent afgespeeld","Recently played"],favorites:["Favoriete nummers","Favorite tracks"],playback:["Afspeelbediening","Playback controls"]};
  for(const [kind,names] of Object.entries(cards)){const tag="nl-radio-"+kind+"-card";if(customElements.get(tag))continue;class Widget extends HTMLElement{static getStubConfig(){return {};}setConfig(config){this._cfg={...config,kind};if(!this._inner){this.attachShadow({mode:"open"});this._inner=document.createElement(PANEL_TAG);this.shadowRoot.append(this._inner);}this._inner.widget=this._cfg;if(this._hass)this._inner.hass=this._hass;}set hass(h){this._hass=h;if(this._inner)this._inner.hass=h;}getCardSize(){return ["cover","schedule","favorites","history","stations"].includes(kind)?4:2;}getGridOptions(){return {columns:6,min_columns:3,rows:"auto"};}}customElements.define(tag,Widget);window.customCards=window.customCards||[];if(!window.customCards.some(c=>c.type===tag))window.customCards.push({type:tag,name:"NL Radio — "+names[0],description:names[1],preview:false});}

})();
