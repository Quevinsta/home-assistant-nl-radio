/* NL Radio dashboard card. No external JavaScript or audio proxy. */
(() => {
  const TAG = "nl-radio-card";
  if (customElements.get(TAG)) return;
  const translations = {
    nl: { station: "Radiozender", player: "Mediaspeler", chooseStation: "Kies een zender", choosePlayer: "Kies een mediaspeler",
      noStations: "Geen actieve NL Radio-zenders", noTrack: "Geen actuele muziekinformatie", radioProgramme:"Radioprogramma", noMetadata:"Geen muziekmetadata beschikbaar", broadcastLabels:{news:"Nieuws",advertising:"Reclame",jingle:"Jingle"}, noHistory: "Nog geen nummers opgeslagen",
      programme: "Programma", nextProgramme: "Hierna", noProgramme: "Geen actuele programma-informatie", history: "Recent afgespeeld", play: "Afspelen", stop: "Stoppen", error: "Bediening mislukt. Controleer de mediaspeler.",
      disconnected: "Niet beschikbaar", loading: "Bezig…", select: "Selecteer een zender en mediaspeler" },
    en: { station: "Radio station", player: "Media player", chooseStation: "Choose a station", choosePlayer: "Choose a player",
      noStations: "No active NL Radio stations", noTrack: "No current music information", radioProgramme:"Radio programme", noMetadata:"No music metadata available", broadcastLabels:{news:"News",advertising:"Advertising",jingle:"Jingle"}, noHistory: "No tracks recorded yet",
      programme: "Programme", nextProgramme: "Up next", noProgramme: "No current programme information", history: "Recently played", play: "Play", stop: "Stop", error: "Playback control failed. Check the media player.",
      disconnected: "Unavailable", loading: "Working…", select: "Select a station and media player" },
  };
  Object.assign(translations.nl,{compact:"Compacte weergave",artwork:"Albumhoes tonen",programmeVisible:"Programma tonen",controlsVisible:"Afspeelbediening tonen"});
  Object.assign(translations.en,{compact:"Compact layout",artwork:"Show artwork",programmeVisible:"Show programme",controlsVisible:"Show playback controls"});
  const available = s => s && !["unavailable", "unknown"].includes(s.state);
  const text = v => typeof v === "string" ? v : "";
  function visiblePlayers(states, includeUnavailable=false) {
    const rows=Object.entries(states||{});
    const settings=rows.find(([id,s])=>id.startsWith("sensor.")&&s.attributes?.nl_radio_kind==="listening")?.[1]?.attributes;
    const allowed=Array.isArray(settings?.visible_media_players)?new Set(settings.visible_media_players):new Set();
    return rows.filter(([id,s])=>id.startsWith("media_player.")&&(includeUnavailable||available(s))&&(!allowed.size||allowed.has(id)))
      .map(([id,s])=>({id,name:s.attributes?.friendly_name||id})).sort((a,b)=>a.name.localeCompare(b.name));
  }
  const time = (v, lang) => {
    const d = new Date(v);
    return v && Number.isFinite(d.getTime()) ? d.toLocaleTimeString(lang, {hour: "2-digit", minute: "2-digit", timeZone:"Europe/Amsterdam"}) : "";
  };
  const artURL = value => {
    try { if (typeof value === "string" && /^\/nl_radio\/brand(?:-nl(?:-v15)?)?\.png(?:\?v=\d+\.\d+\.\d+(?:-beta\.\d+)?)?$/.test(value)) return "/nl_radio/brand-nl-v15.png"; if ((typeof value === "string" && /^\/api\/image_proxy\/image\.[a-z0-9_]+(?:\?.*)?$/.test(value))) return value; const u = new URL(value); return u.protocol === "https:" && !u.username && !u.password ? u.href : ""; }
    catch { return ""; }
  };
  function trackArtwork(attr, imageState) {
    if (!attr.artist || !attr.title) return "";
    const imagePath = available(imageState) && attr.artwork_key && attr.artwork_key === imageState.attributes.artwork_key
      ? artURL(imageState.attributes.entity_picture) : "";
    return imagePath ? imagePath+(imagePath.includes("?")?"&":"?")+"v="+encodeURIComponent(imageState.state+"-"+attr.artwork_key) : artURL(attr.album_art);
  }
  function element(tag, cls, value) {
    const e = document.createElement(tag);
    if (cls) e.className = cls;
    if (value !== undefined) e.textContent = value;
    return e;
  }
  function radioData(states) {
    const streams = [], now = new Map(), history = new Map(), programmes = new Map(), images = new Map(), logos=new Map();
    for (const [id, state] of Object.entries(states || {})) {
      if (!id.startsWith("sensor.") && !id.startsWith("image.")) continue;
      const a = state.attributes || {};
      if (!a.station_key || !a.station) continue;
      if (a.nl_radio_kind === "stream" && available(state) && a.stream_url)
        streams.push({id: a.station_key, name: a.station, brand: a.brand_name || a.station, order: Number.isInteger(a.station_order) ? a.station_order : 999, logo: a.station_logo, metadata:a.metadata_supported!==false});
      if (a.nl_radio_kind === "now_playing") now.set(a.station_key, state);
      if (a.nl_radio_kind === "history") history.set(a.station_key, state);
      if (a.nl_radio_kind === "programme") programmes.set(a.station_key, state);
      if (a.nl_radio_kind === "album_image") images.set(a.station_key, state);
      if (a.nl_radio_kind === "station_logo" && available(state)) logos.set(a.station_key,a.entity_picture);
    }
    for(const station of streams)station.logo=artURL(logos.get(station.id))||station.logo;
    streams.sort((a,b) => a.brand.localeCompare(b.brand) || a.order-b.order || a.name.localeCompare(b.name));
    return {streams, now, history, programmes, images};
  }
  class NLRadioCard extends HTMLElement {
    static getStubConfig() { return { title: "NL Radio", history_limit: 5 }; }
    static getConfigElement() { return document.createElement("nl-radio-card-editor"); }
    setConfig(config) {
      if (!config || typeof config !== "object") throw new Error("Invalid NL Radio card configuration");
      const limit = config.history_limit ?? 5;
      if (!Number.isInteger(limit) || limit < 0 || limit > 25) throw new Error("history_limit: 0–25");
      if (config.station !== undefined && typeof config.station !== "string") throw new Error("station must be a station ID");
      if (config.media_player !== undefined && (typeof config.media_player !== "string" || !/^media_player\.[a-z0-9_]+$/.test(config.media_player))) throw new Error("media_player must be a media_player entity ID");
      for(const k of ["compact","show_artwork","show_programme","show_controls","play_on_select","hide_single_player"])if(config[k]!==undefined&&typeof config[k]!=="boolean")throw new Error(k+" must be boolean");
      this._config = {...config, history_limit: limit};this.toggleAttribute("compact",config.compact===true);
      this._station = config.station || "";
      this._player = config.media_player || "";
      this._error = false;
      this._autoStation = !config.station;
      this._build();
      this._render();
    }
    set hass(value) { this._hass = value; this._render(); }
    getCardSize() { return (this._config?.compact?3:5) + Math.min(this._config?.history_limit ?? 5, 5); }
    getGridOptions() { return {columns: 12, min_columns: 6, rows: "auto"}; }
    _build() {
      if (this.shadowRoot) return;
      const root = this.attachShadow({mode: "open"});
      const style = element("style");
      style.textContent = `
        :host{display:block;container-type:inline-size;color:var(--primary-text-color);font-family:var(--paper-font-body1_-_font-family,inherit)}
        ha-card{padding:18px;box-sizing:border-box;overflow:hidden}
        h2{font-size:20px;line-height:1.3;margin:0 0 16px;font-weight:600}
        .controls{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,160px),1fr));gap:12px}
        label{display:flex;flex-direction:column;gap:6px;color:var(--secondary-text-color);font-size:13px;min-width:0}
        select{width:100%;min-width:0;box-sizing:border-box;color:var(--primary-text-color);background:var(--secondary-background-color);border:1px solid var(--divider-color);padding:10px;border-radius:9px;font:inherit}
        .track{display:flex;align-items:center;gap:15px;margin-top:18px;min-height:96px}
        .cover{width:96px;aspect-ratio:1;flex:none;border-radius:12px;background:var(--secondary-background-color);display:grid;place-items:center;overflow:hidden}
        .cover img{width:100%;height:100%;object-fit:cover}.cover img.station-art{object-fit:scale-down}.cover ha-icon{--mdc-icon-size:38px;color:var(--secondary-text-color)}
        .track-text{min-width:0;overflow-wrap:anywhere}.station-name{color:var(--secondary-text-color);font-size:12px;font-weight:600;margin-bottom:5px}
        .song{font-size:19px;font-weight:650;line-height:1.3}.artist{font-size:14px;color:var(--secondary-text-color);margin-top:4px}
        .programme{margin-top:14px;padding:12px;border-radius:9px;background:var(--secondary-background-color)}.programme-title{font-size:14px;font-weight:600;overflow-wrap:anywhere}.programme-dj,.programme-next{font-size:12px;color:var(--secondary-text-color);margin-top:5px;overflow-wrap:anywhere}
        .buttons{display:flex;gap:8px;margin-top:16px}.buttons button{display:flex;align-items:center;justify-content:center;gap:7px;min-height:42px;border:0;border-radius:10px;padding:8px 14px;cursor:pointer;font:inherit;font-weight:600;flex:1}
        .play{background:var(--primary-color);color:var(--text-primary-color,#fff)}.stop{background:var(--secondary-background-color);color:var(--primary-text-color)}
        button:disabled{opacity:.45;cursor:default}select:focus-visible,button:focus-visible{outline:2px solid var(--primary-color);outline-offset:2px}
        .error{color:var(--error-color,#c62828);font-size:13px;margin-top:8px}.history{margin-top:20px;border-top:1px solid var(--divider-color);padding-top:14px}
        h3{margin:0 0 9px;font-size:15px;font-weight:600}.row{display:flex;justify-content:space-between;align-items:center;gap:12px;padding:9px 0;border-bottom:1px solid var(--divider-color)}
        .row:last-child{border-bottom:0}.row-main{min-width:0;overflow-wrap:anywhere}.row-title{font-size:14px;font-weight:500}.row-artist,.row-time,.empty{color:var(--secondary-text-color);font-size:12px}
        .row-time{white-space:nowrap;font-variant-numeric:tabular-nums}[hidden]{display:none!important}
        :host([compact]) ha-card{padding:12px}
        :host([compact]) h2{font-size:16px;margin-bottom:8px}
        :host([compact]) .controls{gap:7px}
        :host([compact]) select{padding:7px}
        :host([compact]) .track{margin-top:10px;min-height:0;gap:10px}
        :host([compact]) .cover{width:64px;border-radius:8px}
        :host([compact]) .song{font-size:16px}
        :host([compact]) .programme{margin-top:8px;padding:8px}
        :host([compact]) .buttons{margin-top:9px}
        :host([compact]) .history{margin-top:10px;padding-top:8px}
        :host([compact]) .row{padding:6px 0}
        @container(max-width:360px){ha-card{padding:12px}.cover{width:72px}.song{font-size:16px}.controls{gap:7px}.buttons button{padding:6px;min-width:0}}
        @container(max-width:230px){.track{flex-direction:column;align-items:flex-start}.cover{width:64px}.buttons{flex-wrap:wrap}.row{align-items:flex-start;gap:5px}}

      `;
      root.append(style);
      const card = element("ha-card");
      this._heading = element("h2"); card.append(this._heading);
      const controls = this._selectors=element("div","controls");
      const stationLabel = element("label"), playerLabel = this._playerField=element("label");
      this._stationLabel = element("span"); this._playerLabel = element("span");
      this._stationSelect = element("select"); this._playerSelect = element("select");
      stationLabel.append(this._stationLabel,this._stationSelect); playerLabel.append(this._playerLabel,this._playerSelect);
      controls.append(stationLabel, playerLabel); card.append(controls);
      this._stationSelect.addEventListener("change", () => {this._autoStation=false;this._station=this._stationSelect.value;this._error=false;this._render();if(this._config.play_on_select===true&&this._station)this._action("play",true);});
      this._playerSelect.addEventListener("change", () => {this._player=this._playerSelect.value;this._error=false;this._render();});
      const track = element("div","track"), cover = this._cover=element("div","cover");
      this._image = element("img"); this._image.alt = ""; this._image.referrerPolicy = "no-referrer";
      this._fallback = element("ha-icon"); this._fallback.setAttribute("icon","mdi:radio");
      this._image.addEventListener("error", () => {if(this._logo && this._image.getAttribute("src")!==this._logo){this._image.classList.add("station-art");this._image.src=this._logo;return;}this._image.hidden=true;this._fallback.hidden=false;});
      cover.append(this._image,this._fallback); track.append(cover);
      const trackText = element("div","track-text");
      this._stationName=element("div","station-name"); this._song=element("div","song"); this._artist=element("div","artist");
      trackText.append(this._stationName,this._song,this._artist); track.append(trackText); card.append(track);
      this._programmeSection=element("section","programme");
      this._programmeName=element("div","programme-title");
      this._programmeDJ=element("div","programme-dj");
      this._programmeNext=element("div","programme-next");
      this._programmeSection.append(this._programmeName,this._programmeDJ,this._programmeNext);card.append(this._programmeSection);
      const buttons=this._buttons=element("div","buttons");
      this._play=element("button","play"); this._stop=element("button","stop");
      this._play.type=this._stop.type="button";
      this._play.addEventListener("click",()=>this._action("play")); this._stop.addEventListener("click",()=>this._action("stop"));
      buttons.append(this._play,this._stop);card.append(buttons);
      this._status=element("div","error");this._status.setAttribute("role","status");card.append(this._status);
      this._historySection=element("section","history"); this._historyTitle=element("h3"); this._historyList=element("div");
      this._historySection.append(this._historyTitle,this._historyList);card.append(this._historySection);root.append(card);
    }
    _options(select, entries, value, placeholder, grouped=false) {
      const signature=JSON.stringify([entries,placeholder,grouped]);
      if(select._signature!==signature){
        select._signature=signature;select.replaceChildren();
        const option=element("option","",placeholder);option.value="";select.append(option);
        const groups=new Map();
        for(const entry of entries){
          let parent=select;
          if(grouped){if(!groups.has(entry.brand)){const group=element("optgroup");group.label=entry.brand;groups.set(entry.brand,group);select.append(group);}parent=groups.get(entry.brand);}
          const opt=element("option","",entry.name);opt.value=entry.id;parent.append(opt);
        }
      }
      select.value=entries.some(e=>e.id===value)?value:"";
    }
    _render(){
      if(!this._config || !this.shadowRoot || !this._hass)return;
      const h=this._hass, lang=(h.language||"en").startsWith("nl")?"nl":"en", tr=translations[lang], data=radioData(h.states);
      if(this._autoStation && !this._station && data.streams.length)this._station=data.streams[0].id;
      const station=data.streams.find(x=>x.id===this._station);
      const players=visiblePlayers(h.states);
      if(this._config.hide_single_player===true&&!this._config.media_player&&players.length===1)this._player=players[0].id;
      const player=players.find(x=>x.id===this._player);
      this._heading.textContent=this._config.title??"NL Radio";
      this._heading.hidden=this._config.title==="";
      this._stationLabel.textContent=tr.station;this._playerLabel.textContent=tr.player;
      this._options(this._stationSelect,data.streams,this._station,data.streams.length?tr.chooseStation:tr.noStations,true);
      this._options(this._playerSelect,players,this._player,tr.choosePlayer);
      const now=station&&data.now.get(station.id), attr=available(now)?now.attributes:{};
      this._stationName.textContent=station?.name||tr.chooseStation;
      const kind=now?.state!=="unavailable"?now?.attributes?.broadcast_kind:null;
      const broadcast=Object.hasOwn(tr.broadcastLabels,kind)?tr.broadcastLabels[kind]:"";
      this._song.textContent=broadcast||text(attr.title)||(!station?tr.noTrack:station.metadata===false?tr.noMetadata:!now||now.state==="unavailable"?tr.disconnected:tr.radioProgramme);this._artist.textContent=text(attr.artist);
      const imageState = station && data.images.get(station.id);
      const showArt=this._config.show_artwork!==false, art=showArt?trackArtwork(attr,imageState):"", logo=showArt?artURL(station?.logo):"", image=art||logo;
      if(this._art!==art||this._logo!==logo){this._art=art;this._logo=logo;this._image.classList.toggle("station-art",!art);this._image.hidden=!image;this._fallback.hidden=!!image;if(image)this._image.src=image;else this._image.removeAttribute("src");}
      const programme=station&&data.programmes.get(station.id), programmeAttrs=programme&&programme.state!=="unavailable"?programme.attributes:{};
      this._programmeSection.hidden=!programme||this._config.show_programme===false;
      this._programmeName.textContent=text(programmeAttrs?.programme)||tr.noProgramme;
      this._programmeDJ.textContent=Array.isArray(programmeAttrs?.presenters)?programmeAttrs.presenters.filter(x=>typeof x==="string"&&x.trim().toLowerCase()!==text(programmeAttrs.programme).trim().toLowerCase()).join(", "):"";
      this._programmeDJ.hidden=!this._programmeDJ.textContent;
      const nextName=text(programmeAttrs?.next_programme);
      this._programmeNext.textContent=nextName?[tr.nextProgramme,time(programmeAttrs.next_started_at,lang),nextName].filter(Boolean).join(" · "):"";
      this._programmeNext.hidden=!nextName;
      this._play.textContent=this._busy?tr.loading:tr.play;this._stop.textContent=tr.stop;
      this._play.disabled=!!this._busy||!station||!player||!h.services?.nl_radio?.play_station;
      this._stop.disabled=!!this._busy||!player||!h.services?.media_player?.media_stop;
      this._status.hidden=!this._error;this._status.textContent=this._error?tr.error:"";
      this._cover.hidden=this._config.show_artwork===false;this._buttons.hidden=this._config.show_controls===false;this._playerField.hidden=this._config.show_controls===false||(this._config.hide_single_player===true&&players.length===1&&!!player);
      this._historySection.hidden=this._config.history_limit===0;
      this._historyTitle.textContent=tr.history;
      const hs=station&&data.history.get(station.id);
      const rows=available(hs)&&Array.isArray(hs.attributes.tracks)?hs.attributes.tracks.slice(0,this._config.history_limit):[];
      const signature=JSON.stringify([rows,lang]);
      if(this._historySignature!==signature){this._historySignature=signature;this._historyList.replaceChildren();
        if(!rows.length)this._historyList.append(element("div","empty",tr.noHistory));
        for(const r of rows){if(!r||typeof r!=="object")continue;const row=element("div","row"),main=element("div","row-main");
          main.append(element("div","row-title",text(r.title)),element("div","row-artist",text(r.artist)));
          row.append(main,element("span","row-time",(r.started_at?"":"~ ")+time(r.started_at||r.observed_at,lang)));this._historyList.append(row);}
      }
    }
    async _action(action,fromSelection=false){
      if((this._config.show_controls===false&&!fromSelection)||this._busy || (action==="play"&&this._play.disabled) || (action==="stop"&&this._stop.disabled))return;
      this._busy=true;this._error=false;this._render();
      try{
        if(action==="play")await this._hass.callService("nl_radio","play_station",{station:this._station,media_player:this._player});
        else await this._hass.callService("media_player","media_stop",{entity_id:this._player});
      }catch{this._error=true;}finally{this._busy=false;this._render();}
    }
  }
  class NLRadioCardEditor extends HTMLElement {
    setConfig(config) {this._config={...config};this._render();}
    set hass(value) {this._hass=value;this._render();}
    _render(){
      if(!this._config||!this._hass)return;
      const nl=(this._hass.language||"").startsWith("nl");
      const data=radioData(this._hass.states);
      const players=visiblePlayers(this._hass.states,true);
      const signature=JSON.stringify([this._config,nl,data.streams,players]);
      if(this._signature===signature)return;
      this._signature=signature;
      const root=this.shadowRoot||this.attachShadow({mode:"open"});
      root.replaceChildren();
      const style=element("style");style.textContent=":host{display:grid;gap:12px;padding:4px}label{display:grid;gap:6px;color:var(--primary-text-color);font-size:14px}input,select{box-sizing:border-box;width:100%;padding:10px;border:1px solid var(--divider-color);border-radius:8px;color:var(--primary-text-color);background:var(--secondary-background-color);font:inherit}input[type=checkbox]{width:20px;height:20px;accent-color:var(--primary-color)}";
      root.append(style);
      const field=(name,caption,control)=>{
        const label=element("label");label.append(element("span","",caption),control);root.append(label);
        control.addEventListener("change",()=>{
          const next={...this._config};let value=control.value;
          if(control.type==="checkbox")value=control.checked;
          if(name==="history_limit"){value=control.valueAsNumber;if(!Number.isInteger(value)||value<0||value>25)return;}
          if(["station","media_player"].includes(name)&&!value)delete next[name];else next[name]=value;
          this._config=next;
          this.dispatchEvent(new CustomEvent("config-changed",{detail:{config:next},bubbles:true,composed:true}));
        });
      };
      const title=element("input");title.value=this._config.title??"NL Radio";field("title",nl?"Titel":"Title",title);
      const select=(name,caption,entries,placeholder)=>{
        const control=element("select"), first=element("option","",placeholder);first.value="";control.append(first);
        const configured=this._config[name];
        if(configured&&!entries.some(e=>e.id===configured)){const opt=element("option","",configured+(name==="media_player"?(nl?" (niet beschikbaar)":" (unavailable)"):""));opt.value=configured;control.append(opt);}
        const groups=new Map();
        for(const entry of entries){let parent=control;if(entry.brand){if(!groups.has(entry.brand)){const group=element("optgroup");group.label=entry.brand;groups.set(entry.brand,group);control.append(group);}parent=groups.get(entry.brand);}const opt=element("option","",entry.name);opt.value=entry.id;parent.append(opt);}
        control.value=configured||"";field(name,caption,control);
      };
      select("station",nl?"Standaardzender":"Default station",data.streams,nl?"Eerste beschikbare zender":"First available station");
      select("media_player",nl?"Standaardmediaspeler":"Default media player",players,nl?"Kies op de kaart":"Choose on the card");
      const limit=element("input");limit.type="number";limit.min="0";limit.max="25";limit.step="1";limit.value=this._config.history_limit??5;
      field("history_limit",nl?"Aantal recente nummers (0 = verbergen)":"Recent tracks (0 = hide)",limit);
      const tr=translations[nl?"nl":"en"];for(const [key,label,def] of [["compact",tr.compact,false],["show_artwork",tr.artwork,true],["show_programme",tr.programmeVisible,true],["show_controls",tr.controlsVisible,true],["play_on_select",nl?"Direct afspelen bij zenderkeuze":"Play immediately on station selection",false],["hide_single_player",nl?"Mediaspeler verbergen bij één beschikbare speler":"Hide player selector when only one is available",false]]){const check=element("input");check.type="checkbox";check.checked=this._config[key]??def;field(key,label,check);}

    }
  }
  customElements.define("nl-radio-card-editor",NLRadioCardEditor);
  customElements.define(TAG, NLRadioCard);
  window.customCards=window.customCards||[];
  if(!window.customCards.some(card=>card.type===TAG))window.customCards.push({type:TAG,name:"NL Radio",description:"Radio stations, current track, playback and recent playlist",preview:false,documentationURL:"https://github.com/Quevinsta/home-assistant-nl-radio"});
})();

