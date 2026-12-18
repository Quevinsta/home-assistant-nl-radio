/* Native Home Assistant panel: no extra network API, audio proxy or dependency. */
(() => {
  if (customElements.get("nl-radio-panel")) return;
  const strings = {
    nl: {title:"NL Radio", search:"Zoek een radiozender", all:"Alle zenders", favorites:"Favorieten", empty:"Geen zenders gevonden", player:"Mediaspeler", choose:"Kies een mediaspeler", now:"Nu op de radio", noTrack:"Geen actuele nummerinformatie", noMetadata:"Deze zender heeft alleen een audiostream", programme:"Programma", next:"Hierna", schedule:"Dagprogrammering", noSchedule:"Geen dagprogrammering beschikbaar", history:"Recent afgespeeld", noHistory:"Nog geen nummers opgeslagen", play:"Afspelen", stop:"Stoppen", pause:"Pauzeren", resume:"Hervatten", mute:"Dempen", volume:"Volume", playerStatus:"Status mediaspeler", error:"Bediening mislukt. Controleer de mediaspeler.", star:"Favoriet", noPlayer:"Selecteer eerst een mediaspeler", noStation:"Configureer eerst radiozenders in NL Radio", regional:"Regionaal", stations:"zenders"},
    en: {title:"NL Radio", search:"Search radio stations", all:"All stations", favorites:"Favorites", empty:"No stations found", player:"Media player", choose:"Choose a media player", now:"Now on air", noTrack:"No current track information", noMetadata:"Audio stream only", programme:"Programme", next:"Up next", schedule:"Day schedule", noSchedule:"No schedule available", history:"Recently played", noHistory:"No tracks recorded yet", play:"Play", stop:"Stop", pause:"Pause", resume:"Resume", mute:"Mute", volume:"Volume", playerStatus:"Media player status", error:"Playback failed. Check the media player.", star:"Favorite", noPlayer:"Choose a media player first", noStation:"Configure radio stations in NL Radio first", regional:"Regional", stations:"stations"}
  };
  const make = (tag, cls, value) => {
    const node = document.createElement(tag); if (cls) node.className = cls;
    if (value !== undefined) node.textContent = value; return node;
  };
  const text = value => typeof value === "string" ? value : "";
  const available = s => s && !["unknown","unavailable"].includes(s.state);
  const icon = value => {const e=make("ha-icon");e.setAttribute("icon",value);return e;};
  const safeImage = value => {
    if (typeof value !== "string") return "";
    if (value === "/nl_radio/brand.png" || /^\/api\/image_proxy\/image\.[a-z0-9_]+(?:\?.*)?$/.test(value)) return value;
    try {const u=new URL(value);return u.protocol==="https:"&&!u.username&&!u.password?u.href:"";}catch{return "";}
  };
  const image = (url, cls, alt, fallback="/nl_radio/brand.png") => {
    const n=make("img",cls);n.alt=alt||"";n.loading="lazy";n.referrerPolicy="no-referrer";
    n.src=safeImage(url)||fallback;
    n.addEventListener("error",()=>{if(!n.dataset.fallback){n.dataset.fallback="1";n.src=fallback;}else n.style.visibility="hidden";});
    return n;
  };
  function collect(states) {
    const stations=[], now=new Map(), history=new Map(), schedule=new Map(), covers=new Map(), players=[];
    for(const [id,s] of Object.entries(states||{})){
      const a=s.attributes||{};
      if(id.startsWith("media_player.")&&available(s)) players.push({id,s,name:a.friendly_name||id});
      if(!a.station_key||!a.station||(!id.startsWith("sensor.")&&!id.startsWith("image."))) continue;
      const key=a.station_key;
      if(a.nl_radio_kind==="stream"&&available(s)) stations.push({key,name:a.station,brand:a.brand_name||a.station,logo:a.station_logo,metadata:a.metadata_supported!==false});
      if(a.nl_radio_kind==="now_playing") now.set(key,s);
      if(a.nl_radio_kind==="history") history.set(key,s);
      if(a.nl_radio_kind==="programme") schedule.set(key,s);
      if(a.nl_radio_kind==="album_image") covers.set(key,s);
    }
    stations.sort((a,b)=>a.brand.localeCompare(b.brand)||a.name.localeCompare(b.name));
    players.sort((a,b)=>a.name.localeCompare(b.name));
    return {stations,now,history,schedule,covers,players};
  }
  const clock=(value,lang)=>{const d=new Date(value);return value&&Number.isFinite(d.getTime())?d.toLocaleTimeString(lang,{hour:"2-digit",minute:"2-digit",timeZone:"Europe/Amsterdam"}):"";};
  const attrs=s=>available(s)?s.attributes||{}:{};
  const supported=(p,flag)=>Boolean((Number(p?.s?.attributes?.supported_features)||0)&flag);
  class NLRadioPanel extends HTMLElement {
    constructor(){super();this.attachShadow({mode:"open"});this._prefs={favorites:[],station:"",player:""};this._query="";this._filter=false;this._busy=false;}
    set hass(value){
      this._hass=value;
      const key="nl-radio-panel-v1:"+text(value?.user?.id);
      if(this._key!==key){this._key=key;try{const p=JSON.parse(localStorage.getItem(key)||"{}");this._prefs={favorites:Array.isArray(p.favorites)?p.favorites.filter(v=>typeof v==="string"):[],station:text(p.station),player:text(p.player)};}catch{this._prefs={favorites:[],station:"",player:""};}}
      if(!this._built) this._build();this._render();
    }
    set panel(value){this._panel=value;} set narrow(value){this.toggleAttribute("narrow",!!value);}
    set route(value){this._route=value;}
    _save(){try{localStorage.setItem(this._key,JSON.stringify(this._prefs));}catch{}}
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
        @media(max-width:850px){.wrap{grid-template-columns:1fr;padding:12px;gap:12px}.finder{position:static;max-height:360px}.main{gap:12px}.twocol{grid-template-columns:1fr}.bar{padding:10px 12px}.hero{grid-template-columns:minmax(96px,145px) 1fr;gap:13px}.box{padding:14px}.title{font-size:24px}.artist{font-size:17px}}@media(max-width:420px){.controlgrid{grid-template-columns:1fr}.hero{grid-template-columns:100px 1fr}.button{padding:8px}.bar .sub{display:none}}
      `;
      const bar=make("header","bar");bar.append(image("/nl_radio/brand.png","", ""),make("h1","","NL Radio Control Center"));this._count=make("span","sub");bar.append(this._count);
      const wrap=make("div","wrap"),finder=make("aside","box finder"), filters=make("div","filters");
      this._search=make("input","search");this._search.type="search";this._search.addEventListener("input",()=>{this._query=this._search.value;this._renderList();});
      this._all=this._button("",()=>{this._filter=false;this._renderList();});this._favorites=this._button("",()=>{this._filter=true;this._renderList();},"mdi:star");
      filters.append(this._all,this._favorites);this._list=make("div");finder.append(this._search,filters,this._list);
      const main=make("main","main");this._hero=make("section","box hero");
      const controls=make("section","box"),cg=make("div","controlgrid"),pbox=make("div"),vbox=make("div");this._playerLabel=make("label","muted");this._player=make("select","select");this._player.id="nlradio-player";this._playerLabel.htmlFor=this._player.id;this._player.addEventListener("change",()=>{this._prefs.player=this._player.value;this._save();this._render();});pbox.append(this._playerLabel,this._player);
      this._volumeLabel=make("label","muted");this._volume=make("input");this._volume.type="range";this._volume.min="0";this._volume.max="100";this._volume.id="nlradio-volume";this._volumeLabel.htmlFor=this._volume.id;this._volume.addEventListener("change",()=>this._call("media_player","volume_set",{volume_level:Number(this._volume.value)/100}));this._volumeValue=make("span","muted");const volrow=make("div","volrow");volrow.append(this._volume,this._volumeValue);vbox.append(this._volumeLabel,volrow);cg.append(pbox,vbox);
      const buttons=make("div","controls");this._play=this._button("",()=>this._call("nl_radio","play_station",{station:this._prefs.station}),"mdi:play");this._play.classList.add("primary");this._pause=this._button("",()=>this._call("media_player",this._selectedPlayer()?.s.state==="paused"?"media_play":"media_pause"),"mdi:pause");this._stop=this._button("",()=>this._call("media_player","media_stop"),"mdi:stop");this._mute=this._button("",()=>this._call("media_player","volume_mute",{is_volume_muted:!this._selectedPlayer()?.s.attributes.is_volume_muted}),"mdi:volume-off");buttons.append(this._play,this._pause,this._stop,this._mute);this._status=make("div","muted");this._error=make("div","notice");this._error.setAttribute("role","status");controls.append(cg,buttons,this._status,this._error);
      const twocol=make("div","twocol");this._schedule=make("section","box");this._history=make("section","box");twocol.append(this._schedule,this._history);main.append(this._hero,controls,twocol);wrap.append(finder,main);this.shadowRoot.append(style,bar,wrap);
    }
    _selectedPlayer(){return this._data?.players.find(p=>p.id===this._prefs.player);}
    _render(){
      if(!this._hass||!this._built)return;
      this._lang=(this._hass.language||"en").startsWith("nl")?"nl":"en";this._t=strings[this._lang];this._data=collect(this._hass.states);
      if(!this._data.stations.some(s=>s.key===this._prefs.station))this._prefs.station=this._data.stations[0]?.key||"";
      this._count.textContent=this._data.stations.length+" "+this._t.stations;this._search.placeholder=this._t.search;this._search.setAttribute("aria-label",this._t.search);
      this._renderList();this._renderDetails();this._renderControls();
    }
    _renderList(){
      const t=this._t, q=this._query.trim().toLocaleLowerCase(), f=this._prefs.favorites;
      this._all.textContent=t.all;this._favorites.textContent=t.favorites;
      this._all.setAttribute("aria-pressed",String(!this._filter));this._favorites.setAttribute("aria-pressed",String(this._filter));
      let rows=this._data.stations.filter(s=>(!this._filter||f.includes(s.key))&&(!q||(s.name+" "+s.brand).toLocaleLowerCase().includes(q)));
      const sig=JSON.stringify([rows,this._filter,this._prefs.station,f,this._lang]);if(sig===this._listSig)return;this._listSig=sig;
      this._list.replaceChildren();let group=null;
      for(const s of rows){if(group!==s.brand){group=s.brand;this._list.append(make("div","group",group==="Regionaal"?t.regional:group));}
        const row=make("div","station"+(this._prefs.station===s.key?" selected":""));const pick=make("button","stationpick");pick.type="button";pick.setAttribute("aria-pressed",String(this._prefs.station===s.key));pick.append(image(s.logo,"logo",""),make("span","",s.name));pick.onclick=()=>{this._prefs.station=s.key;this._save();this._render();};
        const star=make("button","star"+(f.includes(s.key)?" on":""),f.includes(s.key)?"★":"☆");star.type="button";star.title=t.star+" · "+s.name;star.setAttribute("aria-label",star.title);star.setAttribute("aria-pressed",String(f.includes(s.key)));star.onclick=()=>{this._prefs.favorites=f.includes(s.key)?f.filter(x=>x!==s.key):[...f,s.key];this._save();this._renderList();};
        row.append(pick,star);this._list.append(row);
      }
      if(!rows.length)this._list.append(make("div","empty",t.empty));
    }
    _renderDetails(){
      const s=this._data.stations.find(x=>x.key===this._prefs.station),t=this._t,key=s?.key;
      const a=attrs(this._data.now.get(key)),p=this._data.schedule.get(key)?.state!=="unavailable"?(this._data.schedule.get(key)?.attributes||{}):{},h=attrs(this._data.history.get(key)),c=attrs(this._data.covers.get(key));
      const imageState=this._data.covers.get(key), imagePath=safeImage(c.entity_picture);
      const art=(imagePath?imagePath+(imagePath.includes("?")?"&":"?")+"v="+encodeURIComponent(imageState.state):"")||safeImage(a.album_art)||safeImage(s?.logo)||"/nl_radio/brand.png";
      const sig=JSON.stringify([s,a.artist,a.title,art,p.programme,p.presenters,p.next_programme,p.next_presenters,this._lang]);
      if(this._heroSig!==sig){this._heroSig=sig;this._hero.replaceChildren();const info=make("div"),tag=make("div","tag");tag.append(image(s?.logo,"logo",""),make("span","",s?.name||t.noStation));info.append(tag,make("div","muted",t.now),make("div","title",text(a.title)||(s?.metadata===false?t.noMetadata:t.noTrack)),make("div","artist",text(a.artist)));
        if(p.programme){const pr=make("div","program",p.programme);if(p.presenters?.length)pr.append(make("div","muted",p.presenters.join(", ")));if(p.next_programme)pr.append(make("div","muted",t.next+": "+p.next_programme+(p.next_presenters?.length?" · "+p.next_presenters.join(", "):"")));info.append(pr);}
        this._hero.append(image(art,"cover","",safeImage(s?.logo)||"/nl_radio/brand.png"),info);}
      const schedule=Array.isArray(p.day_schedule)?p.day_schedule:[],history=Array.isArray(h.tracks)?h.tracks:[];
      const renderRows=(target,title,rows,empty,fn)=>{target.replaceChildren(make("h2","section-title",title));if(!rows.length)target.append(make("div","empty",empty));for(const r of rows)target.append(fn(r));};
      const scheduleSig=JSON.stringify([schedule,p.programme,this._lang]);if(scheduleSig!==this._scheduleSig){this._scheduleSig=scheduleSig;renderRows(this._schedule,t.schedule,schedule,t.noSchedule,r=>{const line=make("div","line"+(r.programme===p.programme&&r.start===p.started_at?" current":""));const info=make("div");info.append(make("strong","",text(r.programme)),make("div","muted",Array.isArray(r.presenters)?r.presenters.join(", "):""));line.append(make("div","muted",clock(r.start,this._lang)+" – "+clock(r.end,this._lang)),info);return line;});}
      const hs=JSON.stringify([history,this._lang]);if(hs!==this._historySig){this._historySig=hs;renderRows(this._history,t.history,history,t.noHistory,r=>{const line=make("div","line"),info=make("div");info.append(make("strong","",text(r.title)),make("div","muted",text(r.artist)));line.append(make("span","muted",clock(r.started_at,this._lang)),info);return line;});}
    }
    _renderControls(){
      const t=this._t,p=this._selectedPlayer(),sig=JSON.stringify([this._data.players.map(x=>[x.id,x.name]),this._lang]);
      if(sig!==this._playersSig){this._playersSig=sig;this._player.replaceChildren(new Option(t.choose,""));for(const x of this._data.players)this._player.append(new Option(x.name,x.id));}
      this._player.value=p?.id||"";this._playerLabel.textContent=t.player;this._volumeLabel.textContent=t.volume;
      if(this.shadowRoot.activeElement!==this._volume)this._volume.value=Math.round((p?.s.attributes.volume_level??0)*100);
      this._volumeValue.textContent=p?this._volume.value+"%":"—";
      this._volume.disabled=this._busy||!supported(p,4);this._play.disabled=this._busy||!p||!this._prefs.station||!this._hass.services?.nl_radio?.play_station;
      this._pause.disabled=this._busy||!supported(p,p?.s.state==="paused"?16384:1);this._stop.disabled=this._busy||!supported(p,4096);this._mute.disabled=this._busy||!supported(p,8);
      for(const [b,name] of [[this._play,t.play],[this._pause,p?.s.state==="paused"?t.resume:t.pause],[this._stop,t.stop],[this._mute,t.mute]])b.querySelector("span").textContent=name;
      this._mute.setAttribute("aria-pressed",String(!!p?.s.attributes.is_volume_muted));
      this._status.textContent=p?t.playerStatus+": "+p.s.state:t.noPlayer;this._error.textContent=this._failed?t.error:"";
    }
    async _call(domain,service,data={}){
      const p=this._selectedPlayer();if(!p||this._busy)return;this._busy=true;this._failed=false;this._renderControls();
      try{await this._hass.callService(domain,service,{...data,[domain==="nl_radio"?"media_player":"entity_id"]:p.id});}catch{this._failed=true;}finally{this._busy=false;this._renderControls();}
    }
  }
  customElements.define("nl-radio-panel",NLRadioPanel);
})();
