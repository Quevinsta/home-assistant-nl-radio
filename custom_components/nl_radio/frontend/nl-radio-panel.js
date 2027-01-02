/* Native Home Assistant panel: no extra network API, audio proxy or dependency. */
(() => {
  const PANEL_TAG="nl-radio-panel-v123";
  if (customElements.get(PANEL_TAG)) return;
  const strings = {
    nl: {stationUnavailable:"Gekozen station niet beschikbaar",title:"NL Radio", search:"Zoek een radiozender", all:"Alle zenders", favorites:"Favorieten", empty:"Geen zenders gevonden", player:"Mediaspeler", choose:"Kies een mediaspeler", now:"Nu op de radio", noTrack:"Geen actuele nummerinformatie",radioProgramme:"Radioprogramma",broadcastLabels:{news:"Nieuws",advertising:"Reclame",jingle:"Jingle"}, noMetadata:"Geen muziekmetadata beschikbaar", programme:"Programma", next:"Hierna", schedule:"Dagprogrammering", noSchedule:"Geen dagprogrammering beschikbaar", history:"Recent afgespeeld", noHistory:"Nog geen nummers opgeslagen", play:"Afspelen", stop:"Stoppen", pause:"Pauzeren", resume:"Hervatten", mute:"Dempen", volume:"Volume", playerStatus:"Status mediaspeler", error:"Bediening mislukt. Controleer de mediaspeler.", star:"Favoriet", noPlayer:"Selecteer eerst een mediaspeler", noStation:"Configureer eerst radiozenders in NL Radio", regional:"Regionaal", stations:"zenders"},
    en: {stationUnavailable:"Selected station unavailable",title:"NL Radio", search:"Search radio stations", all:"All stations", favorites:"Favorites", empty:"No stations found", player:"Media player", choose:"Choose a media player", now:"Now on air", noTrack:"No current track information",radioProgramme:"Radio programme",broadcastLabels:{news:"News",advertising:"Advertising",jingle:"Jingle"}, noMetadata:"No music metadata available", programme:"Programme", next:"Up next", schedule:"Day schedule", noSchedule:"No schedule available", history:"Recently played", noHistory:"No tracks recorded yet", play:"Play", stop:"Stop", pause:"Pause", resume:"Resume", mute:"Mute", volume:"Volume", playerStatus:"Media player status", error:"Playback failed. Check the media player.", star:"Favorite", noPlayer:"Choose a media player first", noStation:"Configure radio stations in NL Radio first", regional:"Regional", stations:"stations"}
  };
  Object.assign(strings.nl,{settings:"Indeling",fullscreen:"Fullscreen",exit:"Sluiten",saveTrack:"Nummer bewaren",removeTrack:"Verwijder favoriet",tracks:"Favoriete nummers",noFavorites:"Nog geen favoriete nummers",statistics:"Luisterstatistieken",noStats:"Nog geen herkenbare afspeelgegevens",diagnostics:"Bronstatus",timer:"Slaaptimer",startTimer:"Timer starten",cancelTimer:"Timer annuleren",minutes:"min",timerUntil:"Stopt om",compact:"Compact",wide:"Breed",show:"Tonen",up:"Omhoog",down:"Omlaag",reset:"Standaard herstellen",noSource:"Geen actuele muziek",offline:"Bron niet beschikbaar",online:"Actuele muziek",streamOnly:"Alleen audio",noCover:"Geen albumhoes",cover:"Albumhoes",scheduleDay:"Dag",noProgramme:"Geen programma-informatie",stationList:"Zenderlijst"});
  Object.assign(strings.en,{settings:"Layout",fullscreen:"Fullscreen",exit:"Close",saveTrack:"Save track",removeTrack:"Remove favorite",tracks:"Favorite tracks",noFavorites:"No favorite tracks yet",statistics:"Listening statistics",noStats:"No recognized listening data yet",diagnostics:"Source status",timer:"Sleep timer",startTimer:"Start timer",cancelTimer:"Cancel timer",minutes:"min",timerUntil:"Stops at",compact:"Compact",wide:"Wide",show:"Show",up:"Move up",down:"Move down",reset:"Restore defaults",noSource:"No current music",offline:"Source unavailable",online:"Current music",streamOnly:"Audio only",noCover:"No album cover",cover:"Album cover",scheduleDay:"Day",noProgramme:"No programme information",stationList:"Station list"});
  const sectionDefaults=["hero","controls","schedule","history","tracks","statistics","diagnostics","sonos"];
  Object.assign(strings.nl,{chooseStation:"Zenders",details:"Radio-informatie",recentTab:"Geschiedenis",scheduleTab:"Programmagids",trackTab:"Favoriete nummers",statsTab:"Statistieken",statusTab:"Bronstatus",closeSettings:"Sluiten",playbackTitle:"Afspeelbediening",totalTime:"Totale luistertijd",totalSessions:"Afspeelsessies",listenedStations:"Beluisterde zenders"});
  Object.assign(strings.en,{chooseStation:"Stations",details:"Radio information",recentTab:"History",scheduleTab:"Programme guide",trackTab:"Favorite tracks",statsTab:"Statistics",statusTab:"Source status",closeSettings:"Close",playbackTitle:"Playback",totalTime:"Total listening time",totalSessions:"Playback sessions",listenedStations:"Stations listened to"});
  Object.assign(strings.nl,{artworkStatus:"Albumhoes",artworkNames:{music_assistant:"Music Assistant",deezer:"Deezer",musicbrainz:"MusicBrainz / Cover Art Archive",talpa:"Talpa (ISRC)",broadcaster:"Zenderbron"},artworkStates:{searching:"Zoeken",retry:"Opnieuw proberen",not_found:"Geen betrouwbare match",waiting:"Wachten op verversing",no_track:"Geen actueel nummer"}});
  Object.assign(strings.en,{artworkStatus:"Album artwork",artworkNames:{music_assistant:"Music Assistant",deezer:"Deezer",musicbrainz:"MusicBrainz / Cover Art Archive",talpa:"Talpa (ISRC)",broadcaster:"Broadcaster"},artworkStates:{searching:"Searching",retry:"Retrying",not_found:"No reliable match",waiting:"Waiting for refresh",no_track:"No current track"}});
  Object.assign(strings.nl,{allBrands:"Alle stations",brandFilter:"Stations filteren",listeningTo:"Speelt nu",showPlaying:"Toon spelende zender",matches:"gevonden",showTimer:"Slaaptimer",followSelection:"Volg zenderkeuze",followPlayer:"Volg mediaspelerkeuze",stationFixed:"Vaste zender",playerFixed:"Vaste mediaspeler"});
  Object.assign(strings.en,{allBrands:"All stations",brandFilter:"Filter stations",listeningTo:"Playing now",showPlaying:"Show playing station",matches:"found",showTimer:"Sleep timer",followSelection:"Follow station selection",followPlayer:"Follow player selection",stationFixed:"Fixed station",playerFixed:"Fixed media player"});
  Object.assign(strings.nl,{sonosTab:"Sonos",groupLeader:"Hoofdspeaker",chooseLeader:"Kies een hoofdspeaker",grouped:"Gekoppeld",ungrouped:"Niet gekoppeld",otherGroup:"Andere groep",joinSpeaker:"Koppelen",unjoinSpeaker:"Loskoppelen",moveSpeaker:"Verplaatsen",groupUnavailable:"Groepsstatus niet beschikbaar",groupUnavailableAction:"Groeperen niet beschikbaar",groupFailed:"De groepswijziging is niet gelukt.",groupNoLeader:"Geen beschikbare hoofdspeaker met bekende groepsstatus",groupBusy:"Groep wordt bijgewerkt…",groupCount:"gekoppelde speakers",groupHelp:"Speakers volgen het geluid van de hoofdspeaker."});
  Object.assign(strings.en,{sonosTab:"Sonos",groupLeader:"Group leader",chooseLeader:"Choose a group leader",grouped:"Grouped",ungrouped:"Not grouped",otherGroup:"Other group",joinSpeaker:"Join",unjoinSpeaker:"Unjoin",moveSpeaker:"Move",groupUnavailable:"Group status unavailable",groupUnavailableAction:"Grouping unavailable",groupFailed:"The group change failed.",groupNoLeader:"No available group leader with known group status",groupBusy:"Updating group…",groupCount:"grouped speakers",groupHelp:"Speakers follow the audio of the group leader."});
  Object.assign(strings.nl,{selectedStation:"Geselecteerde zender",showSelected:"Toon geselecteerde zender"});
  Object.assign(strings.en,{selectedStation:"Selected station",showSelected:"Show selected station"});
  const searchable=value=>text(value).normalize("NFD").replace(/[\u0300-\u036f]/g,"").toLocaleLowerCase();
  const detailKeys=["schedule","history","tracks","statistics","diagnostics","sonos"];
  const detailLabels={schedule:"scheduleTab",history:"recentTab",tracks:"trackTab",statistics:"statsTab",diagnostics:"statusTab",sonos:"sonosTab",spotify:"spotifyTab"};
  const detailIcons={schedule:"mdi:calendar-clock",history:"mdi:history",tracks:"mdi:heart-outline",statistics:"mdi:chart-bar",diagnostics:"mdi:signal",sonos:"mdi:speaker-multiple",spotify:"mdi:spotify"};
  const legacyWide=["hero","controls","statistics","diagnostics"];
  const defaultWide=[];
  const sectionLabel={hero:"now",controls:"player",schedule:"schedule",history:"history",tracks:"tracks",statistics:"statistics",diagnostics:"diagnostics",sonos:"sonosTab",spotify:"spotifyTab",finder:"stationList"};
  Object.assign(strings.nl,{settings:"Instellingen",appearance:"Vormgeving",layout:"Indeling",themeMode:"Weergave",dayMode:"Dag",nightMode:"Nacht",systemMode:"Volg systeem",backgroundColor:"Achtergrond",primaryAccent:"Primaire accentkleur",secondaryAccent:"Secundaire accentkleur",resetAppearance:"Herstel standaardkleuren"});
  Object.assign(strings.en,{settings:"Settings",appearance:"Appearance",layout:"Layout",themeMode:"Display mode",dayMode:"Day",nightMode:"Night",systemMode:"Follow system",backgroundColor:"Background",primaryAccent:"Primary accent",secondaryAccent:"Secondary accent",resetAppearance:"Reset default colors"});
  Object.assign(strings.nl,{noVisiblePlayers:"Geen gekozen mediaspelers beschikbaar. Controleer de NL Radio-integratie-instellingen.",mini:"Minispeler",fullView:"Volledig overzicht",sync:"Voorkeuren synchroniseren",syncDescription:"Synchroniseer favorieten, indeling en kleuren via je Home Assistant-account. De mediaspeler blijft lokaal.",syncOn:"Synchronisatie inschakelen",syncOff:"Synchronisatie uitschakelen",syncError:"Synchronisatie niet beschikbaar; lokale voorkeuren blijven behouden.",syncActive:"Synchronisatie actief",periodAll:"Alle tijd",periodToday:"Vandaag",periodWeek:"Laatste 7 dagen",periodMonth:"Laatste 30 dagen",periodYear:"Laatste 365 dagen",exportStats:"CSV exporteren",sessionsHistory:"Recente luistersessies",exportSessions:"Sessies exporteren",sinceBeta:"Periodegegevens worden vanaf bèta 25 bijgehouden.",customBrand:"Eigen zenders"});
  Object.assign(strings.en,{noVisiblePlayers:"No selected media players are available. Check the NL Radio integration options.",mini:"Mini player",fullView:"Full overview",sync:"Sync preferences",syncDescription:"Sync favorites, layout and colors through your Home Assistant account. The media player stays local.",syncOn:"Enable sync",syncOff:"Disable sync",syncError:"Sync unavailable; local preferences are retained.",syncActive:"Sync enabled",periodAll:"All time",periodToday:"Today",periodWeek:"Last 7 days",periodMonth:"Last 30 days",periodYear:"Last 365 days",exportStats:"Export CSV",sessionsHistory:"Recent listening sessions",exportSessions:"Export sessions",sinceBeta:"Period data is collected from beta 25 onward.",customBrand:"Custom stations"});
  Object.assign(strings.nl,{radioSettings:"Radio",quick:"Snelkeuze",presets:"Radiopresets",savePreset:"Huidige zender en speaker bewaren",removePreset:"Preset verwijderen",presetUnavailable:"Zender of speaker niet beschikbaar",recentStations:"Recent beluisterd",suggestions:"Ook iets voor jou",playingBadge:"Live op gekozen speaker",followRadio:"Volg spelende radiozender",followHelp:"Schakelt alleen de weergave mee, niet de audio.",stationColors:"Gebruik zenderkleuren",favoriteOrder:"Eigen volgorde favorieten",backup:"Instellingen bewaren",exportPrefs:"JSON exporteren",importPrefs:"JSON importeren",importApply:"Import toepassen",importCancel:"Annuleren",importReady:"Bestand gecontroleerd. De persoonlijke voorkeuren worden vervangen; audio en integratieconfiguratie blijven ongewijzigd.",importFailed:"Ongeldig of niet-ondersteund instellingenbestand.",importDone:"Instellingen geïmporteerd.",volumeFailed:"Volume wijzigen mislukt.",backupHelp:"Bevat je persoonlijke indeling, kleuren, favorieten, presets en speaker-ID’s. Geen inloggegevens of luistergeschiedenis."});
  Object.assign(strings.en,{radioSettings:"Radio",quick:"Quick selection",presets:"Radio presets",savePreset:"Save current station and speaker",removePreset:"Remove preset",presetUnavailable:"Station or speaker unavailable",recentStations:"Recently listened",suggestions:"You might also like",playingBadge:"Live on selected speaker",followRadio:"Follow playing radio station",followHelp:"Changes the display only, not audio playback.",stationColors:"Use station colors",favoriteOrder:"Custom favorite order",backup:"Back up preferences",exportPrefs:"Export JSON",importPrefs:"Import JSON",importApply:"Apply import",importCancel:"Cancel",importReady:"File validated. Personal preferences will be replaced; audio and integration configuration are unchanged.",importFailed:"Invalid or unsupported preferences file.",importDone:"Preferences imported.",volumeFailed:"Volume change failed.",backupHelp:"Includes personal layout, colors, favorites, presets and speaker IDs. No credentials or listening history."});
  Object.assign(strings.nl,{extraSpeakers:"Extra mediaspelers",selectedSpeakers:"geselecteerd",mainSpeaker:"Hoofdmediaspeler",multiHelp:"Kies extra speakers voor dezelfde zender. Onafhankelijke streams lopen mogelijk niet synchroon.",groupAuto:"Automatisch groeperen bij afspelen",groupAutoHelp:"Alleen bekende, compatibele groepen. Bestaande groepen worden niet automatisch losgekoppeld.",groupUnsafe:"Deze selectie kan niet veilig automatisch worden gegroepeerd.",missingSpeakers:"Een of meer gekozen mediaspelers zijn niet beschikbaar. Pas de selectie aan.",multiVolume:"Gezamenlijk volume",individualVolume:"Volume per speaker",mixedVolume:"Gemengd",partialError:"Niet alle opdrachten zijn gelukt.",holidayThemes:"Feestdagenthema",holidayAuto:"Automatisch",holidayNormal:"Normale vormgeving",holidayChristmas:"Kerst",holidayEve:"Oudjaar",holidayNewYear:"Nieuwjaar",holidayPreviewHelp:"Kies een thema om het meteen te bekijken. Kies Automatisch om weer de kalender te volgen.",holidayAnimation:"Feestdagenanimatie",christmas:"Fijne kerstdagen!",newYearsEve:"Fijne jaarwisseling!",newYear:"Gelukkig nieuwjaar!",holidayHelp:"Automatisch op 24–26 december, 31 december en 1 januari (Nederlandse tijd).",multiTimer:"Slaaptimer en automatisch volgen gelden voor de hoofdmediaspeler."});
  Object.assign(strings.en,{extraSpeakers:"Additional media players",selectedSpeakers:"selected",mainSpeaker:"Primary media player",multiHelp:"Choose additional speakers for the same station. Independent streams may not be synchronized.",groupAuto:"Automatically group on playback",groupAutoHelp:"Known compatible groups only. Existing groups are never automatically dissolved.",groupUnsafe:"This selection cannot be safely grouped automatically.",missingSpeakers:"One or more selected media players are unavailable. Adjust your selection.",multiVolume:"Shared volume",individualVolume:"Volume per speaker",mixedVolume:"Mixed",partialError:"Not all commands succeeded.",holidayThemes:"Holiday theme",holidayAuto:"Automatic",holidayNormal:"Normal appearance",holidayChristmas:"Christmas",holidayEve:"New Year’s Eve",holidayNewYear:"New Year",holidayPreviewHelp:"Choose a theme to preview it immediately. Select Automatic to follow the calendar again.",holidayAnimation:"Holiday animation",christmas:"Merry Christmas!",newYearsEve:"Happy New Year's Eve!",newYear:"Happy New Year!",holidayHelp:"Automatic on December 24–26, December 31 and January 1 (Dutch time).",multiTimer:"Sleep timer and automatic station following apply to the primary media player."});
  Object.assign(strings.nl,{cardStation:"Radiozender",cardFavorites:"Favoriete zenders",cardAutoPlay:"Direct afspelen bij zenderkeuze",cardMulti:"Meerdere mediaspelers toestaan (zonder vaste speler)",cardFollow:"Volg de spelende zender",cardSearch:"Zoek op zender of merk",cardChoose:"Kies een radiozender"});
  Object.assign(strings.en,{cardStation:"Radio station",cardFavorites:"Favorite stations",cardAutoPlay:"Play immediately on station selection",cardMulti:"Allow multiple media players (without a fixed player)",cardFollow:"Follow the playing station",cardSearch:"Search by station or brand",cardChoose:"Choose a radio station"});
  Object.assign(strings.nl,{spotifyTab:"Spotify",spotifySearch:"Zoek op nummer, artiest, album of playlist",spotifyType:"Type",spotifyTrack:"Nummer",spotifyAlbum:"Album",spotifyArtist:"Artiest",spotifyPlaylist:"Playlist",spotifyFind:"Zoeken",spotifyNow:"Zoek huidig nummer",spotifyOpen:"Open in Spotify",spotifyHelp:"Via Music Assistant met een gekoppeld Spotify-account. Afspelen vervangt de audio op de geselecteerde speakers.",spotifyNoResults:"Geen bevestigde Spotify-resultaten gevonden.",spotifyError:"Zoeken mislukt. Controleer Music Assistant en de Spotify-provider.",spotifyPlayError:"Afspelen mislukt. Controleer Music Assistant en Spotify.",spotifyBusy:"Bezig…",spotifyPlayer:"Spotify-mediaspeler",spotifyNeedPlayer:"Kies een Music Assistant-mediaspeler.",spotifySent:"Afspeelopdracht verzonden",spotifyFromRadio:"Zoek op Spotify"});
  Object.assign(strings.en,{spotifyTab:"Spotify",spotifySearch:"Search track, artist, album or playlist",spotifyType:"Type",spotifyTrack:"Track",spotifyAlbum:"Album",spotifyArtist:"Artist",spotifyPlaylist:"Playlist",spotifyFind:"Search",spotifyNow:"Search current track",spotifyOpen:"Open in Spotify",spotifyHelp:"Uses Music Assistant with a connected Spotify account. Playback replaces audio on the selected speakers.",spotifyNoResults:"No confirmed Spotify results found.",spotifyError:"Search failed. Check Music Assistant and its Spotify provider.",spotifyPlayError:"Playback failed. Check Music Assistant and Spotify.",spotifyBusy:"Working…",spotifyPlayer:"Spotify media player",spotifyNeedPlayer:"Choose a Music Assistant media player.",spotifySent:"Playback request sent",spotifyFromRadio:"Find on Spotify"});
  Object.assign(strings.nl,{multiroom:"Multiroom",multiActive:"actief",multiPlayers:"mediaspelers",multiSelect:"Selecteer",multiSelectAll:"Selecteer alle",multiClear:"Selectie wissen",multiSharedStation:"Gezamenlijke radiozender",multiManage:"Mediaspelers aanpassen",multiGroupWarning:"Selecteer de volledige groep om deze gezamenlijk te bedienen.",multiIdle:"Er wordt niets afgespeeld",multiUnknown:"Onbekende bron",multiStates:{playing:"Speelt",paused:"Gepauzeerd",idle:"Inactief",off:"Uit",buffering:"Laden",on:"Aan",standby:"Stand-by"}});
  Object.assign(strings.en,{multiroom:"Multiroom",multiActive:"active",multiPlayers:"media players",multiSelect:"Select",multiSelectAll:"Select all",multiClear:"Clear selection",multiSharedStation:"Shared radio station",multiManage:"Customize media players",multiGroupWarning:"Select the entire group to control it together.",multiIdle:"Nothing playing",multiUnknown:"Unknown source",multiStates:{playing:"Playing",paused:"Paused",idle:"Idle",off:"Off",buffering:"Buffering",on:"On",standby:"Standby"}});
  Object.assign(strings.nl,{multiRoutes:"Afspelen via",multiRoutesHelp:"Kies per bron waar je wilt luisteren. Dit verandert alleen de afspeelbestemming, niet wat er nu speelt.",multiRadioRoute:"Radio",multiSpotifyRoute:"Spotify",multiRouteOthers:"Ook afspelen op",multiRouteManage:"Speakers beheren",multiRouteCount:"speakers",multiDirect:"Directe bediening",multiDirectHelp:"Selecteer de speakerkaarten voor gezamenlijke bediening of groepering.",multiStopSpotify:"Spotify stoppen"});
  Object.assign(strings.en,{multiRoutes:"Playback destinations",multiRoutesHelp:"Choose where to listen for each source. This only changes the playback destination, not what is currently playing.",multiRadioRoute:"Radio",multiSpotifyRoute:"Spotify",multiRouteOthers:"Also play on",multiRouteManage:"Manage speakers",multiRouteCount:"speakers",multiDirect:"Direct controls",multiDirectHelp:"Select speaker cards for shared controls or grouping.",multiStopSpotify:"Stop Spotify"});
  Object.assign(strings.nl,{musicAddPlaylist:"Toevoegen aan afspeellijst",musicChoosePlaylist:"Kies een Spotify-afspeellijst",musicPlaylistLoading:"Afspeellijsten ophalen…",musicPlaylistNone:"Geen bewerkbare Spotify-afspeellijsten gevonden. Synchroniseer je Spotify-bibliotheek in Music Assistant.",musicPlaylistLoadError:"Afspeellijsten ophalen mislukt. Controleer Music Assistant.",musicPlaylistAdd:"Toevoegen",musicPlaylistSending:"Toevoegverzoek versturen…",musicPlaylistSubmitted:"Toevoegverzoek verzonden. Music Assistant verwerkt de wijziging in Spotify.",musicPlaylistWriteError:"Toevoegen kon niet worden bevestigd. Controleer de afspeellijst voordat je het opnieuw probeert.",musicPlaylistClose:"Sluiten"});
  Object.assign(strings.en,{musicAddPlaylist:"Add to playlist",musicChoosePlaylist:"Choose a Spotify playlist",musicPlaylistLoading:"Loading playlists…",musicPlaylistNone:"No editable Spotify playlists found. Sync your Spotify library in Music Assistant.",musicPlaylistLoadError:"Could not load playlists. Check Music Assistant.",musicPlaylistAdd:"Add",musicPlaylistSending:"Submitting addition…",musicPlaylistSubmitted:"Add request submitted. Music Assistant processes the change in Spotify.",musicPlaylistWriteError:"Addition could not be confirmed. Check the playlist before trying again.",musicPlaylistClose:"Close"});
  Object.assign(strings.nl,{roomPlayingNow:"Nu aan het afspelen",roomOther:"Overige speakers",roomDestinations:"Speakers kiezen voor volgend afspelen",roomAddSpeaker:"Speaker toevoegen",roomActualGroup:"Gekoppelde speakers",roomGroupVolume:"Groepsvolume",roomConnect:"Koppel",roomCoordinator:"Hoofdspeaker"});
  Object.assign(strings.en,{roomPlayingNow:"Now playing",roomOther:"Other speakers",roomDestinations:"Choose speakers for next playback",roomAddSpeaker:"Add speaker",roomActualGroup:"Grouped speakers",roomGroupVolume:"Group volume",roomConnect:"Connect",roomCoordinator:"Group leader"});
  Object.assign(strings.nl,{roomWhere:"Waar wil je luisteren?",roomChoose:"Vink de speakers aan waarop je wilt afspelen. Je huidige muziek verandert niet.",roomPrimary:"Hoofdspeaker",roomOptions:"Afspeelinstellingen",roomSpeakers:"Je speakers",roomTogether:"Samen bedienen of koppelen",roomTogetherHelp:"Kies de speakers die je nu samen wilt bedienen of koppelen.",roomStation:"Andere radiozender kiezen",roomMuted:"Geluid aan",roomSelected:"Gekozen",roomSource:"Muziekbron",roomGroup:"Gekoppeld aan",roomGroupLead:"Groep van",roomNoPrimary:"Kies eerst een speaker",roomOneRequired:"Spotify heeft minstens één speaker nodig.",roomSolo:"Losse speakers lopen mogelijk niet synchroon.",roomManage:"Zichtbaarheid en volgorde"});
  Object.assign(strings.en,{roomWhere:"Where do you want to listen?",roomChoose:"Select the speakers for your next playback. Your current music will not change.",roomPrimary:"Main speaker",roomOptions:"Playback settings",roomSpeakers:"Your speakers",roomTogether:"Control or group speakers together",roomTogetherHelp:"Choose the speakers you want to control or group together now.",roomStation:"Choose another radio station",roomMuted:"Unmute",roomSelected:"Selected",roomSource:"Music source",roomGroup:"Grouped with",roomGroupLead:"Group of",roomNoPrimary:"Choose a speaker first",roomOneRequired:"Spotify needs at least one speaker.",roomSolo:"Separate speakers may not play in sync.",roomManage:"Visibility and order"});
  const spotifyKinds=["track","album","artist","playlist"];
  // HA exposes URI, name, image and artists, but not every provider mapping.
  // Keep the exact Music Assistant URI; identify Spotify only when proven.
  function spotifyUri(row,kind){
    if(!spotifyKinds.includes(kind)||!row||typeof row!=="object")return "";
    const uri=text(row.uri),m=uri.match(/^spotify(?:--[A-Za-z0-9_-]+)?:\/\/(track|album|artist|playlist)\/([A-Za-z0-9]{22})$/);
    if(m&&m[1]===kind)return uri;
    const colon=uri.match(/^spotify:(track|album|artist|playlist):([A-Za-z0-9]{22})$/);
    if(colon&&colon[1]===kind)return "spotify://"+kind+"/"+colon[2];
    const mappings=Array.isArray(row.provider_mappings)?row.provider_mappings:[];
    const id=mappings.find(x=>x?.provider_domain==="spotify"&&/^[A-Za-z0-9]{22}$/.test(text(x.item_id)))?.item_id;
    return id?"spotify://"+kind+"/"+id:"";
  }
  function musicResultUri(row,kind){
    // Retain a library URI if MA returned it: converting it to a provider ID
    // can lose the library association or point to a provider inaccessible to the player.
    const m=text(row?.uri).match(/^library:\/\/(track|album|artist|playlist)\/([0-9]+)$/);
    if(m&&m[1]===kind)return m[0];
    return spotifyUri(row,kind);
  }
  function browseMusicRow(row){
    const kind=text(row?.media_class),name=text(row?.title).trim();
    if(!spotifyKinds.includes(kind)||!name)return null;
    const uri=musicResultUri({uri:row.media_content_id},kind);
    return {uri,kind,name:name.slice(0,300),artist:"",image:safeImage(row.thumbnail),spotify:spotifyUri({uri},kind),canPlay:!!uri&&row.can_play===true,canExpand:!!uri&&kind!=="track"&&row.can_expand===true};
  }
  // Discover the Spotify provider folder through MA's own browse tree, never
  // infer a provider from a playlist name, artwork or anonymous library URI.
  function spotifyFolderPath(row){
    if(row?.media_content_type!=="folder"||row.can_expand!==true)return "";
    try{const id=JSON.parse(row.media_content_id);return Array.isArray(id)&&id.length===2&&typeof id[0]==="string"&&typeof id[1]==="string"?id[0]:"";}catch{return "";}
  }
  // Music Assistant's HA media browser exposes "Artist - Title", without
  // separate artist/title fields or playlist-entry addition timestamps.
  // Never interpret original or reverse ordering as chronological ordering.
  const playlistTrackSorts=["original","reverse","nameAsc","nameDesc","artistAsc","artistDesc"];
  function playlistTrackParts(row){
    const name=text(row.name),separator=name.indexOf(" - ");
    return separator>0&&separator+3<name.length?{artist:name.slice(0,separator),title:name.slice(separator+3)}:{artist:"",title:name};
  }
  function sortedPlaylistTracks(rows,mode,lang){
    if(mode==="reverse")return [...rows].reverse();
    if(!playlistTrackSorts.includes(mode)||mode==="original")return rows;
    const field=mode.startsWith("artist")?"artist":"title",direction=mode.endsWith("Desc")?-1:1;
    const collator=new Intl.Collator(lang==="nl"?"nl":"en",{sensitivity:"base",numeric:true});
    return [...rows].sort((a,b)=>{
      const x=playlistTrackParts(a),y=playlistTrackParts(b);
      if(!x[field]||!y[field])return Number(!x[field])-Number(!y[field]);
      return direction*collator.compare(x[field],y[field])||collator.compare(x.title,y.title);
    });
  }
  Object.assign(strings.nl,{musicTrackSort:"Sorteer nummers",musicSortOriginal:"Originele volgorde",musicSortReverse:"Omgekeerde volgorde",musicSortNameAsc:"Titel A–Z",musicSortNameDesc:"Titel Z–A",musicSortArtistAsc:"Artiest A–Z",musicSortArtistDesc:"Artiest Z–A",musicSortDateUnavailable:"Laatst toegevoegd (niet beschikbaar)",musicPlaylistPartial:"Niet alle nummers konden worden opgehaald. Sorteren is uitgeschakeld om een onjuiste volgorde te voorkomen.",musicSortHelp:"Afspelen volgt de gekozen sortering; niet-afspeelbare nummers worden overgeslagen. De originele playlist blijft ongewijzigd. De datum van toevoeging is niet beschikbaar."});
  Object.assign(strings.en,{musicTrackSort:"Sort tracks",musicSortOriginal:"Original order",musicSortReverse:"Reverse order",musicSortNameAsc:"Title A–Z",musicSortNameDesc:"Title Z–A",musicSortArtistAsc:"Artist A–Z",musicSortArtistDesc:"Artist Z–A",musicSortDateUnavailable:"Recently added (unavailable)",musicPlaylistPartial:"Not all tracks could be loaded. Sorting is disabled to avoid an incorrect order.",musicSortHelp:"Playback follows the selected order; unavailable tracks are skipped. The original playlist is unchanged. The date added is unavailable."});
  Object.assign(strings.nl,{musicAppearance:"Vormgeving Spotify",radioAppearance:"Vormgeving radio",baseColors:"Basiskleuren",baseColorsHelp:"Feestdagenthema’s vervangen deze kleuren tijdelijk.",radioBaseColorsHelp:"Een actief zenderkleur- of feestdagenthema vervangt de basiskleuren tijdelijk.",sharedHoliday:"Feestdagen · Radio en Spotify"});
  Object.assign(strings.en,{musicAppearance:"Spotify appearance",radioAppearance:"Radio appearance",baseColors:"Base colors",baseColorsHelp:"Holiday themes temporarily override these colors.",radioBaseColorsHelp:"Active station colors or holiday themes temporarily override the base colors.",sharedHoliday:"Holidays · Radio and Spotify"});
  const browseFlag=131072;
  Object.assign(strings.nl,{musicAllPlaylists:"Alle playlists",musicSpotifyPlaylists:"Alleen Spotify",musicSpotifyPlaylistHelp:"Alleen playlists uit de gekoppelde Spotify-provider.",musicSpotifyPlaylistUnconfirmed:"Geen Spotify-playlists bevestigd. Kies Alle playlists om de bibliotheek te controleren; vernieuw daarna of controleer de Spotify-koppeling.",musicSpotifyPlaylistUnavailable:"De Spotify-herkomst kon niet worden vastgesteld. Kies Alle playlists of controleer je Spotify-koppeling."});
  Object.assign(strings.en,{musicAllPlaylists:"All playlists",musicSpotifyPlaylists:"Spotify only",musicSpotifyPlaylistHelp:"Only playlists from the connected Spotify provider.",musicSpotifyPlaylistUnconfirmed:"No Spotify playlists confirmed. Choose All playlists to check the library, then refresh or check the Spotify connection.",musicSpotifyPlaylistUnavailable:"Spotify playlist sources could not be verified. Choose All playlists or check your Spotify connection."});
  Object.assign(strings.nl,{spotifyAll:"Alles",spotifyLibrary:"Music Assistant-bibliotheek",spotifyHelp:"Zoek in Spotify via Music Assistant. Bibliotheekresultaten waarvan de provider niet bekend is, krijgen een apart label. Afspelen vervangt de audio op de geselecteerde speakers.",spotifyNoResults:"Geen Spotify- of bibliotheekresultaten. Controleer of Spotify gekoppeld is in Music Assistant.",spotifyOtherResults:"Andere providers zijn niet weergegeven.",spotifyEmpty:"Zoek een artiest, album, nummer of playlist om te beginnen.",spotifyResults:"Zoekresultaten",spotifyPlaying:"Speelt op"});
  Object.assign(strings.en,{spotifyAll:"All",spotifyLibrary:"Music Assistant library",spotifyHelp:"Search Spotify through Music Assistant. Library results whose provider is unknown are labeled separately. Playback replaces audio on the selected speakers.",spotifyNoResults:"No Spotify or library results. Check that Spotify is connected in Music Assistant.",spotifyOtherResults:"Other providers are not displayed.",spotifyEmpty:"Search for an artist, album, track or playlist to get started.",spotifyResults:"Search results",spotifyPlaying:"Playing on"});
  Object.assign(strings.nl,{tabsSettings:"Tabbladen",editTabs:"Tabbladen aanpassen",tabsHelp:"Bepaal welke tabbladen zichtbaar zijn en in welke volgorde ze staan. De volgorde geldt voor alle zenders.",resetTabs:"Standaardtabbladen herstellen"});
  Object.assign(strings.en,{tabsSettings:"Tabs",editTabs:"Customize tabs",tabsHelp:"Choose visible tabs and their order. The order applies to all stations.",resetTabs:"Restore default tabs"});
  Object.assign(strings.nl,{musicSearchMode:"Zoeken",musicLibraryMode:"Mijn bibliotheek",musicLibraryHelp:"Bibliotheek van Music Assistant, inclusief andere gekoppelde muziekdiensten.",musicBrowse:"Openen",musicBack:"Terug",musicRefresh:"Vernieuwen",musicMore:"Meer tonen",musicEmpty:"Geen beschikbare items.",musicBrowseError:"Inhoud ophalen mislukt. Controleer of de gekozen Music Assistant-mediaspeler media kan doorbladeren.",musicBrowseUnavailable:"Deze mediaspeler ondersteunt geen mediabrowser.",musicItems:"items opgehaald",musicUnsupported:"Niet afspeelbaar via NL Radio",musicRetry:"Opnieuw via Spotify-link",musicRetryHelp:"Probeer hetzelfde Spotify-item via de officiële Spotify-link. Er wordt geen ander nummer gezocht.",musicLibraryLimit:"Music Assistant kan het aantal teruggegeven items begrenzen.",musicPlayCollection:"Alles afspelen"});
  Object.assign(strings.en,{musicSearchMode:"Search",musicLibraryMode:"My library",musicLibraryHelp:"Music Assistant library, including other connected music services.",musicBrowse:"Open",musicBack:"Back",musicRefresh:"Refresh",musicMore:"Show more",musicEmpty:"No available items.",musicBrowseError:"Could not load contents. Check whether the selected Music Assistant player supports browsing media.",musicBrowseUnavailable:"This player does not support media browsing.",musicItems:"items loaded",musicUnsupported:"Not playable through NL Radio",musicRetry:"Retry via Spotify link",musicRetryHelp:"Try the same Spotify item using its official Spotify link. No different track is searched.",musicLibraryLimit:"Music Assistant may limit the number of returned items.",musicPlayCollection:"Play all"});
  Object.assign(strings.nl,{musicPlayerTitle:"Muziekspeler",musicPlaying:"Nu afgespeeld",musicIdle:"Er wordt niets afgespeeld",musicPrevious:"Vorig nummer",musicNext:"Volgend nummer",musicUnmute:"Geluid aan",musicPosition:"Afspeelpositie",musicPlayerError:"Bediening mislukt. Controleer Music Assistant."});
  Object.assign(strings.nl,{musicShuffle:"Shuffle",musicShuffleCollection:"Shuffle afspelen",musicExtraHelp:"Bedien de gekozen Music Assistant-speakers tegelijk. Losse speakers lopen niet noodzakelijk synchroon; gebruik een Music Assistant-groep voor synchroon geluid.",musicPlayPending:"Afspeelopdracht wordt verwerkt…",musicQueueAppending:"Wachtrij wordt aangevuld…",musicQueueCancelling:"Wachtrij wordt afgebroken…",musicQueueDraining:"Stopopdracht verstuurd; laatste verzoek wordt afgerond…",musicQueuePartial:"Niet alle nummers konden aan de wachtrij worden toegevoegd. Een deel kan al afspelen.",musicPartial:"Niet alle speakers konden worden bediend.",musicPrimaryInfo:"Nummerinformatie en afspeelpositie van de hoofdspeler."});
  Object.assign(strings.en,{musicShuffle:"Shuffle",musicShuffleCollection:"Shuffle play",musicExtraHelp:"Control the selected Music Assistant speakers together. Separate speakers may not be synchronized; use a Music Assistant group for synchronized audio.",musicPlayPending:"Sending playback request…",musicQueueAppending:"Adding tracks to queue…",musicQueueCancelling:"Cancelling queue loading…",musicQueueDraining:"Stop sent; waiting for the last request to finish…",musicQueuePartial:"Not all tracks could be queued. Some may already be playing.",musicPartial:"Some speakers could not be controlled.",musicPrimaryInfo:"Track information and position from the primary player."});
  Object.assign(strings.en,{musicPlayerTitle:"Music player",musicPlaying:"Now playing",musicIdle:"Nothing playing",musicPrevious:"Previous track",musicNext:"Next track",musicUnmute:"Unmute",musicPosition:"Playback position",musicPlayerError:"Control failed. Check Music Assistant."});
  Object.assign(strings.nl,{musicOrderEdit:"Volgorde aanpassen",musicOrderDone:"Klaar",musicOrderReset:"Oorspronkelijke volgorde",musicOrderHelp:"Verplaats je playlists. Je volgorde wordt in deze browser bewaard.",musicOrderTop:"Naar bovenaan",musicOrderUp:"Omhoog",musicOrderDown:"Omlaag"});
  Object.assign(strings.en,{musicOrderEdit:"Change order",musicOrderDone:"Done",musicOrderReset:"Original order",musicOrderHelp:"Move your playlists. Your order is saved in this browser.",musicOrderTop:"Move to top",musicOrderUp:"Move up",musicOrderDown:"Move down"});
  const syncFields=["favorites","tracks","order","hidden","wide","layoutVersion","appearance","stationColors","favoriteOrder"];
  const syncStorageKey="nl_radio_preferences_v1";
  const csvCell=value=>'"'+String(value??"").replace(/^[\x00-\x20]*[=+@-]/,"'$&").replace(/"/g,'""')+'"';
  const holidayModes=["auto","normal","christmas","eve","newyear"];
  const holidayMode=value=>holidayModes.includes(value?.holidayMode)?value.holidayMode:value?.holidays===false?"normal":"auto";
  const defaultAppearance=()=>({mode:"system",background:"#244064",primary:"#78b3ff",secondary:"#ff8a91",holidayMode:"auto",holidays:true,holidayMotion:true});
  const colorHex=(value,fallback)=>typeof value==="string"&&/^#[0-9a-f]{6}$/i.test(value)?value.toLowerCase():fallback;
  const defaultMusicAppearance=()=>({...defaultAppearance(),primary:"#1ed760",secondary:"#76d5ae"});
  const appearance=(value,d=defaultAppearance())=>{return {mode:["day","night","system"].includes(value?.mode)?value.mode:d.mode,background:colorHex(value?.background,d.background),primary:colorHex(value?.primary,d.primary),secondary:colorHex(value?.secondary,d.secondary),holidayMode:holidayMode(value??d),holidays:holidayMode(value??d)!=="normal",holidayMotion:value?.holidayMotion!==false};};
  const rgb=color=>[1,3,5].map(i=>parseInt(color.slice(i,i+2),16));
  const mix=(a,b,t)=>"#"+rgb(a).map((v,i)=>Math.round(v+(rgb(b)[i]-v)*t).toString(16).padStart(2,"0")).join("");
  const luminance=color=>rgb(color).map(v=>{v/=255;return v<=.04045?v/12.92:((v+.055)/1.055)**2.4;}).reduce((a,v,i)=>a+v*[.2126,.7152,.0722][i],0);
  const contrast=(a,b)=>{const x=luminance(a),y=luminance(b);return (Math.max(x,y)+.05)/(Math.min(x,y)+.05);};
  const readable=(color,bg,dark)=>{const end=dark?"#ffffff":"#000000";for(let i=0;i<=20;i++){const c=mix(color,end,i/20);if(contrast(c,bg)>=4.5)return c;}return end;};
  const palette=(prefs,dark)=>{
    const tint=dark?readable(prefs.background,"#f2f7ff",false):prefs.background,base=dark?"#09111f":"#ffffff",text=dark?"#f2f7ff":"#142438";
    const bg=mix(base,tint,dark?.36:.08),card=mix(dark?"#172437":"#ffffff",tint,dark?.42:.045);
    const raised=mix(card,tint,dark?.44:.12),muted=readable(mix(text,card,.30),raised,dark);
    const primary=readable(prefs.primary,raised,dark),secondary=readable(prefs.secondary,raised,dark);
    const selected=mix(card,primary,dark?.22:.12),action=dark?mix(primary,"#000000",.12):primary;
    const onAction=contrast(action,"#ffffff")>=4.5?"#ffffff":"#000000";
    return {bg,card,raised,text,muted,blue:primary,red:secondary,line:mix(card,text,dark?.25:.20),
      field:mix(base,tint,dark?.42:.035),glow:mix(bg,primary,dark?.26:.15),
      header:mix(card,tint,dark?.45:.11),headerEnd:mix(card,secondary,dark?.20:.09),
      selected,action,onAction,hover:mix(card,primary,.12),shadow:dark?"#07142666":"#33415525",
      error:readable("#dc3545",raised,dark),star:readable("#e9a23b",raised,dark)};
  };
  Object.assign(strings.nl,{volumeWheel:"Volume aanpassen met muiswiel",volumeButtons:"Volumeregeling met + en −",volumeDown:"Volume verlagen",volumeUp:"Volume verhogen",controlsSettings:"Bediening"});
  Object.assign(strings.en,{volumeWheel:"Adjust volume with mouse wheel",volumeButtons:"Use + and − volume buttons",volumeDown:"Decrease volume",volumeUp:"Increase volume",controlsSettings:"Controls"});
  const mainPages=["radio","multiroom","spotify"];
  const namedGroups=values=>Array.isArray(values)?values.filter(g=>g&&typeof g.name==="string"&&g.name.trim()&&validPlayer(g.player)).slice(0,20).map(g=>({name:g.name.trim().slice(0,60),player:g.player,extra:extraPlayers(g.extra,g.player)})):[];
  Object.assign(strings.nl,{mainTabs:"Hoofdpagina’s",startPage:"Startpagina",lastPage:"Laatst geopend",miniBar:"Vaste afspeelbalk",shortcuts:"Toetsenbordbediening (spatie, Esc)",resetLocal:"Lokale voorkeuren herstellen",resetLocalConfirm:"Herstel alle lokale voorkeuren? Favorieten en opgeslagen groepen worden gewist; gesynchroniseerde voorkeuren kunnen ook worden bijgewerkt.",compactRooms:"Compacte speakers",groupPresets:"Opgeslagen speakergroepen",groupName:"Naam speakergroep",saveGroup:"Groep bewaren",stopAll:"Alles stoppen",transfer:"Muziek verplaatsen",transferConfirm:"Wachtrij naar deze speaker verplaatsen? Dit vervangt de bestaande wachtrij.",repeat:"Herhalen",queue:"Wachtrij",queueCurrent:"Nu speelt",queueNext:"Hierna",queueAdd:"Toevoegen aan wachtrij",queuePlayNext:"Hierna afspelen",queueUnavailable:"Wachtrij niet beschikbaar. Kies de hoofdspeaker of controleer Music Assistant.",queueSubmitted:"Opdracht verzonden",playlistFilter:"Zoek in afspeellijst",pinPlaylist:"Vastzetten",unpinPlaylist:"Losmaken",createPlaylist:"Nieuwe Spotify-afspeellijst",playlistName:"Naam afspeellijst",createPlaylistError:"Afspeellijst niet bevestigd. Controleer de provider en versie van Music Assistant.",recentMusic:"Recent beluisterd in NL Radio",clearRecent:"Geschiedenis wissen",coverColors:"Accentkleur uit albumhoes",removeQueue:"Verwijderen uit wachtrij",queuePreviousPage:"Vorige pagina",queueNextPage:"Volgende pagina",musicSource:"Muziek",stopFailed:"Niet alle speakers konden worden gestopt",resetLocalDone:"Lokale voorkeuren hersteld",groupUnavailableLabel:"Niet alle speakers zijn beschikbaar"});
  Object.assign(strings.en,{mainTabs:"Main pages",startPage:"Start page",lastPage:"Last opened",miniBar:"Persistent playback bar",shortcuts:"Keyboard shortcuts (Space, Esc)",resetLocal:"Reset local preferences",resetLocalConfirm:"Reset all local preferences? Favorites and saved groups are cleared; synced preferences may also be updated.",compactRooms:"Compact speakers",groupPresets:"Saved speaker groups",groupName:"Speaker group name",saveGroup:"Save group",stopAll:"Stop all",transfer:"Transfer music",transferConfirm:"Transfer the queue to this speaker? This replaces its existing queue.",repeat:"Repeat",queue:"Queue",queueCurrent:"Now playing",queueNext:"Next up",queueAdd:"Add to queue",queuePlayNext:"Play next",queueUnavailable:"Queue unavailable. Select its leader or check Music Assistant.",queueSubmitted:"Command submitted",playlistFilter:"Search in playlist",pinPlaylist:"Pin",unpinPlaylist:"Unpin",createPlaylist:"New Spotify playlist",playlistName:"Playlist name",createPlaylistError:"Playlist not confirmed. Check the provider and Music Assistant version.",recentMusic:"Recently listened in NL Radio",clearRecent:"Clear history",coverColors:"Accent color from album art",removeQueue:"Remove from queue",queuePreviousPage:"Previous page",queueNextPage:"Next page",musicSource:"Music",stopFailed:"Not all speakers could be stopped",resetLocalDone:"Local preferences reset",groupUnavailableLabel:"Not all speakers are available"});
  const defaults=()=>({favorites:[],tracks:[],station:"",player:"",extraPlayers:[],autoGroup:false,order:[...sectionDefaults],hidden:[],wide:[...defaultWide],layoutVersion:2,pageOrder:[...mainPages],pageHidden:[],startPage:"last",miniBar:false,shortcuts:false,compactRooms:false,coverColors:false,speakerGroups:[],pinnedPlaylists:[],recentMusic:[],volumeWheel:false,volumeButtons:false,appearance:defaultAppearance(),musicAppearance:defaultMusicAppearance(),presets:[],followRadio:false,stationColors:false,favoriteOrder:false,favoritesOnly:false,musicPage:"radio",multiSource:"radio",multiOrder:[],multiHidden:[],musicPlayer:"",musicExtraPlayers:[],musicPlaylistOrder:[],musicMode:"library",musicLibraryKind:"playlist",musicSearchKind:"all",musicPlaylistSource:"spotify",musicCollection:null,musicTrackSorts:[]});
  const prefKey=h=>"nl-radio-panel-v1:"+text(h?.user?.id);
  const memoryPrefs=new Map(),volatilePrefs=new Set();
  const storedPrefs=key=>{if(volatilePrefs.has(key))return memoryPrefs.get(key);try{const raw=localStorage.getItem(key);if(raw!=null)memoryPrefs.set(key,raw);return raw;}catch{return memoryPrefs.get(key);}};
  const writePrefs=(key,prefs)=>{const raw=JSON.stringify(prefs);memoryPrefs.set(key,raw);try{localStorage.setItem(key,raw);volatilePrefs.delete(key);}catch{volatilePrefs.add(key);}};
  const validStation=v=>typeof v==="string"&&/^[a-z0-9_]{1,100}$/.test(v);
  const validPlayer=v=>typeof v==="string"&&/^media_player\.[a-z0-9_]{1,200}$/.test(v);
  const unique=(values,check,limit=250)=>Array.isArray(values)?[...new Set(values.filter(check))].slice(0,limit):[];
  const playlistOrder=values=>unique(values,v=>typeof v==="string"&&v.length<=250&&musicResultUri({uri:v},"playlist")===v,2000);
  // Only local navigation identifiers are persisted, never playlist contents,
  // artwork tokens or playback commands. Re-resolve every item from MA.
  const musicCollection=value=>{
    if(!value||!validPlayer(value.player)||!["library","search"].includes(value.mode)||value.mode==="search"&&!text(value.query).trim()||!Array.isArray(value.path)||!value.path.length||value.path.length>5)return null;
    const valid=value.path.every(item=>item&&["playlist","album","artist"].includes(item.kind)&&typeof item.uri==="string"&&item.uri.length<=150&&musicResultUri(item,item.kind)===item.uri);
    if(!valid)return null;
    return {player:value.player,mode:value.mode,query:text(value.query).slice(0,200),artist:text(value.artist).slice(0,200),path:value.path.map(item=>({uri:item.uri,kind:item.kind,trackSort:playlistTrackSorts.includes(item.trackSort)?item.trackSort:"original",parentLimit:Math.min(10000,Math.max(50,Number(item.parentLimit)||50)),parentScroll:Math.min(1000000,Math.max(0,Number(item.parentScroll)||0))}))};
  };
  // Keep the last sort per playlist independently of the open navigation path.
  const musicTrackSorts=values=>{
    const out=[],seen=new Set();
    if(Array.isArray(values))for(const item of values){
      if(!item||!validPlayer(item.player)||typeof item.uri!=="string"||item.uri.length>150||musicResultUri(item,"playlist")!==item.uri||!playlistTrackSorts.includes(item.sort))continue;
      const key=JSON.stringify([item.player,item.uri]);if(seen.has(key))continue;seen.add(key);
      out.push({player:item.player,uri:item.uri,sort:item.sort});if(out.length>=500)break;
    }
    return out;
  };
  const extraPlayers=(values,primary)=>unique(values,validPlayer,20).filter(v=>v!==primary);
  const presetKey=r=>JSON.stringify([r.station,r.player,...extraPlayers(r.extraPlayers,r.player).sort(),extraPlayers(r.extraPlayers,r.player).length>0&&r.autoGroup===true]);
  const validPresets=values=>{
    const out=[],seen=new Set();
    if(Array.isArray(values))for(const r of values){if(!r||!validStation(r.station)||!validPlayer(r.player))continue;const extra=extraPlayers(r.extraPlayers,r.player),row={station:r.station,player:r.player,...(extra.length?{extraPlayers:extra,autoGroup:r.autoGroup===true}:{})};const key=presetKey(row);if(seen.has(key))continue;seen.add(key);out.push(row);if(out.length>=30)break;}
    return out;
  };
  const cleanPrefs=p=>{
    const out=defaults();p=p&&typeof p==="object"?p:{};
    out.favorites=unique(p.favorites,validStation);
    out.hidden=unique(p.hidden,v=>v==="finder"||sectionDefaults.includes(v));
    out.wide=unique(p.wide,v=>sectionDefaults.includes(v));
    if(p.layoutVersion!==2&&JSON.stringify(p.wide)===JSON.stringify(legacyWide))out.wide=[...defaultWide];
    if(Array.isArray(p.order))out.order=[...new Set([...p.order.filter(x=>sectionDefaults.includes(x)),...sectionDefaults])];
    if(Array.isArray(p.tracks))out.tracks=p.tracks.filter(r=>r&&typeof r.title==="string"&&typeof r.artist==="string").slice(0,200).map(r=>({title:r.title.slice(0,500),artist:r.artist.slice(0,500),station:typeof r.station==="string"?r.station.slice(0,200):""}));
    out.station=validStation(p.station)?p.station:"";out.player=validPlayer(p.player)?p.player:"";out.appearance=appearance(p.appearance);out.musicAppearance=appearance(p.musicAppearance,defaultMusicAppearance());out.extraPlayers=out.player?extraPlayers(p.extraPlayers,out.player):[];out.autoGroup=p.autoGroup===true;
    out.musicPage=["spotify","multiroom"].includes(p.musicPage)?p.musicPage:"radio";out.multiSource=p.multiSource==="spotify"?"spotify":"radio";out.multiOrder=unique(p.multiOrder,validPlayer);out.multiHidden=unique(p.multiHidden,validPlayer);out.musicPlayer=validPlayer(p.musicPlayer)?p.musicPlayer:"";out.musicExtraPlayers=extraPlayers(p.musicExtraPlayers,out.musicPlayer);out.musicPlaylistOrder=playlistOrder(p.musicPlaylistOrder);out.musicMode=p.musicMode==="search"?"search":"library";out.musicLibraryKind=spotifyKinds.includes(p.musicLibraryKind)?p.musicLibraryKind:"playlist";out.musicSearchKind=["all",...spotifyKinds].includes(p.musicSearchKind)?p.musicSearchKind:"all";out.musicPlaylistSource=p.musicPlaylistSource==="all"?"all":"spotify";out.musicCollection=musicCollection(p.musicCollection);out.musicTrackSorts=musicTrackSorts(p.musicTrackSorts);
    // Migrate the latest open playlist's sort from beta 10 if no explicit entry exists.
    if(out.musicCollection)for(const item of out.musicCollection.path)if(item.kind==="playlist"&&!out.musicTrackSorts.some(x=>x.player===out.musicCollection.player&&x.uri===item.uri))out.musicTrackSorts=musicTrackSorts([{player:out.musicCollection.player,uri:item.uri,sort:item.trackSort},...out.musicTrackSorts]);
    out.pageOrder=[...new Set([...unique(p.pageOrder,v=>mainPages.includes(v)),...mainPages])];out.pageHidden=unique(p.pageHidden,v=>mainPages.includes(v),2);out.startPage=mainPages.includes(p.startPage)?p.startPage:"last";out.speakerGroups=namedGroups(p.speakerGroups);out.pinnedPlaylists=playlistOrder(p.pinnedPlaylists);out.recentMusic=Array.isArray(p.recentMusic)?p.recentMusic.filter(r=>r&&spotifyUri({uri:r.uri},"track")===r.uri&&typeof r.name==="string").slice(0,30).map(r=>({uri:r.uri,name:r.name.slice(0,500),artist:text(r.artist).slice(0,300),kind:"track",canPlay:true})):[];out.presets=validPresets(p.presets);for(const field of ["followRadio","stationColors","favoriteOrder","favoritesOnly","volumeWheel","volumeButtons","miniBar","shortcuts","compactRooms","coverColors"])out[field]=p[field]===true;return out;
  };
  const readPrefs=key=>{try{return cleanPrefs(JSON.parse(storedPrefs(key)||"{}"));}catch{return defaults();}};
  const backupFields=[...syncFields,"presets","followRadio"];
  const stationRGB=value=>Array.isArray(value)&&value.length===3&&value.every(n=>Number.isInteger(n)&&n>=0&&n<=255)?"#"+value.map(n=>n.toString(16).padStart(2,"0")).join(""):"";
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
    if (/^\/api\/image_proxy\/image\.[a-z0-9_]+(?:\?.*)?$/.test(value)||/^\/api\/media_player_proxy\/media_player\.[a-z0-9_]+(?:\?.*)?$/.test(value)) return value;
    try {const u=new URL(value);return u.protocol==="https:"&&!u.username&&!u.password?u.href:"";}catch{return "";}
  };
  const image = (url, cls, alt, fallback=BRAND_IMAGE) => {
    const n=make("img",cls);n.alt=alt||"";n.loading="lazy";n.referrerPolicy="no-referrer";
    n.src=safeImage(url)||fallback;
    n.addEventListener("error",()=>{if(!n.dataset.fallback){n.dataset.fallback="1";if(cls==="cover")n.classList.add("station-art");n.src=safeImage(fallback)||BRAND_IMAGE;}else n.style.visibility="hidden";});
    return n;
  };
  function collect(states) {
    const stations=[], now=new Map(), history=new Map(), schedule=new Map(), covers=new Map(), logos=new Map(), players=[];let listening={},playerSelection=[];
    for(const [id,s] of Object.entries(states||{})){
      const a=s.attributes||{};
      if(id.startsWith("media_player.")&&available(s)) players.push({id,s,name:a.friendly_name||id});
      if(id.startsWith("sensor.")&&a.nl_radio_kind==="listening"){if(available(s))listening=a;if(Array.isArray(a.visible_media_players))playerSelection=a.visible_media_players;}
      if(!a.station_key||!a.station||(!id.startsWith("sensor.")&&!id.startsWith("image."))) continue;
      const key=a.station_key;
      if(a.nl_radio_kind==="stream"&&available(s)) stations.push({key,name:a.station,brand:a.brand_name||a.station,order:Number.isInteger(a.station_order)?a.station_order:999,logo:a.station_logo,metadata:a.metadata_supported!==false,programme:a.programme_supported,color:stationRGB(a.station_color)});
      if(a.nl_radio_kind==="now_playing") now.set(key,s);
      if(a.nl_radio_kind==="history") history.set(key,s);
      if(a.nl_radio_kind==="programme") schedule.set(key,s);
      if(a.nl_radio_kind==="album_image") covers.set(key,s);
      if(a.nl_radio_kind==="station_logo"&&available(s))logos.set(key,s);
    }
    for(const s of stations){if(logos.has(s.key))s.logo=logos.get(s.key).attributes.entity_picture||s.logo;if(!s.color)s.color=stationRGB(now.get(s.key)?.attributes?.station_color);}
    stations.sort((a,b)=>a.brand.localeCompare(b.brand)||a.order-b.order||a.name.localeCompare(b.name));
    players.sort((a,b)=>a.name.localeCompare(b.name));
    const allowed=new Set(playerSelection);
    return {stations,now,history,schedule,covers,players:allowed.size?players.filter(p=>allowed.has(p.id)):players,
      allPlayers:players,restricted:allowed.size>0,listening};
  }
  const clock=(value,lang)=>{const d=new Date(value);return value&&Number.isFinite(d.getTime())?d.toLocaleTimeString(lang,{hour:"2-digit",minute:"2-digit",timeZone:"Europe/Amsterdam"}):"";};
  const attrs=s=>available(s)?s.attributes||{}:{};
  const supported=(p,flag)=>Boolean((Number(p?.s?.attributes?.supported_features)||0)&flag);
  // Opt-in wheel control only on an enabled volume slider; otherwise allow scrolling.
  // One percentage point per gesture; reuse the regular service/busy guards.
  function volumeWheel(slider, commit, enabled){
    slider.addEventListener("wheel",event=>{
      if(!enabled()||slider.hidden||slider.disabled||event.ctrlKey||event.metaKey||event.shiftKey||
          !Number.isFinite(event.deltaY)||!event.deltaY||Math.abs(event.deltaX||0)>Math.abs(event.deltaY))return;
      if(!event.cancelable)return;
      event.preventDefault();
      const current=Number(slider.value);
      if(!Number.isFinite(current))return;
      const next=Math.max(0,Math.min(100,Math.round(current)-Math.sign(event.deltaY)));
      if(next===current)return;
      slider.value=String(next);
      return commit(next);
    },{passive:false});
  }

  const GROUPING=524288; // Home Assistant MediaPlayerEntityFeature.GROUPING
  const groupPlatform=(hass,p)=>hass?.entities?.[p.id]?.platform;
  const isSonosPlayer=(hass,p)=>{
    const entry=hass?.entities?.[p.id],platform=entry?.platform;
    if(platform==="sonos")return true;
    if(platform!=="music_assistant"||!entry.device_id)return false;
    const device=hass.devices?.[entry.device_id];
    // MA can expose other brands too. Require evidence from the HA device
    // registry, not a speaker name, group capability or currently playing app.
    return text(device?.manufacturer).trim().toLowerCase()==="sonos"
      ||(Array.isArray(device?.identifiers)&&device.identifiers.some(id=>Array.isArray(id)&&id[0]==="sonos"))
      ||Object.values(hass.entities||{}).some(e=>e.platform==="sonos"&&e.device_id===entry.device_id);
  };
  const groupPlayers=(hass,players)=>players.filter(p=>isSonosPlayer(hass,p)&&supported(p,GROUPING)&&p.s.attributes.mass_player_type!=="group");
  const rawGroup=p=>Array.isArray(p?.s?.attributes?.group_members)?p.s.attributes.group_members.filter(id=>typeof id==="string"&&id.startsWith("media_player.")):null;
  // The documented group leader is first. A group may also be reported only by
  // its leader; never infer membership from a friendly name or another backend.
  function groupOf(p,players){
    const own=rawGroup(p),reports=players.filter(x=>x.id!==p.id&&rawGroup(x)?.[0]===x.id&&rawGroup(x).includes(p.id));
    if(reports.length>1)return null;
    if(own?.length&&own[0]!==p.id){
      if(!own.includes(p.id)||reports.some(x=>x.id!==own[0]))return null;
      return own;
    }
    if(reports.length){
      if(own?.length>1)return null;
      return rawGroup(reports[0]);
    }
    return own===null?null:own.length?own:[p.id];
  }
  function volumeOnlyUpdate(before,after){
    if(!before||before===after||before.states===after.states||!before.states||!after.states)return false;
    for(const key of ["language","locale","themes","user","services","entities","devices","config","callService"])if(before[key]!==after[key])return false;
    const ids=new Set([...Object.keys(before.states),...Object.keys(after.states)]);let changed=false;
    for(const id of ids){
      const a=before.states[id],b=after.states[id];if(a===b)continue;
      if(!id.startsWith("media_player.")){if((a?.attributes?.nl_radio_kind||b?.attributes?.nl_radio_kind))return false;continue;}
      if(!a||!b||a.state!==b.state)return false;
      const {volume_level:av,...aa}=a.attributes||{}, {volume_level:bv,...ba}=b.attributes||{};
      if(JSON.stringify(aa)!==JSON.stringify(ba)||Number.isFinite(av)!==Number.isFinite(bv))return false;
      if(av!==bv)changed=true;
    }
    return changed;
  }
  class NLRadioPanel extends HTMLElement {
    constructor(){super();this.attachShadow({mode:"open"});this._prefs=defaults();this._query="";this._brand="";this._filter=false;this._busy=false;this._detail="schedule";this._mobileFinder=false;this._full=false;this._settingsTab="appearance";this._period="all";this._mini=false;this._syncState="loading";this._syncRevision=0;}
    connectedCallback(){this._scheme=window.matchMedia?.("(prefers-color-scheme: dark)");this._schemeChange=()=>this._applyAppearance();this._scheme?.addEventListener?.("change",this._schemeChange);this._onStorage=e=>{if(e.key===this._key){const prefs=readPrefs(this._key);this._prefs.volumeWheel=prefs.volumeWheel;this._prefs.volumeButtons=prefs.volumeButtons;this._prefs.appearance=prefs.appearance;this._prefs.musicAppearance=prefs.musicAppearance;this._prefs.stationColors=prefs.stationColors;this._prefs.musicPlaylistOrder=prefs.musicPlaylistOrder;this._render();this._applyAppearance();if(this._settings&&!this._settings.hidden)this._renderSettings();}};window.addEventListener("storage",this._onStorage);this._onPrefs=e=>{if(e.detail?.key!==this._key||e.detail?.source===this)return;this._prefs=readPrefs(this._key);if(!this._embed)this._musicPage=this._prefs.musicPage==="spotify";this._multiPage=this._prefs.musicPage==="multiroom";if(!this._embed)this._filter=this._prefs.favoritesOnly;if(this._embed?.station&&this._embed.kind!=="stations")this._prefs.station=this._embed.station;if(this._embed?.media_player)this._prefs.player=this._embed.media_player;this._render();};window.addEventListener("nl-radio-prefs",this._onPrefs);this._fullscreenChange=()=>{if(this._nativeFull&&!this._nativeElement()){this._nativeFull=false;this._full=false;this._applyLayout();this._restoreMusicFullscreenScroll();}};this._fullscreenEscape=e=>{if(e.key==="Escape"&&this._full&&!this._nativeElement())this._leaveFull();};document.addEventListener?.("fullscreenchange",this._fullscreenChange);document.addEventListener?.("webkitfullscreenchange",this._fullscreenChange);document.addEventListener?.("keydown",this._fullscreenEscape);this._applyAppearance();this._revealSelected();if(typeof window.setInterval==="function"){this._holidayClock=window.setInterval(()=>this._applyAppearance(),30000);this._musicClock=window.setInterval(()=>{if(this._musicPage&&!this._spotify?.hidden)this._refreshMusicPlayer();},1000);}}
    disconnectedCallback(){if(this._musicClock)window.clearInterval?.(this._musicClock);this._musicClock=null;if(this._holidayClock)window.clearInterval?.(this._holidayClock);this._holidayClock=null;this._scheme?.removeEventListener?.("change",this._schemeChange);if(this._onStorage)window.removeEventListener("storage",this._onStorage);if(this._onPrefs)window.removeEventListener("nl-radio-prefs",this._onPrefs);if(this._fullscreenChange){document.removeEventListener?.("fullscreenchange",this._fullscreenChange);document.removeEventListener?.("webkitfullscreenchange",this._fullscreenChange);}if(this._fullscreenEscape)document.removeEventListener?.("keydown",this._fullscreenEscape);}
    set hass(value){
      const volumeOnly=this._built&&this._key===prefKey(value)&&volumeOnlyUpdate(this._hass,value);
      this._hass=value;
      if(volumeOnly){this._data=collect(value.states);this._refreshAllVolumes();return;}
      const key=prefKey(value);
      if(this._key!==key){this._releaseMusicScroll();this._key=key;this._spotifyRequest=(this._spotifyRequest||0)+1;this._spotifyState=null;this._spotifySig=null;this._multiSig=null;this._multiChecked=new Set();this._multiDrafts=new Map();this._multiBusy=new Set();this._multiShared="";this._multiLeader="";this._multiMessage="";this._multiGroupingBusy=false;this._multiPageScroll=0;this._queueView=null;this._recentLast=null;this._compactMusic=false;this._multiExpanded=new Set();this._prefs=readPrefs(key);const initial=this._prefs.startPage==="last"?this._prefs.musicPage:this._prefs.startPage;this._musicPage=initial==="spotify";this._multiPage=initial==="multiroom";if(!this._embed)this._filter=this._prefs.favoritesOnly;this._syncState="loading";this._syncRevision=0;this._syncReadKey=null;this._followSignature=null;this._importPending=null;this._importMessage=null;this._importToken=null;} else {const p=readPrefs(key);this._prefs.tracks=p.tracks;this._prefs.volumeWheel=p.volumeWheel;this._prefs.volumeButtons=p.volumeButtons;this._prefs.musicPlaylistOrder=p.musicPlaylistOrder;if(p.station&&(!this._embed?.station||this._embed.kind==="stations"))this._prefs.station=p.station;if(!this._embed?.media_player){this._prefs.player=p.player;this._prefs.extraPlayers=p.extraPlayers;this._prefs.autoGroup=p.autoGroup;}}
      if(this._embed?.station&&this._embed.kind!=="stations")this._prefs.station=this._embed.station;
      if(this._embed?.media_player)this._prefs.player=this._embed.media_player;
      if(!this._built) this._build();this._render();if(this._syncReadKey!==key&&value.user?.id&&typeof value.callWS==="function"){this._syncReadKey=key;this._loadSync();}
    }
    set widget(config){this._embed=config;this.toggleAttribute("embedded",!!config);if(this._built)this._render();}
    set panel(value){this._panel=value;this._renderVersion();}
    _renderVersion(){
      if(!this._versionLabel)return;
      const version=this._panel?.config?.version;
      const label=typeof version==="string"&&version.trim()?"v"+version.trim().replace(/^v/i,""):"";
      if(this._versionLabel.textContent!==label)this._versionLabel.textContent=label;
      this._versionLabel.hidden=!label;
    }
    set narrow(value){this.toggleAttribute("narrow",!!value);}
    set route(value){this._route=value;}
    _save(fields){try{const latest=readPrefs(this._key);for(const k of fields||Object.keys(this._prefs))latest[k]=this._prefs[k];writePrefs(this._key,latest);window.dispatchEvent(new CustomEvent("nl-radio-prefs",{detail:{key:this._key,source:this}}));const changed=(fields||Object.keys(this._prefs)).filter(k=>syncFields.includes(k));if(changed.length){this._syncRevision++;if(this._syncState==="on")this._writeSync(changed,latest);}}catch{}}
    async _loadSync(){
      const key=this._key,revision=this._syncRevision;
      try{
        const result=await this._hass.callWS({type:"frontend/get_user_data",key:syncStorageKey});
        if(this._key!==key)return;if(revision!==this._syncRevision){this._syncState="error";if(!this._settings.hidden)this._renderSettings();return;}
        if(result?.value?.enabled&&result.value.prefs&&typeof result.value.prefs==="object"){
          const local=readPrefs(key);for(const field of syncFields)if(Object.hasOwn(result.value.prefs,field))local[field]=result.value.prefs[field];
          writePrefs(key,cleanPrefs(local));this._prefs=readPrefs(key);if(this._embed?.station&&this._embed.kind!=="stations")this._prefs.station=this._embed.station;if(this._embed?.media_player)this._prefs.player=this._embed.media_player;this._syncState="on";
          window.dispatchEvent(new CustomEvent("nl-radio-prefs",{detail:{key,source:this}}));
        }else this._syncState="off";
      }catch{if(this._key===key)this._syncState="error";}
      if(this._key===key){this._render();if(!this._settings.hidden)this._renderSettings();}
    }
    _writeSync(fields,local){
      const key=this._key,hass=this._hass;
      this._syncQueue=(this._syncQueue||Promise.resolve()).catch(()=>{}).then(async()=>{
        if(this._key!==key||this._syncState!=="on")return;
        try{
          const remote=(await hass.callWS({type:"frontend/get_user_data",key:syncStorageKey}))?.value;
          if(this._key!==key||this._syncState!=="on")return;
          if(!remote?.enabled){this._syncState="off";return;}
          const prefs={...remote.prefs};for(const field of fields)prefs[field]=local[field];
          await hass.callWS({type:"frontend/set_user_data",key:syncStorageKey,value:{enabled:true,prefs}});
        }catch{if(this._key===key)this._syncState="error";}
        if(this._key===key&&!this._settings.hidden)this._renderSettings();
      });
    }
    async _toggleSync(){
      if(this._syncState==="loading")return;
      const key=this._key,hass=this._hass,enable=this._syncState!=="on";this._syncState="loading";this._renderSettings();
      try{
        await this._syncQueue;
        const prefs=Object.fromEntries(syncFields.map(k=>[k,readPrefs(key)[k]]));
        await hass.callWS({type:"frontend/set_user_data",key:syncStorageKey,value:enable?{enabled:true,prefs}:{enabled:false}});
        if(this._key===key)this._syncState=enable?"on":"off";
      }catch{if(this._key===key)this._syncState="error";}
      if(this._key===key)this._renderSettings();
    }
    _button(label,action,ico){const b=make("button","button");b.type="button";if(ico)b.append(icon(ico));b.append(make("span","",label));b.addEventListener("click",action);return b;}
    _supportLink(compact){
      const link=make("a",compact?"kofi-icon":"kofi-button");
      link.setAttribute("href","https://ko-fi.com/quevinsta");link.setAttribute("target","_blank");link.setAttribute("rel","noopener noreferrer");
      link.append(icon("mdi:coffee-outline"));if(!compact)link.append(make("span"));
      link.hidden=true;return link;
    }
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
        .card-picker{display:grid;gap:7px;margin-bottom:12px;padding-bottom:12px;border-bottom:1px solid var(--divider-color,#303747)}
        .card-search{width:100%;min-width:0;padding:7px 9px;border-radius:8px;border:1px solid var(--divider-color,#303747);background:var(--secondary-background-color,#151c27)}
        .spotify-form{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:8px;margin:12px 0}.spotify-form .search{margin:0}.spotify .favorite-row{flex-wrap:wrap}.spotify a.button{text-decoration:none}.spotify .favorite-row>div{flex:1}.card-station-row{display:flex;align-items:center;gap:6px;min-width:0}.card-station-row select{flex:1;min-width:0;margin:0}.card-favorite{min-width:40px;padding:5px 8px}
        .card-favorites{display:flex;gap:6px;overflow-x:auto;scrollbar-width:thin;padding-bottom:3px;min-width:0}
        .card-preset{flex:none;display:flex;flex-direction:column;gap:4px;align-items:center;justify-content:center;min-width:68px;max-width:100px;min-height:65px;padding:6px;border:1px solid var(--divider-color,#303747);border-radius:8px;background:var(--secondary-background-color,#263141);text-align:center;font-size:11px}
        .card-preset[aria-pressed=true]{border:2px solid var(--primary-color,#1686d9);font-weight:650}.card-preset img{width:32px;height:32px;object-fit:contain;border-radius:5px}.card-preset span{overflow-wrap:anywhere;line-height:1.2}
        :host([embedded][view="playback"]){container-type:inline-size}
        @container(max-width:360px){:host([embedded][view="playback"]) .controlgrid{grid-template-columns:1fr}:host([embedded][view="playback"]) .controls{gap:5px}:host([embedded][view="playback"]) .button{padding:7px;min-height:34px}}
        @media(max-width:850px){.wrap{grid-template-columns:1fr;padding:12px;gap:12px}.finder{position:static;max-height:360px}.main{gap:12px;grid-template-columns:1fr}.twocol{grid-template-columns:1fr}.bar{padding:10px 12px}.hero{grid-template-columns:minmax(96px,145px) 1fr;gap:13px}.box{padding:14px}.title{font-size:24px}.artist{font-size:17px}}@media(max-width:580px){:host([full]) .hero{grid-template-columns:1fr;gap:16px}:host([full]) .cover{max-height:48vh}.bar{flex-wrap:wrap}}@media(max-width:420px){.controlgrid{grid-template-columns:1fr}.hero{grid-template-columns:100px 1fr}.button{padding:8px}.bar .sub{display:none}}

        /* Radio studio: two compact work areas and one detail view, not a long dashboard. */
        :host(:not([embedded])){
          /* Studio palette follows chosen mode and user colors, independent of HA CSS tokens. Embedded cards stay theme-native. */
          --studio-bg:#0d1b32;--studio-card:#172c48;--studio-raised:#203b59;
          --studio-line:#365373;--studio-muted:#b8cde4;--studio-text:#f2f7ff;
          --studio-blue:#78b3ff;--studio-red:#ff8a91;
          background:radial-gradient(ellipse at 85% 0%,var(--studio-glow) 0%,transparent 53%),linear-gradient(145deg,var(--studio-raised),var(--studio-bg) 57%,var(--studio-card));
          color:var(--studio-text);color-scheme:dark;position:relative;
        }
        :host(:not([embedded])[data-theme="day"]){color-scheme:light}
        :host(:not([embedded])) :is(.wrap,.bar,.settings,.spotify,.multiroom,.page-nav){
          --primary-text-color:var(--studio-text);
          --secondary-text-color:var(--studio-muted);
          --primary-color:var(--studio-blue);
          --text-primary-color:var(--studio-onAction);
          --secondary-background-color:var(--studio-field);
          --divider-color:var(--studio-line);
          --error-color:var(--studio-error);
          accent-color:var(--studio-blue);
        }
        :host(:not([embedded])) .bar{position:sticky;top:0;gap:10px;padding:10px 18px;min-height:62px;background:linear-gradient(105deg,var(--studio-header) 0%,var(--studio-card) 66%,var(--studio-headerEnd) 100%);border-bottom:1px solid var(--studio-line);box-shadow:0 6px 24px var(--studio-shadow)}
        :host(:not([embedded])) .bar::after{content:"";position:absolute;inset:auto 0 0;height:3px;background:linear-gradient(90deg,var(--studio-red) 0 33.333%,var(--studio-text) 33.333% 66.667%,var(--studio-blue) 66.667% 100%);pointer-events:none}
        :host(:not([embedded])) .bar img{width:39px;height:39px;border-radius:11px}
        :host(:not([embedded])) .bar h1{font-size:21px;font-weight:780;letter-spacing:-.045em;line-height:1.1;white-space:nowrap;margin-right:auto}
        :host(:not([embedded])) .bar h1{display:flex;align-items:baseline;gap:8px}
        .bar .version{font-size:11px;font-weight:450;letter-spacing:0;color:var(--secondary-text-color);white-space:nowrap;font-variant-numeric:tabular-nums}
        :host(:not([embedded])) .bar .sub{margin-left:0;white-space:nowrap;font-variant-numeric:tabular-nums}
        :host(:not([embedded])) .bar .button{border-radius:8px;min-height:38px;background:var(--studio-field);border-color:var(--studio-line);padding:7px 10px}
        :host(:not([embedded])) .bar .station-toggle{display:none}
        :host(:not([embedded])) .wrap{grid-template-columns:clamp(235px,25%,315px) minmax(0,1fr);gap:14px;padding:14px;max-width:1680px}
        :host(:not([embedded])) .wrap.no-finder{grid-template-columns:1fr}
        :host(:not([embedded])) .box{border-radius:14px;border:1px solid var(--studio-line);background:linear-gradient(145deg,var(--studio-raised),var(--studio-card) 86%);padding:14px;box-shadow:0 8px 22px var(--studio-shadow)}
        :host(:not([embedded])) .finder{top:76px;max-height:calc(100dvh - 152px);display:flex;flex-direction:column;min-height:0;overflow:hidden;padding:12px;background:linear-gradient(165deg,var(--studio-raised),var(--studio-card) 65%)}
        :host(:not([embedded])) .finder .search{min-height:39px;padding:9px 10px;border-radius:8px}
        :host(:not([embedded])) .filters{gap:6px;margin:9px 0}
        :host(:not([embedded])) .filters .button{flex:1;padding:5px 7px;font-size:12px;min-height:34px}
        :host(:not([embedded])) .station-list{overflow:auto;min-height:0;overscroll-behavior:contain;scrollbar-width:thin;padding-right:3px}
        :host(:not([embedded])) .finder>*{flex-shrink:var(--finder-shrink,1)}
        :host(:not([embedded])) .finder .station-list{max-height:var(--finder-list-limit,none);touch-action:pan-y;-webkit-overflow-scrolling:touch}
        :host(:not([embedded])) .finder .search{min-height:var(--finder-control-height,39px);font-size:var(--finder-input-size,13px)}
        :host(:not([embedded])) .finder .brand-filter{min-height:var(--finder-control-height,0px);font-size:var(--finder-input-size,13px);line-height:normal}
        :host(:not([embedded])) .finder .filters .button{min-height:var(--finder-control-height,34px)}
        :host(:not([embedded])) .finder .stationpick{min-height:var(--finder-control-height,0px)}
        :host(:not([embedded])) .finder .star{min-width:var(--finder-control-height,0px);min-height:var(--finder-control-height,32px)}


        :host(:not([embedded])) .group{font-size:10px;letter-spacing:.09em;margin:12px 0 5px;color:var(--studio-blue);border-bottom:1px solid var(--studio-line);padding-bottom:4px}
        :host(:not([embedded])) .station{padding:5px 6px;margin:2px 0;border-radius:8px;gap:4px}
        :host(:not([embedded])) .station.selected{border-color:var(--studio-blue);background:var(--studio-selected);box-shadow:inset 3px 0 var(--studio-blue)}
        :host(:not([embedded])) .stationpick{gap:8px;font-size:13px}
        :host(:not([embedded])) .station .logo{width:30px;height:30px;border-radius:6px}
        :host(:not([embedded])) .star{font-size:18px;padding:3px 5px;min-height:32px}
        :host(:not([embedded])) .main{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:12px;align-content:start}
        :host(:not([embedded])) .main>.wide,:host(:not([embedded])) .main>.detail-tabs,:host(:not([embedded])) .main>.detail-pane{grid-column:1/-1}
        :host(:not([embedded])) .hero{position:relative;grid-template-columns:minmax(108px,166px) minmax(0,1fr);gap:17px;align-content:center;overflow:hidden;border-top:3px solid var(--studio-red);background:radial-gradient(ellipse at 5% 0%,var(--studio-glow) 0%,transparent 65%),linear-gradient(125deg,var(--studio-raised),var(--studio-card) 72%,var(--studio-headerEnd))}
        :host(:not([embedded])) .hero .cover{border-radius:10px;object-fit:contain;max-height:180px;align-self:center;box-shadow:0 8px 20px var(--studio-shadow);border:1px solid var(--studio-line)}
        :host(:not([embedded])) .hero .tag{font-size:12px;font-weight:650;gap:7px}
        :host(:not([embedded])) .hero .tag .logo{width:24px;height:24px}
        :host(:not([embedded])) .hero .now-label{margin-top:7px;font-size:10px;text-transform:uppercase;letter-spacing:.09em;color:var(--studio-red);font-weight:750}
        :host(:not([embedded])) .hero .title{font-size:clamp(18px,2.1vw,29px);font-weight:770;letter-spacing:-.035em;margin:5px 0 2px;line-height:1.18}
        :host(:not([embedded])) .hero .artist{font-size:15px}
        :host(:not([embedded])) .hero .program{font-size:12px;line-height:1.35;margin-top:8px}
        :host(:not([embedded])) .hero .program .muted{font-size:11px}
        :host(:not([embedded])) .hero .track-save{font-size:11px;min-height:28px;padding:4px 7px;margin-top:8px}
        :host(:not([embedded])) .button{border-radius:8px;font-size:13px;min-height:35px;padding:7px 10px}
        :host(:not([embedded])) .button.primary{background:linear-gradient(135deg,var(--studio-action),var(--studio-action));color:var(--studio-onAction);border-color:var(--studio-blue);box-shadow:0 3px 12px var(--studio-shadow)}
        :host(:not([embedded])) .player-box{background:linear-gradient(150deg,var(--studio-raised),var(--studio-card) 72%);border-top:3px solid var(--studio-blue)}
        :host(:not([embedded])) .button[aria-pressed=true]:not(.primary){background:var(--studio-selected);color:var(--studio-text);border-color:var(--studio-blue)}
        :host(:not([embedded])) .button:not(:disabled):hover{border-color:var(--studio-blue);filter:brightness(1.13)}
        :host(:not([embedded])) .station:not(.selected):hover{background:var(--studio-hover)}
        :host(:not([embedded])) .search::placeholder{color:var(--studio-muted)}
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
        :host(:not([embedded])) .detail-tabs{display:flex;align-items:center;gap:4px;overflow-x:auto;scrollbar-width:thin;padding:4px;background:var(--studio-field);border:1px solid var(--studio-line);border-radius:11px;margin-bottom:-6px}
        :host(:not([embedded])) .detail-tabs .button{border:0;background:transparent;white-space:nowrap;flex:1;min-width:max-content;min-height:33px;padding:6px 9px;color:var(--studio-muted);font-size:12px}
        :host(:not([embedded])) .detail-tabs .button[aria-pressed=true]{color:var(--studio-text);background:var(--studio-selected);box-shadow:inset 0 -3px var(--studio-blue)}
        :host(:not([embedded])) .detail-pane{max-height:clamp(210px,calc(100dvh - 480px),520px);overflow:auto;overscroll-behavior:contain;scrollbar-width:thin}
        :host(:not([embedded])) .detail-pane .section-title{font-size:15px;margin-bottom:8px}
        :host(:not([embedded])) .detail-pane .line{padding:8px 0;grid-template-columns:70px minmax(0,1fr);gap:9px;font-size:13px}
        :host(:not([embedded])) .detail-pane .line.current{color:var(--studio-text);background:var(--studio-selected);border-radius:8px;box-shadow:inset 3px 0 var(--studio-red);padding-left:9px}
        :host(:not([embedded])) .detail-pane .line .muted{font-size:12px;margin-top:2px}
        :host(:not([embedded])) .detail-pane .daypick{max-width:220px}
        :host(:not([embedded])) .stat-metrics{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:7px;margin:6px 0 12px}
        :host(:not([embedded])) .stat-metric{display:flex;flex-direction:column;gap:4px;padding:10px;border:1px solid var(--studio-line);border-radius:8px;min-width:0;background:linear-gradient(145deg,var(--studio-raised),var(--studio-card))}
        :host(:not([embedded])) .stat-metric strong{font-size:clamp(14px,2vw,22px);font-variant-numeric:tabular-nums;letter-spacing:-.03em}
        :host(:not([embedded])) .stat-metric .muted{font-size:11px}
        :host(:not([embedded])) .stat-row{display:grid;grid-template-columns:minmax(0,1fr) auto;gap:5px;font-size:13px}
        :host(:not([embedded])) .stat-track{grid-column:1/-1;background:var(--studio-line);height:4px;border-radius:4px;overflow:hidden}
        :host(:not([embedded])) .stat-fill{height:100%;background:linear-gradient(90deg,var(--studio-blue),var(--studio-blue));border-radius:4px}
        :host(:not([embedded])) .detail-pane .empty{padding:18px 0;font-size:13px}
        :host(:not([embedded])) .settings{position:absolute;top:62px;right:14px;z-index:5;width:min(560px,calc(100% - 28px));max-height:calc(100dvh - 130px);overflow:auto;background:var(--studio-raised);box-shadow:0 12px 45px var(--studio-shadow);margin:6px 0;padding:14px}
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
        :host(:not([embedded])) .star.on{color:var(--studio-star)}
        :host(:not([embedded])) .appearance{display:grid;gap:10px;padding:10px 0 14px;border-bottom:1px solid var(--studio-line)}
        :host(:not([embedded])) .appearance h3,:host(:not([embedded])) .layout-heading{margin:0;font-size:14px}
        :host(:not([embedded])) .settings-tabs{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:5px}
        :host(:not([embedded])) .mode-options{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:5px}
        :host(:not([embedded])) .mode-options .button{min-width:0;padding:7px 4px;white-space:normal}
        :host(:not([embedded])) .color-options{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:8px}
        :host(:not([embedded])) .color-option{display:grid;gap:5px;font-size:11px;min-width:0;color:var(--studio-muted)}
        :host(:not([embedded])) .color-option input{width:100%;height:36px;padding:3px;border:1px solid var(--studio-line);border-radius:8px;background:var(--studio-field);cursor:pointer}
        :host(:not([embedded])) .settings-row select{background:var(--studio-field);border:1px solid var(--studio-line);border-radius:6px;padding:4px}
        :host(:not([embedded])) .layout-heading{margin-top:8px}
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
          :host(:not([embedded])) .bar h1{flex-direction:column;align-items:flex-start;gap:2px}
          :host(:not([embedded])) .bar .version{font-size:10px}
          :host(:not([embedded])) .finder{position:static;max-height:none;overflow:visible;--finder-shrink:0;--finder-list-limit:clamp(240px,55dvh,520px);--finder-control-height:44px;--finder-input-size:16px}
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
        :host(:not([embedded])[narrow]) .bar h1{flex-direction:column;align-items:flex-start;gap:2px}
        :host(:not([embedded])[narrow]) .finder{position:static;max-height:none;overflow:visible;--finder-shrink:0;--finder-list-limit:clamp(240px,55dvh,520px);--finder-control-height:44px;--finder-input-size:16px}
        :host(:not([embedded])[narrow]:not([mobile-finder])) .finder{display:none}
        :host(:not([embedded])[narrow]) .main{grid-template-columns:1fr}
        :host .history-line,:host(:not([embedded])) .detail-pane .history-line{grid-template-columns:65px minmax(0,1fr) auto;align-items:center;gap:7px}
        :host .history-line .button{min-width:36px;padding:5px;min-height:36px}
        .brand-filter{margin:0 0 5px}
        .match-count{padding:3px 0 6px;font-size:11px}
        .timer-details{margin-top:9px;border-top:1px solid var(--divider-color);padding-top:7px}
        .timer-details summary{cursor:pointer;min-height:26px;line-height:26px}
        .timer-details .timer{border-top:0!important;margin-top:3px!important;padding-top:0!important}
        .playing-station{margin-top:6px;max-width:100%;text-align:left;overflow-wrap:anywhere}
        :host{container-type:inline-size}
        :host([embedded]) .finder{display:flex;flex-direction:column;overflow:hidden}
        :host([embedded]) .station-list{min-height:0;max-height:300px;overflow:auto;overscroll-behavior:contain}
        :host([embedded]) .stat-metrics{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:7px;margin:6px 0 12px}
        :host([embedded]) .stat-metric{display:flex;flex-direction:column;gap:4px;padding:8px;min-width:0;overflow-wrap:anywhere;background:var(--secondary-background-color);border-radius:8px}
        :host([embedded]) .stat-row{display:grid;grid-template-columns:minmax(0,1fr) auto;gap:5px}
        :host([embedded]) .stat-track{grid-column:1/-1;background:var(--divider-color);height:4px;border-radius:4px;overflow:hidden}
        :host([embedded]) .stat-fill{height:100%;background:var(--primary-color);border-radius:4px}
        @container (max-width:1100px){
          :host(:not([embedded]):not([full])) .main{grid-template-columns:1fr}
        }
        @container (max-width:850px){
          :host(:not([embedded])) .wrap{grid-template-columns:1fr;padding:10px;gap:10px}
          :host(:not([embedded])) .bar .station-toggle{display:inline-flex}
          :host(:not([embedded])) .bar .sub{display:none}
          :host(:not([embedded])) .bar h1{flex-direction:column;align-items:flex-start;gap:2px}
          :host(:not([embedded])) .bar .version{font-size:10px}
          :host(:not([embedded])) .finder{position:static;max-height:none;overflow:visible;--finder-shrink:0;--finder-list-limit:clamp(240px,55dvh,520px);--finder-control-height:44px;--finder-input-size:16px}
          :host(:not([embedded]):not([mobile-finder])) .finder{display:none}
          :host(:not([embedded])) .detail-pane{max-height:none;overflow:visible}
        }
        @container (max-width:480px){
          :host(:not([embedded])) .bar{padding:7px 9px;min-height:53px;gap:5px;flex-wrap:nowrap}
          :host(:not([embedded])) .bar h1{font-size:18px}
          :host(:not([embedded])) .bar img{width:30px;height:30px}
          :host(:not([embedded])) .bar .button{min-width:40px;min-height:40px;padding:4px}
          :host(:not([embedded])) .bar .button span{display:none}
          :host(:not([embedded])) .detail-tabs{display:flex;overflow-x:auto;margin-bottom:0}
          :host(:not([embedded])) .detail-tabs .button{min-width:max-content;white-space:nowrap;min-height:40px;font-size:11px;gap:4px;padding:6px 9px}
          :host(:not([embedded])) .hero{grid-template-columns:84px minmax(0,1fr);gap:10px}
          :host(:not([embedded])) .hero .title{font-size:20px}
          :host(:not([embedded])) .hero .artist{font-size:14px}
          :host(:not([embedded])) .player-box.wide .controlgrid{grid-template-columns:1fr}
          :host(:not([embedded])) .hero .track-save{min-height:36px}
          :host(:not([embedded])) .controls{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:5px}
          :host(:not([embedded])) .controls .button{min-height:42px;padding:4px;min-width:0;flex-direction:column;gap:2px;font-size:10px}
          :host(:not([embedded])) .controls .button ha-icon{--mdc-icon-size:20px}
          :host(:not([embedded])) .stationpick,:host(:not([embedded])) .star{min-height:42px}
          :host(:not([embedded])[full]) .hero{grid-template-columns:1fr;gap:14px}
          :host([embedded]) .box{padding:10px}
          :host([embedded]) .title{font-size:19px}
          :host([embedded]) .artist{font-size:14px}
          :host([embedded]) .hero .cover{max-width:160px}
          :host([embedded]) .controlgrid{grid-template-columns:1fr;gap:8px}
          :host([embedded]) .controls{gap:5px;margin-top:10px}
          :host([embedded]) .controls .button{flex:1;min-width:60px;padding:6px}
          :host([embedded]) .line{grid-template-columns:55px minmax(0,1fr);gap:7px}
          :host([embedded]) .stat-metrics{grid-template-columns:1fr}
        }
        .sonos-pick{display:block;max-width:380px;margin:6px 0 8px}
        .sonos-status{margin:8px 0 10px}
        .sonos-row{display:grid;grid-template-columns:24px minmax(0,1fr) auto;align-items:center;gap:10px;padding:9px 5px;border-top:1px solid var(--studio-line,var(--divider-color))}
        .sonos-row.grouped>ha-icon{color:var(--studio-blue,var(--primary-color))}
        .sonos-info{display:flex;flex-direction:column;min-width:0;gap:3px;overflow-wrap:anywhere}
        .sonos-row .button{min-height:36px;white-space:nowrap}
        .selection-check{color:var(--primary-color,#1686d9);--mdc-icon-size:18px;flex-shrink:0}
        :host(:not([embedded])) .selection-check{color:var(--studio-blue)}
        :host(:not([embedded])) .station.selected .stationpick span{font-weight:750;color:var(--studio-text)}
        :host(:not([embedded])) .selected-station{display:grid;grid-template-columns:34px minmax(0,1fr) 20px;align-items:center;gap:9px;margin:0 0 10px;padding:8px 9px;border:1px solid var(--studio-blue);border-radius:9px;text-align:left;background:var(--studio-selected);color:var(--studio-text);flex-shrink:0}
        :host(:not([embedded])) .selected-station .logo{width:34px;height:34px;border-radius:6px}
        .selected-station-info{display:flex;flex-direction:column;min-width:0;gap:2px}
        .selected-station-label{font-size:10px;font-weight:650;letter-spacing:.04em}
        .selected-station-name{font-size:15px;line-height:1.2;overflow-wrap:anywhere}
        :host(:not([embedded])) .selected-station>ha-icon{color:var(--studio-blue);--mdc-icon-size:18px}
        :host(:not([embedded])) .hero .tag{font-size:clamp(16px,1.5vw,21px);font-weight:750;color:var(--studio-text);gap:9px;overflow-wrap:anywhere}
        :host(:not([embedded])) .hero .tag .logo{width:34px;height:34px;flex-shrink:0}
        :host(:not([embedded])[full]) .hero .tag{font-size:clamp(20px,2.4vw,36px)}
        :host(:not([embedded])[full]) .hero .tag .logo{width:clamp(34px,4vw,54px);height:clamp(34px,4vw,54px)}
        /* Never stretch a tiny station favicon to album-cover size. */
        :host .hero .cover.station-art{object-fit:scale-down}
        :host(:not([embedded])) .hero .cover.station-art{object-fit:scale-down}
        :host(:not([embedded])[full]) .hero .cover.station-art{object-fit:scale-down}
        :host([mini]:not([embedded])) .wrap{max-width:780px;grid-template-columns:1fr}
        :host([mini]:not([embedded])) .main{grid-template-columns:1fr;gap:8px}
        :host([mini]:not([embedded])) .hero{grid-template-columns:76px minmax(0,1fr);padding:10px;gap:12px}
        :host([mini]:not([embedded])) .hero .cover{max-height:76px}
        :host([mini]:not([embedded])) .hero .title{font-size:clamp(17px,2vw,24px)}
        :host([mini]:not([embedded])) .hero .program,:host([mini]:not([embedded])) .track-save,:host([mini]:not([embedded])) .timer-details{display:none}
        :host([mini]:not([embedded])) .player-box{padding:10px}
        .stats-toolbar{display:flex;flex-wrap:wrap;gap:8px;margin-bottom:12px;align-items:center}
        .stats-toolbar select{max-width:230px}
        .session-history{margin-top:16px}
        @media(min-width:1000px){:host(:not([embedded])) .settings-tabs{grid-template-columns:repeat(4,minmax(0,1fr))}}
        :host(:not([embedded])) .settings-tabs .button{min-width:0;white-space:normal;padding:7px 4px;justify-content:center}
        :host(:not([embedded])) .appearance .muted{margin:0}
        .quick-stations{margin:4px 0;max-height:min(230px,32dvh);overflow:auto;scrollbar-width:thin;flex-shrink:0}
        .quick-stations:not([open]){overflow:hidden}
        .quick-stations summary{cursor:pointer;font-size:12px;color:var(--secondary-text-color);padding:6px 0}
        .quick-stations .button{width:100%;justify-content:flex-start;white-space:normal;text-align:left;overflow-wrap:anywhere;margin:3px 0}
        .quick-stations h3{margin:8px 0 3px;font-size:11px;color:var(--secondary-text-color)}
        .live-badge{color:var(--studio-blue,var(--primary-color));--mdc-icon-size:16px;flex-shrink:0}
        .live-label{font-size:11px;font-weight:600;color:var(--studio-blue,var(--primary-color));white-space:normal}
        .radio-settings{display:grid;gap:8px}.radio-settings .settings-row{min-width:0}
        .radio-settings .button{white-space:normal}.radio-settings input[type=file]{max-width:100%}
        .radio-settings .settings-row>span{overflow-wrap:anywhere}
        .sonos-volume{grid-column:2/-1;display:flex;align-items:center;gap:8px;font-size:12px}
        .sonos-volume input{flex:1;min-width:0}


        .speaker-picker{margin-top:8px;font-size:12px}
        .speaker-picker summary{cursor:pointer;color:var(--studio-text,var(--primary-text-color))}
        .speaker-choices{max-height:210px;overflow:auto;display:grid;gap:6px;margin:9px 0}
        .speaker-option{display:flex;align-items:center;gap:8px;min-height:26px}
        .speaker-option input{accent-color:var(--studio-blue)}
        .speaker-option span{flex:1;overflow-wrap:anywhere}
        .speaker-volumes{display:grid;gap:6px;margin-top:8px}
        .speaker-volumes[hidden],.speaker-picker[hidden]{display:none}
        .speaker-volume{display:grid;grid-template-columns:minmax(65px,1fr) minmax(65px,2fr) 40px;gap:6px;align-items:center;font-size:12px}
        .speaker-volume input{width:100%;min-width:0}
        /* Keep the tricolor ::after and sticky header independent of holiday decorations. */
        .bar-brand{position:relative;display:inline-flex;flex:none;align-items:center}
        .bar-brand img{display:block}
        .holiday-hat{display:none;position:absolute;pointer-events:none;z-index:1;left:2%;top:-12%;width:72%;height:44%;transform:rotate(-17deg);transform-origin:50% 80%;filter:drop-shadow(0 1px 1px #0005)}
        :host([data-holiday="christmas"]) .holiday-hat{display:block}
        .holiday-hat>span{position:absolute;inset:0 8% 17%;background:linear-gradient(115deg,#ff6470,#b91d36);clip-path:polygon(0 100%,18% 45%,64% 0,87% 14%,72% 45%,100% 100%)}
        .holiday-hat::before{content:"";position:absolute;left:0;right:0;bottom:0;height:30%;border-radius:8px;background:#fff;z-index:1}
        .holiday-hat::after{content:"";position:absolute;top:-2%;right:4%;width:23%;aspect-ratio:1;border-radius:50%;background:#fff}
        .holiday-particles{display:none;position:absolute;inset:0 0 3px;overflow:hidden;pointer-events:none;z-index:0}
        :host([data-holiday]) .holiday-particles{display:block}
        :host([data-holiday]) .bar>:not(.holiday-particles){position:relative;z-index:1}
        .holiday-particle{position:absolute;left:var(--x);top:var(--y);font-size:var(--size);line-height:1;opacity:.36;color:var(--studio-text);pointer-events:none}
        :host([data-holiday="christmas"]) .holiday-particle::before{content:"❄"}
        :host([data-holiday="christmas"]) .holiday-particle:nth-child(3n)::before{content:"•"}
        :host([data-holiday="eve"]) .holiday-particle::before{content:"✦";color:var(--studio-blue)}
        :host([data-holiday="eve"]) .holiday-particle:nth-child(2n)::before{content:"✧";color:var(--studio-red)}
        :host([data-holiday="newyear"]) .holiday-particle::before{content:"";display:block;width:.45em;height:.8em;border-radius:1px;background:var(--studio-blue);transform:rotate(25deg)}
        :host([data-holiday="newyear"]) .holiday-particle:nth-child(3n)::before{background:var(--studio-red);transform:rotate(-35deg)}
        :host([data-holiday="newyear"]) .holiday-particle:nth-child(3n + 1)::before{background:var(--studio-text)}
        :host([data-holiday="christmas"][data-holiday-motion]) .holiday-particle{top:0;animation:nl-holiday-snow var(--duration) linear var(--delay) infinite}
        :host([data-holiday="eve"][data-holiday-motion]) .holiday-particle{animation:nl-holiday-spark var(--duration) ease-out var(--delay) infinite}
        :host([data-holiday="newyear"][data-holiday-motion]) .holiday-particle{top:0;animation:nl-holiday-confetti var(--duration) linear var(--delay) infinite}
        @keyframes nl-holiday-snow{0%{opacity:0;transform:translate(0,-14px)}20%{opacity:.52}80%{opacity:.4}100%{opacity:0;transform:translate(var(--drift),85px)}}
        @keyframes nl-holiday-spark{0%,100%{opacity:0;transform:scale(.3)}24%{opacity:.7;transform:scale(1.3)}60%{opacity:.25;transform:scale(.8)}}
        @keyframes nl-holiday-confetti{0%{opacity:0;transform:translate(0,-14px) rotate(0)}18%{opacity:.65}82%{opacity:.4}100%{opacity:0;transform:translate(var(--drift),85px) rotate(300deg)}}
        .holiday-greeting{font-size:11px;font-weight:650;color:var(--studio-blue);white-space:nowrap;line-height:1.2}
        :host(:not([embedded])) .detail-tabs .edit-tabs{flex:0 0 auto;min-width:36px;border-left:1px solid var(--studio-line);border-radius:0 7px 7px 0}
        .page-nav{display:flex;gap:8px;padding:10px 20px 0;max-width:1460px;margin:auto}.page-nav .button{min-width:120px}.page-nav .button[aria-pressed="true"]{border:1px solid var(--studio-blue);background:var(--studio-selected);font-weight:700}
        .spotify.box{max-width:1460px;margin:14px auto;padding:24px;min-height:320px}.spotify h2{font-size:30px;margin:0 0 8px}.spotify .spotify-form{grid-template-columns:minmax(0,1fr) auto;align-items:end}.spotify .spotify-head{display:flex;gap:14px;align-items:center;justify-content:space-between;flex-wrap:wrap}.spotify .spotify-head .select{min-width:180px}.spotify .spotify-filters{display:flex;gap:7px;flex-wrap:wrap;margin:8px 0 18px}.spotify-filters .button[aria-pressed="true"]{border-color:var(--studio-blue);font-weight:700;background:var(--studio-selected)}.spotify .spotify-list{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,360px),1fr));gap:10px}.spotify .favorite-row{padding:10px;border:1px solid var(--studio-line);border-radius:12px;min-width:0}.spotify .spotify-cover{width:60px;height:60px;object-fit:cover;border-radius:8px;flex:none}.spotify .spotify-info{min-width:0;overflow-wrap:anywhere}.spotify .spotify-player{display:flex;align-items:center;flex-wrap:wrap;gap:8px;margin:16px 0}.spotify .spotify-player .muted{flex:1;min-width:120px}
        .spotify .music-mode,.spotify .music-actions{display:flex;gap:8px;flex-wrap:wrap;margin:12px 0}.spotify .music-detail{display:flex;align-items:center;gap:14px;flex-wrap:wrap;padding:16px 0;border-bottom:1px solid var(--studio-line);margin-bottom:12px}.spotify .music-detail .spotify-cover{width:88px;height:88px}.spotify .music-detail h3{margin:0;font-size:23px}.spotify .music-detail-info{flex:1;min-width:120px;overflow-wrap:anywhere}.spotify .playlist-items{grid-template-columns:1fr;gap:4px}.spotify .playlist-items .favorite-row{padding:8px;border-radius:8px}.spotify .playlist-items .spotify-cover{width:42px;height:42px}.spotify .music-index{flex:none!important;min-width:28px;color:var(--studio-muted);font-variant-numeric:tabular-nums;text-align:center}.spotify .music-mode .button[aria-pressed=true]{border-color:var(--studio-blue);background:var(--studio-selected)}.spotify .music-actions .button{flex:none}.spotify .music-error{margin:8px 0}

        .spotify.box{width:calc(100% - 28px);max-width:1460px;margin:14px auto;padding:clamp(12px,1.7vw,24px)}
        .spotify .spotify-list{display:grid;grid-template-columns:repeat(auto-fill,minmax(min(100%,170px),1fr));gap:12px;align-items:stretch}
        .spotify .spotify-list.music-rows{grid-template-columns:minmax(0,1fr);gap:4px}
        .spotify .music-result-group{margin:18px 0 8px;font-size:17px}
        .spotify .favorite-row.music-tile{display:grid;grid-template-rows:auto minmax(64px,1fr) auto;gap:8px;align-items:start;justify-content:stretch;background:var(--studio-field);padding:10px}
        .spotify .music-artwork{position:relative;display:grid;place-items:center;aspect-ratio:1;min-width:0;overflow:hidden;border-radius:8px;background:var(--studio-raised);color:var(--studio-muted)}
        .spotify .music-artwork>*{grid-area:1/1}.spotify .music-artwork ha-icon{--mdc-icon-size:38px}
        .spotify .music-artwork .spotify-cover{position:absolute;inset:0;display:block;width:100%;height:100%;object-fit:cover}
        .spotify .music-open-tile{grid-row:span 2;display:grid;grid-template-rows:auto minmax(64px,1fr);gap:8px;align-self:stretch;width:100%;min-width:0;padding:0;border:0;border-radius:8px;background:transparent;color:inherit;font:inherit;text-align:left;cursor:pointer}
        .spotify .music-open-tile:not(:disabled):hover .music-artwork{box-shadow:0 0 0 2px var(--studio-blue)}
        .spotify .music-open-tile:not(:disabled):hover strong{text-decoration:underline}
        .spotify .music-open-tile:focus-visible{outline:2px solid var(--studio-blue);outline-offset:3px}
        .spotify .music-tile.artist-tile .music-artwork{border-radius:50%}
        .spotify .music-tile .spotify-info{align-self:start;min-width:0}
        .spotify .spotify-info strong,.spotify .spotify-info .muted{display:-webkit-box;-webkit-box-orient:vertical;-webkit-line-clamp:2;overflow:hidden;overflow-wrap:anywhere;line-height:1.35}
        .spotify .spotify-info strong{font-size:14px;color:var(--studio-text)}
        .spotify .music-item-actions{display:flex;flex-wrap:wrap;gap:5px;align-items:center;min-width:0}
        .spotify .music-item-actions .button{width:34px;height:34px;min-height:34px;min-width:34px;padding:0;flex:none}
        .spotify .music-item-actions .button span{display:none}
        .spotify .music-item-actions .music-play{background:var(--studio-selected);color:var(--studio-text);border-color:var(--studio-blue)}
        .spotify .favorite-row.music-track-row{display:flex;flex-wrap:nowrap;gap:10px;justify-content:flex-start;padding:7px 10px}
        .spotify .music-track-row .music-artwork{width:42px;flex:none}
        .spotify .music-track-row .spotify-info{flex:1;min-width:0}
        .spotify .music-track-row .music-item-actions{flex:0 0 auto;justify-content:flex-end}
        .spotify .music-playlist-chooser{display:grid;gap:8px;padding:12px;border:1px solid var(--studio-line);border-radius:10px;background:var(--studio-field);min-width:0;grid-column:1/-1}
        .spotify .music-playlist-chooser .select{width:100%;min-height:44px;font-size:16px}
        .spotify .music-playlist-chooser .music-item-actions .button{width:auto;height:auto;min-height:40px;padding:7px 12px}
        .spotify .music-playlist-chooser .music-item-actions .button span{display:inline}
        .spotify .music-track-row .music-index{flex:none!important;min-width:23px}
        .spotify .music-detail .music-artwork{width:88px;flex:none}
        .spotify .music-detail h3{overflow-wrap:anywhere}
        .spotify .music-error{min-height:20px}
        .spotify .music-detail-actions{display:flex;flex-wrap:wrap;gap:6px;max-width:100%}
        .spotify .music-sort-row{display:flex;align-items:center;gap:10px;flex-wrap:wrap;margin:8px 0}
        .spotify .music-sort-row select{width:auto;min-width:155px;max-width:100%}
        @media(max-width:520px){.spotify .spotify-list:not(.music-rows){grid-template-columns:repeat(2,minmax(0,1fr));gap:8px}.spotify .favorite-row.music-tile{padding:8px}.spotify .music-item-actions .button{width:32px;min-width:32px}.spotify .music-track-row{gap:6px}.spotify .music-track-row .music-artwork{width:34px}.spotify .music-track-row .music-index{min-width:15px}.spotify .music-detail-info{flex:1;min-width:0}.spotify .music-detail-actions{width:100%}}
        :host([music-view]){overflow-anchor:none;scroll-behavior:auto}
        :host([music-view]:not([full])) .spotify.box{height:auto;min-height:0}:host([music-view]:not([full])) .spotify.box[data-scroll-hold]{min-height:var(--music-min-height,0px)}
        .spotify .music-player-card{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1.3fr);gap:20px;align-items:center;padding:18px;margin:18px 0;background:linear-gradient(135deg,var(--studio-raised),var(--studio-card));border:1px solid var(--studio-line);border-top:3px solid var(--studio-blue);border-radius:14px}
        .spotify .music-player-identity{display:flex;gap:14px;align-items:center;min-width:0}.spotify .music-player-art{width:clamp(72px,10vw,128px);aspect-ratio:1;flex:none;border-radius:10px;background:var(--studio-field);display:grid;place-items:center;overflow:hidden}.spotify .music-player-art img{width:100%;height:100%;object-fit:contain}.spotify .music-player-art ha-icon{--mdc-icon-size:38px;color:var(--studio-blue)}.spotify .music-player-info{min-width:0;overflow-wrap:anywhere}.spotify .music-player-info h3{margin:4px 0;font-size:clamp(18px,2.1vw,25px);line-height:1.2}.spotify .music-player-label{font-size:11px;font-weight:700;color:var(--studio-blue);text-transform:uppercase;letter-spacing:.07em}.spotify .music-player-info .muted{margin:3px 0}
        .spotify .music-player-actions{display:grid;gap:12px;min-width:0}.spotify .music-transport{display:flex;gap:7px;flex-wrap:wrap;align-items:center}.spotify .music-seek,.spotify .music-volume{display:grid;grid-template-columns:auto minmax(0,1fr) auto;gap:10px;align-items:center;font-variant-numeric:tabular-nums}.spotify .music-seek input,.spotify .music-volume input{width:100%;min-width:0;accent-color:var(--studio-blue)}.spotify .music-player-card .notice:empty{display:none}.spotify .music-transport .button[aria-pressed="true"],.spotify .music-transport .button[aria-pressed="mixed"]{border-color:var(--studio-blue);background:var(--studio-selected);color:var(--studio-text);font-weight:700}.spotify .music-speaker-picker .select{width:100%;margin:4px 0}.spotify .music-speaker-picker details{margin:4px 0}.spotify .music-speaker-picker .speaker-option{margin:4px 0}
        @media(max-width:850px){.spotify .music-player-card{grid-template-columns:1fr;padding:12px;gap:12px}.spotify .music-transport .button{flex:1 1 auto}.spotify .music-player-art{width:84px}}
        :host([music-view][full]) .spotify.box{width:100%;max-width:1400px;min-height:calc(100dvh - 76px);margin:0 auto;padding:clamp(16px,4vw,48px);display:grid;align-content:center;background:transparent;border:0;box-shadow:none}
        :host([music-view][full]) .spotify>*:not(.music-player-card),:host([music-view][full]) .music-player-actions{display:none!important}
        :host([music-view][full]) .spotify .music-player-card{display:block;margin:0;padding:0;background:transparent;border:0;box-shadow:none}
        :host([music-view][full]) .spotify .music-player-identity{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1fr);gap:clamp(18px,4vw,55px);align-items:center}
        :host([music-view][full]) .spotify .music-player-art{width:min(100%,67dvh);justify-self:center;max-width:none;aspect-ratio:1;background:transparent}
        :host([music-view][full]) .spotify .music-player-art ha-icon{--mdc-icon-size:clamp(75px,15vw,180px)}
        :host([music-view][full]) .spotify .music-player-info h3{font-size:clamp(30px,5vw,68px)}
        :host([music-view][full]) .spotify .music-player-info .muted{font-size:clamp(18px,2.4vw,34px)}
        :host([music-view][full]) .spotify .music-player-label{font-size:clamp(11px,1.3vw,17px)}
        @media(max-width:650px){:host([music-view][full]) .spotify .music-player-identity{grid-template-columns:1fr;text-align:center;gap:16px}:host([music-view][full]) .spotify .music-player-art{width:min(100%,42dvh)}}

        .multiroom{max-width:1460px;margin:auto;padding:14px 20px;box-sizing:border-box}
        .multiroom[hidden],.page-nav .button[hidden]{display:none!important}
        .multi-heading,.multi-name,.multi-status,.multi-current,.multi-manage-row,.multi-group{display:flex;align-items:center;gap:10px;min-width:0}
        .multi-heading{justify-content:space-between;margin-bottom:12px;flex-wrap:wrap}
        .multi-heading h2{margin:0}.multi-name{flex:1;overflow-wrap:anywhere}
        .multi-grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,290px),1fr));gap:12px;align-items:start}
        .route-link{margin-top:7px;max-width:100%;text-align:left;white-space:normal}
        .route-link[hidden]{display:none!important}.multi-routes{margin-bottom:14px}
        .multi-route-grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,290px),1fr));gap:12px;margin-top:12px;align-items:start}
        .multi-route{border:1px solid var(--studio-line);border-radius:10px;padding:12px;min-width:0;display:grid;gap:8px}
        .multi-route .select{width:100%;min-height:44px;font-size:16px}
        .multi-route .speaker-option{min-height:36px;margin:0}
        .multi-route .speaker-choices{margin:0;max-height:240px}
        .multi-route[hidden]{display:none!important}.multi-route-grid{grid-template-columns:1fr;margin-top:8px}.multi-route{border:0;padding:0;gap:8px}
        .multi-route-head{margin-bottom:6px}.multi-source-tabs{display:flex;gap:6px}.multi-source-tabs .button{min-height:44px;min-width:100px}
        .multi-route-choices{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,180px),1fr));gap:7px;margin:4px 0}
        .multi-route-choices>.speaker-option,.multi-route-primary{display:flex;align-items:center;gap:9px;min-height:48px;padding:8px 10px;border:1px solid var(--studio-line);border-radius:8px;box-sizing:border-box;overflow-wrap:anywhere}
        .multi-route-choices>.speaker-option{cursor:pointer}.multi-route-choices>.speaker-option:has(input:checked),.multi-route-primary{border-color:var(--studio-blue);background:var(--studio-selected,transparent)}
        .multi-route-primary{flex-wrap:wrap;cursor:pointer}.multi-route-primary ha-icon{color:var(--studio-blue)}.multi-route-primary>.muted{margin-left:auto;font-size:12px}
        .multi-route-summary{font-size:14px}.multi-sync-note{font-size:12px}.multi-disclosure>summary{cursor:pointer;padding:9px 0;min-height:44px;box-sizing:border-box}.multi-disclosure[open]>summary{margin-bottom:7px}
        .multi-route-options .speaker-option{margin-top:5px}.multi-route-options .muted{margin-top:5px}.multi-speaker-title{margin:14px 0 10px}
        .multi-grid{margin-bottom:12px}.multi-card .multi-heading{margin-bottom:5px}.multi-card .multi-current{min-height:28px;margin:5px 0 8px}.multi-card .multi-status{margin-bottom:5px}
        .multi-card .multi-actions{margin:4px 0}.multi-card .multi-disclosure{border-top:1px solid var(--studio-line);margin-top:8px}.multi-card .multi-disclosure .multi-station{margin:5px 0}
        @media(max-width:600px){.multi-source-tabs{width:100%}.multi-source-tabs .button{flex:1}.multi-route-choices{grid-template-columns:1fr}.multi-route-primary>.muted{margin-left:auto}}
        .multi-toolbar,.multi-settings{margin-bottom:12px}.multi-toolbar .multi-station{max-width:440px}
        .multi-actions{display:flex;flex-wrap:wrap;gap:6px;margin:9px 0}
        .multi-actions .button{min-height:40px;flex:1;justify-content:center}
        .multi-card.multi-active{border-top:3px solid var(--studio-blue)}
        .multi-group-card{grid-column:1/-1;border-top:3px solid var(--studio-blue);min-width:0}
        .multi-group-card .multi-card{border:0;border-top:1px solid var(--studio-line);border-radius:0;padding:12px 0;background:none;box-shadow:none}
        .multi-group-card .multi-card .multi-current{display:none}
        .multi-group-card .multi-card .multi-current .logo{width:30px;height:30px}
        .multi-group-card .multi-card .multi-heading{margin:0}
        .multi-group-card .multi-card>.button{min-height:44px}
        .multi-group-card>.multi-volume,.multi-group-card>.multi-actions{margin-top:8px}
        .multi-members{border:1px solid var(--studio-line);border-radius:10px;margin:12px 0;overflow:hidden}
        .multi-member{display:grid;grid-template-columns:minmax(110px,1fr) minmax(180px,1.3fr) minmax(0,auto);align-items:center;gap:12px;padding:8px 12px;min-width:0}
        .multi-member+.multi-member{border-top:1px solid var(--studio-line)}
        .multi-member-name{display:flex;align-items:center;gap:7px;flex-wrap:wrap;min-width:0;overflow-wrap:anywhere}
        .multi-member-name .muted{font-size:12px}
        .multi-member-actions{display:flex;gap:6px;flex-wrap:wrap}
        .multi-member-actions .button{min-height:44px}
        .multi-join-section{display:grid;gap:8px;margin:12px 0}
        .multi-add-speaker{display:flex;gap:8px;flex-wrap:wrap}
        .multi-add-speaker .button{min-height:44px;max-width:100%;white-space:normal;overflow-wrap:anywhere}
        .multi-group-card>.multi-disclosure{border-top:1px solid var(--studio-line)}
        .multi-member .volume-stepper .button{flex:0 1 54px}
        .multi-group-card>.multi-volume .volume-stepper .button{flex:0 1 74px}
        @media(max-width:850px){.multi-member{grid-template-columns:minmax(0,1fr);gap:4px;padding:10px}.multi-member .multi-volume{min-width:0}.multi-member-actions .button{flex:1}.multi-add-speaker .button{flex:1}}
        .multi-destinations{margin-bottom:12px}
        .multi-destinations .multi-routes{padding:0;border:0;box-shadow:none;background:none;margin:0}
        .multi-grid>.multi-section{grid-column:1/-1;margin:8px 0 0}
        .multi-group-name{display:flex;gap:10px;align-items:center;min-width:0}
        .multi-group-name .logo{width:50px;height:50px;border-radius:8px}
        .multi-group-name .multi-info{min-width:0}

        .multi-status{font-size:12px;flex-wrap:wrap;margin-bottom:10px}
        .multi-dot{width:9px;height:9px;background:var(--studio-muted);border-radius:50%;flex:none}
        .multi-dot.on{background:#45c783}
        .multi-current{min-height:46px;margin:7px 0 12px}.multi-current .logo{width:42px;height:42px;border-radius:8px;flex:none}
        .multi-info{display:flex;flex-direction:column;gap:3px;overflow-wrap:anywhere}
        .multi-station,.multi-group .select{min-height:44px;width:100%;font-size:16px}
        .multi-volume{display:flex;gap:8px;align-items:center;min-height:44px}.multi-volume input{flex:1;min-width:0}
        .volume-stepper{display:flex;flex:1;min-width:0;gap:6px;justify-content:center;align-items:center}
        :host .volume-stepper .button,:host([embedded][view="playback"]) .volume-stepper .button{flex:1;min-width:44px;min-height:44px;padding:4px 8px;justify-content:center;font-size:22px;line-height:1;touch-action:manipulation}
        .volume-stepper .button:disabled{opacity:.45}
        .multi-volume>span:last-child{min-width:40px;text-align:right}
        .multi-manage-row{padding:5px 0;border-bottom:1px solid var(--studio-line)}.multi-manage-row>span{flex:1}
        .multi-manage-row .button{min-width:40px;min-height:40px}.multiroom input[type=checkbox]{width:20px;height:20px;flex:none;accent-color:var(--studio-blue)}
        .multi-group{margin:7px 0}.multi-group .select{flex:1;min-width:0}
        .multi-settings summary{cursor:pointer;min-height:32px}
        @media(max-width:850px){.multiroom{padding:10px 12px}.multi-grid{grid-template-columns:1fr}.multi-actions .button{min-height:44px}.page-nav .button{font-size:12px;padding:8px 5px;gap:4px;white-space:nowrap}.page-nav .button ha-icon{--mdc-icon-size:16px}}
        .page-nav[hidden],.spotify[hidden],.wrap[hidden]{display:none!important}
        @media(max-width:850px){.spotify.box{width:calc(100% - 24px);margin:12px;padding:14px}.page-nav{padding:8px 12px 0}.page-nav .button{flex:1;min-width:0}.spotify .spotify-head .select{min-width:0;width:100%}}
        .holiday-greeting[hidden]{display:none}
        :host([compact-music]) .spotify> :not(.music-player-card){display:none!important}
        .bottom-player{position:sticky;bottom:0;z-index:4;display:flex;align-items:center;gap:8px;padding:8px 14px;background:var(--studio-card);border-top:1px solid var(--studio-line);box-shadow:0 -4px 12px var(--studio-shadow)}
        .bottom-player[hidden]{display:none}.bottom-player strong{flex:1;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.bottom-player .button{min-height:44px}
        .queue-panel,.recent-music{display:grid;gap:8px;margin:12px 0;padding:12px;border:1px solid var(--studio-line);border-radius:12px}.queue-row{display:flex;align-items:center;gap:6px;flex-wrap:wrap}.queue-row strong{flex:1;min-width:100px;overflow-wrap:anywhere}.queue-row .button{min-height:40px}
        .multi-presets,.playlist-tools{display:flex;align-items:center;flex-wrap:wrap;gap:8px}.multi-presets input,.playlist-tools input{min-height:44px;min-width:0;flex:1}.multi-compact .multi-grid{grid-template-columns:repeat(auto-fit,minmax(240px,1fr))}.multi-compact .multi-card{padding:10px}.multi-compact .multi-current{margin:4px 0;min-height:34px}
        @media(max-width:580px){.bottom-player .button span{display:none}.multi-compact .multi-grid{grid-template-columns:1fr}.queue-row .button{min-width:44px;min-height:44px}.playlist-tools .button{min-height:44px}}

        .kofi-icon,.kofi-button{display:inline-flex;align-items:center;justify-content:center;flex:none;text-decoration:none;border:1px solid #ff9a9366;border-radius:8px;line-height:1.2}
        .kofi-icon{width:38px;height:38px;color:#ff9a93;background:var(--studio-field)}
        .kofi-icon:hover{background:#ff655e22;border-color:#ff9a93}
        :host([data-theme="day"]) .kofi-icon{color:#a12724;border-color:#a1272466}
        .kofi-button{gap:7px;min-height:38px;padding:8px 14px;background:#ff655e;color:#171c22;font-size:13px;font-weight:750}
        .kofi-button:hover{background:#ff8984}
        .kofi-icon:focus-visible,.kofi-button:focus-visible{outline:2px solid var(--studio-text);outline-offset:3px}
        .kofi-icon ha-icon,.kofi-button ha-icon{--mdc-icon-size:18px}
        .kofi-footer{display:flex;justify-content:center;padding:8px 18px 20px}
        .kofi-icon[hidden],.kofi-footer[hidden],:host([full]) .kofi-icon,:host([full]) .kofi-footer,:host([embedded]) .kofi-footer,:host([embedded]) .kofi-icon,:host([mini]) .kofi-footer,:host([mini]) .kofi-icon{display:none!important}
        @media(max-width:580px){.kofi-icon{width:40px;height:40px}}
        @media(max-width:360px){.kofi-icon{display:none!important}}
        @media(prefers-reduced-motion:reduce){:host([data-holiday-motion]) .holiday-particle{animation:none!important;top:var(--y)!important}}
        @media(max-width:850px){.holiday-particle:nth-child(even){display:none}.holiday-greeting{font-size:10px}}
        @media(max-width:580px){.holiday-greeting{font-size:9px;white-space:normal}}
      `;
      const bar=this._bar=make("header","bar"),heading=make("h1");this._versionLabel=make("span","version");
      heading.append(make("span","","NL Radio"),this._versionLabel);this._renderVersion();this._holidayGreeting=make("span","holiday-greeting");this._holidayGreeting.hidden=true;heading.append(this._holidayGreeting);const brand=make("span","bar-brand"),hat=make("span","holiday-hat");hat.setAttribute("aria-hidden","true");hat.append(make("span"));brand.append(image(BRAND_IMAGE,"",""),hat);
      const particles=make("span","holiday-particles");particles.setAttribute("aria-hidden","true");
      for(let i=0;i<16;i++){const p=make("span","holiday-particle");const duration=4.8+(i%5)*.8;p.style.setProperty("--x",`${3+i*6.1+(i%3)*.65}%`);p.style.setProperty("--y",`${12+(i*29)%65}%`);p.style.setProperty("--size",`${8+(i*5)%7}px`);p.style.setProperty("--duration",`${duration}s`);p.style.setProperty("--delay",`-${(i*.83)%duration}s`);p.style.setProperty("--drift",`${(i%2?1:-1)*(8+i%4*5)}px`);particles.append(p);}
      bar.append(particles,brand,heading);this._count=make("span","sub");this._settingsButton=this._button("",()=>{this._settings.hidden=!this._settings.hidden;this._renderSettings();this._applyLayout();},"mdi:tune");this._fullButton=this._button("",()=>{this._toggleFull();},"mdi:fullscreen");this._stationToggle=this._button("",()=>{this._mobileFinder=!this._mobileFinder;if(this._mobileFinder)this._revealPending=true;this._applyLayout();if(!this._mobileFinder)this._search.blur?.();},"mdi:radio");this._stationToggle.classList.add("station-toggle");this._miniButton=this._button("",()=>{if(this._musicPage){this._compactMusic=!this._compactMusic;}else this._mini=!this._mini;this._settings.hidden=true;this._applyLayout();},"mdi:picture-in-picture-bottom-right");this._kofiIcon=this._supportLink(true);bar.append(this._count,this._stationToggle,this._settingsButton,this._miniButton,this._fullButton,this._kofiIcon);this._settings=make("section","box settings");this._settings.hidden=true;
      const wrap=this._wrap=make("div","wrap"),finder=this._finder=make("aside","box finder"), filters=make("div","filters");
      this._search=make("input","search");this._search.type="search";this._search.addEventListener("input",()=>{this._query=this._search.value;this._resetStationResults();});
      this._all=this._button("",()=>this._setFavoritesFilter(false));this._favorites=this._button("",()=>this._setFavoritesFilter(true),"mdi:star");
      filters.append(this._all,this._favorites);this._brandSelect=make("select","select brand-filter");this._brandSelect.addEventListener("change",()=>{this._brand=this._brandSelect.value;this._resetStationResults();});this._matchCount=make("div","muted match-count");this._list=make("div","station-list");this._selection=make("button","selected-station");this._selection.type="button";this._selection.addEventListener("click",()=>this._showSelectedStation());this._quick=make("details","quick-stations");this._quick.hidden=true;finder.append(this._selection,this._search,filters,this._brandSelect,this._quick,this._matchCount,this._list);
      const main=this._main=make("main","main");this._hero=make("section","box hero");
      const controls=this._controls=make("section","box player-box"),cg=this._controlGrid=make("div","controlgrid"),pbox=this._playerBox=make("div"),vbox=make("div");this._playerLabel=make("label","muted");this._player=make("select","select");this._player.id="nlradio-player";this._playerLabel.htmlFor=this._player.id;this._player.addEventListener("change",()=>{this._prefs.player=this._player.value;this._prefs.extraPlayers=this._prefs.player?extraPlayers(this._prefs.extraPlayers,this._prefs.player):[];this._save(["player","extraPlayers"]);this._render();});pbox.append(this._playerLabel,this._player);
      this._cardPicker=make("section","card-picker");this._cardPicker.hidden=true;
      const stationLabel=make("label","muted"),selection=make("div","card-station-row");
      this._cardStationLabel=make("span");this._cardStation=make("select","select");this._cardStation.id="nlradio-card-station";stationLabel.htmlFor=this._cardStation.id;stationLabel.append(this._cardStationLabel);
      this._cardSearch=make("input","card-search");this._cardSearch.type="text";this._cardSearch.inputMode="search";this._cardSearch.setAttribute("role","searchbox");this._cardSearch.addEventListener("input",()=>this._renderCardPicker());
      this._cardStation.addEventListener("change",()=>{const key=this._cardStation.value;if(key)return this._chooseCardStation(key);this._cardStation.value=this._prefs.station||"";});
      this._cardFavorite=this._button("★",()=>this._toggleCardFavorite());this._cardFavorite.classList.add("card-favorite");
      selection.append(this._cardStation,this._cardFavorite);this._cardFavoriteLabel=make("div","muted");this._cardFavorites=make("div","card-favorites");
      this._cardPicker.append(stationLabel,this._cardSearch,selection,this._cardFavoriteLabel,this._cardFavorites);
      this._speakerPicker=make("details","speaker-picker");this._speakerSummary=make("summary");this._speakerChoices=make("div","speaker-choices");this._speakerPicker.append(this._speakerSummary,this._speakerChoices);pbox.append(this._speakerPicker);this._radioRouteLink=this._button("",()=>this._openMultiDestinations("radio"),"mdi:speaker-multiple");this._radioRouteLink.classList.add("route-link");pbox.append(this._radioRouteLink);
      this._speakerVolumes=make("details","speaker-volumes");this._speakerVolumeSummary=make("summary");this._speakerVolumeRows=make("div");this._speakerVolumes.append(this._speakerVolumeSummary,this._speakerVolumeRows);
      this._volumeLabel=make("label","muted");this._volume=make("input");this._volume.type="range";this._volume.min="0";this._volume.max="100";this._volume.id="nlradio-volume";this._volumeLabel.htmlFor=this._volume.id;this._volume.addEventListener("change",()=>this._call("media_player","volume_set",{volume_level:Number(this._volume.value)/100}));volumeWheel(this._volume,percent=>this._call("media_player","volume_set",{volume_level:percent/100}),()=>this._prefs.volumeWheel===true);this._volumeValue=make("span","muted");const volrow=make("div","volrow");volrow.append(this._volume,this._buildVolumeButtons(this._volume,percent=>this._stepVolume(this._selectedPlayers(),percent,"radio")),this._volumeValue);vbox.append(this._volumeLabel,volrow,this._speakerVolumes);cg.append(pbox,vbox);
      const buttons=this._transportButtons=make("div","controls");this._play=this._button("",()=>this._call("nl_radio","play_station",{station:this._prefs.station}),"mdi:play");this._play.classList.add("primary");this._pause=this._button("",()=>this._call("media_player",this._allPaused()?"media_play":"media_pause"),"mdi:pause");this._stop=this._button("",()=>this._call("media_player","media_stop"),"mdi:stop");this._mute=this._button("",()=>this._call("media_player","volume_mute",{is_volume_muted:!this._allMuted()}),"mdi:volume-off");buttons.append(this._play,this._pause,this._stop,this._mute);this._status=make("div","muted status-line");this._error=make("div","notice");this._error.setAttribute("role","status");this._controlTitle=make("h2","section-title");this._playingStation=this._button("",()=>{const station=this._activeStation();if(station){this._prefs.station=station.key;this._day="";this._save(["station"]);this._render();}},"mdi:radio-tower");this._playingStation.classList.add("playing-station");controls.append(this._controlTitle,this._cardPicker,cg,buttons,this._status,this._playingStation,this._error);
      this._timer=make("div","timer");this._timerLabel=make("label","muted");this._timerInput=make("input");this._timerInput.type="number";this._timerInput.min="1";this._timerInput.max="180";this._timerInput.value="30";this._timerInput.id="nlradio-timer";this._timerLabel.htmlFor=this._timerInput.id;
      this._timerStart=this._button("",()=>{const min=Number(this._timerInput.value);if(Number.isInteger(min)&&min>=1&&min<=180)this._call("nl_radio","sleep_timer",{minutes:min});});this._timerCancel=this._button("",()=>this._call("nl_radio","cancel_sleep_timer"));this._timerStatus=make("div","muted");this._timer.append(this._timerLabel,this._timerInput,this._timerStart,this._timerCancel,this._timerStatus);this._timerDetails=make("details","timer-details");this._timerSummary=make("summary","muted");this._timerDetails.append(this._timerSummary,this._timer);controls.append(this._timerDetails);
      this._schedule=make("section","box");this._history=make("section","box");this._tracks=make("section","box");this._statistics=make("section","box");this._diagnostics=make("section","box");this._sonos=make("section","box sonos");this._spotify=make("section","box spotify");this._sections={hero:this._hero,controls,schedule:this._schedule,history:this._history,tracks:this._tracks,statistics:this._statistics,diagnostics:this._diagnostics,sonos:this._sonos};this._detailTabs=make("nav","detail-tabs");this._tabButtons={};for(const key of detailKeys){const b=this._button("",()=>{this._detail=key;this._renderSpotify();this._applyLayout();},detailIcons[key]);this._tabButtons[key]=b;this._detailTabs.append(b);this._sections[key].classList.add("detail-pane");}this._editTabs=this._button("",()=>{this._settingsTab="tabs";this._settings.hidden=false;this._renderSettings();this._applyLayout();this.scrollTop=0;},"mdi:playlist-edit");this._editTabs.classList.add("edit-tabs");this._detailTabs.append(this._editTabs);main.append(this._hero,controls,this._detailTabs,...detailKeys.map(k=>this._sections[k]));wrap.append(finder,main);
      this._pageNav=make("nav","page-nav");this._radioPageButton=this._button("Radio",()=>this._setMusicPage(false),"mdi:radio");this._spotifyPageButton=this._button("Spotify",()=>this._setMusicPage(true),"mdi:spotify");this._multiroom=make("section","multiroom");this._multiroom.hidden=true;this._multiPageButton=this._button("Multiroom",()=>this._setPage("multiroom"),"mdi:speaker-multiple");this._pageNav.append(this._radioPageButton,this._multiPageButton,this._spotifyPageButton);
      this._appearanceSig=null;this._spotify.hidden=true;this._bottomPlayer=make("div","bottom-player");this._bottomPlayer.hidden=true;this._kofiFooter=make("footer","kofi-footer");this._kofiFooter.hidden=true;this._kofiButton=this._supportLink(false);this._kofiFooter.append(this._kofiButton);this.shadowRoot.append(style,bar,this._pageNav,this._settings,wrap,this._spotify,this._multiroom,this._kofiFooter,this._bottomPlayer);
      this.addEventListener("keydown",e=>{if(this._prefs.shortcuts&&e.code==="Space"&&!e.repeat&&!e.ctrlKey&&!e.metaKey&&!e.altKey&&!e.shiftKey&&!(e.composedPath?.()||[]).some(n=>["INPUT","TEXTAREA","SELECT","BUTTON","A","SUMMARY"].includes(n.tagName)||n.isContentEditable)&&!this._multiPage){e.preventDefault();this._musicPage?this._musicTransport("play"):this._call("media_player",this._selectedPlayer()?.s.state==="playing"?"media_pause":"media_play");return;}if(e.key==="Escape"&&this._full)this._leaveFull();else if(e.key==="Escape"&&this._mobileFinder){this._mobileFinder=false;this._applyLayout();this._stationToggle.focus?.();}});
    }
    _selectedPlayer(){return this._data?.players.find(p=>p.id===this._prefs.player);}
    _cardStationPickerEnabled(){return this._embed?.kind==="playback"&&!this._embed.station;}
    _allowsMulti(){return !this._embed||(this._embed.kind==="playback"&&this._embed.multiple_players===true&&!this._embed.media_player);}
    _selectionIds(preset=this._prefs){return [preset.player,...(this._allowsMulti()?extraPlayers(preset.extraPlayers,preset.player):[])].filter(validPlayer);}
    _selectedPlayers(preset=this._prefs){return this._selectionIds(preset).map(id=>this._data?.players.find(p=>p.id===id)).filter(Boolean);}
    _completeSelection(preset=this._prefs){const ids=this._selectionIds(preset);return !!preset.player&&ids.length>0&&this._selectedPlayers(preset).length===ids.length;}
    _allPaused(){const p=this._selectedPlayers();return p.length>0&&p.every(x=>x.s.state==="paused");}
    // A single optional stepper for every volume slider; keep the existing
    // service routes, busy guards and state-derived volume values.
    _buildVolumeButtons(slider,commit){
      const row=make("div","volume-stepper"),down=make("button","button","−"),up=make("button","button","+");
      for(const [button,delta] of [[down,-1],[up,1]]){
        button.type="button";button.addEventListener("click",event=>{
          event?.preventDefault();if(slider.disabled||!this._prefs.volumeButtons||button.disabled)return;
          const current=Number(slider.value);if(!Number.isFinite(current))return;
          const next=Math.max(0,Math.min(100,Math.round(current)+delta));if(next!==current){slider.value=String(next);commit(next);}
        });
      }
      row.append(down,up);slider._stepper={row,down,up};row.hidden=true;return row;
    }
    _syncVolumeButtons(slider){
      const stepper=slider?._stepper;if(!stepper)return;
      const enabled=this._prefs.volumeButtons===true,level=Number(slider.value),t=this._t;
      if(slider.hidden!==enabled)slider.hidden=enabled;if(stepper.row.hidden===enabled)stepper.row.hidden=!enabled;
      for(const [button,label,bound] of [[stepper.down,t.volumeDown,level<=0],[stepper.up,t.volumeUp,level>=100]]){
        button.disabled=slider.disabled||!Number.isFinite(level)||bound;
        const name=label+(slider.getAttribute("aria-label")?" · "+slider.getAttribute("aria-label"):"");
        if(button.getAttribute("aria-label")!==name)button.setAttribute("aria-label",name);if(button.title!==name)button.title=name;
      }
    }
    _stepBusy(players){return players.some(p=>this._stepVolumeBusy?.has(p.id));}
    async _stepVolume(players,percent,source){
      if(!Number.isFinite(percent)||percent<0||percent>100||this._busy||this._groupBusy||
        (source==="spotify"&&(this._musicTransportBusy||this._musicStopBusy))||
        (source==="sonos"&&this._embed))return;
      const chosen=players.filter(p=>supported(p,4)&&Number.isFinite(p.s.attributes.volume_level));
      if(!chosen.length||this._stepBusy(chosen))return;
      this._stepVolumeBusy??=new Set();const busy=this._stepVolumeBusy,key=this._key,hass=this._hass;
      for(const p of chosen)busy.add(p.id);
      // Do not toggle a global busy flag or rebuild any card for a volume step.
      this._refreshAllVolumes();
      try{
        const results=await Promise.allSettled(chosen.map(async p=>hass.callService("media_player","volume_set",{entity_id:p.id,volume_level:percent/100})));
        if(key===this._key&&results.some(r=>r.status==="rejected")){
          if(source==="spotify"){this._musicControlError=true;this._refreshMusicPlayer();}
          else if(source==="multiroom"){this._multiMessage=this._t.partialError;this._renderMultiroom();}
          else if(source==="sonos"){this._volumeFailed=true;this._renderSonos();}
          else{this._failed=true;this._renderControls();}
        }
      }finally{for(const p of chosen)busy.delete(p.id);if(key===this._key)this._refreshAllVolumes();}
    }
    _refreshAllVolumes(){
      this._refreshRadioVolume();
      this._refreshSpeakerVolumes();
      this._refreshMusicVolume();
      this._refreshMultiVolumes();
      this._refreshSonosVolumes();
    }
    _refreshRadioVolume(){
      const chosen=this._selectedPlayers(),p=this._selectedPlayer(),multi=this._selectionIds().length>1,vols=chosen.map(x=>Math.round((x.s.attributes.volume_level??0)*100));
      if(this.shadowRoot.activeElement!==this._volume)this._volume.value=chosen.length?Math.round(vols.reduce((a,b)=>a+b,0)/vols.length):0;
      const label=p?(multi&&new Set(vols).size>1?this._t.mixedVolume:this._volume.value+"%"):"—";
      if(this._volumeValue.textContent!==label)this._volumeValue.textContent=label;
      this._volume.disabled=this._busy||this._groupBusy||this._stepBusy(chosen)||!chosen.some(x=>supported(x,4));this._syncVolumeButtons(this._volume);
    }
    _refreshSpeakerVolumes(){
      for(const p of this._selectedPlayers()){
        const v=this._speakerVolumeInputs?.get(p.id);if(!v)continue;
        if(this.shadowRoot.activeElement!==v.volume){v.volume.value=Math.round((p.s.attributes.volume_level??0)*100);const label=v.volume.value+"%";if(v.value.textContent!==label)v.value.textContent=label;}
        v.volume.disabled=this._busy||!supported(p,4)||this._stepBusy([p]);this._syncVolumeButtons(v.volume);
      }
    }
    _refreshMusicVolume(){
      const c=this._musicControls,m=this._spotifyState;if(!c||!m)return;
      const p=this._spotifyPlayers().find(x=>x.id===m.player),a=p?.s.attributes||{},selection=this._musicSelection(m);
      const volume=Number.isFinite(a.volume_level)?Math.round(Math.max(0,Math.min(1,a.volume_level))*100):null;
      c.volume.disabled=this._musicTransportBusy||this._musicStopBusy||this._stepBusy(selection.players)||!selection.players.some(x=>supported(x,4)&&Number.isFinite(x.s.attributes.volume_level));
      if(!c.volume._editing){c.volume.value=String(volume??0);const label=volume===null?"—":volume+"%";if(c.volumeValue.textContent!==label)c.volumeValue.textContent=label;}this._syncVolumeButtons(c.volume);
    }
    _allMuted(){const p=this._selectedPlayers();return p.length>0&&p.every(x=>x.s.attributes.is_volume_muted===true);}
    _currentPreset(){return {station:this._prefs.station,player:this._prefs.player,extraPlayers:this._prefs.extraPlayers,autoGroup:this._prefs.autoGroup};}
    _groupPlan(preset){
      const players=this._selectedPlayers(preset),leader=players[0],ids=players.map(p=>p.id);
      if(players.length<2)return {targets:players,join:[]};
      const eligible=p=>["sonos","music_assistant"].includes(groupPlatform(this._hass,p))&&supported(p,GROUPING)&&p.s.attributes.mass_player_type!=="group";
      const backend=groupPlatform(this._hass,leader),peers=this._data.allPlayers.filter(p=>eligible(p)&&groupPlatform(this._hass,p)===backend);
      if(!players.every(p=>eligible(p)&&groupPlatform(this._hass,p)===backend))return null;
      const groups=players.map(p=>groupOf(p,peers));
      // Require complete, known topology; never steal a speaker from another group.
      if(groups.some(g=>!g||g.some(id=>!ids.includes(id)))||groups[0][0]!==leader.id)return null;
      for(let i=1;i<players.length;i++){const g=groups[i],id=players[i].id;if(g[0]===leader.id){if(!groups[0].includes(id))return null;}else if(g.length!==1||g[0]!==id||groups[0].includes(id))return null;}
      const join=players.slice(1).filter(p=>!groups[0].includes(p.id)).map(p=>p.id);
      if(join.length&&!this._hass.services?.media_player?.join)return null;
      return {targets:[leader],join};
    }
    _transportTargets(players){
      // A transport command to the selected group coordinator already covers its selected members.
      // Keep individual volume/mute operations separate.
      const ids=new Set(players.map(p=>p.id));
      return players.filter(p=>{const backend=groupPlatform(this._hass,p);if(!["sonos","music_assistant"].includes(backend))return true;
        const peers=this._data.allPlayers.filter(x=>groupPlatform(this._hass,x)===backend),g=groupOf(p,peers);
        return !g||g[0]===p.id||!ids.has(g[0]);});
    }
    async _playSelection(preset){
      if(!this._completeSelection(preset))throw Error("Unavailable");
      const players=this._selectedPlayers(preset),plan=preset.autoGroup&&players.length>1?this._groupPlan(preset):{targets:this._transportTargets(players),join:[]};
      if(!plan)throw Error("Unsafe group");
      if(plan.join.length)await this._hass.callService("media_player","join",{entity_id:plan.targets[0].id,group_members:plan.join});
      const results=await Promise.allSettled(plan.targets.map(p=>this._hass.callService("nl_radio","play_station",{station:preset.station,media_player:p.id})));
      if(results.some(r=>r.status==="rejected"))throw Error("Playback failed");
    }
    _activeStation(){const p=this._selectedPlayer();if(p?.s.state!=="playing")return null;const key=this._data.listening.active_players?.[p.id]?.station_key;return this._data.stations.find(s=>s.key===key)||null;}
    _render(){
      if(!this._hass||!this._built)return;
      this._lang=(this._hass.language||"en").startsWith("nl")?"nl":"en";this._t=strings[this._lang];this._data=collect(this._hass.states);for(const station of this._data.stations)if(station.key.startsWith("custom_"))station.brand=this._t.customBrand;
      // Do not replace a saved station when HA is still loading or its sensors are unavailable.
      if(!this._prefs.station&&(!this._embed?.station||this._embed.kind==="stations")){
        this._prefs.station=this._data.stations[0]?.key||"";
        if(this._prefs.station&&!this._embed&&this._hass.user?.id)this._save(["station"]);
      }
      this._count.textContent=this._data.stations.length+" "+this._t.stations;this._search.placeholder=this._t.search;this._search.setAttribute("aria-label",this._t.search);
      if(this._embed?.kind==="playback"&&this._embed.hide_single_player===true&&!this._embed.media_player&&this._data.players.length===1)this._prefs.player=this._data.players[0].id;
      this._followPlaying();this._renderList();this._renderQuick();this._renderDetails();this._renderControls();this._renderExtras();this._renderSonos();this._renderSpotify();this._renderMultiroom();this._applyLayout();if(!this._settings.hidden)this._renderSettings();
    }
    _followPlaying(){
      const enabled=this._embed?this._cardStationPickerEnabled()&&this._embed.follow_playing===true:this._prefs.followRadio;
      if(!enabled){this._followSignature=null;return;}
      const playing=this._activeStation();
      const signature=JSON.stringify([this._prefs.player,playing?.key||""]);
      if(this._followSignature===signature)return;
      this._followSignature=signature;
      if(playing&&playing.key!==this._prefs.station){this._prefs.station=playing.key;this._day="";this._save(["station"]);}
    }
    _pickStation(key){
      if(!this._data.stations.some(s=>s.key===key))return;
      this._prefs.station=key;this._day="";this._mobileFinder=false;this._save(["station"]);this._render();
    }
    _presetAvailable(preset){return !!this._data.stations.find(s=>s.key===preset.station)&&this._completeSelection(preset)&&!!this._hass.services?.nl_radio?.play_station&&(!preset.autoGroup||!!this._groupPlan(preset));}
    _presetName(preset){
      const station=this._data.stations.find(s=>s.key===preset.station);
      return (station?.name||preset.station)+" · "+this._selectionIds(preset).map(id=>this._data.players.find(p=>p.id===id)?.name||id).join(" + ");
    }
    async _playPreset(preset){
      if(this._embed||this._busy||this._groupBusy||!this._presetAvailable(preset))return;
      this._busy=true;this._failed=false;this._renderControls();this._renderQuick();
      const key=this._key;
      try{
        await this._playSelection(preset);
        if(this._key===key){this._prefs.station=preset.station;this._prefs.player=preset.player;this._prefs.extraPlayers=extraPlayers(preset.extraPlayers,preset.player);this._prefs.autoGroup=preset.autoGroup===true;this._day="";this._mobileFinder=false;
          this._followSignature=JSON.stringify([preset.player,this._activeStation()?.key||""]);this._save(["station","player","extraPlayers","autoGroup"]);}
      }catch{if(this._key===key)this._failed=true;}
      finally{this._busy=false;this._render();}
    }
    _savePreset(){
      const preset=this._currentPreset();
      if(!this._presetAvailable(preset)||this._prefs.presets.length>=30)return;
      this._prefs.presets=validPresets([...this._prefs.presets,preset]);this._save(["presets"]);this._render();
    }
    _recentStations(){
      const history=Array.isArray(this._data.listening.listening_history)?this._data.listening.listening_history:[];
      return unique(history.filter(r=>r&&Number.isFinite(r.seconds)&&r.seconds>0).map(r=>r.station),validStation,100)
        .map(key=>this._data.stations.find(s=>s.key===key)).filter(Boolean).slice(0,5);
    }
    _suggestedStations(){
      const rows=this._data.listening.stations||{},scores=new Map();
      for(const s of this._data.stations){const seconds=rows[s.key]?.seconds;if(Number.isFinite(seconds)&&seconds>0)scores.set(s.brand,(scores.get(s.brand)||0)+seconds);}
      return this._data.stations.filter(s=>scores.has(s.brand)&&!(rows[s.key]?.seconds>0)&&!this._prefs.favorites.includes(s.key))
        .sort((a,b)=>scores.get(b.brand)-scores.get(a.brand)||a.order-b.order||a.name.localeCompare(b.name)).slice(0,5);
    }
    _renderQuick(){
      if(!this._quick)return;
      if(this._embed){this._quick.hidden=true;return;}
      const t=this._t,presets=this._prefs.presets,recent=this._recentStations(),suggestions=this._suggestedStations();
      this._quick.hidden=!(presets.length||recent.length||suggestions.length);
      const sig=JSON.stringify([presets.map(p=>[p,this._presetName(p),this._presetAvailable(p)]),recent.map(s=>[s.key,s.name]),suggestions.map(s=>[s.key,s.name]),this._lang,this._busy]);
      if(this._quickSig===sig)return;this._quickSig=sig;
      this._quick.replaceChildren(make("summary","",t.quick));
      if(presets.length){this._quick.append(make("h3","",t.presets));for(const p of presets){const b=this._button(this._presetName(p),()=>this._playPreset(p),"mdi:play");b.disabled=this._busy||!this._presetAvailable(p);if(!this._presetAvailable(p))b.title=t.presetUnavailable;this._quick.append(b);}}
      for(const [label,stations] of [[t.recentStations,recent],[t.suggestions,suggestions]])if(stations.length){this._quick.append(make("h3","",label));for(const s of stations)this._quick.append(this._button(s.name,()=>this._pickStation(s.key),"mdi:radio"));}
    }
    _moveFavorite(key,step){
      const f=[...this._prefs.favorites],i=f.indexOf(key),j=i+step;
      if(i<0||j<0||j>=f.length)return;[f[i],f[j]]=[f[j],f[i]];
      this._prefs.favorites=f;this._prefs.favoriteOrder=true;this._save(["favorites","favoriteOrder"]);this._render();
    }
    _exportPreferences(){
      const prefs=cleanPrefs(this._prefs),doc={format:"nl-radio-preferences",version:1,prefs:Object.fromEntries(backupFields.map(k=>[k,prefs[k]]))};
      const data=JSON.stringify(doc,null,2);this._downloadFile(data,"nl-radio-preferences.json","application/json");
    }
    _parsePreferences(raw){
      if(typeof raw!=="string"||raw.length>524288)throw Error("Invalid size");
      const doc=JSON.parse(raw),p=doc?.prefs;
      if(doc?.format!=="nl-radio-preferences"||doc.version!==1||!p||typeof p!=="object"||Array.isArray(p))throw Error("Invalid file");
      for(const k of backupFields)if(!Object.hasOwn(p,k))throw Error("Incomplete file");
      for(const k of ["favorites","tracks","order","hidden","wide","presets"])if(!Array.isArray(p[k]))throw Error("Invalid array");
      for(const k of ["followRadio","stationColors","favoriteOrder"])if(typeof p[k]!=="boolean")throw Error("Invalid option");
      if(!p.appearance||!["day","night","system"].includes(p.appearance.mode)||!["background","primary","secondary"].every(k=>colorHex(p.appearance[k],"")))throw Error("Invalid colors");
      if(!p.presets.every(r=>r&&validStation(r.station)&&validPlayer(r.player)&&(!Object.hasOwn(r,"extraPlayers")||Array.isArray(r.extraPlayers)&&r.extraPlayers.length<=20&&r.extraPlayers.every(validPlayer))&&(!Object.hasOwn(r,"autoGroup")||typeof r.autoGroup==="boolean"))||p.presets.length>30||!p.favorites.every(validStation)||!p.tracks.every(r=>r&&typeof r.title==="string"&&typeof r.artist==="string")||p.tracks.length>200)throw Error("Invalid entries");
      const sanitized=cleanPrefs(p);return Object.fromEntries(backupFields.map(k=>[k,sanitized[k]]));
    }
    async _readImport(file){
      if(!file)return;const key=this._key,token={};this._importToken=token;this._importPending=null;
      try{if(file.size>524288)throw Error("Invalid size");const prefs=this._parsePreferences(await file.text());if(this._key!==key||this._importToken!==token)return;this._importPending=prefs;this._importMessage="importReady";}
      catch{if(this._key!==key||this._importToken!==token)return;this._importMessage="importFailed";}
      this._layoutSig=null;this._renderSettings();
    }
    _applyImport(){
      if(!this._importPending)return;
      Object.assign(this._prefs,this._importPending);this._importPending=null;this._importMessage="importDone";this._followSignature=null;
      this._save(backupFields);this._render();
    }
    _radioSettings(){
      const t=this._t,section=make("section","radio-settings");
      for(const [key,label] of [["followRadio",t.followRadio],["stationColors",t.stationColors],["favoriteOrder",t.favoriteOrder]]){
        const row=make("label","settings-row"),input=make("input");input.type="checkbox";input.checked=this._prefs[key];input.setAttribute("aria-label",label);input.onchange=()=>{this._prefs[key]=input.checked;this._save([key]);if(key==="followRadio")this._followSignature=null;this._render();};row.append(make("span","",label),input);section.append(row);
      }
      section.append(make("p","muted",t.followHelp),make("h3","layout-heading",t.presets));
      const save=this._button(t.savePreset,()=>this._savePreset(),"mdi:content-save-outline");save.disabled=!this._presetAvailable(this._currentPreset())||this._prefs.presets.length>=30||this._prefs.presets.some(p=>presetKey(p)===presetKey(this._currentPreset()));section.append(save);
      for(const p of this._prefs.presets){const row=make("div","settings-row"),remove=this._button("×",()=>{this._prefs.presets=this._prefs.presets.filter(x=>presetKey(x)!==presetKey(p));this._save(["presets"]);this._render();});remove.setAttribute("aria-label",t.removePreset+": "+this._presetName(p));row.append(make("span","",this._presetName(p)),remove);section.append(row);}
      if(this._prefs.favorites.length){section.append(make("h3","layout-heading",t.favoriteOrder));for(const [i,key] of this._prefs.favorites.entries()){const row=make("div","settings-row"),name=this._data.stations.find(s=>s.key===key)?.name||key;row.append(make("span","",name));for(const [step,label,ico] of [[-1,t.up,"mdi:chevron-up"],[1,t.down,"mdi:chevron-down"]]){const b=this._button("",()=>this._moveFavorite(key,step),ico);b.setAttribute("aria-label",label+": "+name);b.disabled=i+step<0||i+step>=this._prefs.favorites.length;row.append(b);}section.append(row);}}
      section.append(make("h3","layout-heading",t.backup),make("p","muted",t.backupHelp),this._button(t.exportPrefs,()=>this._exportPreferences(),"mdi:download"));
      const input=make("input");input.type="file";input.accept=".json,application/json";input.setAttribute("aria-label",t.importPrefs);input.onchange=()=>this._readImport(input.files?.[0]);const importLabel=make("label","settings-row");importLabel.append(make("span","",t.importPrefs),input);section.append(importLabel);
      if(this._importMessage){const status=make("p","muted",t[this._importMessage]);status.setAttribute("role","status");section.append(status);}
      if(this._importPending)section.append(this._button(t.importApply,()=>this._applyImport(),"mdi:check"),this._button(t.importCancel,()=>{this._importPending=null;this._importMessage=null;this._renderSettings();}));
      return section;
    }
    _renderList(){
      const t=this._t, q=searchable(this._query.trim()), f=this._prefs.favorites;
      const selected=this._data.stations.find(s=>s.key===this._prefs.station),playing=this._activeStation()?.key;
      if(this._listedStation!==this._prefs.station){this._listedStation=this._prefs.station;this._revealPending=true;}
      this._selection.hidden=!!this._embed||!this._prefs.station;
      const name=selected?.name||t.stationUnavailable;
      const selectionSig=JSON.stringify([selected,name,this._lang]);
      if(this._selectionSig!==selectionSig){this._selectionSig=selectionSig;const info=make("span","selected-station-info");
        info.append(make("span","selected-station-label",t.selectedStation),make("strong","selected-station-name",name));
        const arrow=icon("mdi:crosshairs-gps");arrow.setAttribute("aria-hidden","true");this._selection.replaceChildren(image(selected?.logo,"logo",""),info,arrow);}
      this._selection.disabled=!selected;this._selection.setAttribute("aria-label",t.showSelected+": "+name);this._selection.title=t.showSelected;
      const brands=[...new Set(this._data.stations.map(s=>s.brand))];if(!brands.includes(this._brand))this._brand="";
      const brandSig=JSON.stringify([brands,this._lang]);if(brandSig!==this._brandSig){this._brandSig=brandSig;this._brandSelect.replaceChildren(new Option(t.allBrands,""));for(const b of brands)this._brandSelect.append(new Option(b==="Regionaal"?t.regional:b,b));}
      this._brandSelect.value=this._brand;this._brandSelect.setAttribute("aria-label",t.brandFilter);
      this._all.textContent=t.all;this._favorites.textContent=t.favorites;
      this._all.setAttribute("aria-pressed",String(!this._filter));this._favorites.setAttribute("aria-pressed",String(this._filter));
      let rows=this._data.stations.filter(s=>(!this._filter||f.includes(s.key))&&(!this._brand||s.brand===this._brand)&&(!q||searchable(s.name+" "+s.brand).includes(q)));
      if(this._filter&&this._prefs.favoriteOrder)rows.sort((a,b)=>f.indexOf(a.key)-f.indexOf(b.key));
      this._matchCount.textContent=rows.length+" / "+this._data.stations.length+" "+t.matches;const sig=JSON.stringify([rows,this._filter,this._prefs.station,f,this._lang,playing,this._prefs.favoriteOrder]);if(sig===this._listSig)return;this._listSig=sig;
      const priorScroll=this._list.scrollTop;
      this._list.replaceChildren();this._selectedRow=null;let group=null;
      for(const s of rows){if(!(this._filter&&this._prefs.favoriteOrder)&&group!==s.brand){group=s.brand;this._list.append(make("div","group",group==="Regionaal"?t.regional:group));}
        const row=make("div","station"+(this._prefs.station===s.key?" selected":""));const pick=make("button","stationpick");pick.type="button";pick.setAttribute("aria-pressed",String(this._prefs.station===s.key));pick.append(image(s.logo,"logo",""),make("span","",s.name));pick.onclick=()=>{this._prefs.station=s.key;this._day="";const wasOpen=this._mobileFinder;this._mobileFinder=false;this._save(["station"]);this._render();if(wasOpen){this._search.blur?.();this._stationToggle.focus?.({preventScroll:true});}};
        const star=make("button","star"+(f.includes(s.key)?" on":""),f.includes(s.key)?"★":"☆");star.type="button";star.title=t.star+" · "+s.name;star.setAttribute("aria-label",star.title);star.setAttribute("aria-pressed",String(f.includes(s.key)));star.onclick=()=>{this._prefs.favorites=f.includes(s.key)?f.filter(x=>x!==s.key):[...f,s.key];this._save(["favorites"]);this._renderList();this._renderQuick();};
        row.append(pick);
        if(playing===s.key){const badge=icon("mdi:volume-high");badge.classList.add("live-badge");badge.setAttribute("aria-label",t.playingBadge);badge.title=t.playingBadge;row.append(badge);}
        if(this._prefs.station===s.key){this._selectedRow=row;const check=icon("mdi:check-circle");check.classList.add("selection-check");check.setAttribute("aria-hidden","true");row.append(check);}
        row.append(star);this._list.append(row);
      }
      if(!rows.length)this._list.append(make("div","empty",t.empty));
      if(Number.isFinite(priorScroll))this._list.scrollTop=priorScroll;
      this._revealSelected();
    }
    _resetStationResults(){
      this._revealPending=false;this._list.scrollTop=0;this._renderList();
    }
    _setFavoritesFilter(enabled){
      this._filter=enabled;
      if(!this._embed){this._prefs.favoritesOnly=enabled;this._save(["favoritesOnly"]);}
      this._resetStationResults();
    }
    _showSelectedStation(){
      if(!this._data.stations.some(s=>s.key===this._prefs.station))return;
      // Only clear filters when the user explicitly asks to locate a hidden selection.
      if(!this._selectedRow){this._query="";this._search.value="";this._brand="";this._setFavoritesFilter(false);}
      this._revealPending=true;this._renderList();this._revealSelected();
      this._selectedRow?.querySelector("button")?.focus?.({preventScroll:true});
    }
    _revealSelected(){
      if(!this._revealPending||this._embed||!this._selectedRow||!this._list?.clientHeight)return;
      const bounds=this._list.getBoundingClientRect(),row=this._selectedRow.getBoundingClientRect();
      // Scroll the list only; never move the page or override manual scrolling on polling.
      if(row.top<bounds.top||row.bottom>bounds.bottom)
        this._list.scrollTop+=row.top-bounds.top-(this._list.clientHeight-row.height)/2;
      this._revealPending=false;
    }
    _renderDetails(){
      const s=this._data.stations.find(x=>x.key===this._prefs.station),t=this._t,key=s?.key;
      const nowState=this._data.now.get(key),source=attrs(nowState),player=this._selectedPlayer(),active=this._data.listening.active_players?.[player?.id];
      const a=s?.metadata===false&&!source.artist&&!source.title&&active?.station_key===key&&active.player_title&&active.player_artist?{artist:active.player_artist,title:active.player_title}:source,p=this._data.schedule.get(key)?.state!=="unavailable"?(this._data.schedule.get(key)?.attributes||{}):{},h=attrs(this._data.history.get(key)),c=attrs(this._data.covers.get(key));
      const imageState=this._data.covers.get(key), imagePath=a.artist&&a.title&&a.artwork_key&&a.artwork_key===c.artwork_key?safeImage(c.entity_picture):"";
      const trackArt=a.artist&&a.title?safeImage(a.album_art):"";
      const hasArt=Boolean(imagePath||trackArt);const art=(imagePath?imagePath+(imagePath.includes("?")?"&":"?")+"v="+encodeURIComponent(imageState.state+"-"+a.artwork_key):"")||trackArt||safeImage(s?.logo)||BRAND_IMAGE;
      // An unknown track is normal during a programme; an unavailable source is not.
      const kind=nowState?.state!=="unavailable"?nowState?.attributes?.broadcast_kind:null;
      const broadcast=Object.hasOwn(t.broadcastLabels,kind)?t.broadcastLabels[kind]:"";
      const title=broadcast||text(a.title)||(s?.metadata===false?t.noMetadata:!s?t.noTrack:!nowState||nowState.state==="unavailable"?t.offline:t.radioProgramme);
      const sig=JSON.stringify([s,this._prefs.station,a.artist,title,art,hasArt,p.programme,p.description,p.presenters,p.next_programme,p.next_presenters,this._lang,this._prefs.tracks,this._embed?.kind,this._hasSpotify(),active?.station_key===key&&player?.s.state==="playing"]);
      if(this._heroSig!==sig){this._heroSig=sig;this._hero.replaceChildren();const info=make("div"),tag=make("div","tag");tag.append(image(s?.logo,"logo",""),make("span","",s?.name||(this._prefs.station?t.stationUnavailable:t.noStation)));if(key&&active?.station_key===key&&player?.s.state==="playing")tag.append(make("span","live-label",t.playingBadge));info.append(tag,make("div","muted now-label",t.now),make("div","title",title),make("div","artist",text(a.artist)));
        if(p.programme){const pr=make("div","program",p.programme);if(p.description)pr.append(make("div","muted",text(p.description)));const presenters=distinctPresenters(p.presenters,p.programme),next=distinctPresenters(p.next_presenters,p.next_programme);if(presenters.length)pr.append(make("div","muted",presenters.join(", ")));if(p.next_programme)pr.append(make("div","muted",t.next+": "+p.next_programme+(next.length?" · "+next.join(", "):"")));info.append(pr);}
        else if(this._embed?.kind==="programme")info.append(make("div","program",t.noProgramme));
        if(a.title&&a.artist){const saved=this._prefs.tracks.some(r=>trackKey(r)===trackKey(a));const b=this._button(saved?t.removeTrack:t.saveTrack,()=>this._toggleTrack({...a,station:s?.name}),saved?"mdi:heart":"mdi:heart-outline");b.classList.add("track-save");info.append(b);if(!this._embed&&this._hasSpotify())info.append(this._spotifyTrackButton(a));}
        if(this._embed?.kind==="cover"&&!hasArt){this._hero.append(make("span","empty",t.noCover));}else {const cover=image(art,"cover","",safeImage(s?.logo)||BRAND_IMAGE);cover.classList.toggle("station-art",!hasArt);this._hero.append(cover,info);}}
      const allSchedule=Array.isArray(p.available_schedule)?p.available_schedule:(Array.isArray(p.day_schedule)?p.day_schedule:[]),today=dateKey(new Date()),days=[...new Set([today,...allSchedule.flatMap(r=>[dateKey(r.start),dateKey(new Date(new Date(r.end).getTime()-1))]).filter(d=>d&&d>=today)])].sort();if(!days.includes(this._day))this._day=today;
      const schedule=allSchedule.filter(r=>dateKey(r.start)<=this._day&&dateKey(new Date(new Date(r.end).getTime()-1))>=this._day),history=Array.isArray(h.tracks)?h.tracks:[];
      const renderRows=(target,title,rows,empty,fn)=>{target.replaceChildren(make("h2","section-title",title));if(!rows.length)target.append(make("div","empty",empty));for(const r of rows)target.append(fn(r));};
      const scheduleSig=JSON.stringify([key,schedule,p.programme,this._lang,days,this._day]);if(scheduleSig!==this._scheduleSig){this._scheduleSig=scheduleSig;renderRows(this._schedule,t.schedule,schedule,t.noSchedule,r=>{const line=make("div","line"+(r.programme===p.programme&&r.start===p.started_at?" current":""));const info=make("div");info.append(make("strong","",text(r.programme)),make("div","muted",distinctPresenters(r.presenters,r.programme).join(", ")));line.append(make("div","muted",clock(r.start,this._lang)+" – "+clock(r.end,this._lang)),info);return line;});const pick=make("select","select daypick");pick.setAttribute("aria-label",t.scheduleDay);for(const d of days)pick.append(new Option(dayLabel(d,this._lang),d));pick.value=this._day;pick.onchange=()=>{this._day=pick.value;this._renderDetails();};this._schedule.insertBefore(pick,this._schedule.children[1]||null);if(key==="bnr_nieuwsradio"){const source=make("div","muted",this._lang==="nl"?"Bron: Oorboekje (geplande programmering)":"Source: Oorboekje (published schedule)");this._schedule.append(source);}}
      const hs=JSON.stringify([history,this._lang,this._prefs.tracks,this._hasSpotify()]);if(hs!==this._historySig){this._historySig=hs;renderRows(this._history,t.history,history,t.noHistory,r=>{const line=make("div","line"),info=make("div");info.append(make("strong","",text(r.title)),make("div","muted",text(r.artist)));const fav=this._button(this._prefs.tracks.some(x=>trackKey(x)===trackKey(r))?"♥":"♡",()=>this._toggleTrack({...r,station:s?.name}));fav.title=t.saveTrack;fav.setAttribute("aria-label",t.saveTrack+": "+text(r.title));line.classList.add("history-line");line.append(make("span","muted",(r.started_at?"":"~ ")+clock(r.started_at||r.observed_at,this._lang)),info,fav);if(!this._embed&&this._hasSpotify()&&r.title&&r.artist)info.append(this._spotifyTrackButton(r));return line;});}
    }
    _renderCardPicker(){
      if(!this._cardPicker)return;
      const enabled=this._cardStationPickerEnabled();this._cardPicker.hidden=!enabled;if(!enabled)return;
      const t=this._t,key=this._prefs.station,stations=this._data.stations,selected=stations.find(s=>s.key===key);
      this._cardSearch.hidden=this._embed.show_station_search===false;const q=this._cardSearch.hidden?"":searchable(this._cardSearch.value||"").trim(),matches=stations.filter(s=>s.key===key||searchable(s.name+" "+s.brand).includes(q));
      this._cardStationLabel.textContent=t.cardStation;this._cardSearch.placeholder=t.cardSearch;this._cardSearch.setAttribute("aria-label",t.cardSearch);
      const sig=JSON.stringify([matches.map(s=>[s.key,s.name,s.brand]),key,this._lang]);
      if(this._cardStationSig!==sig){
        this._cardStationSig=sig;this._cardStation.replaceChildren(new Option(t.cardChoose,""));
        if(key&&!selected)this._cardStation.append(new Option(t.stationUnavailable,key));
        const groups=new Map();for(const s of matches){if(!groups.has(s.brand)){const group=make("optgroup");group.label=s.brand;groups.set(s.brand,group);this._cardStation.append(group);}groups.get(s.brand).append(new Option(s.name,s.key));}
      }
      this._cardStation.value=key||"";this._cardStation.disabled=this._busy||!stations.length;
      const starred=this._prefs.favorites.includes(key);this._cardFavorite.querySelector("span").textContent=starred?"★":"☆";this._cardFavorite.setAttribute("aria-pressed",String(starred));this._cardFavorite.setAttribute("aria-label",t.star+(selected?": "+selected.name:""));this._cardFavorite.title=t.star;this._cardFavorite.disabled=this._busy||!selected;
      const favorites=this._prefs.favorites.map(id=>stations.find(s=>s.key===id)).filter(Boolean);
      this._cardFavoriteLabel.textContent=t.cardFavorites;this._cardFavoriteLabel.hidden=this._cardFavorites.hidden=!favorites.length;
      const fsig=JSON.stringify([favorites,key,this._lang,this._busy]);if(fsig!==this._cardFavoritesSig){
        this._cardFavoritesSig=fsig;this._cardFavorites.replaceChildren();
        for(const s of favorites){const b=make("button","card-preset");b.type="button";b.setAttribute("aria-label",s.name);b.setAttribute("aria-pressed",String(s.key===key));b.disabled=this._busy;b.append(image(s.logo,"",""),make("span","",s.name));b.addEventListener("click",()=>this._chooseCardStation(s.key));this._cardFavorites.append(b);}
      }
    }
    _toggleCardFavorite(){
      if(!this._cardStationPickerEnabled()||this._busy||!this._data.stations.some(s=>s.key===this._prefs.station))return;
      const key=this._prefs.station,f=this._prefs.favorites;this._prefs.favorites=f.includes(key)?f.filter(id=>id!==key):[...f,key];this._save(["favorites"]);this._render();
    }
    async _chooseCardStation(key){
      if(!this._cardStationPickerEnabled()||this._busy||this._groupBusy||!this._data.stations.some(s=>s.key===key)){this._renderCardPicker();return;}
      this._cardSearch.value="";this._pickStation(key);
      // Opt-in only on a user-initiated selection, never on refresh, favorites
      // updates, followed radio or configuration changes.
      if(this._embed.play_on_select===true&&!this._play.disabled)await this._call("nl_radio","play_station",{station:key});
    }
    _renderSpeakerPicker(){
      const t=this._t,ids=this._selectionIds(),players=this._selectedPlayers(),extras=this._prefs.extraPlayers;
      this._speakerPicker.hidden=!this._embed||!this._allowsMulti()||!this._prefs.player||(this._embed?.hide_single_player===true&&this._data.players.length===1&&!extras.length);
      this._speakerSummary.textContent=t.extraSpeakers+(ids.length>1?" · "+ids.length+" "+t.selectedSpeakers:"");
      const choices=[...this._data.players.filter(p=>p.id!==this._prefs.player),...extras.filter(id=>!this._data.players.some(p=>p.id===id)).map(id=>({id,name:id+" · "+t.missingSpeakers}))];
      const sig=JSON.stringify([this._lang,choices.map(p=>[p.id,p.name]),extras,this._prefs.autoGroup,this._busy,this._prefs.player,this._allowsMulti()]);
      if(this._speakerSig!==sig){this._speakerSig=sig;this._speakerChoices.replaceChildren(make("div","muted",t.multiHelp));
        for(const p of choices){const row=make("label","speaker-option"),cb=make("input");cb.type="checkbox";cb.checked=extras.includes(p.id);cb.disabled=this._busy||(!cb.checked&&extras.length>=20);cb.onchange=()=>{this._prefs.extraPlayers=extraPlayers(cb.checked?[...this._prefs.extraPlayers,p.id]:this._prefs.extraPlayers.filter(id=>id!==p.id),this._prefs.player);this._save(["extraPlayers"]);this._render();};row.append(cb,make("span","",p.name));this._speakerChoices.append(row);}
        if(ids.length>1){const row=make("label","speaker-option"),cb=make("input");cb.type="checkbox";cb.checked=this._prefs.autoGroup;cb.disabled=this._busy;cb.onchange=()=>{this._prefs.autoGroup=cb.checked;this._save(["autoGroup"]);this._render();};row.append(cb,make("span","",t.groupAuto));this._speakerChoices.append(row,make("div","muted",t.groupAutoHelp),make("div","muted",t.multiTimer));}
      }
      this._speakerVolumes.hidden=!this._embed||!this._allowsMulti()||ids.length<2;this._speakerVolumeSummary.textContent=t.individualVolume;
      const vs=JSON.stringify([this._lang,players.map(p=>[p.id,p.name,supported(p,4)]),this._busy]);
      if(this._speakerVolumeSig!==vs){this._speakerVolumeSig=vs;this._speakerVolumeInputs=new Map();this._speakerVolumeRows.replaceChildren();if(ids.length>1)for(const p of players){const row=make("label","speaker-volume"),volume=make("input"),value=make("span","muted");volume.type="range";volume.min="0";volume.max="100";volume.disabled=this._busy||!supported(p,4);volume.setAttribute("aria-label",t.volume+": "+p.name);volume.addEventListener("input",()=>{value.textContent=volume.value+"%";});volume.addEventListener("change",()=>this._setSelectedVolume(p.id,Number(volume.value)));volumeWheel(volume,percent=>this._setSelectedVolume(p.id,percent),()=>this._prefs.volumeWheel===true);row.append(make("span","",p.name),volume,this._buildVolumeButtons(volume,percent=>this._stepVolume(this._selectedPlayers().filter(x=>x.id===p.id),percent,"radio")),value);this._speakerVolumeRows.append(row);this._speakerVolumeInputs.set(p.id,{volume,value});}}
      this._refreshSpeakerVolumes();
    }
    async _setSelectedVolume(id,percent){
      if(this._busy||!Number.isFinite(percent)||percent<0||percent>100||!this._selectedPlayers().some(p=>p.id===id&&supported(p,4)))return;
      this._busy=true;this._failed=false;this._renderControls();try{await this._hass.callService("media_player","volume_set",{entity_id:id,volume_level:percent/100});}catch{this._failed=true;}finally{this._busy=false;this._renderControls();}
    }
    _renderControls(){
      const t=this._t,p=this._selectedPlayer(),sig=JSON.stringify([this._data.players.map(x=>[x.id,x.name]),this._lang]);
      if(sig!==this._playersSig){this._playersSig=sig;this._player.replaceChildren(new Option(t.choose,""));for(const x of this._data.players)this._player.append(new Option(x.name,x.id));}
      this._player.value=p?.id||"";this._player.disabled=!!this._embed?.media_player||this._busy;this._controlTitle.textContent=t.playbackTitle;this._controlTitle.hidden=!!this._embed;const chosen=this._selectedPlayers(),multi=this._selectionIds().length>1,complete=this._completeSelection(),vols=chosen.map(x=>Math.round((x.s.attributes.volume_level??0)*100));this._playerLabel.textContent=multi?t.mainSpeaker:t.player;this._volumeLabel.textContent=multi?t.multiVolume:t.volume;
      this._refreshRadioVolume();this._play.disabled=this._busy||!complete||(multi&&this._prefs.autoGroup&&!this._groupPlan(this._prefs))||!this._data.stations.some(s=>s.key===this._prefs.station)||!this._hass.services?.nl_radio?.play_station;
      this._pause.disabled=this._busy||!chosen.some(x=>supported(x,this._allPaused()?16384:1));this._stop.disabled=this._busy||!chosen.some(x=>supported(x,4096));this._mute.disabled=this._busy||!chosen.some(x=>supported(x,8));
      for(const [b,name] of [[this._play,t.play],[this._pause,this._allPaused()?t.resume:t.pause],[this._stop,t.stop],[this._mute,t.mute]])b.querySelector("span").textContent=name;
      this._mute.setAttribute("aria-pressed",String(this._allMuted()));
      const cfg=this._embed?.kind==="playback"?this._embed:null;
      const single=cfg?.hide_single_player===true&&this._data.players.length===1&&!!p&&!multi;
      this._playerBox.hidden=single;this._controlGrid.style.gridTemplateColumns=single?"1fr":"";
      const dynamic=cfg?.dynamic_controls===true,active=chosen.some(x=>["playing","buffering"].includes(x.s.state)),paused=chosen.some(x=>x.s.state==="paused");
      this._play.hidden=dynamic&&active;this._pause.hidden=dynamic&&(!active||this._pause.disabled);this._stop.hidden=dynamic&&(!(active||paused)||this._stop.disabled);this._mute.hidden=dynamic&&(!active||this._mute.disabled);
      this._transportButtons.hidden=[this._play,this._pause,this._stop,this._mute].every(b=>b.hidden);
      this._timerDetails.hidden=cfg?.show_sleep_timer===false;this._status.hidden=cfg?.show_player_status===false;
      this._timerLabel.textContent=t.minutes;this._timerStart.querySelector("span").textContent=t.startTimer;this._timerCancel.querySelector("span").textContent=t.cancelTimer;const until=this._data.listening.sleep_timers?.[p?.id];this._timerStart.disabled=this._busy||!p||p.s.state!=="playing"||!p.s.attributes.media_content_id||!this._hass.services?.nl_radio?.sleep_timer;this._timerCancel.disabled=this._busy||!until||!this._hass.services?.nl_radio?.cancel_sleep_timer;this._timerStatus.textContent=until?t.timerUntil+" "+clock(until,this._lang):"";
      this._timerSummary.textContent=until?t.showTimer+" · "+t.timerUntil+" "+clock(until,this._lang):t.showTimer;
      const playing=this._activeStation();this._status.textContent=p?t.playerStatus+": "+p.s.state+(playing?" · "+playing.name:""):this._data.restricted&&!this._data.players.length?t.noVisiblePlayers:t.noPlayer;
      this._playingStation.hidden=!playing||playing.key===this._prefs.station||!!this._embed?.station;this._playingStation.querySelector("span").textContent=playing?t.showPlaying+": "+playing.name:t.showPlaying;this._error.textContent=this._failed?(multi?t.partialError:t.error):multi&&!complete?t.missingSpeakers:multi&&this._prefs.autoGroup&&!this._groupPlan(this._prefs)?t.groupUnsafe:"";this._updateRouteLink(this._radioRouteLink,this._selectionIds());if(this._embed)this._renderSpeakerPicker();else{this._speakerPicker.hidden=true;this._speakerVolumes.hidden=true;}this._renderCardPicker();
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
      this._nativeFull=false;this._applyLayout();this._restoreMusicFullscreenScroll();
    }
    _restoreMusicFullscreenScroll(){if(this._musicFullScroll!=null){this._setMusicScrollTop(this._musicFullScroll);this._musicFullScroll=null;}}
    async _toggleFull(){
      if(this._full||this._ownsNativeFullscreen())return this._leaveFull();
      if(this._musicPage){this._musicFullScroll=this._musicScrollTop();}this._full=true;this._settings.hidden=true;this._applyLayout();if(this._musicPage)this.scrollTop=0;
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
      const t=this._t,tracks=this._prefs.tracks;const sig=JSON.stringify([tracks,this._lang,this._hasSpotify()]);if(sig!==this._tracksSig){this._tracksSig=sig;this._tracks.replaceChildren(make("h2","section-title",t.tracks));if(!tracks.length)this._tracks.append(make("div","empty",t.noFavorites));for(const r of tracks){const row=make("div","favorite-row"),info=make("div");info.append(make("strong","",r.title),make("div","muted",r.artist+(r.station?" · "+r.station:"")));const remove=this._button("×",()=>this._toggleTrack(r));remove.setAttribute("aria-label",t.removeTrack+": "+r.title);if(!this._embed&&this._hasSpotify()&&r.title&&r.artist)info.append(this._spotifyTrackButton(r));row.append(info,remove);this._tracks.append(row);}}
      const periodLabels={all:t.periodAll,today:t.periodToday,week:t.periodWeek,month:t.periodMonth,year:t.periodYear};const stats=Object.entries(this._period==="all"?(this._data.listening.stations||{}):(this._data.listening.periods?.[this._period]||{})).filter(([,r])=>Number.isFinite(r?.seconds)&&r.seconds>=0&&Number.isFinite(r?.sessions)&&r.sessions>=0).sort((a,b)=>b[1].seconds-a[1].seconds);
      const sessions=this._data.listening.listening_history||[];const ss=JSON.stringify([stats,this._lang,this._period,sessions]);if(ss!==this._statsSig){this._statsSig=ss;this._statistics.replaceChildren(make("h2","section-title",t.statistics));const tools=make("div","stats-toolbar"),period=make("select","select");for(const [key,label] of Object.entries(periodLabels))period.append(new Option(label,key));period.value=this._period;period.setAttribute("aria-label",t.statistics);period.onchange=()=>{this._period=period.value;this._renderExtras();};const download=this._button(t.exportStats,()=>this._exportStats(stats),"mdi:download");download.disabled=!stats.length;tools.append(period,download);this._statistics.append(tools);if(this._period!=="all")this._statistics.append(make("div","muted",t.sinceBeta));if(!stats.length)this._statistics.append(make("div","empty",t.noStats));else{
        const time=seconds=>Math.floor(seconds/3600)+" h "+Math.floor(seconds%3600/60)+" min";
        const totals=stats.reduce((v,[,r])=>({seconds:v.seconds+r.seconds,sessions:v.sessions+r.sessions}),{seconds:0,sessions:0});
        const metrics=make("div","stat-metrics");for(const [value,label] of [[time(totals.seconds),t.totalTime],[String(totals.sessions),t.totalSessions],[String(stats.length),t.listenedStations]]){const metric=make("div","stat-metric");metric.append(make("strong","",value),make("span","muted",label));metrics.append(metric);}this._statistics.append(metrics);
        const max=stats[0][1].seconds||1;for(const [rank,[id,r]] of stats.slice(0,20).entries()){const row=make("div","stat-row"),name=this._data.stations.find(s=>s.key===id)?.name||id;const track=make("div","stat-track"),fill=make("div","stat-fill");fill.style.width=Math.max(0,Math.min(100,r.seconds/max*100))+"%";track.setAttribute("aria-hidden","true");track.append(fill);row.append(make("strong","",(rank+1)+". "+name),make("span","muted",time(r.seconds)+" · "+r.sessions+" ×"),track);this._statistics.append(row);}
      }if(sessions.length){const history=make("details","session-history");history.open=!!this._sessionOpen;history.ontoggle=()=>{this._sessionOpen=history.open;};history.append(make("summary","",t.sessionsHistory),this._button(t.exportSessions,()=>this._exportSessions(sessions),"mdi:download"));for(const r of sessions.slice(0,100)){const name=this._data.stations.find(s=>s.key===r.station)?.name||r.station;const started=new Date(r.started);if(!Number.isFinite(started.getTime())||!Number.isFinite(r.seconds))continue;const row=make("div","diag-row");row.append(make("strong","",name),make("span","muted",started.toLocaleString(this._lang,{timeZone:"Europe/Amsterdam"})+" · "+Math.floor(r.seconds/60)+" min"));history.append(row);}this._statistics.append(history);}}
      const status=this._data.stations.map(s=>{const n=this._data.now.get(s.key), a=attrs(n), active=!!n&&n.state!=="unavailable"&&available(n);const art=active?(t.artworkNames[a.artwork_source]||t.artworkStates[a.artwork_status]||""):"";return [s.name,s.metadata===false?t.streamOnly:!n||n.state==="unavailable"?t.offline:active?t.online:t.noSource,art];});const ds=JSON.stringify(status);if(ds!==this._diagSig){this._diagSig=ds;const wasOpen=this._diagnostics.querySelector("details")?.open;this._diagnostics.replaceChildren(make("h2","section-title",t.diagnostics));const details=make("details");details.open=!!wasOpen;const counts=[t.online,t.offline,t.noSource,t.streamOnly].map(label=>label+": "+status.filter(x=>x[1]===label).length);details.append(make("summary","muted",counts.join(" · ")));this._diagnostics.append(details);for(const [name,value,art] of status){const row=make("div","diag-row");row.append(make("strong","",name),make("span","muted",value+(art?" · "+t.artworkStatus+": "+art:"")));details.append(row);}}
    }
    _exportStats(stats){
      const rows=[["station","station_id","seconds","sessions","period"],...stats.map(([id,r])=>[this._data.stations.find(s=>s.key===id)?.name||id,id,r.seconds,r.sessions,this._period])];
      this._downloadCSV(rows,"nl-radio-listening-"+this._period+".csv");
    }
    _exportSessions(sessions){
      const rows=[["station","station_id","started_at","seconds"],...sessions.map(r=>[this._data.stations.find(s=>s.key===r.station)?.name||r.station,r.station,r.started,Math.floor(r.seconds)])];
      this._downloadCSV(rows,"nl-radio-sessions.csv");
    }
    _downloadCSV(rows,filename){
      const csv="\uFEFF"+rows.map(row=>row.map(csvCell).join(";")).join("\r\n");
      this._downloadFile(csv,filename,"text/csv;charset=utf-8");
    }
    _downloadFile(data,filename,type){
      const url=URL.createObjectURL(new Blob([data],{type}));
      const link=make("a");link.href=url;link.download=filename;this.shadowRoot.append(link);link.click();link.remove();setTimeout(()=>URL.revokeObjectURL(url),1000);
    }
    _spotifyPlayers(){return (this._data?.players||[]).filter(p=>groupPlatform(this._hass,p)==="music_assistant"&&supported(p,512));}
    _musicSelection(m=this._spotifyState){const ids=m?[m.player,...extraPlayers(m.extraPlayers,m.player)].filter(validPlayer):[],players=this._spotifyPlayers();return {ids,players:ids.map(id=>players.find(p=>p.id===id)).filter(Boolean),complete:!!ids.length&&ids.every(id=>players.some(p=>p.id===id))};}
    _musicShuffleSupported(m=this._spotifyState){const selection=this._musicSelection(m);return selection.complete&&!!this._hass.services?.media_player?.shuffle_set&&this._transportTargets(selection.players).every(p=>supported(p,32768));}
    _hasSpotify(){return !!this._hass?.services?.music_assistant?.search&&!!this._hass?.services?.music_assistant?.play_media&&typeof this._hass.callWS==="function"&&this._spotifyPlayers().length>0;}
    _spotifyModel(){return this._spotifyState||(this._spotifyState={query:"",artist:"",kind:this._prefs.musicSearchKind,player:this._prefs.musicPlayer||"",extraPlayers:[...this._prefs.musicExtraPlayers],results:[],status:"",busy:false,playBusy:false,playStatus:"",queueAppending:false,queueCancelling:false,queueStopSent:false,mode:this._prefs.musicMode,libraryKind:this._prefs.musicLibraryKind,playlistSource:this._prefs.musicPlaylistSource,library:[],libraryLoaded:false,detail:[],browseStatus:"",limit:50,retry:null,retryShuffle:false,reorderPlaylists:false,restoreCollection:this._prefs.musicCollection,restoring:false});}
    async _setMusicPage(active){return this._setPage(active?"spotify":"radio");}
    async _setPage(page){
      if(this._embed||!this._visiblePages().includes(page))return;
      if(this._full){await this._leaveFull();if(this._full)return;}
      const previous=this._multiPage?"multiroom":this._musicPage?"spotify":"radio";
      if(page===previous)return;
      const scrollField=p=>p==="multiroom"?"_multiPageScroll":p==="spotify"?"_musicPageScroll":"_radioPageScroll";
      this[scrollField(previous)]=this._musicScrollTop();
      if(page==="multiroom"&&previous!=="multiroom")this._prefs.multiSource=previous==="spotify"?"spotify":"radio";
      this._releaseMusicScroll();this._musicPage=page==="spotify";this._multiPage=page==="multiroom";this._prefs.musicPage=page;this._save(page==="multiroom"?["musicPage","multiSource"]:["musicPage"]);this._mobileFinder=false;this._mini=false;this._compactMusic=false;this._settings.hidden=true;this._renderSpotify();this._renderMultiroom();this._applyLayout();this._setMusicScrollTop(this[scrollField(page)]||0);
    }
    _spotifyTrackButton(track){
      return this._button(this._t.spotifyFromRadio,async()=>{const m=this._spotifyModel();if(m.busy)return;m.mode="search";m.detail=[];this._clearMusicCollection(m);m.browseStatus="";m.retry=null;m.query=text(track.title);m.artist=text(track.artist);m.kind="track";m.results=[];m.status="";this._rememberMusicView(m);this._spotifySig=null;await this._setMusicPage(true);if(this._musicPage)this._searchSpotify();},"mdi:spotify");
    }
    _musicScrollSurfaces(){
      // HA's mobile app/web view can put the vertical scroll on a containing
      // element (possibly across shadow roots) instead of this panel.
      const surfaces=[this],doc=this.ownerDocument;
      if(this._full||!doc)return surfaces;
      for(let node=this;node;){
        node=node.assignedSlot||node.parentElement||node.getRootNode?.()?.host;
        if(!node)break;
        if(node!==doc.scrollingElement&&(node.scrollTop>0||/^(auto|scroll|overlay)$/.test(doc.defaultView.getComputedStyle(node).overflowY)))surfaces.push(node);
      }
      if(doc.scrollingElement&&!surfaces.includes(doc.scrollingElement))surfaces.push(doc.scrollingElement);
      return surfaces;
    }
    _musicScrollPositions(){return this._musicScrollSurfaces().map(node=>[node,Math.max(0,Number(node.scrollTop)||0)]);}
    _restoreMusicScrollPositions(positions){
      // Restore only the scroll offset that existed immediately before the
      // current render. In particular, do not restore an older position
      // captured when an asynchronous browse request started.
      for(const [node,top] of positions)if((node===this||node.isConnected)&&node.scrollTop!==top)node.scrollTop=top;
    }
    _musicScrollOwner(){
      const surfaces=this._musicScrollSurfaces();
      return surfaces.find(node=>node.scrollTop>0)||surfaces.find(node=>node.scrollHeight>node.clientHeight+1)||this;
    }
    _musicScrollTop(){return Math.max(0,Number(this._musicScrollOwner().scrollTop)||0);}
    _setMusicScrollTop(top){this._musicScrollOwner().scrollTop=Math.max(0,Number(top)||0);}
    _musicViewportTop(node){return node===this.ownerDocument?.scrollingElement?0:(node.getBoundingClientRect?.().top||0)+(node.clientTop||0);}
    _holdMusicScroll(positions=this._musicScrollPositions()){
      if(!this._musicPage||this._full||this._spotify?.hidden||!this._spotify?.getBoundingClientRect)return;
      const top=this._spotify.getBoundingClientRect().top;
      // Reserve just the visible scroll range, whether HA or the panel owns it.
      // Keep that reserve until the replacement content is mounted.
      const height=Math.max(0,...positions.filter(([,scroll])=>scroll>0).map(([node])=>this._musicViewportTop(node)+node.clientHeight-top));
      if(height>0&&Number.isFinite(height)){
        this._spotify.setAttribute("data-scroll-hold","");
        this._spotify.style.setProperty("--music-min-height",Math.ceil(height)+"px");
      }
    }
    _releaseMusicScroll(){this._spotify?.removeAttribute("data-scroll-hold");this._spotify?.style.setProperty("--music-min-height","0px");}
    _renderSpotify(){
      if(!this._spotify||this._embed)return;if(!this._hasSpotify()){if(this._spotifyState){this._spotifyRequest=(this._spotifyRequest||0)+1;this._spotifyState=null;this._spotifySig=null;this._spotify.replaceChildren();this._musicControls=null;}return;}
      const t=this._t,m=this._spotifyModel(),players=this._spotifyPlayers();
      if(!players.some(p=>p.id===m.player)){this._spotifyRequest=(this._spotifyRequest||0)+1;m.busy=false;m.playBusy=false;m.playStatus="";m.queueAppending=false;m.queueCancelling=false;m.queueStopSent=false;m.playlistAdd=null;m.player=players.find(p=>p.id===this._prefs.player)?.id||players[0]?.id||"";m.results=[];m.status="";m.library=[];m.libraryLoaded=false;m.detail=[];m.browseStatus="";m.retry=null;}
      const scrolling=this._musicPage&&!this._spotify.hidden&&!this._full,positions=scrolling?this._musicScrollPositions():[];
      const player=players.find(p=>p.id===m.player),attrs=player?.s.attributes||{};
      const sig=JSON.stringify([this._lang,players.map(p=>[p.id,p.name,p.s.attributes.supported_features]),m,attrs.supported_features,!!this._hass.services?.media_player?.shuffle_set,this._prefs.musicPlaylistOrder,this._prefs.pinnedPlaylists,this._prefs.recentMusic,this._queueView,!!this._hass.user?.is_admin]);
      // Playback updates must not rebuild search or library controls.
      if(this._spotifySig===sig){this._refreshMusicPlayer();if(!m.busy)this._releaseMusicScroll();this._restoreMusicScrollPositions(positions);this._renderMultiroom();return;}this._spotifySig=sig;
      const content=make("div");
      const head=make("div","spotify-head"),title=make("div"),pick=make("select","select");
      title.append(make("h2","section-title","Spotify"),make("div","muted",t.spotifyHelp));
      pick.setAttribute("aria-label",t.spotifyPlayer);for(const p of players)pick.append(new Option(p.name,p.id));pick.value=m.player;pick.disabled=m.busy||m.playBusy;
      pick.onchange=()=>this._setMusicPlayer(pick.value);
      head.append(title);content.append(head);
      content.append(this._buildMusicPlayer(pick));this._refreshMusicPlayer();if(this._hass.user?.is_admin===true||this._hass.services?.music_assistant?.get_queue)content.append(this._renderQueue());if(this._prefs.recentMusic.length&&!m.detail.length&&m.mode==="library")content.append(this._renderRecentMusic());
      const mode=make("div","music-mode");for(const [key,label,ico] of [["library",t.musicLibraryMode,"mdi:bookshelf"],["search",t.musicSearchMode,"mdi:magnify"]]){
        const b=this._button(label,()=>{if(key===m.mode&&!m.detail.length)return;this._holdMusicScroll();m.mode=key;m.reorderPlaylists=false;m.detail=[];this._clearMusicCollection(m);this._rememberMusicView(m);m.status="";m.browseStatus="";m.retry=null;m.limit=50;if(key==="library"&&!m.libraryLoaded)this._loadMusicLibrary();else this._renderSpotify();},ico);b.disabled=m.busy;b.setAttribute("aria-pressed",String(key===m.mode));mode.append(b);
      }content.append(mode);
      const titles={all:t.spotifyAll,track:t.spotifyTrack,album:t.spotifyAlbum,artist:t.spotifyArtist,playlist:t.spotifyPlaylist};
      const current=m.detail[m.detail.length-1],canBrowse=supported(player,browseFlag),playlistView=!current&&m.mode==="library"&&m.libraryKind==="playlist",editing=playlistView&&m.reorderPlaylists;
      if(!current&&m.mode==="search"){
        const form=make("div","spotify-form"),query=make("input","search");
        query.type="search";query.maxLength=200;query.placeholder=t.spotifySearch;query.setAttribute("aria-label",t.spotifySearch);query.value=m.query;query.disabled=m.busy;
        const search=this._button(t.spotifyFind,()=>this._searchSpotify(),"mdi:magnify");
        query.addEventListener("input",()=>{m.query=query.value;m.artist="";search.disabled=m.busy||!m.query.trim();this._spotifySig=JSON.stringify([this._lang,players.map(p=>[p.id,p.name,p.s.attributes.supported_features]),m,attrs.supported_features,!!this._hass.services?.media_player?.shuffle_set,this._prefs.musicPlaylistOrder,this._prefs.pinnedPlaylists,this._prefs.recentMusic,this._queueView,!!this._hass.user?.is_admin]);});
        query.addEventListener("keydown",e=>{if(e.key==="Enter"&&!search.disabled)this._searchSpotify();});
        search.disabled=m.busy||!m.query.trim();form.append(query,search);content.append(form);
        const filters=make("div","spotify-filters");for(const k of ["all",...spotifyKinds]){const b=this._button(titles[k],()=>{if(k===m.kind)return;this._holdMusicScroll();m.kind=k;this._clearMusicCollection(m);this._rememberMusicView(m);m.artist="";m.results=[];m.status="";m.retry=null;this._spotifySig=null;if(m.query.trim())this._searchSpotify();else this._renderSpotify();});b.disabled=m.busy;b.setAttribute("aria-pressed",String(k===m.kind));filters.append(b);}content.append(filters);
        if(m.artist)content.append(make("div","muted",m.artist));
      }else if(!current){
        content.append(make("div","muted",playlistView&&m.playlistSource==="spotify"?t.musicSpotifyPlaylistHelp:t.musicLibraryHelp));
        const filters=make("div","spotify-filters");for(const k of ["playlist","album","artist","track"]){const b=this._button(titles[k],()=>{if(k===m.libraryKind&&m.libraryLoaded)return;this._holdMusicScroll();m.libraryKind=k;this._clearMusicCollection(m);this._rememberMusicView(m);m.reorderPlaylists=false;m.libraryLoaded=false;m.library=[];m.limit=50;this._loadMusicLibrary();});b.disabled=m.busy||!canBrowse;b.setAttribute("aria-pressed",String(k===m.libraryKind));filters.append(b);}
        const refresh=this._button(t.musicRefresh,()=>this._loadMusicLibrary(),"mdi:refresh");refresh.disabled=m.busy||!canBrowse;filters.append(refresh);
        if(playlistView){
          const edit=this._button(editing?t.musicOrderDone:t.musicOrderEdit,()=>{m.reorderPlaylists=!m.reorderPlaylists;this._renderSpotify();},"mdi:playlist-edit");edit.disabled=m.busy||!m.libraryLoaded;edit.setAttribute("aria-pressed",String(editing));filters.append(edit);
          if(editing){const reset=this._button(t.musicOrderReset,()=>{this._prefs.musicPlaylistOrder=[];this._save(["musicPlaylistOrder"]);this._renderSpotify();},"mdi:restore");reset.disabled=m.busy||!this._prefs.musicPlaylistOrder.length;filters.append(reset);}
        }
        content.append(filters);
        if(playlistView){const sources=make("div","spotify-filters");for(const [key,label] of [["spotify",t.musicSpotifyPlaylists],["all",t.musicAllPlaylists]]){
          const b=this._button(label,()=>{if(m.playlistSource===key)return;this._holdMusicScroll();this._clearMusicCollection(m);m.playlistSource=key;this._rememberMusicView(m);m.reorderPlaylists=false;m.library=[];m.libraryLoaded=false;m.limit=50;this._loadMusicLibrary();});b.disabled=m.busy||!canBrowse;b.setAttribute("aria-pressed",String(key===m.playlistSource));sources.append(b);
        }content.append(sources);}
        if(editing)content.append(make("div","muted",t.musicOrderHelp));
      }else{
        const back=this._button(t.musicBack,()=>{const previous=m.detail.pop();this._rememberMusicCollection(m);m.status="";m.browseStatus="";m.retry=null;m.limit=previous.parentLimit||50;this._renderSpotify();this._setMusicScrollTop(previous.parentScroll||0);},"mdi:arrow-left");back.disabled=m.busy;content.append(back);
        const header=make("div","music-detail"),info=make("div","music-detail-info");
        header.append(this._musicArtwork(current.row));
        info.append(make("h3","",current.row.name),make("div","muted",titles[current.row.kind]));header.append(info);
        const play=this._button(t.musicPlayCollection,()=>this._playSpotify(current.row),"mdi:play");play.disabled=m.busy||m.playBusy||current.row.canPlay===false||!this._musicSelection(m).complete;const detailActions=make("div","music-detail-actions");detailActions.append(play);if(current.row.kind==="playlist"){const shuffle=this._button(t.musicShuffleCollection,()=>this._playSpotify(current.row,false,true),"mdi:shuffle");shuffle.disabled=play.disabled||!this._musicShuffleSupported(m);detailActions.append(shuffle);}header.append(detailActions);content.append(header);
        if(current.row.kind==="playlist"){
          const sortRow=make("div","music-sort-row"),label=make("label","",t.musicTrackSort),sort=make("select","select");
          sort.id="nlradio-playlist-track-sort";label.htmlFor=sort.id;sort.setAttribute("aria-label",t.musicTrackSort);
          const names=[t.musicSortOriginal,t.musicSortReverse,t.musicSortNameAsc,t.musicSortNameDesc,t.musicSortArtistAsc,t.musicSortArtistDesc];
          for(const [i,key] of playlistTrackSorts.entries())sort.append(new Option(names[i],key));
          const unavailable=new Option(t.musicSortDateUnavailable,"added");unavailable.disabled=true;sort.append(unavailable);
          sort.value=current.trackSort||"original";sort.disabled=m.busy||current.partial===true;
          sort.onchange=()=>{if(current.partial||!playlistTrackSorts.includes(sort.value))return;current.trackSort=sort.value;this._rememberPlaylistSort(m,current);this._rememberMusicCollection(m);this._renderSpotify();};
          sortRow.append(label,sort);content.append(sortRow,make("div","muted",current.partial?t.musicPlaylistPartial:t.musicSortHelp));
        }
      }
      const unfilteredRows=playlistView?this._orderedPlaylists(m.library):current?current.row.kind==="playlist"?sortedPlaylistTracks(current.items,current.trackSort,this._lang):current.items:m.mode==="library"?m.library:m.results;
      const term=text(current?.filter).trim().toLocaleLowerCase(this._lang),rows=term?unfilteredRows.filter(row=>[row.name,row.artist].some(v=>text(v).toLocaleLowerCase(this._lang).includes(term))):unfilteredRows;
      if(current?.row.kind==="playlist"){const form=make("div","playlist-tools"),filter=make("input","search");filter.type="search";filter.placeholder=t.playlistFilter;filter.setAttribute("aria-label",t.playlistFilter);filter.value=current.filter||"";const apply=()=>{current.filter=filter.value;m.limit=50;this._renderSpotify();};filter.addEventListener("keydown",e=>{if(e.key==="Enter")apply();});form.append(filter,this._button(t.playlistFilter,apply,"mdi:magnify"));content.append(form);}
      if(playlistView&&this._hass.user?.is_admin===true){const create=make("div","playlist-tools"),name=make("input","search");name.maxLength=100;name.placeholder=t.playlistName;name.setAttribute("aria-label",t.playlistName);const button=this._button(t.createPlaylist,()=>this._createMusicPlaylist(name.value),"mdi:playlist-plus");button.disabled=!!m.createBusy;create.append(name,button);if(m.createMessage)create.append(make("span","muted",m.createMessage));content.append(create);}
      const movable=editing?this._movablePlaylists(rows):[];
      const browseView=!!current||m.mode==="library",statusMessage=m.busy?t.spotifyBusy:m.status?t[m.status]||"":m.browseStatus?t[m.browseStatus]||"":browseView?(rows.length?rows.length+" "+t.musicItems:canBrowse?t.musicEmpty:t.musicBrowseUnavailable):rows.length?t.spotifyResults+" ("+rows.length+")":t.spotifyEmpty;
      const status=make("div","muted music-error",statusMessage);status.setAttribute("role","status");content.append(status);
      if(m.retry){const retry=this._button(t.musicRetry,()=>this._playSpotify(m.retry,true,m.retryShuffle),"mdi:refresh");retry.disabled=m.busy||m.playBusy;content.append(retry,make("div","muted",t.musicRetryHelp));}
      const visible=rows.slice(0,m.limit),groups=[];
      if(!current&&m.mode==="search"&&m.kind==="all"&&new Set(visible.map(row=>row.kind)).size>1){
        for(const kind of ["track","album","artist","playlist"]){const items=visible.filter(row=>row.kind===kind);if(items.length)groups.push({kind,items,heading:true});}
      }else groups.push({kind:current&&current.row.kind!=="artist"?"track":visible.every(row=>row.kind==="track")?"track":"collection",items:visible});
      for(const group of groups){
        if(group.heading)content.append(make("h3","music-result-group",titles[group.kind]));
        const list=make("div","spotify-list"+(group.kind==="track"?" music-rows":"")+(current?" playlist-items":""));content.append(list);
        for(const [index,row] of group.items.entries()){
          const track=group.kind==="track"||row.kind==="track",line=make("div","favorite-row "+(track?"music-track-row":"music-tile"+(row.kind==="artist"?" artist-tile":""))),info=make("div","spotify-info"),spotify=row.spotify||spotifyUri(row,row.kind);
          if(current&&current.row.kind!=="artist")line.append(make("div","music-index",String(index+1)));
          const name=make("strong","",row.name),sub=[row.artist,titles[row.kind],spotify||row.spotifyProvider?"Spotify":t.spotifyLibrary,!row.uri?t.musicUnsupported:""].filter(Boolean).join(" · ");
          name.title=row.name;const meta=make("div","muted",sub);meta.title=sub;info.append(name,meta);
          const artwork=this._musicArtwork(row),expandable=row.kind!=="track"&&row.canExpand!==false,canOpen=expandable&&canBrowse&&!!row.uri;
          if(!editing&&!track&&canOpen){
            // Opening a collection is navigation only, never playback. The
            // entire cover/title region is a real keyboard-accessible button.
            const openTile=make("button","music-open-tile");openTile.type="button";openTile.disabled=m.busy;
            openTile.title=t.musicBrowse+": "+row.name;openTile.setAttribute("aria-label",openTile.title);
            openTile.addEventListener("click",()=>this._openMusicCollection(row));
            openTile.append(artwork,info);line.append(openTile);
          }else line.append(artwork,info);
          const actions=make("div","music-item-actions"),action=(label,fn,ico,disabled=false)=>{const button=this._button(label,fn,ico);button.title=label;button.setAttribute("aria-label",label);button.disabled=disabled;actions.append(button);return button;};
          if(editing){
            const position=movable.indexOf(row),move=(label,step,ico,disabled)=>{
              const b=action(label,()=>this._movePlaylist(row,step),ico,m.busy||disabled);b.setAttribute("aria-label",label+": "+row.name);b.title=label+": "+row.name;return b;
            };
            move(t.musicOrderTop,"top","mdi:arrow-collapse-up",position<=0);move(t.musicOrderUp,-1,"mdi:arrow-up",position<=0);move(t.musicOrderDown,1,"mdi:arrow-down",position<0||position===movable.length-1);
            line.append(actions);list.append(line);continue;
          }
          if(expandable)action(t.musicBrowse,()=>this._openMusicCollection(row),"mdi:folder-open-outline",m.busy||!canBrowse||!row.uri);
          const play=action(t.play,()=>this._playSpotify(row),"mdi:play",m.busy||m.playBusy||!row.uri||row.canPlay===false||!this._musicSelection(m).complete);play.classList.add("music-play");
          if(!browseView&&row.kind==="track"&&spotify&&this._hass.user?.is_admin===true){
            const add=action(t.musicAddPlaylist,()=>this._chooseMusicPlaylist(row),"mdi:playlist-plus",m.busy||!!m.playlistWriteBusy);
            add.title=t.musicAddPlaylist+": "+row.name;add.setAttribute("aria-label",add.title);
          }
          if(playlistView&&row.uri){const pinned=this._prefs.pinnedPlaylists.includes(row.uri);action(pinned?t.unpinPlaylist:t.pinPlaylist,()=>{this._prefs.pinnedPlaylists=playlistOrder(pinned?this._prefs.pinnedPlaylists.filter(x=>x!==row.uri):[...this._prefs.pinnedPlaylists,row.uri]);this._save(["pinnedPlaylists"]);this._spotifySig=null;this._renderSpotify();},pinned?"mdi:pin-off":"mdi:pin");}
          if(row.kind==="track"&&row.uri&&row.canPlay!==false){action(t.queueAdd,()=>this._enqueueMusic(row,"add"),"mdi:playlist-plus",play.disabled);action(t.queuePlayNext,()=>this._enqueueMusic(row,"next"),"mdi:playlist-play",play.disabled);}
          if(row.kind==="playlist")action(t.musicShuffleCollection,()=>this._playSpotify(row,false,true),"mdi:shuffle",play.disabled||!this._musicShuffleSupported(m));
          if(spotify){const link=make("a","button");link.append(icon("mdi:open-in-new"));link.title=t.spotifyOpen;link.setAttribute("aria-label",t.spotifyOpen);link.href="https://open.spotify.com/"+row.kind+"/"+spotify.split("/").pop();link.target="_blank";link.rel="noopener noreferrer";actions.append(link);}
          if(!row.uri){play.title=t.musicUnsupported;}
          line.append(actions);list.append(line);
          if(!browseView&&m.playlistAdd?.row===row&&this._hass.user?.is_admin===true)list.append(this._renderPlaylistChooser(m));
        }
      }
      if(rows.length>m.limit)content.append(this._button(t.musicMore,()=>{m.limit+=50;this._renderSpotify();},"mdi:chevron-down"));
      if(browseView)content.append(make("p","muted",t.musicLibraryLimit));
      // Do not remove the temporary height before capturing scroll or mounting
      // the new content: mobile browsers can clamp the old, shorter layout
      // immediately. Restore the actual scroll surfaces after the atomic swap.
      if(scrolling)this._holdMusicScroll(positions);
      this._spotify.replaceChildren(...Array.from(content.children));
      if(!m.busy)this._releaseMusicScroll();
      this._restoreMusicScrollPositions(positions);this._renderMultiroom();
    }
    async _chooseMusicPlaylist(row){
      const m=this._spotifyModel(),track=spotifyUri({uri:row.spotify||row.uri},"track");
      if(this._hass.user?.is_admin!==true||m.busy||m.playlistWriteBusy||m.mode!=="search"||m.detail.length||!m.results.includes(row)||!track||!this._spotifyPlayers().some(p=>p.id===m.player))return;
      const player=m.player,request={row,track,player,playlists:[],selected:"",status:"musicPlaylistLoading",loading:true};m.playlistAdd=request;this._renderSpotify();
      const valid=()=>m===this._spotifyState&&m.playlistAdd===request&&player===m.player;
      try{
        const result=await this._hass.callWS({type:"nl_radio/spotify_editable_playlists",entity_id:player});
        if(!valid())return;
        if(!Array.isArray(result?.playlists))throw Error("Invalid playlist response");
        const seen=new Set();request.playlists=result.playlists.filter(p=>{
          if(!/^library:\/\/playlist\/[0-9]{1,20}$/.test(text(p?.uri))||!text(p?.name).trim()||seen.has(p.uri))return false;
          seen.add(p.uri);return true;
        }).map(p=>({uri:p.uri,name:text(p.name).slice(0,300)}));
        request.status=request.playlists.length?"":"musicPlaylistNone";
      }catch{if(valid())request.status="musicPlaylistLoadError";}finally{if(valid()){request.loading=false;this._renderSpotify();}}
    }
    _renderPlaylistChooser(m){
      const t=this._t,request=m.playlistAdd,box=make("div","music-playlist-chooser");
      box.append(make("strong","",t.musicAddPlaylist+" · "+request.row.name));
      const status=make("div","muted",t[request.status]||"");status.setAttribute("role","status");status.hidden=!request.status;box.append(status);
      const submitted=request.status==="musicPlaylistSubmitted"||request.status==="musicPlaylistWriteError";
      const actions=make("div","music-item-actions"),close=this._button(t.musicPlaylistClose,()=>{if(m.playlistWriteBusy)return;m.playlistAdd=null;this._renderSpotify();},"mdi:close");
      close.disabled=!!m.playlistWriteBusy;
      if(request.playlists.length&&!submitted){
        const select=make("select","select");select.setAttribute("aria-label",t.musicChoosePlaylist);select.append(new Option(t.musicChoosePlaylist,""));
        for(const item of request.playlists)select.append(new Option(item.name,item.uri));select.value=request.selected;select.disabled=!!m.playlistWriteBusy;
        const add=this._button(t.musicPlaylistAdd,()=>this._submitMusicPlaylist(m,request),"mdi:playlist-plus");
        add.disabled=!!m.playlistWriteBusy||!request.selected;select.onchange=()=>{request.selected=select.value;add.disabled=!!m.playlistWriteBusy||!request.selected;};
        box.append(select);actions.append(add);
      }
      actions.append(close);box.append(actions);return box;
    }
    async _submitMusicPlaylist(m,request){
      if(this._hass.user?.is_admin!==true||m!==this._spotifyState||m.playlistAdd!==request||m.playlistWriteBusy||request.loading||request.status||m.player!==request.player||!m.results.includes(request.row)||m.mode!=="search"||m.detail.length||!request.playlists.some(p=>p.uri===request.selected))return;
      m.playlistWriteBusy=true;request.status="musicPlaylistSending";this._renderSpotify();
      try{
        const result=await this._hass.callWS({type:"nl_radio/spotify_playlist_add_track",entity_id:request.player,playlist_uri:request.selected,track_uri:request.track});
        if(result?.submitted!==true)throw Error("Playlist edit not acknowledged");
        request.status="musicPlaylistSubmitted";
        // Never start playback or replay the write. A subsequent library visit
        // reloads the edited playlist rather than displaying stale cached data.
        if(m.libraryKind==="playlist")m.libraryLoaded=false;
      }catch{request.status="musicPlaylistWriteError";}finally{m.playlistWriteBusy=false;if(m===this._spotifyState)this._renderSpotify();}
    }
    _movablePlaylists(rows){
      const counts=new Map();for(const r of rows)counts.set(r.uri,(counts.get(r.uri)||0)+1);
      return rows.filter(r=>r.kind==="playlist"&&r.uri&&counts.get(r.uri)===1);
    }
    _orderedPlaylists(rows){
      const rank=new Map(this._prefs.musicPlaylistOrder.map((uri,i)=>[uri,i])),pins=new Set(this._prefs.pinnedPlaylists);
      return [...rows].sort((a,b)=>Number(pins.has(b.uri))-Number(pins.has(a.uri))||(rank.get(a.uri)??Infinity)-(rank.get(b.uri)??Infinity));
    }
    _movePlaylist(row,step){
      const m=this._spotifyModel();if(m.busy||m.mode!=="library"||m.libraryKind!=="playlist"||m.detail.length||!m.reorderPlaylists)return;
      const rows=this._movablePlaylists(this._orderedPlaylists(m.library)),from=rows.indexOf(row),to=step==="top"?0:from+step;
      if(from<0||to<0||to>=rows.length||from===to)return;
      rows.splice(to,0,rows.splice(from,1)[0]);
      const ids=rows.map(r=>r.uri),present=new Set(ids);
      this._prefs.musicPlaylistOrder=playlistOrder([...ids,...this._prefs.musicPlaylistOrder.filter(uri=>!present.has(uri))]);
      this._save(["musicPlaylistOrder"]);this._renderSpotify();
    }
    _musicArtwork(row){
      const art=make("div","music-artwork"),ico={playlist:"mdi:playlist-music",album:"mdi:album",artist:"mdi:account-music",track:"mdi:music-note"}[row.kind]||"mdi:music-note";
      art.setAttribute("aria-hidden","true");art.append(icon(ico));
      if(row.image){const img=image(row.image,"spotify-cover","");img.addEventListener("error",()=>{img.hidden=true;});art.append(img);}
      return art;
    }
    _buildMusicPlayer(pick){
      const t=this._t,box=make("section","music-player-card"),art=make("div","music-player-art"),info=make("div","music-player-info"),title=make("h3"),artist=make("div","muted"),album=make("div","muted"),status=make("div","muted");
      info.append(make("div","music-player-label",t.musicPlaying),title,artist,album,status);
      const identity=make("div","music-player-identity");identity.append(art,info);
      const controls=make("div","music-transport"),buttons={};
      for(const [key,label,ico] of [["previous",t.musicPrevious,"mdi:skip-previous"],["play",t.play,"mdi:play"],["stop",t.stop,"mdi:stop"],["next",t.musicNext,"mdi:skip-next"],["shuffle",t.musicShuffle,"mdi:shuffle"],["repeat",t.repeat,"mdi:repeat"],["mute",t.mute,"mdi:volume-off"]]){
        const b=this._button(label,()=>this._musicTransport(key),ico);if(key==="play")b.classList.add("primary");buttons[key]=b;controls.append(b);
      }
      const seekRow=make("div","music-seek"),position=make("input"),elapsed=make("span","muted"),duration=make("span","muted");
      position.type="range";position.min="0";position.step="1";position.setAttribute("aria-label",t.musicPosition);
      position.addEventListener("input",()=>{elapsed.textContent=this._musicTime(Number(position.value));position._editing=true;});
      position.addEventListener("change",()=>{position._editing=false;this._musicTransport("seek",Number(position.value));});
      position.addEventListener("blur",()=>{position._editing=false;this._refreshMusicPlayer();});seekRow.append(elapsed,position,duration);
      const volumeRow=make("label","music-volume"),volume=make("input"),volumeValue=make("span","muted");
      volume.type="range";volume.min="0";volume.max="100";volume.step="1";volume.setAttribute("aria-label",t.volume);
      volume.addEventListener("input",()=>{volumeValue.textContent=volume.value+"%";volume._editing=true;});
      volume.addEventListener("change",()=>{volume._editing=false;this._musicTransport("volume",Number(volume.value));});
      volumeWheel(volume,n=>{volume._editing=false;return this._musicTransport("volume",n);},()=>this._prefs.volumeWheel===true);volume.addEventListener("blur",()=>{volume._editing=false;this._refreshMusicPlayer();});
      volumeRow.append(make("span","muted",t.volume),volume,this._buildVolumeButtons(volume,n=>this._stepVolume(this._musicSelection().players,n,"spotify")),volumeValue);
      const error=make("div","notice");error.setAttribute("role","status");
      const playbackNotice=make("div","music-playback-notice muted");playbackNotice.setAttribute("role","status");
      const actions=make("div","music-player-actions"),picker=make("div","music-speaker-picker"),label=make("label","muted",t.spotifyPlayer);pick.id="nlradio-music-player";label.htmlFor=pick.id;picker.append(label,pick);
      const m=this._spotifyModel(),routeLink=this._button("",()=>this._openMultiDestinations("spotify"),"mdi:speaker-multiple");routeLink.classList.add("route-link");
      this._updateRouteLink(routeLink,this._musicSelection(m).ids);picker.append(routeLink);
      actions.append(picker,controls,seekRow,volumeRow,error,playbackNotice);box.append(identity,actions);
      box.setAttribute("aria-label",t.musicPlayerTitle);
      this._musicControls={art, title,artist,album,status,buttons,seekRow,position,elapsed,duration,volume,volumeValue,error,playbackNotice,artUrl:null};return box;
    }
    _visiblePages(){const available=new Set(["radio",...(this._hasMultiroom()?["multiroom"]:[]),...(this._hasSpotify()?["spotify"]:[])]);const pages=this._prefs.pageOrder.filter(p=>available.has(p)&&!this._prefs.pageHidden.includes(p));return pages.length?pages:["radio"];}
    _mainPageSettings(){
      const t=this._t,section=make("section","appearance"),labels={radio:"Radio",multiroom:"Multiroom",spotify:"Spotify"};section.append(make("h3","layout-heading",t.mainTabs));
      for(const [i,page] of this._prefs.pageOrder.entries()){const row=make("div","settings-row"),vis=make("input");vis.type="checkbox";vis.checked=!this._prefs.pageHidden.includes(page);vis.disabled=vis.checked&&this._prefs.pageHidden.length>=2;vis.setAttribute("aria-label",t.mainTabs+" · "+labels[page]);vis.onchange=()=>{this._prefs.pageHidden=vis.checked?this._prefs.pageHidden.filter(x=>x!==page):[...this._prefs.pageHidden,page];this._save(["pageHidden"]);this._render();};row.append(make("span","",labels[page]),vis);for(const step of [-1,1]){const b=this._button("",()=>{const order=[...this._prefs.pageOrder];[order[i],order[i+step]]=[order[i+step],order[i]];this._prefs.pageOrder=order;this._save(["pageOrder"]);this._render();},step<0?"mdi:arrow-up":"mdi:arrow-down");b.disabled=i+step<0||i+step>=3;b.setAttribute("aria-label",(step<0?t.up:t.down)+" · "+labels[page]);row.append(b);}section.append(row);}
      const row=make("label","settings-row"),pick=make("select");pick.append(new Option(t.lastPage,"last"));for(const k of mainPages)pick.append(new Option(labels[k],k));pick.value=this._prefs.startPage;pick.onchange=()=>{this._prefs.startPage=pick.value;this._save(["startPage"]);};row.append(make("span","",t.startPage),pick);section.append(row,this._button(t.resetLocal,()=>{if(this._spotifyState?.playBusy||!window.confirm?.(t.resetLocalConfirm))return;const fresh=defaults();this._prefs=fresh;this._save(Object.keys(fresh));this._spotifyState=null;this._queueView=null;this._musicPage=false;this._multiPage=false;this._mini=false;this._compactMusic=false;this._filter=false;this._layoutSig=null;this._render();},"mdi:restore"));return section;
    }
    _sampleCover(artwork,picture){try{if(this._musicControls?.artUrl!==picture||!this._prefs.coverColors)return;const canvas=document.createElement("canvas");canvas.width=canvas.height=12;const ctx=canvas.getContext("2d",{willReadFrequently:true});ctx.drawImage(artwork,0,0,12,12);const data=ctx.getImageData(0,0,12,12).data;let best=null,score=0;for(let i=0;i<data.length;i+=4){const c=[data[i],data[i+1],data[i+2]],max=Math.max(...c),min=Math.min(...c),rank=(max-min)*(1-Math.abs(max-160)/255);if(data[i+3]>200&&rank>score){best=c;score=rank;}}if(best){this._coverAccent=stationRGB(best);this._applyAppearance();}}catch{/* Cross-origin artwork is not readable; retain selected theme. */}}
    _refreshBottomPlayer(){
      if(!this._bottomPlayer||!this._t||!this._data)return;
      const music=this._musicPage&&this._hasSpotify(),p=music?this._spotifyPlayers().find(x=>x.id===this._spotifyState?.player):this._selectedPlayer(),a=p?.s.attributes||{},active=["playing","paused","buffering"].includes(p?.s.state),t=this._t;
      this._bottomPlayer.hidden=!!this._embed||!this._prefs.miniBar||!active||this._full||this._mini||this._multiPage||this._compactMusic;if(this._bottomPlayer.hidden)return;
      const signature=JSON.stringify([music,p.id,p.s.state,a.media_title,a.media_artist,this._busy,this._musicTransportBusy,this._musicStopBusy]);if(this._bottomSig===signature)return;this._bottomSig=signature;
      const title=make("strong","",[a.media_title||p.name,a.media_artist].filter(Boolean).join(" · ")),play=this._button(p.s.state==="playing"?t.pause:t.resume,()=>music?this._musicTransport("play"):this._call("media_player",p.s.state==="playing"?"media_pause":"media_play"),p.s.state==="playing"?"mdi:pause":"mdi:play"),stop=this._button(t.stop,()=>music?this._musicTransport("stop"):this._call("media_player","media_stop"),"mdi:stop");play.setAttribute("aria-label",p.s.state==="playing"?t.pause:t.resume);stop.setAttribute("aria-label",t.stop);this._bottomPlayer.replaceChildren(title,play,stop);
    }
    async _enqueueMusic(row,enqueue){
      const m=this._spotifyState,selection=this._musicSelection(m),uri=musicResultUri(row,"track");
      if(!m||m.busy||m.playBusy||!uri||!["next","add"].includes(enqueue)||!selection.complete||!this._musicRows(m).includes(row)||row.canPlay===false)return;
      const queue={model:m,player:m.player,cancelled:false,inFlight:new Set(),lateStops:new Set()};this._musicQueue=queue;
      m.playBusy=true;this._refreshMusicPlayer();try{const results=await Promise.allSettled(this._transportTargets(selection.players).map(async p=>{if(queue.cancelled)return;queue.inFlight.add(p.id);try{await this._hass.callService("music_assistant","play_media",{entity_id:p.id,media_id:uri,media_type:"track",enqueue});}finally{queue.inFlight.delete(p.id);if(queue.lateStops.delete(p.id)&&this._musicQueue===queue)await this._hass.callService("media_player","media_stop",{entity_id:p.id});}}));m.playStatus=queue.cancelled?"":results.some(r=>r.status==="rejected")?"musicPartial":"spotifySent";}finally{if(this._musicQueue===queue)this._musicQueue=null;m.playBusy=false;m.queueCancelling=false;m.queueStopSent=false;this._renderSpotify();if(this._queueOpen)this._loadQueue(0);}
    }
    async _createMusicPlaylist(name){
      const m=this._spotifyState;name=text(name).trim();if(!m||m.createBusy||this._hass.user?.is_admin!==true||!name||name.length>100)return;
      m.createBusy=true;this._renderSpotify();try{const r=await this._hass.callWS({type:"nl_radio/spotify_playlist_create",entity_id:m.player,name});if(!r?.name)throw Error();m.createMessage=this._t.queueSubmitted;await this._loadMusicLibrary();}catch{m.createMessage=this._t.createPlaylistError;}finally{m.createBusy=false;this._renderSpotify();}
    }
    _renderRecentMusic(){const t=this._t,section=make("details","recent-music");section.append(make("summary","",t.recentMusic));for(const row of this._prefs.recentMusic.slice(0,15)){const line=make("div","queue-row");line.append(make("strong","",[row.name,row.artist].filter(Boolean).join(" · ")),this._button(t.play,()=>this._playSpotify(row),"mdi:play"));section.append(line);}section.append(this._button(t.clearRecent,()=>{this._prefs.recentMusic=[];this._save(["recentMusic"]);this._renderSpotify();},"mdi:delete-outline"));return section;}
    async _loadQueue(offset=0){
      const m=this._spotifyState;if(!m||this._queueView?.busy&&this._queueView.player===m.player)return;const player=m.player,view={player,offset,busy:true};this._queueView=view;this._renderSpotify();
      try{let data;if(this._hass.user?.is_admin===true){try{data=await this._hass.callWS({type:"nl_radio/spotify_queue",entity_id:player,offset});}catch{/* fallback to HA action with user access */}}if(!data&&this._hass.services?.music_assistant?.get_queue){const r=await this._hass.callWS({type:"call_service",domain:"music_assistant",service:"get_queue",service_data:{entity_id:player,limit:100,offset},return_response:true});const q=r?.response?.[player];if(q){data={current:q.current_item,next:q.next_item,items:Array.isArray(q.queue_items)?q.queue_items.map((x,i)=>({name:x.name,index:offset+i})):Array.isArray(q.items)?q.items.map((x,i)=>({name:x.name,index:offset+i})):[],total:Number(q.items)||0,editable:false};}}if(!data||!Array.isArray(data.items))throw Error();view.data=data;}catch{view.error=true;}finally{view.busy=false;if(this._spotifyState===m&&m.player===player&&this._queueView===view)this._renderSpotify();}
    }
    _renderQueue(){const t=this._t,m=this._spotifyState,section=make("details","queue-panel");section.open=!!this._queueOpen;section.append(make("summary","",t.queue));section.addEventListener("toggle",()=>{if(section.isConnected===false&&this.isConnected)return;const was=this._queueOpen;this._queueOpen=section.open;if(section.open&&!was&&(!this._queueView||this._queueView.player!==m.player))this._loadQueue(0);});const view=this._queueView?.player===m.player?this._queueView:null;const refresh=this._button(t.musicRefresh,()=>this._loadQueue(view?.offset||0),"mdi:refresh");refresh.disabled=!!view?.busy;section.append(refresh);if(view?.busy)section.append(make("div","muted",t.spotifyBusy));if(view?.error)section.append(make("div","notice",t.queueUnavailable));const q=view?.data;if(!q)return section;for(const [label,row] of [[t.queueCurrent,q.current],[t.queueNext,q.next]])if(row?.name)section.append(make("div","muted",label+": "+text(row.name)));for(const row of q.items){const line=make("div","queue-row");line.append(make("strong","",(row.index+1)+". "+text(row.name)));if(q.editable&&Number.isInteger(q.current_index)&&row.index>q.current_index&&row.id&&this._hass.user?.is_admin===true&&!m.playBusy){for(const [action,label,ico] of [["up",t.up,"mdi:arrow-up"],["down",t.down,"mdi:arrow-down"],["next",t.queuePlayNext,"mdi:playlist-play"],["remove",t.removeQueue,"mdi:delete-outline"]]){const b=this._button(label,()=>this._editQueue(row,action),ico);b.disabled=action==="up"&&row.index<=q.current_index+1||action==="down"&&row.index>=q.total-1;line.append(b);}}section.append(line);}const prev=this._button(t.queuePreviousPage,()=>this._loadQueue(Math.max(0,view.offset-100)),"mdi:chevron-left"),next=this._button(t.queueNextPage,()=>this._loadQueue(view.offset+100),"mdi:chevron-right");prev.disabled=view.offset===0;next.disabled=view.offset+100>=q.total;section.append(prev,next);return section;}
    async _editQueue(row,action){const m=this._spotifyState,view=this._queueView;if(!m||m.playBusy||view?.busy||view?.player!==m.player||!view.data?.editable||!view.data.items.includes(row)||this._hass.user?.is_admin!==true)return;view.busy=true;this._renderSpotify();try{await this._hass.callWS({type:"nl_radio/spotify_queue_edit",entity_id:m.player,item_id:row.id,index:row.index,action});}catch{view.error=true;}finally{view.busy=false;if(this._queueView===view&&this._spotifyState===m){const failed=view.error;await this._loadQueue(view.offset);if(failed&&this._queueView?.player===m.player){this._queueView.error=true;this._renderSpotify();}}}}
    _renderSpeakerGroups(){const t=this._t,section=make("section","box"),row=make("div","multi-presets");section.append(make("h3","section-title",t.groupPresets));const music=this._prefs.multiSource==="spotify"&&this._hasSpotify(),m=music?this._spotifyModel():null,player=music?m.player:this._prefs.player,extra=music?m.extraPlayers:this._prefs.extraPlayers,players=music?this._spotifyPlayers():this._data.players,locked=music?(m.busy||m.playBusy):this._busy;
      const name=make("input","search");name.placeholder=t.groupName;name.setAttribute("aria-label",t.groupName);name.maxLength=60;const save=this._button(t.saveGroup,()=>{const label=name.value.trim();if(!label||!player||locked)return;this._prefs.speakerGroups=namedGroups([{name:label,player,extra},...this._prefs.speakerGroups.filter(g=>g.name!==label)]);this._save(["speakerGroups"]);this._renderMultiroom();},"mdi:content-save-outline");save.disabled=!!locked||!player;row.append(name,save);section.append(row);
      for(const g of this._prefs.speakerGroups){const line=make("div","multi-presets"),valid=[g.player,...g.extra].every(id=>players.some(p=>p.id===id));const b=this._button(g.name,()=>{if(locked||!valid)return;if(music){if(m.player!==g.player)this._setMusicPlayer(g.player,g.extra);else{m.extraPlayers=[...g.extra];this._prefs.musicExtraPlayers=m.extraPlayers;this._save(["musicExtraPlayers"]);this._renderSpotify();}}else{this._prefs.player=g.player;this._prefs.extraPlayers=[...g.extra];this._save(["player","extraPlayers"]);this._render();}},"mdi:speaker-multiple");b.disabled=!!locked||!valid;if(!valid)b.title=t.groupUnavailableLabel;const remove=this._button("×",()=>{this._prefs.speakerGroups=this._prefs.speakerGroups.filter(x=>x!==g);this._save(["speakerGroups"]);this._renderMultiroom();});remove.setAttribute("aria-label",t.unpinPlaylist+" "+g.name);line.append(b,remove);section.append(line);}return section;}
    async _stopAllRooms(){const {visible}=this._multiModel();const pending=this._spotifyState?.playBusy?this._musicTransport("stop"):Promise.resolve();await Promise.allSettled([pending,this._multiAction(visible.map(p=>p.id),"media_stop",undefined,true)]);}
    async _transferMusic(source,target){if(!this._hass.services?.music_assistant?.transfer_queue||source===target||this._spotifyState?.playBusy||!this._spotifyPlayers().some(p=>p.id===source)||!this._spotifyPlayers().some(p=>p.id===target&&this._multiGroup(p)?.length===1)||!window.confirm?.(this._t.transferConfirm))return;try{await this._hass.callService("music_assistant","transfer_queue",{source_player:source,entity_id:target,auto_play:true});this._multiMessage=this._t.queueSubmitted;}catch{this._multiMessage=this._t.partialError;}this._renderMultiroom();}
    _musicTime(value){const seconds=Math.max(0,Math.floor(value||0));return Math.floor(seconds/60)+":"+String(seconds%60).padStart(2,"0");}
    _musicPosition(state){
      const a=state?.attributes||{},duration=Number.isFinite(a.media_duration)&&a.media_duration>0?a.media_duration:0;
      const base=Number.isFinite(a.media_position)?Math.max(0,a.media_position):null,updated=Date.parse(a.media_position_updated_at);
      const delta=state?.state==="playing"&&Number.isFinite(updated)?Math.max(0,(Date.now()-updated)/1000):0;
      return {duration,pos:base===null?null:Math.min(duration||Infinity,base+delta)};
    }
    _refreshMusicPlayer(){
      const c=this._musicControls,m=this._spotifyState,t=this._t;if(!c||!m||!t)return;
      const p=this._spotifyPlayers().find(x=>x.id===m.player),state=p?.s,a=state?.attributes||{},active=["playing","paused","buffering"].includes(state?.state);
      const set=(node,value)=>{if(node.textContent!==value)node.textContent=value;};
      set(c.title,active?text(a.media_title)||t.noTrack:t.musicIdle);set(c.artist,active?text(a.media_artist):"");set(c.album,active?text(a.media_album_name):"");
      set(c.status,[p?.name,state?.state].filter(Boolean).join(" · "));
      const picture=active?(safeImage(a.entity_picture_local)||safeImage(a.entity_picture)):"";
      if(c.artUrl!==picture){c.artUrl=picture;this._coverAccent=null;const artwork=picture?image(picture,"",""):icon("mdi:music-note");c.art.replaceChildren(artwork);if(picture)artwork.addEventListener("load",()=>this._sampleCover(artwork,picture));}
      if(active){const uri=spotifyUri({uri:a.media_content_id},"track");if(uri&&this._recentLast!==uri){this._recentLast=uri;this._prefs.recentMusic=[{uri,name:text(a.media_title)||uri,artist:text(a.media_artist),kind:"track",canPlay:true},...this._prefs.recentMusic.filter(r=>r.uri!==uri)].slice(0,30);this._save(["recentMusic"]);}}else this._recentLast=null;
      this._refreshBottomPlayer();
      const selection=this._musicSelection(m),targets=this._transportTargets(selection.players),playing=state?.state==="playing",muted=selection.players.length>0&&selection.players.every(x=>x.s.attributes.is_volume_muted===true),shuffled=targets.length>0&&targets.every(x=>x.s.attributes.shuffle===true);
      const defs={previous:[16,t.musicPrevious,"mdi:skip-previous"],play:playing?[1,t.pause,"mdi:pause"]:[16384,t.play,"mdi:play"],stop:[4096,t.stop,"mdi:stop"],next:[32,t.musicNext,"mdi:skip-next"],shuffle:[32768,t.musicShuffle,"mdi:shuffle"],repeat:[262144,t.repeat,"mdi:repeat"],mute:[8,muted?t.musicUnmute:t.mute,muted?"mdi:volume-high":"mdi:volume-off"]};
      for(const [key,[flag,label,ico]] of Object.entries(defs)){const b=c.buttons[key];set(b.querySelector("span"),label);b.querySelector("ha-icon").setAttribute("icon",ico);b.disabled=(key==="stop"?this._musicStopBusy:this._musicTransportBusy||this._musicStopBusy)||(key==="shuffle"?!this._musicShuffleSupported(m):!(key==="mute"?selection.players:targets).some(x=>supported(x,flag)));b.setAttribute("aria-label",label);b.title=label;}
      c.buttons.repeat.hidden=!this._hass.services?.media_player?.repeat_set||!targets.some(x=>supported(x,262144));c.buttons.repeat.disabled=!targets.length||targets.some(x=>!supported(x,262144))||this._musicTransportBusy||this._musicStopBusy;const repeat=targets[0]?.s.attributes.repeat||"off";c.buttons.repeat.querySelector("ha-icon").setAttribute("icon",repeat==="one"?"mdi:repeat-once":repeat==="all"?"mdi:repeat":"mdi:repeat-off");c.buttons.repeat.setAttribute("aria-pressed",String(repeat!=="off"));c.buttons.repeat.title=t.repeat+" · "+repeat;
      c.buttons.mute.setAttribute("aria-pressed",String(muted));c.buttons.shuffle.setAttribute("aria-pressed",targets.some(x=>x.s.attributes.shuffle===true)&&!shuffled?"mixed":String(shuffled));
      const {duration,pos}=this._musicPosition(state);c.seekRow.hidden=!active||!duration||pos===null;
      c.position.max=String(duration||1);c.position.disabled=this._musicTransportBusy||this._musicStopBusy||!supported(p,2)||c.seekRow.hidden;
      if(!c.position._editing){c.position.value=String(Math.floor(pos||0));set(c.elapsed,this._musicTime(pos));}set(c.duration,this._musicTime(duration));
      this._refreshMusicVolume();
      set(c.error,!selection.complete?t.missingSpeakers:this._musicControlError?t.musicPlayerError:"");
      const playbackMessage=m.queueCancelling?(m.queueStopSent?t.musicQueueDraining:t.musicQueueCancelling):m.queueAppending?t.musicQueueAppending:m.playBusy?t.musicPlayPending:t[m.playStatus]||"";
      set(c.playbackNotice,playbackMessage);c.playbackNotice.hidden=!playbackMessage;
    }
    async _musicTransport(key,value){
      const m=this._spotifyState,p=this._spotifyPlayers().find(x=>x.id===m?.player),selection=this._musicSelection(m);if(!p||!this._hasSpotify()||(key==="stop"?this._musicStopBusy:this._musicTransportBusy||this._musicStopBusy))return;
      const targets=this._transportTargets(selection.players),playing=p.s.state==="playing",allMuted=selection.players.every(x=>x.s.attributes.is_volume_muted===true),allShuffled=targets.every(x=>x.s.attributes.shuffle===true);
      const actions={previous:[16,"media_previous_track"],play:playing?[1,"media_pause"]:[16384,"media_play"],stop:[4096,"media_stop"],next:[32,"media_next_track"],shuffle:[32768,"shuffle_set",{shuffle:!allShuffled}],repeat:[262144,"repeat_set",{repeat:({off:"all",all:"one",one:"off"})[p.s.attributes.repeat]||"all"}],mute:[8,"volume_mute",{is_volume_muted:!allMuted}],volume:[4,"volume_set",{volume_level:value/100}],seek:[2,"media_seek",{seek_position:value}]};
      const action=actions[key];if(!action||key==="shuffle"&&!this._musicShuffleSupported(m)||key==="repeat"&&(!this._hass.services?.media_player?.repeat_set||!selection.complete||targets.some(x=>!supported(x,262144))))return;
      if(key==="volume"&&(!Number.isFinite(value)||value<0||value>100))return;
      if(key==="seek"&&(!Number.isFinite(value)||value<0||value>this._musicPosition(p.s).duration||!["playing","paused","buffering"].includes(p.s.state)))return;
      const chosen=(key==="seek"?[p]:["volume","mute"].includes(key)?selection.players:targets).filter(x=>supported(x,action[0])&&(key!=="volume"||Number.isFinite(x.s.attributes.volume_level)));
      if(!chosen.length)return;
      const lock=key==="stop"?"_musicStopBusy":"_musicTransportBusy";
      this._musicControlError=false;this[lock]=true;
      const queue=this._musicQueue;
      if(key==="stop"&&queue?.model===m){
        queue.cancelled=true;
        // Only requests already in flight can arrive after this immediate stop.
        for(const target of queue.inFlight)if(chosen.some(x=>x.id===target))queue.lateStops.add(target);
        m.queueCancelling=true;m.queueStopSent=false;this._renderSpotify();
      }
      this._refreshMusicPlayer();this._renderMultiroom();
      try{
        const outcomes=await Promise.allSettled(chosen.map(async x=>this._hass.callService("media_player",action[1],{entity_id:x.id,...action[2]})));
        if(outcomes.some(x=>x.status==="rejected")&&this._spotifyState===m)this._musicControlError=true;
        else if(key==="stop"&&queue?.model===m&&this._musicQueue===queue&&this._spotifyState===m){m.queueStopSent=true;this._renderSpotify();}
      }finally{this[lock]=false;this._refreshMusicPlayer();this._renderMultiroom();}
    }
    _musicRows(m){return [...this._prefs.recentMusic,...m.results,...m.library,...m.detail.flatMap(d=>[d.row,...d.items])];}
    async _browseSpotifyPlaylists(player,valid){
      const browse=async folder=>{
        const payload=await this._hass.callWS({type:"media_player/browse_media",entity_id:player.id,...(folder?{media_content_type:folder.media_content_type,media_content_id:folder.media_content_id}:{})});
        if(!Array.isArray(payload?.children))throw Error("Invalid media browse response");
        return payload.children;
      };
      const root=await browse();if(!valid())return null;
      const providers=root.filter(item=>/^spotify(?:--[A-Za-z0-9_-]+)?:\/\/$/.test(spotifyFolderPath(item)));
      const rows=[],seen=new Set();let found=false;
      for(const provider of providers){
        const folders=await browse(provider);if(!valid())return null;
        const folder=folders.find(item=>spotifyFolderPath(item)===spotifyFolderPath(provider)+"playlists");
        if(!folder)continue;
        const items=await browse(folder);if(!valid())return null;found=true;
        for(const item of items){const row=browseMusicRow(item);if(row?.kind==="playlist"&&row.uri&&!seen.has(row.uri)){seen.add(row.uri);rows.push({...row,spotifyProvider:true});}}
      }
      return found?rows:null;
    }
    async _browseSpotifyLibraryFallback(player,valid){
      const payload=await this._hass.callWS({type:"media_player/browse_media",entity_id:player.id,media_content_type:"playlist",media_content_id:"playlists"});
      if(!valid())return null;
      if(!Array.isArray(payload?.children))return null;
      const rows=payload.children.map(browseMusicRow).filter(row=>row?.kind==="playlist"&&row.uri);
      const direct=rows.filter(row=>row.spotify),candidates=[...new Set(rows.filter(row=>!row.spotify&&/^library:\/\/playlist\/\d+$/.test(row.uri)).map(row=>row.uri))];
      if(!candidates.length)return direct;
      let result;
      try{result=await this._hass.callWS({type:"nl_radio/spotify_playlist_ids",entity_id:player.id,uris:candidates.slice(0,500)});}catch{return direct.length?direct:null;}
      if(!valid())return null;
      if(!Array.isArray(result?.uris))return direct.length?direct:null;
      const confirmed=new Set(result.uris.filter(uri=>candidates.includes(uri)));
      return rows.filter(row=>row.spotify||confirmed.has(row.uri)).map(row=>({...row,spotifyProvider:true}));
    }
    async _browsePlaylistPages(player,row,valid){
      // Read only track metadata. Keep duplicates and original provider order.
      const rows=[],pages=new Set();let offset=0;
      while(offset<10000){
        let page;
        try{page=await this._hass.callWS({type:"nl_radio/spotify_playlist_tracks",entity_id:player.id,media_content_id:row.uri,offset});}
        catch{return offset?{rows,partial:true}:null;}
        if(!valid())return null;
        if(!Array.isArray(page?.children)||!("next_offset" in page))return offset?{rows,partial:true}:null;
        const signature=JSON.stringify(page.children.map(item=>item.media_content_id));
        if(page.children.length&&pages.has(signature))return {rows,partial:true};
        if(page.children.length)pages.add(signature);
        rows.push(...page.children.map(browseMusicRow).filter(Boolean));
        if(page.next_offset===null)return {rows,partial:false};
        if(page.next_offset!==offset+500)return {rows,partial:true};
        offset=page.next_offset;
      }
      return {rows,partial:true};
    }
    async _browseMusic(row=null,saved=null){
      const m=this._spotifyModel(),player=this._spotifyPlayers().find(p=>p.id===m.player);
      if(!this._hasSpotify()||!player||m.busy||!supported(player,browseFlag))return;
      if(row&&(!this._musicRows(m).includes(row)||!musicResultUri(row,row.kind)||row.kind==="track"||row.canExpand===false))return;
      if(!row&&(!spotifyKinds.includes(m.libraryKind)||m.mode!=="library"))return;
      const req=this._spotifyRequest=(this._spotifyRequest||0)+1,valid=()=>req===this._spotifyRequest&&m===this._spotifyState;
      if(!row&&!m.restoring&&m.libraryLoaded)this._holdMusicScroll();
      const parentLimit=m.limit,parentScroll=this._musicScrollTop();
      m.busy=true;m.status="";m.browseStatus="";m.retry=null;if(row||!m.libraryLoaded)m.limit=50;
      if(row){
        this._releaseMusicScroll();
        m.detail.push({row,items:[],parentLimit:saved?.parentLimit||parentLimit,parentScroll:saved?.parentScroll??parentScroll,trackSort:row.kind==="playlist"?this._playlistSort(m,row,saved):"original",partial:false});
        if(!saved)this._rememberMusicCollection(m);
      }
      this._renderSpotify();
      try{
        if(!row&&m.libraryKind==="playlist"&&m.playlistSource==="spotify"){
          let playlists=null;
          try{playlists=await this._browseSpotifyPlaylists(player,valid);}catch{/* Older HA may not expose provider folders. */}
          if(!valid())return;
          if(!playlists?.length)playlists=await this._browseSpotifyLibraryFallback(player,valid);
          if(!valid())return;
          m.library=playlists||[];m.libraryLoaded=playlists!==null;if(playlists===null)m.browseStatus="musicSpotifyPlaylistUnavailable";else if(!playlists.length)m.browseStatus="musicSpotifyPlaylistUnconfirmed";return;
        }
        if(row?.kind==="playlist"){
          const result=await this._browsePlaylistPages(player,row,valid);
          if(!valid())return;
          if(result){const detail=m.detail[m.detail.length-1];detail.items=result.rows;detail.partial=result.partial;if(detail.partial)detail.trackSort="original";return;}
        }
        const payload=await this._hass.callWS({type:"media_player/browse_media",entity_id:player.id,media_content_type:row?row.kind:m.libraryKind,media_content_id:row?row.uri:m.libraryKind+"s"});
        if(!valid())return;
        if(!Array.isArray(payload?.children))throw Error("Invalid media browse response");
        const rows=payload.children.map(browseMusicRow).filter(Boolean);
        if(row){const detail=m.detail[m.detail.length-1];detail.items=rows;detail.partial=row.kind==="playlist"&&payload.children.length>=500;if(detail.partial)detail.trackSort="original";}else{m.library=rows;m.libraryLoaded=true;}
      }catch{if(valid()){const filtered=!row&&m.libraryKind==="playlist"&&m.playlistSource==="spotify";if(filtered){m.library=[];m.libraryLoaded=false;}m.browseStatus=filtered?"musicSpotifyPlaylistUnavailable":"musicBrowseError";}}finally{if(valid()){m.busy=false;this._renderSpotify();if(row&&this._musicPage&&!this._spotify.hidden){const header=this._spotify.querySelector(".music-detail");if(header?.getBoundingClientRect){const owner=this._musicScrollOwner();owner.scrollTop+=header.getBoundingClientRect().top-this._musicViewportTop(owner)-100;}}if(!row)await this._restoreMusicCollection(m);}}
    }
    _playlistSort(m,row,saved=null){
      const sorts=readPrefs(this._key).musicTrackSorts;
      return sorts.find(x=>x.player===m.player&&x.uri===row.uri)?.sort||saved?.trackSort||"original";
    }
    _rememberPlaylistSort(m,detail){
      const entry={player:m.player,uri:detail.row.uri,sort:detail.trackSort};
      const latest=readPrefs(this._key).musicTrackSorts;
      this._prefs.musicTrackSorts=musicTrackSorts([entry,...latest.filter(x=>x.player!==entry.player||x.uri!==entry.uri)]);
      this._save(["musicTrackSorts"]);
    }
    _clearMusicCollection(m){
      m.restoreCollection=null;this._prefs.musicCollection=null;this._save(["musicCollection"]);
    }
    _rememberMusicCollection(m){
      m.restoreCollection=null;
      this._prefs.musicCollection=musicCollection({player:m.player,mode:m.mode,query:m.query,artist:m.artist,path:m.detail.map(d=>({uri:d.row.uri,kind:d.row.kind,trackSort:d.trackSort,parentLimit:d.parentLimit,parentScroll:d.parentScroll}))});
      this._save(["musicCollection"]);
    }
    async _restoreMusicCollection(m){
      const saved=m.restoreCollection;
      if(!saved||m.restoring||m.busy||m.detail.length||m.mode!==saved.mode||m.player!==saved.player||m.browseStatus||m.status)return;
      m.restoreCollection=null;m.restoring=true;
      try{
        for(const entry of saved.path){
          const rows=m.detail.at(-1)?.items||(m.mode==="library"?m.library:m.results);
          const row=rows.find(r=>r.uri===entry.uri&&r.kind===entry.kind&&r.canExpand!==false);
          if(!row||m!==this._spotifyState)break;
          await this._browseMusic(row,entry);
          if(m!==this._spotifyState||m.browseStatus)break;
        }
      }finally{m.restoring=false;}
    }
    _rememberMusicView(m){
      const fields={musicMode:m.mode,musicLibraryKind:m.libraryKind,musicSearchKind:m.kind,musicPlaylistSource:m.playlistSource};
      const changed=Object.keys(fields).filter(key=>this._prefs[key]!==fields[key]);
      if(changed.length){Object.assign(this._prefs,fields);this._save(changed);}
    }
    _ensureMusicLibrary(){
      const m=this._spotifyState;
      if(!m||m.busy||m.detail.length||m.restoring)return;
      if(m.mode==="library"&&!m.libraryLoaded&&!m.browseStatus)this._loadMusicLibrary();
      else if(m.mode==="library"&&m.libraryLoaded&&m.restoreCollection)this._restoreMusicCollection(m);
      else if(m.mode==="search"&&m.restoreCollection?.mode==="search"&&m.restoreCollection.player===m.player){
        m.query=m.restoreCollection.query;m.artist=m.restoreCollection.artist;this._searchSpotify(true);
      }
    }
    _loadMusicLibrary(){return this._browseMusic();}
    _openMusicCollection(row){return this._browseMusic(row);}
    async _searchSpotify(restore=false){
      const m=this._spotifyModel(),h=this._hass,player=this._spotifyPlayers().find(p=>p.id===m.player),query=m.query.trim().slice(0,200),kind=m.kind,kinds=kind==="all"?spotifyKinds:[kind];
      if(!this._hasSpotify()||!player||!query||m.busy||!kinds.every(k=>spotifyKinds.includes(k)))return;
      const request=this._spotifyRequest=(this._spotifyRequest||0)+1,valid=()=>request===this._spotifyRequest&&m===this._spotifyState;
      this._holdMusicScroll();m.busy=true;m.mode="search";m.playlistAdd=null;this._rememberMusicView(m);m.detail=[];if(!restore)this._clearMusicCollection(m);m.results=[];m.status="";m.retry=null;m.limit=50;this._renderSpotify();
      try{
        let entry=h.entities?.[player.id]?.config_entry_id;
        if(!entry)entry=(await h.callWS({type:"config/entity_registry/get",entity_id:player.id}))?.config_entry_id;
        if(typeof entry!=="string"||!entry)throw Error("Music Assistant config entry unavailable");
        if(!valid())return;
        const result=await h.callWS({type:"call_service",domain:"music_assistant",service:"search",service_data:{config_entry_id:entry,name:query,media_type:kinds,limit:25,library_only:false,...(kind==="track"&&m.artist?{artist:m.artist.slice(0,200)}:{})},return_response:true});
        if(!valid())return;
        const payload=result?.response??result;if(!payload||!kinds.some(k=>Array.isArray(payload[k+"s"])))throw Error("Invalid search response");
        const seen=new Set(),confirmed=[],library=[];
        for(const k of kinds)for(const row of (Array.isArray(payload[k+"s"])?payload[k+"s"]:[]).slice(0,25)){
          const uri=musicResultUri(row,k);if(!uri||seen.has(uri)||!text(row.name).trim())continue;seen.add(uri);
          const artist=Array.isArray(row.artists)?row.artists.map(a=>text(a?.name)).filter(Boolean).join(", "):"",art=text(row.image);
          const item={uri,kind:k,name:text(row.name).slice(0,300),artist:artist.slice(0,300),image:safeImage(art),spotify:spotifyUri(row,k)};
          (item.spotify?confirmed:library).push(item);
        }
        m.results=[...confirmed,...library];if(!m.results.length)m.status="spotifyNoResults";
      }catch{if(valid())m.status="spotifyError";}finally{if(valid()){m.busy=false;this._renderSpotify();if(restore){if(m.status)m.restoreCollection=null;else await this._restoreMusicCollection(m);}}}
    }
    _sortedPlaylistQueue(m,row){
      const detail=m.detail.at(-1);
      if(!detail||detail.row.kind!=="playlist"||detail.partial||!detail.trackSort||detail.trackSort==="original")return null;
      const ordered=sortedPlaylistTracks(detail.items,detail.trackSort,this._lang);
      const start=row===detail.row?0:ordered.indexOf(row);
      if(start<0)return null;
      return ordered.slice(start).filter(item=>item.canPlay!==false).map(item=>musicResultUri(item,"track")).filter(Boolean);
    }
    async _playSpotify(row,retry=false,shuffle=false){
      const m=this._spotifyModel(),player=this._spotifyPlayers().find(p=>p.id===m.player),uri=musicResultUri(row,row.kind),spotify=row.spotify||spotifyUri(row,row.kind);
      const selection=this._musicSelection(m);
      if(!this._hasSpotify()||m.busy||m.playBusy||this._musicTransportBusy||this._musicStopBusy||!selection.complete||!player||shuffle&&(row.kind!=="playlist"||!this._musicShuffleSupported(m))||!this._musicRows(m).includes(row)||!uri||row.canPlay===false||retry&&(!spotify||m.retry!==row))return;
      const orderedQueue=!retry&&!shuffle?this._sortedPlaylistQueue(m,row):null;
      if(orderedQueue&&!orderedQueue.length){m.playStatus="spotifyPlayError";this._renderSpotify();return;}
      const mediaId=orderedQueue??(retry?"https://open.spotify.com/"+row.kind+"/"+spotify.split("/").pop():uri);
      const targets=this._transportTargets(selection.players);
      // Browse/search navigation owns _spotifyRequest. Playback has its own
      // lifetime so changing tabs, opening a collection or refreshing the
      // library cannot invalidate the captured, ordered queue.
      const queue={model:m,player:m.player,cancelled:false,inFlight:new Set(),lateStops:new Set()};
      const valid=()=>this._musicQueue===queue&&m===this._spotifyState&&m.player===queue.player;
      const browseRequest=this._spotifyRequest,view=m.mode,detail=m.detail.at(-1),libraryKind=m.libraryKind,kind=m.kind;
      this._musicQueue=queue;
      m.playBusy=true;m.queueAppending=!!orderedQueue;m.queueCancelling=false;m.queueStopSent=false;m.playStatus="";m.retry=null;this._renderSpotify();
      try{
        const pending=Promise.allSettled(targets.map(async p=>{
          // Cancellation is checked before every write, including the first
          // replace after an outstanding shuffle request. If a write was
          // already in flight when stopped, stop that target again on return.
          const send=async data=>{
            if(!valid()||queue.cancelled)return false;
            queue.inFlight.add(p.id);
            try{await this._hass.callService("music_assistant","play_media",{entity_id:p.id,...data});}
            finally{
              queue.inFlight.delete(p.id);
              if(queue.lateStops.delete(p.id)&&valid()){
                try{await this._hass.callService("media_player","media_stop",{entity_id:p.id});}
                catch{this._musicControlError=true;this._refreshMusicPlayer();}
              }
            }
            return !queue.cancelled;
          };
          if(!orderedQueue){
            if(shuffle)await this._hass.callService("media_player","shuffle_set",{entity_id:p.id,shuffle:true});
            if(!shuffle&&row.kind==="playlist"&&p.s.attributes.shuffle===true&&supported(p,32768)&&this._hass.services?.media_player?.shuffle_set)await this._hass.callService("media_player","shuffle_set",{entity_id:p.id,shuffle:false});
            return send({media_id:mediaId,media_type:row.kind,enqueue:"replace"});
          }
          // Bound the amount of work already handed to MA when Stop is
          // pressed. Only one batch per target can be in flight.
          const batchSize=25;
          let sent=0;
          const canToggle=!!this._hass.services?.media_player?.shuffle_set&&supported(p,32768);
          const hasShuffleField=!!this._hass.services?.music_assistant?.play_media?.fields?.shuffle;
          if(canToggle)await this._hass.callService("media_player","shuffle_set",{entity_id:p.id,shuffle:false});
          else if(p.s.attributes.shuffle===true&&!hasShuffleField)throw Error("Cannot disable shuffle");
          try{
            for(let i=0;i<orderedQueue.length;i+=batchSize){
              if(!await send({media_id:orderedQueue.slice(i,i+batchSize),media_type:"track",enqueue:i?"add":"replace",...(!i&&!canToggle&&hasShuffleField?{shuffle:false}:{})}))return false;
              sent++;
            }
          }catch(error){if(!sent)throw error;return false;}
          return true;
        }));
        const outcomes=await pending;
        if(valid()){
          const failures=outcomes.filter(x=>x.status==="rejected").length,partial=outcomes.some(x=>x.status==="fulfilled"&&x.value===false);
          m.playStatus=queue.cancelled?"":failures===0&&!partial?"spotifySent":failures===targets.length?"spotifyPlayError":partial?"musicQueuePartial":"musicPartial";
          if(!queue.cancelled&&failures===targets.length&&!retry&&spotify&&!orderedQueue&&browseRequest===this._spotifyRequest&&view===m.mode&&detail===m.detail.at(-1)&&libraryKind===m.libraryKind&&kind===m.kind&&this._musicRows(m).includes(row)){m.retry=row;m.retryShuffle=shuffle;}
        }
      }catch{if(valid())m.playStatus="spotifyPlayError";}finally{
        const current=valid();if(this._musicQueue===queue)this._musicQueue=null;
        if(current){m.playBusy=false;m.queueAppending=false;m.queueCancelling=false;m.queueStopSent=false;this._renderSpotify();}
      }
    }
    _hasMultiroom(){return !this._embed&&((this._data?.players.length||0)>1||!!this._prefs?.extraPlayers?.length||this._hasSpotify()&&!!this._spotifyState?.extraPlayers?.length);}
    _updateRouteLink(button,ids){
      if(!button)return;button.hidden=!this._hasMultiroom();const t=this._t;
      button.querySelector("span").textContent=t.multiRouteManage+(ids.length?" · "+ids.length+" "+(ids.length===1?"speaker":t.multiRouteCount):"");
      button.title=ids.map(id=>this._data.players.find(p=>p.id===id)?.name||id).join(", ");
    }
    _openMultiDestinations(source){
      this._multiExpanded??=new Set();this._multiExpanded.add("destinations");
      this._prefs.multiSource=source;this._save(["multiSource"]);this._multiSig=null;
      return this._setPage("multiroom");
    }
    _setMusicPlayer(id,selectedExtras=null){
      const m=this._spotifyModel();if(m.busy||m.playBusy||this._musicStopBusy||this._musicTransportBusy||id===m.player||!this._spotifyPlayers().some(p=>p.id===id))return;
      m.playStatus="";m.playlistAdd=null;m.player=id;m.extraPlayers=extraPlayers(selectedExtras??m.extraPlayers,id);this._prefs.musicPlayer=id;this._prefs.musicExtraPlayers=m.extraPlayers;this._save(["musicPlayer","musicExtraPlayers"]);this._musicControlError=false;m.results=[];m.status="";m.library=[];m.libraryLoaded=false;m.detail=[];this._clearMusicCollection(m);m.browseStatus="";m.retry=null;this._spotifySig=null;this._renderSpotify();if(m.mode==="library")this._loadMusicLibrary();
    }
    _renderMultiRoutes(){
      const t=this._t,section=make("section","box multi-routes"),grid=make("div","multi-route-grid");
      const source=this._prefs.multiSource==="spotify"&&this._hasSpotify()?"spotify":"radio";
      const head=make("div","multi-heading multi-route-head");
      if(this._hasSpotify()){
        const tabs=make("div","multi-source-tabs");tabs.setAttribute("role","group");tabs.setAttribute("aria-label",t.roomSource);
        for(const [id,title,glyph] of [["radio",t.multiRadioRoute,"mdi:radio"],["spotify",t.multiSpotifyRoute,"mdi:spotify"]]){
          const b=this._button(title,()=>{this._prefs.multiSource=id;this._save(["multiSource"]);this._renderMultiroom();},glyph);b.setAttribute("aria-pressed",String(source===id));b.setAttribute("aria-label",t.multiRoutes+" "+title);tabs.append(b);
        }head.append(tabs);
      }
      section.append(head,make("div","muted",t.roomChoose),grid);
      const route=(music)=>{
        const m=music?this._spotifyModel():null,players=music?this._spotifyPlayers():this._data.players,primary=music?m.player:this._prefs.player,extras=extraPlayers(music?m.extraPlayers:this._prefs.extraPlayers,primary),locked=music?(m.busy||m.playBusy||this._musicStopBusy||this._musicTransportBusy):this._busy||this._groupBusy;
        const card=make("div","multi-route");card.dataset.source=music?"spotify":"radio";card.hidden=card.dataset.source!==source;
        const selected=[primary,...extras].filter(Boolean);const heading=make("div","multi-route-summary");heading.append(make("strong","",selected.length+" "+(selected.length===1?"speaker":t.multiRouteCount)+" · "+t.roomSelected));card.append(heading);
        const label=make("label","muted",t.roomPrimary),pick=make("select","select");pick.setAttribute("aria-label",(music?t.multiSpotifyRoute:t.multiRadioRoute)+" · "+t.mainSpeaker);
        if(!music)pick.append(new Option(t.choose,""));for(const p of players)pick.append(new Option(p.name,p.id));
        if(primary&&!players.some(p=>p.id===primary))pick.append(new Option(primary+" · "+t.missingSpeakers,primary));
        pick.value=primary;pick.disabled=!!locked;pick.onchange=()=>{if(locked)return;if(music)this._setMusicPlayer(pick.value);else{this._prefs.player=pick.value;this._prefs.extraPlayers=pick.value?extraPlayers(this._prefs.extraPlayers,pick.value):[];this._save(["player","extraPlayers"]);this._render();}};
        label.append(pick);const options=this._multiDisclosure("route-"+card.dataset.source,t.roomOptions);options.classList.add("multi-route-options");options.append(label);
        const choices=[...players.filter(p=>p.id!==primary),...extras.filter(id=>!players.some(p=>p.id===id)).map(id=>({id,name:id+" · "+t.missingSpeakers}))];
        {const rows=make("div","multi-route-choices");
          if(primary){
            const p=players.find(p=>p.id===primary),main=make("label","multi-route-primary"),cb=make("input");cb.type="checkbox";cb.checked=true;
            const next=extras.find(id=>players.some(p=>p.id===id));cb.disabled=!!locked||(music&&!next);if(music&&!next)main.title=t.roomOneRequired;
            cb.onchange=()=>{if(locked||cb.checked||(music&&!next))return;if(music)this._setMusicPlayer(next,extras.filter(id=>id!==next));else{this._prefs.player=next||"";this._prefs.extraPlayers=next?extraPlayers(extras,next):[];this._save(["player","extraPlayers"]);this._render();}};
            main.append(cb,make("strong","",p?.name||primary),make("span","muted",t.roomPrimary));rows.append(main);
          }
          for(const p of choices){const row=make("label","speaker-option"),cb=make("input");cb.type="checkbox";cb.checked=extras.includes(p.id);cb.disabled=!!locked||(!cb.checked&&extras.length>=20);cb.onchange=()=>{if(locked)return;if(!primary){if(cb.checked){if(music)this._setMusicPlayer(p.id);else{this._prefs.player=p.id;this._prefs.extraPlayers=[];this._save(["player","extraPlayers"]);this._render();}}return;}const next=extraPlayers(cb.checked?[...extras,p.id]:extras.filter(id=>id!==p.id),primary);if(music){m.extraPlayers=next;m.retry=null;m.status="";this._prefs.musicExtraPlayers=next;this._prefs.musicPlayer=m.player;this._save(["musicPlayer","musicExtraPlayers"]);this._spotifySig=null;this._renderSpotify();}else{this._prefs.extraPlayers=next;this._save(["extraPlayers"]);this._render();}};row.append(cb,make("span","",p.name));rows.append(row);}
          card.append(rows);}
        if(extras.length){
          options.append(make("div","muted",music?t.musicExtraHelp:t.multiHelp));
          if(!music){const row=make("label","speaker-option"),cb=make("input");cb.type="checkbox";cb.checked=this._prefs.autoGroup;cb.disabled=!!locked;cb.onchange=()=>{if(locked)return;this._prefs.autoGroup=cb.checked;this._save(["autoGroup"]);this._render();};row.append(cb,make("span","",t.groupAuto));options.append(row,make("div","muted",t.groupAutoHelp),make("div","muted",t.multiTimer));}
        }
        if(extras.length)card.append(make("div","muted multi-sync-note",t.roomSolo));
        card.append(options);
        if(music&&m.playBusy){const stop=this._button(t.multiStopSpotify,()=>this._musicTransport("stop"),"mdi:stop");stop.disabled=!!this._musicStopBusy||!this._transportTargets(this._musicSelection(m).players).some(p=>supported(p,4096));card.append(make("div","muted",m.queueCancelling?t.musicQueueCancelling:m.queueAppending?t.musicQueueAppending:t.musicPlayPending),stop);}
        grid.append(card);
      };
      route(false);if(this._hasSpotify())route(true);
      if(source==="radio"&&this._spotifyState?.playBusy){const stop=this._button(t.multiStopSpotify,()=>this._musicTransport("stop"),"mdi:stop");stop.disabled=!!this._musicStopBusy||!this._transportTargets(this._musicSelection().players).some(p=>supported(p,4096));section.append(stop);}
      return section;
    }
    _multiModel(){
      const players=this._data?.players||[],order=this._prefs.multiOrder,hidden=new Set(this._prefs.multiHidden);
      const ranked=[...players].sort((a,b)=>(order.indexOf(a.id)<0?Infinity:order.indexOf(a.id))-(order.indexOf(b.id)<0?Infinity:order.indexOf(b.id))||a.name.localeCompare(b.name));
      const visible=ranked.filter(p=>!hidden.has(p.id));
      this._multiChecked??=new Set();this._multiDrafts??=new Map();this._multiBusy??=new Set();
      const chosen=visible.filter(p=>this._multiChecked.has(p.id));
      return {ranked,visible,chosen};
    }
    _multiGroup(p){
      const backend=groupPlatform(this._hass,p);
      if(!["sonos","music_assistant"].includes(backend))return [p.id];
      return groupOf(p,this._data.allPlayers.filter(x=>groupPlatform(this._hass,x)===backend));
    }
    _multiCurrent(p){
      const group=this._multiGroup(p),id=group?.[0]||p.id,active=this._data.listening.active_players||{};
      const leader=this._data.allPlayers.find(x=>x.id===id);
      if(![p,leader].some(x=>x&&["playing","buffering","paused"].includes(x.s.state)))return null;
      const key=active[p.id]?.station_key||active[id]?.station_key;
      return this._data.stations.find(s=>s.key===key)||null;
    }
    _multiTargets(players,joint){
      const ids=new Set(players.map(p=>p.id));
      return players.filter(p=>{
        const group=this._multiGroup(p);
        // Unknown/contradictory topology on a group-capable player is not safe to control.
        if(!group)return !supported(p,GROUPING);
        if(group[0]!==p.id)return false;
        return !joint||group.every(id=>ids.has(id));
      });
    }
    _musicQueueAffects(p){return !!this._spotifyState?.playBusy&&this._musicSelection().ids.includes(p.id);}
    _multiAllowed(p,action,station){
      if(["station","media_stop"].includes(action)&&this._musicQueueAffects(p))return false;
      const s=p.s.state,services=this._hass.services?.media_player||{};
      if(action==="station")return !!this._hass.services?.nl_radio?.play_station&&this._data.stations.some(x=>x.key===station);
      const flags={media_play:16384,media_pause:1,media_stop:4096,volume_set:4,volume_mute:8};
      if(!services[action]||!supported(p,flags[action]))return false;
      if(action==="media_pause")return s==="playing"||s==="buffering";
      if(action==="media_play")return s==="paused";
      if(action==="media_stop")return ["playing","buffering","paused"].includes(s);
      if(action==="volume_set")return Number.isFinite(p.s.attributes.volume_level);
      return true;
    }
    async _multiAction(ids,action,value,joint=false){
      if(!this._hasMultiroom())return;
      const {visible}=this._multiModel(),players=visible.filter(p=>ids.includes(p.id));
      const volume=["volume_set","volume_mute"].includes(action);
      const targets=(volume?players:this._multiTargets(players,joint)).filter(p=>!this._multiBusy.has(p.id)&&this._multiAllowed(p,action,value));
      if(!targets.length)return;
      if(action==="volume_set"&&(!Number.isFinite(value)||value<0||value>100))return;
      const hass=this._hass,key=this._key,busy=this._multiBusy;
      for(const p of targets)busy.add(p.id);this._multiMessage="";this._renderMultiroom();
      try{
        const results=await Promise.allSettled(targets.map(async p=>{
          if(action==="station")return hass.callService("nl_radio","play_station",{station:value,media_player:p.id});
          const data=action==="volume_set"?{volume_level:value/100}:action==="volume_mute"?{is_volume_muted:value}:{};
          return hass.callService("media_player",action,{entity_id:p.id,...data});
        }));
        if(key===this._key&&results.some(r=>r.status==="rejected"))this._multiMessage=this._t.partialError;
      }finally{for(const p of targets)busy.delete(p.id);if(key===this._key)this._renderMultiroom();}
    }
    _multiGroupPlan(){
      const {chosen}=this._multiModel();
      if(chosen.length<2||chosen.length>21||chosen.some(p=>!groupPlayers(this._hass,[p]).length||this._multiBusy.has(p.id)||this._musicQueueAffects(p)))return null;
      const leader=chosen.find(p=>p.id===this._multiLeader)||chosen[0];
      return this._groupPlan({player:leader.id,extraPlayers:chosen.filter(p=>p.id!==leader.id).map(p=>p.id),autoGroup:true});
    }
    async _multiGrouping(id){
      if(!this._hasMultiroom()||this._multiGroupingBusy)return;
      const {visible,chosen}=this._multiModel();
      let targets=[],service,data;
      if(id){
        const p=visible.find(p=>p.id===id),group=p&&this._multiGroup(p);
        if(!p||!groupPlayers(this._hass,[p]).length||!group||group[0]===id||this._multiBusy.has(id)||this._musicQueueAffects(p)||!this._hass.services?.media_player?.unjoin)return;
        targets=[p];service="unjoin";data={entity_id:id};
      }else{
        const plan=this._multiGroupPlan();if(!plan?.join.length)return;
        targets=chosen;service="join";data={entity_id:plan.targets[0].id,group_members:plan.join};
      }
      const key=this._key,busy=this._multiBusy;this._multiGroupingBusy=true;
      for(const p of targets)busy.add(p.id);this._multiMessage="";this._renderMultiroom();
      try{await this._hass.callService("media_player",service,data);}catch{if(key===this._key)this._multiMessage=this._t.groupFailed;}
      finally{for(const p of targets)busy.delete(p.id);if(key===this._key){this._multiGroupingBusy=false;this._renderMultiroom();}}
    }
    _multiVerifiedGroup(leader,visible){
      const group=this._multiGroup(leader);
      if(!group||group[0]!==leader.id||!group.every(id=>visible.some(p=>p.id===id)))return null;
      return group.every(id=>JSON.stringify(this._multiGroup(visible.find(p=>p.id===id)))===JSON.stringify(group))?group:null;
    }
    _multiJoinChoices(leader){
      const {visible}=this._multiModel(),group=this._multiVerifiedGroup(leader,visible),backend=groupPlatform(this._hass,leader);
      if(!group||["unknown","unavailable"].includes(leader.s.state)||group[0]!==leader.id||!group.every(id=>visible.some(p=>p.id===id))||!groupPlayers(this._hass,[leader]).length||this._multiGroupingBusy||!this._hass.services?.media_player?.join||group.length>=21)return [];
      if(group.some(id=>this._multiBusy.has(id)||this._musicQueueAffects(visible.find(p=>p.id===id))))return [];
      return visible.filter(p=>p.id!==leader.id&&!["unknown","unavailable"].includes(p.s.state)&&groupPlatform(this._hass,p)===backend&&groupPlayers(this._hass,[p]).length&&this._multiGroup(p)?.length===1&&!this._multiBusy.has(p.id)&&!this._musicQueueAffects(p));
    }
    async _multiJoinTo(leaderId,memberId){
      const {visible}=this._multiModel(),leader=visible.find(p=>p.id===leaderId);
      if(!leader||!this._multiJoinChoices(leader).some(p=>p.id===memberId))return;
      const key=this._key,busy=this._multiBusy;
      this._multiGroupingBusy=true;busy.add(leaderId);busy.add(memberId);this._multiMessage="";this._renderMultiroom();
      try{await this._hass.callService("media_player","join",{entity_id:leaderId,group_members:[memberId]});}
      catch{if(key===this._key)this._multiMessage=this._t.groupFailed;}
      finally{busy.delete(leaderId);busy.delete(memberId);if(key===this._key){this._multiGroupingBusy=false;this._renderMultiroom();}}
    }
    _multiAddSpeaker(leader,parent,collapsed=false){
      const eligible=this._multiJoinChoices(leader);if(!eligible.length)return;
      const t=this._t,section=collapsed?this._multiDisclosure("join-"+leader.id,t.roomAddSpeaker):make("div","multi-join-section");
      if(!collapsed)section.append(make("strong","",t.roomAddSpeaker));
      const row=make("div","multi-add-speaker");
      for(const p of eligible){
        const add=this._button(p.name,()=>this._multiJoinTo(leader.id,p.id),"mdi:link-plus");
        add.dataset.joinPlayer=p.id;add.setAttribute("aria-label",t.roomConnect+" "+p.name+" · "+leader.name);
        row.append(add);
      }
      section.append(row);parent.append(section);
    }
    _multiStationSelect(value,onChange,label){
      const select=make("select","select multi-station");
      select.setAttribute("aria-label",label);select.append(new Option(this._t.cardChoose,""));
      const groups=new Map();
      for(const s of this._data.stations){if(!groups.has(s.brand)){const opt=make("optgroup");opt.label=s.brand;groups.set(s.brand,opt);select.append(opt);}groups.get(s.brand).append(new Option(s.name,s.key));}
      select.value=this._data.stations.some(s=>s.key===value)?value:"";
      select.addEventListener("change",()=>onChange(select.value));return select;
    }
    _multiVolume(players,container,label,joint){
      const eligible=players.filter(p=>this._multiAllowed(p,"volume_set"));
      if(!eligible.length)return;
      const ids=eligible.map(p=>p.id),row=make("div","multi-volume"),slider=make("input"),value=make("span","muted");
      slider.type="range";slider.min="0";slider.max="100";slider.step="1";slider.setAttribute("aria-label",label);
      const commit=n=>{slider._editing=false;return this._multiAction(ids,"volume_set",n,joint);};
      slider.addEventListener("input",()=>{slider._editing=true;value.textContent=slider.value+"%";});
      slider.addEventListener("change",()=>commit(Number(slider.value)));slider.addEventListener("blur",()=>{slider._editing=false;this._refreshMultiVolumes();});
      volumeWheel(slider,commit,()=>this._prefs.volumeWheel===true);row.append(make("span","muted",label===this._t.roomGroupVolume?label:this._t.volume),slider,this._buildVolumeButtons(slider,n=>this._stepVolume(this._multiModel().visible.filter(p=>ids.includes(p.id)&&this._multiAllowed(p,"volume_set")&&!this._multiBusy.has(p.id)),n,"multiroom")),value);container.append(row);
      this._multiVolumes.push({ids,slider,value});
    }
    _refreshMultiVolumes(){
      for(const {ids,slider,value} of this._multiVolumes||[]){
        const players=ids.map(id=>this._data.players.find(p=>p.id===id)).filter(p=>p&&this._multiAllowed(p,"volume_set"));
        const levels=players.map(p=>Math.round(p.s.attributes.volume_level*100));
        if(!slider._editing&&this.shadowRoot.activeElement!==slider&&levels.length){slider.value=Math.round(levels.reduce((a,b)=>a+b,0)/levels.length);value.textContent=new Set(levels).size>1?this._t.mixedVolume:slider.value+"%";}
        slider.disabled=this._stepBusy(players)||!players.some(p=>!this._multiBusy.has(p.id));this._syncVolumeButtons(slider);
      }
    }
    _multiDisclosure(key,label){
      this._multiExpanded??=new Set();const details=make("details","multi-disclosure");details.open=this._multiExpanded.has(key);details.append(make("summary","",label));
      details.addEventListener("toggle",()=>{if(details.isConnected===false)return;details.open?this._multiExpanded.add(key):this._multiExpanded.delete(key);});return details;
    }
    _renderMultiroom(){
      if(!this._multiroom||!this._multiPage||!this._hasMultiroom())return;
      const t=this._t,{ranked,visible,chosen}=this._multiModel(),ids=chosen.map(p=>p.id),targets=this._multiTargets(chosen,true);
      const sig=JSON.stringify([this._lang,this._prefs.multiSource,this._prefs.speakerGroups,this._prefs.compactRooms,ranked.map(p=>[p.id,p.name,p.s.state,groupPlatform(this._hass,p),isSonosPlayer(this._hass,p),p.s.attributes.mass_player_type,p.s.attributes.supported_features,p.s.attributes.is_volume_muted,Number.isFinite(p.s.attributes.volume_level),p.s.attributes.media_title,p.s.attributes.media_artist,p.s.attributes.entity_picture,this._multiGroup(p),this._multiCurrent(p)?.key,this._multiCurrent(p)?.name]),this._data.stations,this._prefs.multiHidden,ids,[...this._multiDrafts],this._multiShared,this._multiLeader,[...this._multiBusy],this._multiGroupingBusy,this._multiMessage,Object.keys(this._hass.services?.media_player||{}).sort(),!!this._hass.services?.nl_radio?.play_station,this._prefs.player,this._prefs.extraPlayers,this._prefs.autoGroup,this._busy,this._groupBusy,this._hasSpotify(),this._spotifyState?.player,this._spotifyState?.extraPlayers,this._spotifyState?.busy,this._spotifyState?.playBusy,this._spotifyState?.queueCancelling,this._musicStopBusy,this._musicTransportBusy]);
      if(this._multiSig===sig){this._refreshMultiVolumes();return;}this._multiSig=sig;
      this._multiVolumes=[];
      this._multiroom.replaceChildren();
      const heading=make("div","multi-heading");heading.append(make("h2","section-title",t.multiroom),make("span","muted",visible.filter(p=>["playing","buffering"].includes(p.s.state)).length+" "+t.multiActive+" · "+visible.length+" "+t.multiPlayers));const stopAll=this._button(t.stopAll,()=>this._stopAllRooms(),"mdi:stop");stopAll.disabled=!visible.some(p=>["playing","buffering","paused"].includes(p.s.state))&&!this._spotifyState?.playBusy;heading.append(stopAll);this._multiroom.classList.toggle("multi-compact",this._prefs.compactRooms);this._multiroom.append(heading);
      const destinations=this._multiDisclosure("destinations",t.roomDestinations);destinations.classList.add("box");destinations.classList.add("multi-destinations");
      destinations.append(this._renderMultiRoutes(),this._renderSpeakerGroups());
      const toolbar=this._multiDisclosure("together",t.roomTogether),top=make("div","multi-heading"),selection=this._button(chosen.length===visible.length&&visible.length?t.multiClear:t.multiSelectAll,()=>{const {visible,chosen}=this._multiModel();const clear=visible.length===chosen.length;for(const p of visible)clear?this._multiChecked.delete(p.id):this._multiChecked.add(p.id);this._renderMultiroom();},"mdi:checkbox-multiple-marked-outline");
      toolbar.classList.add("box");toolbar.classList.add("multi-toolbar");
      selection.disabled=!visible.length;top.append(make("strong","",ids.length+" "+t.selectedSpeakers),selection);toolbar.append(make("div","muted",t.roomTogetherHelp),top);
      const groupChoices=make("div","multi-route-choices");
      for(const p of visible){const label=make("label","speaker-option"),check=make("input");check.type="checkbox";check.checked=this._multiChecked.has(p.id);check.setAttribute("aria-label",t.multiSelect+" "+p.name);check.addEventListener("change",()=>{check.checked?this._multiChecked.add(p.id):this._multiChecked.delete(p.id);this._renderMultiroom();});label.append(check,make("span","",p.name));groupChoices.append(label);}toolbar.append(groupChoices);
      const shared=this._multiStationSelect(this._multiShared||"",v=>{this._multiShared=v;this._renderMultiroom();},t.multiSharedStation);toolbar.append(shared);
      const controls=make("div","multi-actions");
      const action=(parent,name,act,value,players,available,joint)=>{const b=this._button(name,()=>this._multiAction(players.map(p=>p.id),act,value,joint),act==="station"?"mdi:play":act==="media_stop"?"mdi:stop":act==="media_pause"?"mdi:pause":act==="media_play"?"mdi:play":"mdi:volume-off");b.disabled=!available;b.dataset.action=act;parent.append(b);return b;};
      for(const [name,act,value] of [[t.play,"station",this._multiShared],[t.pause,"media_pause"],[t.resume,"media_play"],[t.stop,"media_stop"]]){
        const enabled=targets.some(p=>!this._multiBusy.has(p.id)&&this._multiAllowed(p,act,value));action(controls,name,act,value,chosen,enabled,true);
      }
      toolbar.append(controls);this._multiVolume(chosen,toolbar,t.multiVolume,true);
      if(chosen.length&&targets.length!==this._transportTargets(chosen).length)toolbar.append(make("div","muted",t.multiGroupWarning));
      if(chosen.length>1&&chosen.every(p=>groupPlayers(this._hass,[p]).length)){
        const leader=make("select","select");leader.setAttribute("aria-label",t.groupLeader);
        for(const p of chosen)leader.append(new Option(p.name,p.id));leader.value=chosen.some(p=>p.id===this._multiLeader)?this._multiLeader:chosen[0].id;
        leader.addEventListener("change",()=>{this._multiLeader=leader.value;this._renderMultiroom();});
        const join=this._button(t.joinSpeaker,()=>this._multiGrouping(),"mdi:link-plus");join.disabled=!!this._multiGroupingBusy||!this._multiGroupPlan()?.join.length;
        const row=make("div","multi-group");row.append(leader,join);toolbar.append(row,make("span","muted",t.groupAutoHelp));
      }
      const message=make("div","notice",this._multiMessage||"");message.setAttribute("role","status");message.hidden=!this._multiMessage;
      const settings=this._multiDisclosure("manage",t.roomManage);settings.classList.add("box");settings.classList.add("multi-settings");
      for(const [i,p] of ranked.entries()){
        const row=make("div","multi-manage-row"),check=make("input");check.type="checkbox";check.checked=!this._prefs.multiHidden.includes(p.id);check.setAttribute("aria-label",t.show+" "+p.name);
        check.addEventListener("change",()=>{this._prefs.multiHidden=check.checked?this._prefs.multiHidden.filter(id=>id!==p.id):[...this._prefs.multiHidden,p.id];if(!check.checked)this._multiChecked.delete(p.id);this._save(["multiHidden"]);this._renderMultiroom();});
        row.append(check,make("span","",p.name));
        for(const [step,label] of [[-1,t.up],[1,t.down]]){const b=this._button("",()=>{const order=ranked.map(p=>p.id);[order[i],order[i+step]]=[order[i+step],order[i]];this._prefs.multiOrder=order;this._save(["multiOrder"]);this._renderMultiroom();},step<0?"mdi:arrow-up":"mdi:arrow-down");b.setAttribute("aria-label",label+" "+p.name);b.disabled=i+step<0||i+step>=ranked.length;row.append(b);}
        settings.append(row);
      }
      const grid=make("div","multi-grid"),cards=new Map();
      for(const p of visible){
        const group=this._multiGroup(p),member=group?.[0]!==undefined&&group[0]!==p.id,current=this._multiCurrent(p),active=["playing","buffering"].includes(p.s.state),busy=this._multiBusy.has(p.id);
        const verified=group?.length>1&&this._multiVerifiedGroup(visible.find(x=>x.id===group[0])||p,visible);
        if(verified){
          const card=make("article","multi-member");card.dataset.player=p.id;
          const name=make("div","multi-member-name");name.append(icon("mdi:speaker"),make("strong","",p.name));
          if(!member)name.append(make("span","muted",t.roomCoordinator));
          card.append(name);
          this._multiVolume([p],card,t.volume+" · "+p.name,false);
          const controls=make("div","multi-member-actions");
          if(this._multiAllowed(p,"volume_mute")){
            const mute=action(controls,p.s.attributes.is_volume_muted?t.roomMuted:t.mute,"volume_mute",!p.s.attributes.is_volume_muted,[p],!busy,false);
            mute.setAttribute("aria-pressed",String(p.s.attributes.is_volume_muted===true));
          }
          if(member&&groupPlayers(this._hass,[p]).length){
            const unjoin=this._button(t.unjoinSpeaker,()=>this._multiGrouping(p.id),"mdi:link-off");
            unjoin.disabled=busy||this._musicQueueAffects(p)||!!this._multiGroupingBusy||!this._hass.services?.media_player?.unjoin;
            unjoin.setAttribute("aria-label",t.unjoinSpeaker+" "+p.name);controls.append(unjoin);
          }
          if(controls.children.length)card.append(controls);cards.set(p.id,card);continue;
        }
        const card=make("article","box multi-card"+(active?" multi-active":""));card.dataset.player=p.id;
        const header=make("div","multi-heading"),name=make("div","multi-name");
        name.append(icon("mdi:speaker"),make("strong","",p.name));header.append(name);card.append(header);
        const status=make("div","multi-status");status.append(make("span","multi-dot"+(active?" on":"")),make("span","",t.multiStates[p.s.state]||p.s.state));if(group?.length>1)status.append(make("span","muted",member?t.roomGroup+" "+(ranked.find(x=>x.id===group[0])?.name||group[0]):t.roomGroupLead+" "+group.length+" "+t.multiRouteCount));if(!group&&supported(p,GROUPING))status.append(make("span","muted",t.groupUnavailable));card.append(status);
        const art=make("div","multi-current");const picture=current?.logo||((active||p.s.state==="paused")&&(safeImage(p.s.attributes.entity_picture_local)||safeImage(p.s.attributes.entity_picture)));if(picture)art.append(image(picture,"logo",""));
        const info=make("div","multi-info"),track=attrs(p.s).media_title,artist=attrs(p.s).media_artist;
        info.append(make("strong","",current?.name||((active||p.s.state==="paused")?(track||t.multiUnknown):t.multiIdle)));if((active||p.s.state==="paused")&&track)info.append(make("span","muted",[current?track:null,artist,current?"Radio":t.musicSource].filter(Boolean).join(" · ")));art.append(info);card.append(art);
        const draft=this._multiDrafts.get(p.id)??current?.key??"";
        const select=this._multiStationSelect(draft,v=>{this._multiDrafts.set(p.id,v);this._renderMultiroom();},t.cardStation+" · "+p.name);
        const transport=!busy&&this._multiTargets([p],false).length>0;select.disabled=!transport;
        const buttons=make("div","multi-actions");for(const [name,act,value] of [[p.s.state==="paused"?t.resume:t.pause,p.s.state==="paused"?"media_play":"media_pause"],[t.stop,"media_stop"]])if(!(group?.length>1&&this._multiVerifiedGroup(p,visible))&&this._multiTargets([p],false).length&&this._multiAllowed(p,act,value))action(buttons,name,act,value,[p],transport,false);
        if(this._multiAllowed(p,"volume_mute")){const b=action(buttons,p.s.attributes.is_volume_muted?t.roomMuted:t.mute,"volume_mute",!p.s.attributes.is_volume_muted,[p],!busy,false);b.setAttribute("aria-pressed",String(p.s.attributes.is_volume_muted===true));}
        this._multiVolume([p],card,t.volume+" · "+p.name,false);if(buttons.children.length)card.append(buttons);
        if(this._multiTargets([p],false).length&&this._hass.services?.nl_radio?.play_station){const stationDetails=this._multiDisclosure("station-"+p.id,t.roomStation);stationDetails.append(select);const controls=make("div","multi-actions");action(controls,t.play,"station",draft,[p],transport&&this._multiAllowed(p,"station",draft),false);stationDetails.append(controls);card.append(stationDetails);}
        if(member&&groupPlayers(this._hass,[p]).length){const unjoin=this._button(t.unjoinSpeaker,()=>this._multiGrouping(p.id),"mdi:link-off");unjoin.disabled=busy||this._musicQueueAffects(p)||!!this._multiGroupingBusy||!this._hass.services?.media_player?.unjoin;card.append(unjoin);}
        if(this._hass.services?.music_assistant?.transfer_queue&&this._spotifyPlayers().some(x=>x.id===p.id)&&active&&!member){const target=make("select","select");target.append(new Option(t.transfer,""));for(const other of this._spotifyPlayers().filter(x=>x.id!==p.id&&this._multiGroup(x)?.length===1))target.append(new Option(other.name,other.id));target.setAttribute("aria-label",t.transfer+" · "+p.name);target.onchange=()=>{if(target.value)this._transferMusic(p.id,target.value);};card.append(target);}cards.set(p.id,card);
      }
      const blocks=[],used=new Set();
      for(const leader of visible){
        const group=this._multiVerifiedGroup(leader,visible);
        if(!group||group.length<2)continue;
        const members=group.map(id=>visible.find(p=>p.id===id)),box=make("section","box multi-group-card");box.dataset.group=leader.id;
        const head=make("div","multi-group-name"),station=this._multiCurrent(leader),attrs=leader.s.attributes;
        const picture=station?.logo||(["playing","buffering","paused"].includes(leader.s.state)&&(safeImage(attrs.entity_picture_local)||safeImage(attrs.entity_picture)));
        if(picture)head.append(image(picture,"logo",""));
        const playing=members.some(p=>["playing","buffering","paused"].includes(p.s.state));
        const info=make("div","multi-info");info.append(make("strong","",leader.name),make("span","muted",t.roomActualGroup+" · "+members.length+" "+t.multiRouteCount+" · "+(t.multiStates[leader.s.state]||leader.s.state)));
        if(playing&&(station||attrs.media_title))info.append(make("span","", [station?.name,attrs.media_artist,attrs.media_title].filter(Boolean).join(" · ")));
        head.append(info);box.append(head);
        const commands=make("div","multi-actions");
        for(const [label,act] of [[leader.s.state==="paused"?t.resume:t.pause,leader.s.state==="paused"?"media_play":"media_pause"],[t.stop,"media_stop"]]){
          if(this._multiAllowed(leader,act))action(commands,label,act,undefined,members,!this._multiBusy.has(leader.id),true);
        }
        if(commands.children.length)box.append(commands);
        this._multiVolume(members,box,t.roomGroupVolume,true);
        const rows=make("div","multi-members");
        for(const member of members){used.add(member.id);rows.append(cards.get(member.id));}
        box.append(rows);
        this._multiAddSpeaker(leader,box);
        if(this._hass.services?.nl_radio?.play_station){
          const draft=this._multiDrafts.get(leader.id)??station?.key??"";
          const details=this._multiDisclosure("station-"+leader.id,t.roomStation);
          details.append(this._multiStationSelect(draft,v=>{this._multiDrafts.set(leader.id,v);this._renderMultiroom();},t.cardStation+" · "+leader.name));
          const controls=make("div","multi-actions");action(controls,t.play,"station",draft,members,!this._multiBusy.has(leader.id)&&this._multiAllowed(leader,"station",draft),true);details.append(controls);box.append(details);
        }
        if(this._hass.services?.music_assistant?.transfer_queue&&this._spotifyPlayers().some(x=>x.id===leader.id)&&["playing","buffering"].includes(leader.s.state)){
          const target=make("select","select");target.append(new Option(t.transfer,""));
          for(const other of this._spotifyPlayers().filter(x=>x.id!==leader.id&&this._multiGroup(x)?.length===1))target.append(new Option(other.name,other.id));
          target.setAttribute("aria-label",t.transfer+" · "+leader.name);target.onchange=()=>{if(target.value)this._transferMusic(leader.id,target.value);};box.append(target);
        }
        blocks.push({node:box,playing});
      }
      for(const p of visible)if(!used.has(p.id)){
        const card=cards.get(p.id);
        if(this._multiGroup(p)?.length===1)this._multiAddSpeaker(p,card,!["playing","buffering","paused"].includes(p.s.state));
        blocks.push({node:card,playing:["playing","buffering","paused"].includes(p.s.state)});
      }
      for(const [playing,label] of [[true,t.roomPlayingNow],[false,t.roomOther]]){
        const items=blocks.filter(b=>b.playing===playing);if(!items.length)continue;
        grid.append(make("h2","section-title multi-section",label));for(const item of items)grid.append(item.node);
      }
      if(!visible.length)grid.append(make("div","muted",t.noVisiblePlayers));
      this._multiroom.append(message,grid,destinations,toolbar,settings);this._refreshMultiVolumes();
    }
    _hasSonos(){return groupPlayers(this._hass,this._data?.players||[]).length>0;}
    _groupModel(){
      const all=groupPlayers(this._hass,this._data?.players||[]);
      // Hidden speakers still participate in topology validation, but never in
      // the list of selectable leaders or targets. A hidden leader is not a
      // standalone speaker just because it was filtered out of the UI.
      const topology=groupPlayers(this._hass,this._data?.allPlayers||[]);
      const same=p=>topology.filter(x=>groupPlatform(this._hass,x)===groupPlatform(this._hass,p));
      const leaders=all.filter(p=>groupOf(p,same(p))?.[0]===p.id);
      const selected=all.find(p=>p.id===this._prefs.player);
      const defaultLeader=selected?groupOf(selected,same(selected))?.[0]:"";
      const leader=this._groupLeaderOverride===""?undefined:leaders.find(p=>p.id===this._groupLeaderOverride)||leaders.find(p=>p.id===defaultLeader);
      const topologyPeers=leader?same(leader):[];
      const peers=topologyPeers.filter(p=>all.some(a=>a.id===p.id));
      const members=leader?groupOf(leader,topologyPeers):[];
      return {all,leaders,leader,members,peers,topologyPeers};
    }
    _renderSonos(){
      if(this._embed)return;
      const t=this._t,{all,leaders,leader,members,peers,topologyPeers}=this._groupModel();
      const services=this._hass.services?.media_player||{};
      const rows=peers.map(p=>({p,group:groupOf(p,topologyPeers)})).sort((a,b)=>Number(b.p.id===leader.id)-Number(a.p.id===leader.id)||Number(members.includes(b.p.id))-Number(members.includes(a.p.id))||a.p.name.localeCompare(b.p.name));
      const sig=JSON.stringify([this._lang,leaders.map(p=>[p.id,p.name,groupPlatform(this._hass,p)]),leader?.id,members,rows.map(({p,group})=>[p.id,p.name,group,supported(p,4),Number.isFinite(p.s.attributes.volume_level)]),!!services.volume_set,!!services.join,!!services.unjoin,!!this._groupBusy,!!this._groupFailed,!!this._volumeFailed,all.length]);
      if(this._sonosSig===sig){this._refreshSonosVolumes();return;}this._sonosSig=sig;this._sonosVolumeInputs=new Map();
      this._sonos.replaceChildren(make("h2","section-title",t.sonosTab));
      const label=make("label","muted",t.groupLeader),pick=make("select","select sonos-pick");
      pick.setAttribute("aria-label",t.groupLeader);pick.append(new Option(t.chooseLeader,""));
      for(const p of leaders)pick.append(new Option(p.name+" · "+(groupPlatform(this._hass,p)==="sonos"?"Sonos":"Music Assistant"),p.id));
      pick.value=leader?.id||"";pick.disabled=!!this._groupBusy;
      pick.addEventListener("change",()=>{this._groupLeaderOverride=pick.value;this._groupFailed=false;this._renderSonos();});
      label.append(pick);this._sonos.append(label);
      const status=make("div","muted sonos-status",this._groupBusy?t.groupBusy:this._groupFailed?t.groupFailed:this._volumeFailed?t.volumeFailed:leader?(members.filter(id=>peers.some(p=>p.id===id)).length-1)+" "+t.groupCount+" · "+t.groupHelp:leaders.length?"":t.groupNoLeader);
      status.setAttribute("role","status");status.hidden=!status.textContent;this._sonos.append(status);
      if(!leader)return;
      for(const {p,group} of rows){
        const isLeader=p.id===leader.id,linked=members.includes(p.id),sameGroup=group?.[0]===leader.id;
        const isOtherLeader=group?.[0]===p.id&&group.length>1&&!isLeader;
        const valid=!!group&&linked===sameGroup;
        const other=group?.length>1&&!sameGroup;
        const state=isLeader?t.groupLeader:!valid?t.groupUnavailable:linked?t.grouped:other?t.otherGroup:t.ungrouped;
        const row=make("div","sonos-row"+(linked?" grouped":"")),info=make("div","sonos-info");
        info.append(make("strong","",p.name),make("span","muted",state));row.append(icon(isLeader?"mdi:speaker-multiple":"mdi:speaker"),info);
        if(!isLeader){
          const action=linked?t.unjoinSpeaker:other?t.moveSpeaker:t.joinSpeaker;
          const b=this._button(action,()=>this._changeGroup(leader.id,p.id,linked?"unjoin":"join"),linked?"mdi:link-off":"mdi:link-plus");
          b.setAttribute("aria-label",action+": "+p.name);
          b.disabled=!!this._groupBusy||!valid||isOtherLeader||!(linked?services.unjoin:services.join);
          if(isOtherLeader)b.title=t.groupUnavailableAction;
          row.append(b);
        }
        if(supported(p,4)&&Number.isFinite(p.s.attributes.volume_level)&&services.volume_set){
          const box=make("label","sonos-volume"),slider=make("input"),value=make("span","muted");slider.type="range";slider.min="0";slider.max="100";slider.step="1";slider.setAttribute("aria-label",t.volume+": "+p.name);slider.addEventListener("input",()=>{value.textContent=slider.value+"%";slider._editing=true;});slider.addEventListener("change",()=>{slider._editing=false;this._setSonosVolume(p.id,Number(slider.value));});volumeWheel(slider,percent=>{slider._editing=false;return this._setSonosVolume(p.id,percent);},()=>this._prefs.volumeWheel===true);slider.addEventListener("blur",()=>{slider._editing=false;this._refreshSonosVolumes();});box.append(slider,this._buildVolumeButtons(slider,percent=>this._stepVolume(this._groupModel().peers.filter(x=>x.id===p.id),percent,"sonos")),value);row.append(box);this._sonosVolumeInputs.set(p.id,{slider,value});
        }
        this._sonos.append(row);
      }
      this._refreshSonosVolumes();
    }
    _refreshSonosVolumes(){
      for(const [id,{slider,value}] of this._sonosVolumeInputs||[]){const p=this._data.players.find(p=>p.id===id);if(!p)continue;if(!slider._editing&&this.shadowRoot.activeElement!==slider){slider.value=Math.round(p.s.attributes.volume_level*100);value.textContent=slider.value+"%";}slider.disabled=!!this._groupBusy||!!this._volumeBusy?.has(id)||this._stepBusy([p]);this._syncVolumeButtons(slider);}
    }
    async _setSonosVolume(id,percent){
      if(this._embed||this._groupBusy||!Number.isFinite(percent)||percent<0||percent>100||!this._hass.services?.media_player?.volume_set)return;
      const p=this._groupModel().peers.find(x=>x.id===id);
      if(!p||!supported(p,4)||!Number.isFinite(p.s.attributes.volume_level))return;
      this._volumeBusy??=new Set();if(this._volumeBusy.has(id))return;this._volumeBusy.add(id);this._volumeFailed=false;this._refreshSonosVolumes();
      try{await this._hass.callService("media_player","volume_set",{entity_id:id,volume_level:percent/100});}
      catch{this._volumeFailed=true;}
      finally{this._volumeBusy.delete(id);this._renderSonos();}
    }
    async _changeGroup(leaderId,playerId,service){
      if(this._busy||this._groupBusy||this._embed)return;
      const {leader,members,peers,topologyPeers}=this._groupModel(),p=peers.find(x=>x.id===playerId),group=p?groupOf(p,topologyPeers):null;
      if(!leader||leader.id!==leaderId||!p||p.id===leader.id||!group||!this._hass.services?.media_player?.[service])return;
      const linked=members.includes(playerId);
      if(linked!==(group[0]===leader.id))return;
      if(service==="join"&&(linked||(group[0]===p.id&&group.length>1)))return;
      if(service==="unjoin"&&!linked)return;
      if(!["join","unjoin"].includes(service))return;
      this._groupBusy=true;this._groupFailed=false;this._renderSonos();
      try{
        await this._hass.callService("media_player",service,service==="join"?{entity_id:leader.id,group_members:[playerId]}:{entity_id:playerId});
      }catch{this._groupFailed=true;}
      finally{this._groupBusy=false;this._renderSonos();}
    }
    _applyAppearance(){
      if(this._embed)return; // Dashboard cards remain native to the HA theme.
      const base=this._prefs.appearance,station=this._data?.stations.find(s=>s.key===this._prefs.station),radioPrefs=this._prefs.stationColors&&station?.color?{...base,primary:station.color}:base,music=!!this._musicPage&&this._hasSpotify()&&!this._mini;
      const active=music?(this._prefs.coverColors&&this._coverAccent?{...this._prefs.musicAppearance,primary:this._coverAccent}:this._prefs.musicAppearance):base,dark=active.mode==="night"||(active.mode==="system"&&(this._hass?.themes?.darkMode??this._scheme?.matches??window.matchMedia?.("(prefers-color-scheme: dark)")?.matches??true));
      const day=dateKey(new Date()).slice(5),selection=holidayMode(base),holiday=selection==="auto"?(["12-24","12-25","12-26"].includes(day)?"christmas":day==="12-31"?"eve":day==="01-01"?"newyear":""):selection==="normal"?"":selection;
      const holidayPalette=p=>holiday==="christmas"?{...p,background:"#204936",primary:"#72d6a0",secondary:"#eb737b"}:holiday==="eve"?{...p,background:"#282847",primary:"#edc36a",secondary:"#d5b9ff"}:holiday==="newyear"?{...p,background:"#274260",primary:"#8edee4",secondary:"#edc36a"}:p;
      const contentTheme=holidayPalette(music?active:this._multiPage&&this._hasMultiroom()?base:radioPrefs),globalTheme=holidayPalette(active);
      const sig=JSON.stringify([contentTheme,globalTheme,music,dark,holiday,base.holidayMotion,this._lang]);if(sig===this._appearanceSig)return;this._appearanceSig=sig;
      if(holiday)this.setAttribute("data-holiday",holiday);else this.removeAttribute("data-holiday");
      this.toggleAttribute("data-holiday-motion",!!holiday&&base.holidayMotion);
      if(this._holidayGreeting){this._holidayGreeting.hidden=!holiday;this._holidayGreeting.textContent=holiday?(this._t||strings.en)[holiday==="eve"?"newYearsEve":holiday==="newyear"?"newYear":"christmas"]:"";}
      this.setAttribute("data-theme",dark?"night":"day");
      const apply=(node,theme)=>{if(node)for(const [key,value] of Object.entries(palette(theme,dark)))node.style.setProperty("--studio-"+key,value);};
      apply(this,contentTheme);apply(this._bar,globalTheme);apply(this._settings,globalTheme);apply(this._pageNav,globalTheme);apply(this._spotify,music?contentTheme:this._prefs.musicAppearance);
    }
    _applyLayout(){
      if(!this._t)return;this._applyAppearance();const t=this._t,kind=this._embed?.kind,embedded=!!this._embed;
      const mini=!!this._mini&&!this._full&&!embedded;
      this.toggleAttribute("mini",mini);
      this._miniButton.hidden=!!this._full;this._miniButton.querySelector("span").textContent=mini?t.fullView:t.mini;this._miniButton.title=mini?t.fullView:t.mini;this._miniButton.setAttribute("aria-label",this._miniButton.title);this._miniButton.setAttribute("aria-pressed",String(mini));
      this.toggleAttribute("full",!!this._full&&!embedded);this.setAttribute("view",kind||"panel");
      this._settingsButton.querySelector("span").textContent=t.settings;this._fullButton.querySelector("span").textContent=this._full?t.exit:t.fullscreen;this._stationToggle.querySelector("span").textContent=t.chooseStation;
      for(const [b,label] of [[this._settingsButton,t.settings],[this._fullButton,this._full?t.exit:t.fullscreen],[this._stationToggle,t.chooseStation]]){b.setAttribute("aria-label",label);b.title=label;}
      this.toggleAttribute("mobile-finder",this._mobileFinder);
      this._stationToggle.setAttribute("aria-expanded",String(this._mobileFinder));this._stationToggle.hidden=mini||!!mini||this._full||this._prefs.hidden.includes("finder");
      this._settingsButton.setAttribute("aria-expanded",String(!this._settings.hidden));this._settingsButton.hidden=mini||!!this._full;this._finder.hidden=embedded?kind!=="stations":mini||this._full||this._prefs.hidden.includes("finder");
      this._wrap.classList.toggle("no-finder",this._finder.hidden);this._main.hidden=embedded&&kind==="stations";
      const mapped={now:"hero",cover:"hero",programme:"hero",schedule:"schedule",history:"history",favorites:"tracks",playback:"controls",statistics:"statistics",status:"diagnostics"}[kind];
      const top=this._prefs.order.filter(k=>!detailKeys.includes(k));const details=this._prefs.order.filter(k=>detailKeys.includes(k));
      const station=this._data?.stations.find(s=>s.key===this._prefs.station);
      // A known guide remains available during a temporary source outage.
      // The sensor-map fallback supports HA states from older integration versions.
      const hasGuide=!!station&&(station.programme??this._data.schedule.has(station.key));
      const visibleDetails=details.filter(k=>!this._prefs.hidden.includes(k)&&(k!=="schedule"||hasGuide)&&(k!=="sonos"||this._hasSonos())&&(k!=="spotify"||this._hasSpotify()));
      if(!visibleDetails.includes(this._detail))this._detail=visibleDetails[0]||"";
      const orderSig=this._prefs.order.join(",");if(orderSig!==this._orderSig){this._orderSig=orderSig;for(const key of top)this._main.append(this._sections[key]);this._main.append(this._detailTabs);for(const key of details){this._detailTabs.append(this._tabButtons[key]);this._main.append(this._sections[key]);}this._detailTabs.append(this._editTabs);}
      this._editTabs.title=t.editTabs;this._editTabs.setAttribute("aria-label",t.editTabs);this._detailTabs.hidden=embedded||mini||this._full||!visibleDetails.length;this._detailTabs.setAttribute("aria-label",t.details);
      for(const key of details){const b=this._tabButtons[key];b.querySelector("span").textContent=t[detailLabels[key]];b.hidden=!visibleDetails.includes(key);b.setAttribute("aria-pressed",String(key===this._detail));}
      const visibleTop=top.filter(k=>!this._prefs.hidden.includes(k));
      for(const key of this._prefs.order){const n=this._sections[key];n.hidden=embedded?key!==mapped:this._full?key!=="hero":mini?!["hero","controls"].includes(key):this._prefs.hidden.includes(key)||(detailKeys.includes(key)&&key!==this._detail);// Always pass a boolean: an undefined force argument toggles DOMTokenList on every render.
        const wide=(!mini&&this._prefs.wide.includes(key))||(!detailKeys.includes(key)&&visibleTop.length===1)||(key==="hero"&&!!this._full);
        n.classList.toggle("wide",wide);}
      const allowed=this._visiblePages();if(!embedded){const requested=this._multiPage?"multiroom":this._musicPage?"spotify":"radio";if(!allowed.includes(requested)){const next=allowed[0];/* Preserve saved page across temporary provider outage. */if(this._prefs.pageHidden.includes(requested)){this._musicPage=next==="spotify";this._multiPage=next==="multiroom";}}}const available=!embedded&&this._hasSpotify(),music=available&&!!this._musicPage&&!mini,multi=this._hasMultiroom()&&!!this._multiPage&&!mini;
      const shown=this._visiblePages(),pageButtons={radio:this._radioPageButton,multiroom:this._multiPageButton,spotify:this._spotifyPageButton};this._pageNav.hidden=shown.length<2||mini||!!this._full;this._radioPageButton.setAttribute("aria-pressed",String(!music&&!multi));this._spotifyPageButton.setAttribute("aria-pressed",String(music));this._multiPageButton.setAttribute("aria-pressed",String(multi));const pageSig=this._prefs.pageOrder.join(",");if(this._pageOrderSig!==pageSig){this._pageOrderSig=pageSig;for(const k of this._prefs.pageOrder)this._pageNav.append(pageButtons[k]);}for(const [k,b] of Object.entries(pageButtons))b.hidden=!shown.includes(k);
      this.toggleAttribute("music-view",music);this._wrap.hidden=music||multi;this._spotify.hidden=!music;this._multiroom.hidden=!multi;if(music||multi){this._stationToggle.hidden=true;this._miniButton.hidden=multi||!!this._full;}this.toggleAttribute("compact-music",music&&this._compactMusic&&!this._full);if(music&&this._compactMusic){this._miniButton.querySelector("span").textContent=t.fullView;this._miniButton.setAttribute("aria-label",t.fullView);}this._refreshBottomPlayer();
      this._fullButton.hidden=multi;
      const hideSupport=embedded||mini||!!this._full||(music&&this._compactMusic);
      const supportLabel=this._lang==="nl"?"Steun Quevinsta via Ko-fi":"Support Quevinsta on Ko-fi";
      for(const link of [this._kofiIcon,this._kofiButton]){link.hidden=hideSupport;link.setAttribute("aria-label",supportLabel);link.title=supportLabel;}
      this._kofiButton.querySelector("span").textContent=this._lang==="nl"?"Steun Quevinsta · Ko-fi":"Support Quevinsta · Ko-fi";
      this._kofiFooter.hidden=hideSupport;
      this._revealSelected();
      if(music&&!this._full)this._ensureMusicLibrary();
    }
    _appearanceSettings(){
      const t=this._t,music=!!this._musicPage&&this._hasSpotify(),field=music?"musicAppearance":"appearance",prefs=this._prefs[field],section=make("section","appearance");
      if(this._hasSpotify())section.append(make("h3","layout-heading",music?t.musicAppearance:t.radioAppearance));

      const modes=make("div","mode-options");modes.setAttribute("role","group");modes.setAttribute("aria-label",t.themeMode);
      for(const [mode,label,ico] of [["day",t.dayMode,"mdi:white-balance-sunny"],["night",t.nightMode,"mdi:weather-night"],["system",t.systemMode,"mdi:theme-light-dark"]]){
        const b=this._button(label,()=>{this._prefs[field].mode=mode;this._save([field]);this._applyAppearance();this._renderSettings();},ico);
        b.setAttribute("aria-pressed",String(prefs.mode===mode));modes.append(b);
      }
      section.append(modes);
      const colors=make("div","color-options");
      for(const [key,label] of [["background",t.backgroundColor],["primary",t.primaryAccent],["secondary",t.secondaryAccent]]){
        const row=make("label","color-option"),input=make("input");input.type="color";input.value=prefs[key];input.setAttribute("aria-label",label);
        input.addEventListener("input",()=>{this._prefs[field][key]=colorHex(input.value,prefs[key]);this._layoutSig=this._settingsSignature();this._applyAppearance();});
        input.addEventListener("change",()=>{this._prefs[field][key]=colorHex(input.value,prefs[key]);this._layoutSig=this._settingsSignature();this._save([field]);this._applyAppearance();});
        row.append(make("span","",label),input);colors.append(row);
      }
      section.append(make("h3","layout-heading",t.baseColors),colors,make("span","muted",music?t.baseColorsHelp:t.radioBaseColorsHelp),this._button(t.resetAppearance,()=>{this._prefs[field]={...(music?defaultMusicAppearance():defaultAppearance()),mode:this._prefs[field].mode,holidayMode:this._prefs[field].holidayMode,holidays:this._prefs[field].holidays,holidayMotion:this._prefs[field].holidayMotion};this._save([field]);this._applyAppearance();this._renderSettings();},"mdi:restore"));
      const themeRow=make("label","settings-row"),themeSelect=make("select");
      themeSelect.setAttribute("aria-label",t.holidayThemes);
      for(const [value,label] of [["auto",t.holidayAuto],["normal",t.holidayNormal],["christmas",t.holidayChristmas],["eve",t.holidayEve],["newyear",t.holidayNewYear]])themeSelect.append(new Option(label,value));
      const holidayPrefs=this._prefs.appearance;themeSelect.value=holidayMode(holidayPrefs);
      themeSelect.onchange=()=>{if(!holidayModes.includes(themeSelect.value))return;this._prefs.appearance.holidayMode=themeSelect.value;this._prefs.appearance.holidays=themeSelect.value!=="normal";this._save(["appearance"]);this._applyAppearance();this._renderSettings();};
      themeRow.append(make("span","",t.holidayThemes),themeSelect);section.append(make("h3","layout-heading",this._hasSpotify()?t.sharedHoliday:t.holidayThemes),themeRow,make("p","muted",t.holidayHelp+" "+t.holidayPreviewHelp));
      const motionRow=make("label","settings-row"),motion=make("input");motion.type="checkbox";motion.checked=holidayPrefs.holidayMotion;motion.disabled=holidayMode(holidayPrefs)==="normal";motion.setAttribute("aria-label",t.holidayAnimation);
      motion.onchange=()=>{this._prefs.appearance.holidayMotion=motion.checked;this._save(["appearance"]);this._applyAppearance();this._renderSettings();};motionRow.append(make("span","",t.holidayAnimation),motion);section.append(motionRow);
      return section;
    }
    _tabSettings(){
      const t=this._t,section=make("section","appearance"),group=this._prefs.order.filter(k=>detailKeys.includes(k)&&(k!=="sonos"||this._hasSonos()));
      section.append(make("h3","layout-heading",t.editTabs),make("p","muted",t.tabsHelp));
      for(const [i,k] of group.entries()){
        const row=make("div","settings-row"),name=t[detailLabels[k]],vis=make("input");vis.type="checkbox";vis.checked=!this._prefs.hidden.includes(k);vis.setAttribute("aria-label",t.show+" "+name);
        vis.onchange=()=>{this._prefs.hidden=vis.checked?this._prefs.hidden.filter(x=>x!==k):[...this._prefs.hidden,k];this._save(["hidden"]);this._applyLayout();this._renderSettings();};
        row.append(make("span","",name),vis);
        for(const [step,label,ico] of [[-1,t.up,"mdi:chevron-up"],[1,t.down,"mdi:chevron-down"]]){
          const b=this._button("",()=>{const other=group[i+step];if(!other)return;const a=this._prefs.order.indexOf(k),b=this._prefs.order.indexOf(other);[this._prefs.order[a],this._prefs.order[b]]=[this._prefs.order[b],this._prefs.order[a]];this._save(["order"]);this._applyLayout();this._renderSettings();},ico);b.setAttribute("aria-label",label+": "+name);b.disabled=!group[i+step];row.append(b);
        }section.append(row);
      }
      section.append(this._button(t.resetTabs,()=>{let index=0;this._prefs.order=this._prefs.order.map(k=>detailKeys.includes(k)?detailKeys[index++]:k);this._prefs.hidden=this._prefs.hidden.filter(k=>!detailKeys.includes(k));this._save(["order","hidden"]);this._applyLayout();this._renderSettings();},"mdi:restore"));return section;
    }
    _settingsSignature(){
      const radio=this._settingsTab==="radio"?[this._prefs.presets,this._prefs.followRadio,this._prefs.stationColors,this._prefs.favoriteOrder,this._prefs.favorites,this._prefs.station,this._prefs.player,this._prefs.extraPlayers,this._prefs.autoGroup,this._data?.stations.map(s=>[s.key,s.name]),this._data?.players.map(p=>[p.id,p.name]),!!this._hass?.services?.nl_radio?.play_station,this._importMessage]:null;
      return JSON.stringify([this._prefs.order,this._prefs.hidden,this._prefs.wide,this._prefs.appearance,this._prefs.musicAppearance,this._prefs.volumeWheel,this._prefs.volumeButtons,this._prefs.pageOrder,this._prefs.pageHidden,this._prefs.startPage,this._prefs.miniBar,this._prefs.shortcuts,this._prefs.compactRooms,this._prefs.coverColors,this._musicPage,this._lang,this._settingsTab,this._hasSonos(),this._hasSpotify(),this._syncState,radio]);
    }
    _renderSettings(){const t=this._t;if(!t)return;const sig=this._settingsSignature();if(sig===this._layoutSig)return;this._layoutSig=sig;const heading=make("div","settings-head");heading.append(make("h2","section-title",t.settings),this._button(t.closeSettings,()=>{this._settings.hidden=true;this._applyLayout();}));const tabs=make("div","settings-tabs");tabs.setAttribute("role","group");tabs.setAttribute("aria-label",t.settings);
      for(const [key,label,ico] of [["appearance",t.appearance,"mdi:palette-outline"],["layout",t.layout,"mdi:view-dashboard-outline"],["tabs",t.tabsSettings,"mdi:playlist-edit"],["radio",t.radioSettings,"mdi:radio"]]){const button=this._button(label,()=>{this._settingsTab=key;this._renderSettings();},ico);button.setAttribute("aria-pressed",String(this._settingsTab===key));tabs.append(button);}
      this._settings.replaceChildren(heading,tabs);
      if(this._settingsTab==="appearance"){this._settings.append(this._appearanceSettings());const controls=make("section","appearance"),wheelRow=make("label","settings-row"),wheel=make("input");wheel.type="checkbox";wheel.checked=this._prefs.volumeWheel;wheel.setAttribute("aria-label",t.volumeWheel);wheel.onchange=()=>{this._prefs.volumeWheel=wheel.checked;this._save(["volumeWheel"]);this._layoutSig=this._settingsSignature();};wheelRow.append(make("span","",t.volumeWheel),wheel);const buttonRow=make("label","settings-row"),stepper=make("input");stepper.type="checkbox";stepper.checked=this._prefs.volumeButtons;stepper.setAttribute("aria-label",t.volumeButtons);stepper.onchange=()=>{this._prefs.volumeButtons=stepper.checked;this._save(["volumeButtons"]);this._render();};buttonRow.append(make("span","",t.volumeButtons),stepper);controls.append(make("h3","layout-heading",t.controlsSettings),buttonRow,wheelRow);for(const [key,label] of [["miniBar",t.miniBar],["shortcuts",t.shortcuts],["compactRooms",t.compactRooms],["coverColors",t.coverColors]]){const row=make("label","settings-row"),cb=make("input");cb.type="checkbox";cb.checked=this._prefs[key];cb.setAttribute("aria-label",label);cb.onchange=()=>{this._prefs[key]=cb.checked;this._save([key]);this._multiSig=null;this._appearanceSig=null;this._render();};row.append(make("span","",label),cb);controls.append(row);}this._settings.append(controls);if(!this._musicPage&&this._hass.user?.id&&typeof this._hass.callWS==="function"){const sync=make("section","appearance");sync.append(make("h3","layout-heading",t.sync),make("p","muted",t.syncDescription));const b=this._button(this._syncState==="on"?t.syncOff:t.syncOn,()=>this._toggleSync(),"mdi:sync");b.disabled=this._syncState==="loading";sync.append(b);if(this._syncState==="error"||this._syncState==="on")sync.append(make("p","muted",this._syncState==="on"?t.syncActive:t.syncError));this._settings.append(sync);}return;}
      if(this._settingsTab==="tabs"){this._settings.append(this._mainPageSettings(),this._tabSettings());return;}
      if(this._settingsTab==="radio"){this._settings.append(this._radioSettings());return;}
      const top=this._prefs.order.filter(k=>!detailKeys.includes(k));
      this._settings.append(make("h3","layout-heading",t.layout));
      for(const k of ["finder",...top]){
        const row=make("div","settings-row"),vis=make("input");row.append(make("span","",t[sectionLabel[k]]));vis.type="checkbox";vis.checked=!this._prefs.hidden.includes(k);vis.setAttribute("aria-label",t.show+" "+t[sectionLabel[k]]);
        vis.onchange=()=>{this._prefs.hidden=vis.checked?this._prefs.hidden.filter(x=>x!==k):[...this._prefs.hidden,k];this._save(["hidden"]);this._applyLayout();this._renderSettings();};row.append(vis);
        if(k!=="finder"){
          const size=make("select");size.append(new Option(t.compact,"compact"),new Option(t.wide,"wide"));size.value=this._prefs.wide.includes(k)?"wide":"compact";size.setAttribute("aria-label",t[sectionLabel[k]]+" "+t.wide);
          size.onchange=()=>{this._prefs.wide=size.value==="wide"?[...new Set([...this._prefs.wide,k])]:this._prefs.wide.filter(x=>x!==k);this._save(["wide","layoutVersion"]);this._applyLayout();this._renderSettings();};row.append(size);
          for(const [label,step] of [[t.up,-1],[t.down,1]]){const other=top[top.indexOf(k)+step],b=this._button(label,()=>{if(!other)return;const i=this._prefs.order.indexOf(k),j=this._prefs.order.indexOf(other);[this._prefs.order[i],this._prefs.order[j]]=[this._prefs.order[j],this._prefs.order[i]];this._save(["order"]);this._applyLayout();this._renderSettings();});b.disabled=!other;row.append(b);}
        }this._settings.append(row);
      }
      this._settings.append(this._button(t.reset,()=>{let index=0;const topDefaults=sectionDefaults.filter(k=>!detailKeys.includes(k));this._prefs.order=this._prefs.order.map(k=>detailKeys.includes(k)?k:topDefaults[index++]);this._prefs.hidden=this._prefs.hidden.filter(k=>detailKeys.includes(k));this._prefs.wide=[...this._prefs.wide.filter(k=>detailKeys.includes(k)),...defaultWide.filter(k=>!detailKeys.includes(k))];this._save(["order","hidden","wide","layoutVersion"]);this._applyLayout();this._renderSettings();}));
    }
    async _call(domain,service,data={}){
      const p=this._selectedPlayer(),chosen=this._selectedPlayers();if(this._busy||this._groupBusy||!chosen.length)return;
      if(domain==="nl_radio"&&service==="play_station"&&!this._presetAvailable({...this._currentPreset(),station:data.station}))return;
      this._busy=true;this._failed=false;this._renderControls();this._renderQuick();
      try{
        if(domain==="nl_radio"&&service==="play_station")await this._playSelection({...this._currentPreset(),station:data.station});
        else if(domain==="nl_radio"){if(p)await this._hass.callService(domain,service,{...data,media_player:p.id});}
        else {const flags={media_play:16384,media_pause:1,media_stop:4096,volume_set:4,volume_mute:8},targets=["volume_set","volume_mute"].includes(service)?chosen:this._transportTargets(chosen);
          const results=await Promise.allSettled(targets.filter(x=>supported(x,flags[service])).map(x=>this._hass.callService(domain,service,{...data,entity_id:x.id})));
          if(results.some(r=>r.status==="rejected"))throw Error("Partial failure");}
      }catch{this._failed=true;}finally{this._busy=false;this._renderControls();this._renderQuick();}
    }
  }
  customElements.define(PANEL_TAG,NLRadioPanel);
  if(!customElements.get("nl-radio-panel-v122"))customElements.define("nl-radio-panel-v122",class extends NLRadioPanel {});
  if(!customElements.get("nl-radio-panel-v121"))customElements.define("nl-radio-panel-v121",class extends NLRadioPanel {});
  if(!customElements.get("nl-radio-panel-v120"))customElements.define("nl-radio-panel-v120",class extends NLRadioPanel {});
  if(!customElements.get("nl-radio-panel-v120b16"))customElements.define("nl-radio-panel-v120b16",class extends NLRadioPanel {});
  if(!customElements.get("nl-radio-panel-v120b15"))customElements.define("nl-radio-panel-v120b15",class extends NLRadioPanel {});
  if(!customElements.get("nl-radio-panel-v116"))customElements.define("nl-radio-panel-v116",class extends NLRadioPanel {});
  if(!customElements.get("nl-radio-panel-v114"))customElements.define("nl-radio-panel-v114",class extends NLRadioPanel {});

  if(!customElements.get("nl-radio-panel-v120b13"))customElements.define("nl-radio-panel-v120b13",class extends NLRadioPanel {});
  if(!customElements.get("nl-radio-panel-v120b12"))customElements.define("nl-radio-panel-v120b12",class extends NLRadioPanel {});
  if(!customElements.get("nl-radio-panel-v120b11"))customElements.define("nl-radio-panel-v120b11",class extends NLRadioPanel {});
  if(!customElements.get("nl-radio-panel-v120b10"))customElements.define("nl-radio-panel-v120b10",class extends NLRadioPanel {});
  if(!customElements.get("nl-radio-panel-v120b9"))customElements.define("nl-radio-panel-v120b9",class extends NLRadioPanel {});
  if(!customElements.get("nl-radio-panel-v120b8"))customElements.define("nl-radio-panel-v120b8",class extends NLRadioPanel {});
  if(!customElements.get("nl-radio-panel-v120b7"))customElements.define("nl-radio-panel-v120b7",class extends NLRadioPanel {});
  if(!customElements.get("nl-radio-panel-v120b6"))customElements.define("nl-radio-panel-v120b6",class extends NLRadioPanel {});
  if(!customElements.get("nl-radio-panel-v120b5"))customElements.define("nl-radio-panel-v120b5",class extends NLRadioPanel {});
  if(!customElements.get("nl-radio-panel-v120b4"))customElements.define("nl-radio-panel-v120b4",class extends NLRadioPanel {});
  if(!customElements.get("nl-radio-panel-v120b2"))customElements.define("nl-radio-panel-v120b2",class extends NLRadioPanel {});
  if(!customElements.get("nl-radio-panel-v120b1"))customElements.define("nl-radio-panel-v120b1",class extends NLRadioPanel {});
  if(!customElements.get("nl-radio-panel-v112"))customElements.define("nl-radio-panel-v112",class extends NLRadioPanel {});
  if(!customElements.get("nl-radio-panel-v110"))customElements.define("nl-radio-panel-v110",class extends NLRadioPanel {});
  if(!customElements.get("nl-radio-panel-v110b2"))customElements.define("nl-radio-panel-v110b2",class extends NLRadioPanel {});
  if(!customElements.get("nl-radio-panel-v110b1"))customElements.define("nl-radio-panel-v110b1",class extends NLRadioPanel {});
  if(!customElements.get("nl-radio-panel"))customElements.define("nl-radio-panel",class extends NLRadioPanel {});
  const cards={now:["Nu op de radio","Now playing"],cover:["Albumhoes","Album cover"],programme:["Radioprogramma en DJ","Programme and DJ"],stations:["Zenderkiezer","Station picker"],schedule:["Programmagids","Programme guide"],history:["Recent afgespeeld","Recently played"],favorites:["Favoriete nummers","Favorite tracks"],playback:["Afspeelbediening","Playback controls"],statistics:["Luisterstatistieken","Listening statistics"],status:["Bronstatus","Source status"]};
  if(!customElements.get("nl-radio-widget-editor")){
    class WidgetEditor extends HTMLElement{
      setConfig(c){this._config={...c};this._render();}
      set hass(h){this._hass=h;this._render();}
      _render(){
        if(!this._hass||!this._config)return;
        const t=strings[(this._hass.language||"en").startsWith("nl")?"nl":"en"], data=collect(this._hass.states),kind=text(this._config.type).replace(/^custom:nl-radio-/,"").replace(/-card$/,"");
        const sig=JSON.stringify([this._config,t.stationFixed,data.stations.map(s=>[s.key,s.name,s.brand]),data.players.map(p=>[p.id,p.name])]);if(sig===this._sig)return;this._sig=sig;
        const root=this.shadowRoot||this.attachShadow({mode:"open"});root.replaceChildren();
        const style=make("style");style.textContent=":host{display:grid;gap:12px;padding:4px}label{display:grid;gap:6px}select{font:inherit;color:var(--primary-text-color);background:var(--secondary-background-color);padding:10px;border:1px solid var(--divider-color);border-radius:8px;width:100%}";root.append(style);
        const field=(key,label,placeholder,items,grouped=false)=>{
          const row=make("label"),select=make("select");row.append(make("span","",label),select);select.append(new Option(placeholder,""));
          const value=text(this._config[key]);if(value&&!items.some(x=>x.key===value))select.append(new Option(key==="media_player"&&data.restricted?value+" ("+(t===strings.nl?"niet beschikbaar":"unavailable")+")":value,value));
          const groups=new Map();for(const x of items){let parent=select;if(grouped){if(!groups.has(x.brand)){const group=make("optgroup");group.label=x.brand;groups.set(x.brand,group);select.append(group);}parent=groups.get(x.brand);}parent.append(new Option(x.name,x.key));}
          select.value=value;select.addEventListener("change",()=>{const next={...this._config};if(select.value)next[key]=select.value;else delete next[key];this._config=next;this.dispatchEvent(new CustomEvent("config-changed",{detail:{config:next},bubbles:true,composed:true}));this._render();});root.append(row);
        };
        if(!["stations","favorites","statistics","status"].includes(kind))field("station",t.stationFixed,t.followSelection,data.stations,true);
        if(kind==="playback"){
          field("media_player",t.playerFixed,t.followPlayer,data.players.map(p=>({key:p.id,name:p.name})));
          for(const [key,label,disabled,def=false] of [["play_on_select",t.cardAutoPlay,!!this._config.station],["follow_playing",t.cardFollow,!!this._config.station],["multiple_players",t.cardMulti,!!this._config.media_player],["show_sleep_timer",t===strings.nl?"Slaaptimer tonen":"Show sleep timer",false,true],["hide_single_player",t===strings.nl?"Mediaspeler verbergen bij één beschikbare speler":"Hide player selector when only one is available",false,false],["dynamic_controls",t===strings.nl?"Dynamische afspeelknoppen":"Dynamic playback buttons",false,false],["show_station_search",t===strings.nl?"Zoekveld radiozender tonen":"Show radio station search",!!this._config.station,true],["show_player_status",t===strings.nl?"Mediaspelerstatus tonen":"Show player status",false,true]]){
            const row=make("label","toggle"),cb=make("input");cb.type="checkbox";cb.checked=this._config[key]??def;cb.disabled=disabled;cb.setAttribute("aria-label",label);cb.addEventListener("change",()=>{const next={...this._config,[key]:cb.checked};this._config=next;this.dispatchEvent(new CustomEvent("config-changed",{detail:{config:next},bubbles:true,composed:true}));});row.append(cb,make("span","",label));root.append(row);
          }
        }
        if(root.children.length===1)root.append(make("span","",t.followSelection));
      }
    }
    customElements.define("nl-radio-widget-editor",WidgetEditor);
  }
  for(const [kind,names] of Object.entries(cards)){const tag="nl-radio-"+kind+"-card";if(customElements.get(tag))continue;class Widget extends HTMLElement{static getStubConfig(){return {};}static getConfigElement(){return document.createElement("nl-radio-widget-editor");}setConfig(config){this._cfg={...config,kind};if(!this._inner){this.attachShadow({mode:"open"});this._inner=document.createElement(PANEL_TAG);this.shadowRoot.append(this._inner);}this._inner.widget=this._cfg;if(this._hass)this._inner.hass=this._hass;}set hass(h){this._hass=h;if(this._inner)this._inner.hass=h;}getCardSize(){return ["cover","schedule","favorites","history","stations","statistics","status"].includes(kind)?4:2;}getGridOptions(){return {columns:6,min_columns:3,rows:"auto"};}}customElements.define(tag,Widget);window.customCards=window.customCards||[];if(!window.customCards.some(c=>c.type===tag))window.customCards.push({type:tag,name:"NL Radio — "+names[0],description:names[1],preview:false});}

})();
