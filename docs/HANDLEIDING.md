# Uitgebreide handleiding – NL Radio

[Terug naar de README](../README.md) · [English guide](GUIDE.md)

[Installatie](#installatie) · [Control Center](#nl-radio-control-center) · [Zenders](#zenders-100) · [Dashboardkaarten](#dashboardkaart) · [Blueprints](#blueprints) · [Entiteiten](#entiteiten) · [Veelgestelde vragen](#veelgestelde-vragen) · [Screenshots](#screenshots)

> Onafhankelijk communityproject van Quevinsta. Huidige stabiele versie: [**v1.3.3**](https://github.com/Quevinsta/home-assistant-nl-radio/releases/tag/v1.3.3). Niet alle hardwarecombinaties zijn afzonderlijk getest.

> [!IMPORTANT]
> **Music Assistant is vereist voor de volledige functionaliteit van NL Radio, waaronder Spotify.** Installeer de Music Assistant-server én de bijbehorende [Home Assistant-integratie](https://www.home-assistant.io/integrations/music_assistant/). Zonder Music Assistant blijven radio-entiteiten en ondersteunde directe radiostreams beschikbaar, maar Spotify en Music Assistant-specifieke bediening niet.

| Radiozenders | Regionale zenders | Programmagidsen | Losse kaarten |
| :---: | :---: | :---: | :---: |
| **100** | **18** | **33** | **10** |

## Screenshots

Open een afbeelding voor de volledige resolutie. De screenshots zijn gemaakt met NL Radio v1.0.0.

<p align="center">
  <a href="screenshots/control-center-dark.webp"><img src="screenshots/control-center-dark.webp" alt="Control Center – nachtmodus" width="100%"></a>
  <br><strong>Control Center – nachtmodus</strong>
</p>

| Dagmodus | Fullscreen |
| :---: | :---: |
| <a href="screenshots/control-center-light.webp"><img src="screenshots/control-center-light.webp" alt="Dagmodus" width="100%"></a> | <a href="screenshots/fullscreen.webp"><img src="screenshots/fullscreen.webp" alt="Fullscreen" width="100%"></a> |

<details>
<summary><strong>Mobiele weergave &amp; Luisterstatistieken</strong></summary>

<p align="center">
  <a href="screenshots/mobile.webp"><img src="screenshots/mobile.webp" alt="Mobiele weergave" width="300"></a>
  <br><strong>Mobiele weergave</strong>
</p>

<p align="center">
  <a href="screenshots/statistics.webp"><img src="screenshots/statistics.webp" alt="Luisterstatistieken" width="100%"></a>
  <br><strong>Luisterstatistieken</strong>
</p>

</details>

## Functies

**Live radio en programmagids**
- 100 landelijke, digitale en regionale stations in 14 radiofamilies; voeg maximaal 30 eigen streams toe.
- Actuele artiest en titel, albumhoes als native afbeeldingsentiteit, programmagids, dj indien bekend en recent afgespeelde nummers.
- Direct radio afspelen via compatibele Home Assistant-mediaspelers en de Media Browser.

**Persoonlijk Control Center**
- Compacte desktop- en mobiele indeling, fullscreen en minispeler, dag-/nacht-/systeemmodus en eigen kleuren.
- Favoriete zenders en nummers, presets, recent beluisterde stations en optioneel automatisch volgen van de spelende zender.
- Tien losse dashboardkaarten, instelbare zichtbare speakers en Sonos-groeps- en volumebediening indien ondersteund.

**Spotify en Multiroom**
- Spotify via Music Assistant, met eigen speler, bibliotheek, playlistbeheer en fullscreen.
- Centraal speakerbeheer voor beide bronnen, met afzonderlijke volumes en groepsbediening waar ondersteund.

**Automatiseringen en statistieken**
- Acht blueprints, waaronder AWTRIX 3/NG, meldingen, NFC en radiowekker met optionele geleidelijke volumeopbouw.
- Luisterstatistieken van herkenbare radio, ook via Music Assistant, met periodes, sessiegeschiedenis en CSV-export.
- Optionele accountsynchronisatie van voorkeuren, JSON-back-up en privacyvriendelijke diagnostiek.

## Nieuw in v1.3.3

- Snellere albumhoeszoekopdrachten voor de actief beluisterde zender; verbeterde fallback voor 100% NL, Radio Veronica en NPO Blend.
- Tijdelijke fouten worden sneller opnieuw geprobeerd. De controle op correcte artiest en titel blijft behouden.

## Nieuw in v1.3.1

- **Uitgebreide zenderinformatie:** logo-URL’s voor Drechtstad FM, 1Achterhoek, Tukker FM, RADIONL en NPO Sterren NL. Eigen muziekmetadata en albumhoesfallback voor de laatste drie; programmagidsen voor Drechtstad FM, 1Achterhoek, RADIONL (beperkt) en Sterren NL. Nog geen bevestigde eigen muziekfeed voor Drechtstad FM en 1Achterhoek of gids voor Tukker FM.
- **Artiestennamen:** ook bij JOE en alle Qmusic-zenders worden volledig in hoofdletters aangeleverde artiestennamen gecorrigeerd, inclusief luistergeschiedenis en spelerfallback. Songtitels van die zenders blijven ongewijzigd.
- Live afspelen op echte hardware is nog niet getest; logo-URL’s zijn geselecteerd, externe afbeeldingen kunnen wijzigen.

## Nieuw in v1.3.0

- **100 radiozenders:** Drechtstad FM, 1Achterhoek, Tukker FM, RADIONL en NPO Sterren NL zijn toegevoegd. Selecteer ze via **Instellingen → Apparaten & diensten → NL Radio → Opnieuw configureren**. Bij v1.3.0 waren ze alleen beschikbaar als stream; zie v1.3.1 voor de uitgebreide ondersteuning. Afspelen op echte hardware is nog niet getest.
- **Metadata:** volledig in hoofdletters aangeleverde artiestennamen bij 538 en Joy Radio worden leesbaar gemaakt, met behoud van herkenbare schrijfwijzen zoals ABBA, AC/DC en P!nk. Ook de luistergeschiedenis en radio-specifieke spelerfallback worden gecorrigeerd.

## Nieuw in v1.2.3

- **Radio-informatie:** toont Radioprogramma wanneer er geen actueel nummer is, en Nieuws, Reclame of Jingle alleen wanneer de zender een expliciete en actuele aanduiding levert. Een bronstoring blijft afzonderlijk zichtbaar. Niet elke zender levert deze aanduidingen.
- **AWTRIX Now Playing:** dezelfde statussen in de automatische en vaste-zendermodus. Nieuws/reclame/jingles krijgen voorrang op de optionele Music Assistant-nummerfallback. Importeer de bijgewerkte blueprint opnieuw na installatie van v1.2.3.

## Nieuw in v1.2.2

- **Volumeregeling:** verhelp kort knipperen bij + en − door alleen de volumebediening te verversen in plaats van de rest van het Control Center.

## Nieuw in v1.2.1

- **Volumeregeling:** kies onder **Instellingen → Vormgeving → Bediening** voor volumeregeling met + en −. De slider blijft standaard actief. De grote knoppen wijzigen het volume per procentpunt (0–100%) in Radio, Spotify, Multiroom, Sonos en de losse afspeelbedieningskaart. De voorkeur wordt lokaal per gebruiker en browser bewaard.

## Nieuw in v1.2.0

- **Spotify:** eigen pagina met afspeler, zoeken, bibliotheek, playlists, albums, artiesten en nummers. Open playlists, sorteer tracks, speel in de gekozen volgorde of met shuffle, beheer de wachtrij en voeg nummers toe aan ondersteunde afspeellijsten.
- **Multiroom:** één overzicht voor Radio en Spotify met eigen speakerselecties, opgeslagen combinaties, volume per speaker, groepsbediening en ondersteunde wachtrijoverdracht.
- **Control Center:** personaliseer navigatie, startpagina, tabvolgorde, compacte afspeelbalk, sneltoetsen en vormgeving. Feestdagenthema’s gelden ook voor Spotify.
- **Gebruiksgemak:** onthouden van geopende playlists, sortering en tabbladen, verbeterd mobiel scrollen en sneller afbreken van wachtrijopbouw. Volume aanpassen met het muiswiel is optioneel en standaard uit.
- **Automatiseringen:** extra afspeeloverzichtsensoren, groepsacties en Multiroom-radiowekker.
- Alle bestaande radio-entiteiten, dashboardkaarten en verbeteringen uit v1.1.6 blijven beschikbaar.

[Release notes](https://github.com/Quevinsta/home-assistant-nl-radio/releases/tag/v1.3.3) · [Volledig wijzigingsoverzicht](../CHANGELOG.md) · [Alle releases](https://github.com/Quevinsta/home-assistant-nl-radio/releases)

## Installatie

### Vereisten

- Home Assistant (minimaal beoogd: 2025.12.5).
- **Music Assistant (vereist voor de volledige ervaring):** een werkende server, de Music Assistant-integratie in Home Assistant en minimaal één compatibele mediaspeler.
- **Spotify:** koppel je Spotify-account als muziekprovider in Music Assistant en controleer eerst of afspelen daar werkt. NL Radio heeft geen aparte Spotify-API-sleutel nodig.

### Marketplace — aanbevolen

[![Voeg toe aan Marketplace](https://my.home-assistant.io/badges/marketplace_repository.svg)](https://my.home-assistant.io/redirect/marketplace_repository/?owner=Quevinsta&repository=home-assistant-nl-radio&category=integration)

Klik op de knop om NL Radio als integratie toe te voegen aan Marketplace. Werkt de knop niet, voeg de repository dan handmatig toe.

1. Open Marketplace en voeg indien nodig de repository [Quevinsta/home-assistant-nl-radio](https://github.com/Quevinsta/home-assistant-nl-radio) toe als aangepaste repository, categorie **Integratie**.
2. Download de nieuwste stabiele versie en herstart Home Assistant.
3. Ga naar **Instellingen → Apparaten & diensten → Integratie toevoegen** en zoek **NL Radio**.
4. Vink je favoriete zenders aan of selecteer alles in één keer.

Minimale beoogde HA-versie: 2025.12.5. Het eigen integratielogo is beschikbaar vanaf HA 2026.3; weergave in Marketplace kan verschillen afhankelijk van versie en catalogusstatus.

<details>
<summary><strong>Handmatige installatie</strong></summary>

1. Maak een back-up van Home Assistant.
2. Download `nl_radio.zip` bij de nieuwste release en pak de inhoud uit in `/config/custom_components/nl_radio/`. Gebruik je het broncodearchief, kopieer dan de volledige map `custom_components/nl_radio` naar die locatie.
3. Herstart Home Assistant.
4. Ga naar **Instellingen → Apparaten & diensten → Integratie toevoegen** en zoek **NL Radio**.
5. Selecteer de gewenste stations en bevestig.
6. Controleer de sensoren en het logboek.

</details>

## NL Radio Control Center

Open **NL Radio** via het eigen NL Radio-pictogram in de zijbalk na installatie en herstart. Het monochrome pictogram volgt je Home Assistant-thema. Het Control Center brengt je radiozenders, actuele muziek en afspeelbediening samen in één compacte weergave. Het actuele versienummer staat subtiel naast de titel in het Control Center (op smalle schermen eronder).

De zenderkiezer toont **Alle stations**. Het Control Center onthoudt de laatst geopende zender per gebruiker en browser, ook als je naar een andere Home Assistant-pagina gaat of de browser vernieuwt. Bij tijdelijke uitval blijft de gekozen zender geselecteerd; er wordt geen andere zender afgespeeld. Als de browser lokale opslag blokkeert, blijft de keuze alleen binnen de huidige geladen sessie bewaard.

Boven de zenderlijst staat de **geselecteerde zender** met logo en naam, onafhankelijk van zoekfilters. Klik erop om de gemarkeerde zender in de lijst terug te vinden; alleen indien nodig worden filters gewist. De zenderlijst scrollt bij terugkeer naar de geselecteerde zender zonder de pagina of het afspelen te wijzigen.

Op mobiel open je **Zenders** om de volledige lijst te doorzoeken en te filteren. Na het kiezen van een zender sluit de zenderkiezer en keer je terug naar het radio-overzicht.

### Sonos-speakers groeperen

Open het tabblad **Sonos** om speakers aan je hoofdspeaker te koppelen of los te koppelen. Standaard volgt de hoofdspeaker de gekozen mediaspeler (of diens groepsleider). Kies desgewenst een andere hoofdspeaker in het tabblad. Je ziet welke speakers al gekoppeld zijn en welke bij een andere groep horen. Gebruik **Koppelen**, **Loskoppelen** of **Verplaatsen**. De zender en afspeelspeler blijven geselecteerd; er wordt geen nieuwe afspeelopdracht verzonden.

Dit werkt via de bestaande Home Assistant Sonos-integratie en via Music Assistant-spelers die groeperen ondersteunen én in het HA-apparaatregister als Sonos herkenbaar zijn. Zonder herkende Sonos-speakers verschijnt het tabblad niet. De twee integraties worden apart gehouden: gebruik bij afspelen via Music Assistant bij voorkeur de Music Assistant-hoofdspeaker. De actuele groepsstatus komt uit Home Assistant; bij ontbrekende status of niet-ondersteunde acties is de knop uitgeschakeld. Een hoofdspeaker met een eigen groep verplaats je niet rechtstreeks. Het tabblad verschijnt automatisch bij beschikbare compatibele spelers en is via Indeling te verbergen.

### Vormgeving personaliseren

Via **Instellingen → Vormgeving** kies je **Dag**, **Nacht** of **Volg systeem** (volgt de actieve lichte/donkere Home Assistant-weergave, met apparaatmodus als fallback). Kies zelf een achtergrondtint en twee accentkleuren. Het Control Center maakt daarvan leesbare kleuren voor de actieve modus, past ze ook in fullscreen toe en onthoudt de voorkeuren per gebruiker en browser. De kleuren kunnen daardoor iets afwijken van de gekozen tint. Met **Herstel standaardkleuren** keer je terug naar het standaardpalet zonder de modus of indeling te wijzigen. Het tabblad **Indeling** bevat de bestaande layout-opties; losse dashboardkaarten blijven het HA-thema volgen.

| Live & afspelen | Programma’s & muziek |
|---|---|
| **Zenderkiezer** — zoeken, zendergroepen en favorieten | **Programmagids** — huidig en volgend programma, DJ en beschikbare dagen |
| **Nu op de radio** — artiest, titel en albumhoes | **Geschiedenis** — recent afgespeelde nummers |
| **Afspeelbediening** — kies je mediaspeler, speel af, pauzeer of stop | **Favoriete nummers** — bewaar je favoriete tracks |
| **Indeling & fullscreen** — pas de weergave aan | **Statistieken & bronstatus** — luistertijd, sessies en beschikbaarheid |

### Kies je speakers

Ga naar **Instellingen → Apparaten & diensten → NL Radio → Configureren → Zichtbare mediaspelers**. Selecteer de speakers of andere mediaspelers die je wilt zien. Laat het veld leeg om alle mediaspelers te tonen. De keuze geldt voor het Control Center, de minispeler, de Sonos-tab en dashboardkaarten. Een uitgesloten speler kan niet vanuit deze NL Radio-bediening worden geselecteerd; bestaande automatiseringen, afspeelservices en luisterstatistieken blijven gewoon werken. Voeg de hoofdspeaker van een bestaande Sonos-groep toe als je de groep wilt bedienen.

### Eigen zenders, minispeler en voorkeuren

- Via **Instellingen → Apparaten & diensten → NL Radio → Configureren** voeg je maximaal 30 eigen streams toe. Gebruik één regel per zender, bijvoorbeeld `Mijn radio | https://example.org/radio.mp3`. Verwijder een regel om die zender uit de configuratie te halen en de achtergebleven entiteiten en het niet-gedeelde apparaat na een succesvolle herlaadbeurt op te ruimen. Controleer eventuele automatiseringen die naar deze zender verwijzen. Laat het veld helemaal leeg als je geen eigen zenders wilt. Gebruik directe audiostreams zonder wachtwoorden, tokens of andere geheimen; URL's zijn zichtbaar in HA. Eigen zenders verschijnen onder **Eigen zenders** en werken met afspeelbediening, Media Browser, herkenning van radio en AWTRIX. Er is geen externe metadata- of programmagidsbron ingebouwd; herkende Music Assistant-tracktekst kan wel worden weergegeven.
- Met **Minispeler** toon je alleen de actuele zender, het nummer en de belangrijkste afspeelbediening. Je bestaande indeling blijft behouden.
- Via **Instellingen → Vormgeving → Voorkeuren synchroniseren** kun je favorieten, opgeslagen nummers, kleuren en indeling optioneel opslaan in je eigen HA-account. Andere browsers laden deze voorkeuren bij het openen. Bij uitval blijven lokale voorkeuren behouden; zender- en mediaspelerkeuze blijven lokaal.
- **Statistieken** ondersteunt vandaag, de laatste 7, 30 of 365 dagen en alle tijd, een ranglijst, maximaal 100 recente luistersessies en CSV-export. De bestaande totale luisterduur blijft behouden; periodes en sessiegeschiedenis zijn beschikbaar vanaf de update waarin deze zijn toegevoegd. Dagen volgen Nederlandse tijd; onafhankelijke spelers tellen samen, een gedeelde MA-wachtrij één keer.

### Multiroom

Open **Multiroom** tussen Radio en Spotify. Kies welke bron je wilt bedienen en op welke speakers je wilt luisteren. De bestemmingen worden per bron onthouden. Bestaande afspeelbediening gebruikt deze selectie; wijziging van de selectie start niet vanzelf muziek.

- Bekijk wat per speaker speelt, pas het volume aan en bedien speakers afzonderlijk.
- Bewaar speakercombinaties of bedien meerdere speakers tegelijk. Geavanceerde groepsopties staan uitklapbaar bij elkaar.
- Automatisch groeperen bij radio is optioneel; alleen bekende, compatibele groepen worden gekoppeld. Losse streams zijn niet gegarandeerd synchroon. Gebruik voor synchroon geluid een ondersteunde groep. De slaaptimer en automatisch volgen gelden voor de hoofdmediaspeler.
- Wissel afspeelbestemming of verplaats een Music Assistant-wachtrij waar ondersteund. Een groepsactie kan bestaande playback beïnvloeden.

### Spotify via Music Assistant

**Music Assistant is verplicht voor Spotify.** De Spotify-pagina verschijnt bij beschikbare Music Assistant-zoek- en afspeelacties en een geschikte speler. Werkt afspelen niet, controleer eerst je Spotify-koppeling in Music Assistant.

- Mijn bibliotheek is de standaardweergave. Spotify-playlists worden standaard gefilterd; alle Music Assistant-playlists tonen is optioneel.
- Open een playlist via de hoes, pin of orden favorieten, sorteer tracks en speel alle nummers af in die volgorde of met shuffle. De oorspronkelijke playlist blijft intact. Sorteren op toevoegdatum kan alleen als de bron die gegevens levert.
- Zoek muziek, voeg nummers toe aan ondersteunde bewerkbare playlists en maak playlists waar de provider dit toestaat. Wachtrij- en playlistwijzigingen vereisen passende Music Assistant-ondersteuning en beheerdersrechten.
- Gebruik de eigen speler, fullscreen, herhalen, shuffle en wachtrijbediening. Stel kleuren onafhankelijk van Radio in, met optionele albumhoesaccenten. De laatst gekozen pagina, bibliotheekweergave en sortering blijven lokaal bewaard.

### Feestdagenthema’s

onder **Instellingen → Vormgeving** kies je Automatisch om de kerst-, oudjaar- en nieuwjaarweergave de kalender te laten volgen, of een handmatig thema; animaties schakel je afzonderlijk in/uit. De thema’s gelden op 24–26 december, 31 december en 1 januari (Nederlandse tijd), ook in fullscreen en de minispeler. Ze overschrijven tijdelijk de kleuren, maar wissen je voorkeuren niet. De dag-/nachtmodus blijft actief en de systeemvoorkeur voor minder beweging wordt gerespecteerd. Dashboardkaarten blijven het HA-thema volgen.

### Snelkeuze en radiovoorkeuren

- **Snelkeuze:** open de compacte sectie in de zenderlijst. Bewaar via **Instellingen → Radio** maximaal 30 combinaties van een zender en een afspeelspeler. Klik op een preset om direct af te spelen; verborgen of niet-beschikbare spelers/zenders worden geblokkeerd.
- **Recent beluisterd** en **Ook iets voor jou** gebruiken de lokale, herkende luistergegevens van de HA-installatie. Suggesties komen uit radiofamilies waar je al naar luistert; nooit automatisch afspelen.
- De spelende zender op de gekozen speaker krijgt een live-indicator. Zet **Volg spelende radiozender** optioneel aan om de weergave mee te laten schakelen bij herkenbare radio via Music Assistant of directe streams. Handmatige zenderkeuze blijft staan tot een volgende wijziging in playback; er wordt geen afspeelopdracht verzonden.
- Kies een eigen volgorde van favorieten via **Instellingen → Radio**. **Gebruik zenderkleuren** past het primaire accent aan bij de gekozen zender en behoudt je oorspronkelijke kleuren wanneer je dit uitschakelt.
- In het Sonos-tabblad regel je per zichtbare, ondersteunde speaker het volume, onafhankelijk van groepsacties.
- **JSON exporteren/importeren** onder **Instellingen → Radio** bewaart of herstelt persoonlijke voorkeuren, presets, favorieten, kleuren en indeling. Controleer het bestand en klik op Import toepassen. Het bevat speaker-entiteit-ID’s voor presets, maar geen stream-URL’s, inloggegevens of luistergeschiedenis. De actuele speler/zender en integratieconfiguratie blijven behouden. Presets en automatisch volgen blijven browser-lokaal; eigen favorietenvolgorde en zenderkleuren kunnen optioneel synchroniseren.

<details>
<summary><strong>Meer functies: slaaptimer, statistieken, favorieten en diagnostiek</strong></summary>

- **Indeling:** klik op Indeling in het Control Center om secties te tonen/verbergen en te ordenen; de hoofdkaarten kun je compact of breed instellen. Herstel de standaardindeling met één knop. Fullscreen toont een grote albumhoes, titel, artiest, zender en programma.
- **Favoriete nummers:** bewaar een nummer via het hartje bij de actuele track of de afspeelgeschiedenis. Maximaal 200 nummers, standaard lokaal per gebruiker/browser. Optionele accountsynchronisatie is beschikbaar; blueprint-invoerlijsten staan hier los van.
- **Programmagids:** kies de beschikbare dag voor de gekozen zender. Qmusic en JOE vragen maximaal zeven dagen op; andere bronnen kunnen alleen vandaag of een korter bereik aanbieden. Niet-aangeleverde tijdsloten worden niet verzonnen.
- **Luisterstatistieken:** Home Assistant telt afgespeelde tijd en herkende afspeelsessies per station. De integratie herkent naast directe stream-URL’s ook radio-URI’s van Music Assistant met een herkenbare zendernaam. De integratie herkent ook de actuele en historische namen van Veronica 80s, waaronder Radio Veronica De Beste 80s, en expliciete radio-URL’s en kanaalnamen van Music Assistant. Een gedeelde Music Assistant-wachtrij telt één keer; afzonderlijke wachtrijen en onafhankelijke spelers worden opgeteld. Herkenbare dubbele entiteiten van hetzelfde apparaat of dezelfde groep worden bij dezelfde zender samengevoegd. Gepauzeerde of onherkenbare bronnen tellen niet mee. De telling is lokaal gedeeld, geen persoonsmeting en geen historische import uit Music Assistant.
- **Slaaptimer:** kies een actieve mediaspeler met een herkenbare media-content-ID en 1–180 minuten. De timer loopt server-side, ook met de browser gesloten. Bij bronwissel, stoppen of offline gaan wordt hij geannuleerd. Herstart/herlaad van HA annuleert timers; timers worden niet persistent hersteld.
- **Diagnostiek:** uitklapbare bronstatus in Control Center en HA-integratiediagnostiek met actuele metadata-, artwork- en programmastatus, zonder persoonlijke speler-ID’s. Bronstatus is geen stream-/audio-garantie.
- **Albumhoes:** als ophalen van een bronhoes mislukt, wordt die URL tijdelijk vermeden en wordt een betrouwbare fallback opgezocht; geen verkeerde oude hoes.

</details>

### Prestaties en bronstatus

Via **Instellingen → Apparaten & diensten → NL Radio → Configureren** kies je een metadata-interval van 30, 45 of 60 seconden. Standaard blijft 30 seconden; 60 halveert het geplande aantal metadata-rondes (niet alle overige API-verzoeken). Maximaal 12 metadata-verzoeken lopen tegelijk; bij herhaalde merkstoringen wordt tijdelijk minder vaak geprobeerd. Programmagidsen houden hun eigen interval. De integratie bewaart maximaal 1024 geverifieerde hoeslinks met een geldigheid tot 24 uur, ook na een herstart; er worden geen albumhoesbestanden op schijf opgeslagen. Album- en zenderafbeeldingen delen een 16 MiB-geheugencache met maximaal vier gelijktijdige downloads. In **Bronstatus** zie je per actuele track de artworkbron of zoekstatus. Bij ontbrekende artwork zonder ISRC (zoals bij NPO Blend) wordt eerst Deezer geraadpleegd, daarna MusicBrainz/Cover Art Archive. Actief beluisterde zenders krijgen voorrang in de achtergrondwachtrij. Tijdelijke fouten komen na 30 seconden opnieuw in aanmerking voor een zoekpoging; de bronlimieten blijven van kracht.

## Zenders (100)

100 landelijke, digitale en regionale stations, verdeeld over veertien radiofamilies. Alle Nederlandse provincies zijn vertegenwoordigd.

De vijf Veronica-zenders staan standaard geselecteerd. Open een van de veertien standaard ingeklapte radiofamilies met hun eigen merknaam om meerdere stations aan te vinken, of alle zenders in één keer toevoegen met de schakelaar **Alle radiozenders toevoegen**. Wijzig je selectie later via **Instellingen → Apparaten & diensten → NL Radio → ⋮ → Opnieuw configureren**. Bij verwijderde selecties blijven geregistreerde entiteiten eventueel als niet-beschikbaar achter; deze kun je zelf opruimen nadat je eventuele verwijzingen hebt gecontroleerd. De integratie pollt uitsluitend de geselecteerde stations.

<details>
<summary><strong>Bekijk alle 100 radiozenders</strong></summary>

| Radiofamilie | Stations |
|---|---|
| Radio Veronica (5) | Radio Veronica, Non-Stop, 80s, Rock Radio, Top 3000 |
| 100% NL (5) | 100% NL, Non-stop, Feest, 70s & 80s, 90s & 00s |
| SLAM! (10) | SLAM!, Non-stop, Housuh in de Pauzuh, MixMarathon, 90s, 00s, 10s, The Boom Room, WKNDMX, Juize |
| NPO (8) | NPO Radio 1, NPO Radio 2, NPO 3FM, NPO Klassiek, NPO Radio 5, NPO FunX, NPO Blend, NPO Sterren NL |
| Radio 538 (12) | Radio 538, Non-Stop, Greatest Hits, 90s, Ochtendshow, Ibiza, Dance Department, Party, Hitzone, Top 50, Zomer, Tomorrowland |
| Radio 10 (8) | Radio 10, 60s & 70s, 80s, 90s, Disco Classics, Soul & Jazz, Non-Stop, Top 4000 |
| Sky Radio (10) | Sky Radio, Hits, Love Songs, Non-Stop, 00s & 10s, Christmas, 80s, Smooth Hits, Summer Hits, Top 1000 |
| Qmusic (10) | Qmusic, Non-stop, Foute Uur, Thema (Christmas), Top 40, 90s & 00s, 10s, Energy, Easy, Limburg |
| JOE (2) | JOE, Non-Stop |
| KINK (4) | KINK, 80s, 90s, Distortion |
| Sublime (5) | Sublime, Jazz, R&B 90s & 00s, Soul Classics, Sunday Chill |
| Radio Noordzee (1) | Radio Noordzee |
| BNR (2) | BNR Nieuwsradio, Business Beats |
| Regionaal (18) | Omroep Brabant Radio, Radio M Utrecht, Omroep Flevoland Radio, L1 Radio, Omroep Zeeland Radio, Omrop Fryslân Radio, Radio Drenthe, Radio Gelderland, Radio Noord, NH Radio, Radio Rijnmond, Radio West, Radio Oost, Joy Radio, Drechtstad FM, 1Achterhoek, Tukker FM, RADIONL |

</details>

<details>
<summary><strong>Regionale dekking</strong></summary>

| Zender | Muziekmetadata en albumhoesfallback | Officiële programmagids |
|---|---|---|
| Omroep Brabant Radio | Ja | Ja |
| Omroep Zeeland Radio | Ja | Ja |
| Omrop Fryslân Radio | Ja | Ja |
| Joy Radio | Ja | — |
| Radio Gelderland | Ja | Ja |
| Radio Rijnmond | Ja | Ja |
| Radio M Utrecht | — | Ja |
| L1 Radio | — | Ja |
| Radio Drenthe | — | Ja |
| Radio Noord | — | Ja |
| Radio West | — | Ja |
| Radio Oost | — | Ja |
| NH Radio | — | — |
| Omroep Flevoland Radio | — | — |
| Drechtstad FM | — | Ja |
| 1Achterhoek | — | Ja |
| Tukker FM | Ja | — |
| RADIONL | Ja | Beperkt |

Tukker FM en RADIONL leveren actuele nummerinformatie via de openbare website; de waarneming krijgt een observatietijd, zonder exacte start of duur. ICY levert evenmin een begintijd of speelduur. `observed_at` is het tijdstip waarop de integratie het nummer waarnam; deze tijd wordt ook gebruikt voor de lokale geschiedenis, niet als exacte uitzendtijd. Een leeg of ongeldig streamlabel geeft geen actuele track. Alleen geselecteerde ICY-zenders worden eenmaal per minuut bemonsterd (maximaal twee kleine audioblokken, geen audio-opslag of -doorgifte). Afhankelijk van de metadata-interval en streamrespons gebruikt dit extra netwerkverkeer. Bij een herhaald identiek label wordt conservatief één geschiedenisitem bijgehouden. De bestaande MusicBrainz/Cover Art Archive-fallback kan albumhoezen vinden. De oudere regionale gidsen hebben geen betrouwbaar apart presentatorenveld; RADIONL vermeldt wel geplande presentatoren bij de beschikbare slots. Brabant gebruikt de volgende gepubliceerde starttijd als einde; een laatste blok zonder bevestigde eindtijd wordt niet getoond.

</details>

## Dashboardkaart

filter de zenderlijst op merk, combineer met zoeken en favorieten, en bekijk het aantal resultaten. Als de gekozen mediaspeler herkenbaar NL Radio of Music Assistant-radio afspeelt, kun je via **Toon spelende zender** de informatie van die zender openen zonder het afspelen te wijzigen. Op smalle schermen scrollen de informatietabs horizontaal; de slaaptimer is inklapbaar en toont bij een actieve timer de eindtijd.

De kaart **NL Radio** automatisch beschikbaar in Home Assistant. Herstart Home Assistant na de update en vernieuw de browser. Open een dashboard, kies **Bewerken → Kaart toevoegen** en zoek naar **NL Radio** onder aangepaste kaarten.

- Kies een actieve zender via een per radiofamilie gegroepeerde lijst. De kaart toont artiest, titel en albumhoes (indien beschikbaar).
- Kies de gewenste mediaspeler en gebruik Afspelen of Stoppen. Afspelen gebruikt de directe stream, ook wanneer nummerinformatie ontbreekt. Stoppen stopt de gekozen mediaspeler, ongeacht welke bron daarop speelt.
- Stel in de visuele editor een titel, standaardzender, standaardmediaspeler en 0–25 recente nummers in. De keuze tijdens gebruik verandert de opgeslagen standaardinstellingen niet.

Voorbeeld van volledige kaart-YAML:

```yaml
type: custom:nl-radio-card
title: NL Radio
station: joe
media_player: media_player.woonkamer
history_limit: 5
compact: true
show_artwork: true
show_programme: true
show_controls: true
```

Pas de station-ID (zie het attribuut `station_key` op de sensoren) en mediaspeler aan. Beide zijn optioneel. Zonder standaardzender kiest de kaart de eerste beschikbare zender; zonder standaardmediaspeler kies je deze op de kaart. Zet `history_limit: 0` om de playlist te verbergen. De visuele editor biedt ook compacte weergave en schakelaars voor albumhoes, programma en afspeelbediening. De standaardweergave blijft ongewijzigd. De kaart gebruikt de bestaande sensoren, ook nadat ze zijn hernoemd; de kaart zelf voegt geen entiteiten of extra polling toe.

Als de kaart na vernieuwen niet verschijnt, kan een beheerder bij **Instellingen → Dashboards → Bronnen** (geavanceerde modus) handmatig de JavaScript-module `/nl_radio/nl-radio-card.js?v=1.0.0` toevoegen. Voeg de bron alleen handmatig toe als automatisch laden niet werkt.

<details>
<summary><strong>Losse dashboardkaarten (10)</strong></summary>

Kies uit de kaartkiezer of voeg in de YAML-editor toe; vervang het type voor een van de tien kaarten. `station` en `media_player` zijn optioneel; zonder vaste keuze volgen kaarten de laatst gekozen zender/speler per gebruiker/browser.

```yaml
type: custom:nl-radio-now-card
station: radio_538
media_player: media_player.woonkamer
```

| Kaart | Type |
|---|---|
| Nu op de radio | `custom:nl-radio-now-card` |
| Albumhoes | `custom:nl-radio-cover-card` |
| Radioprogramma en DJ | `custom:nl-radio-programme-card` |
| Zenderkiezer | `custom:nl-radio-stations-card` |
| Programmagids | `custom:nl-radio-schedule-card` |
| Recent afgespeeld | `custom:nl-radio-history-card` |
| Favoriete nummers | `custom:nl-radio-favorites-card` |
| Afspeelbediening | `custom:nl-radio-playback-card` |
| Luisterstatistieken | `custom:nl-radio-statistics-card` |
| Bronstatus | `custom:nl-radio-status-card` |

De losse kaarten hebben een visuele editor voor een vaste zender en, bij afspeelbediening, een vaste mediaspeler. De zenderkiezer, favorieten, statistieken en bronstatus zijn gedeelde overzichten. De bestaande `custom:nl-radio-card` blijft compatibel. Als de losse kaarten niet verschijnen na verversen, voeg alleen indien nodig `/nl_radio/nl-radio-panel-v120.js?v=1.2.0` als JavaScript-module toe.

**Snel van zender wisselen op je dashboard (v1.1.4)**

Voeg via de dashboardeditor de kaart **NL Radio – Afspeelbediening** toe. Laat de vaste zender leeg om de zenderkiezer, zoekfunctie en favoriete zenders te tonen. Met de ster voeg je zenders toe aan de gedeelde NL Radio-favorieten. Zet naar wens de extra opties aan in de visuele editor, of gebruik:

```yaml
type: custom:nl-radio-playback-card
play_on_select: true
follow_playing: true
multiple_players: true
```

Alle drie de opties staan standaard uit. Direct afspelen gebeurt alleen wanneer je bewust een zender kiest; automatisch volgen toont de herkende zender van de primaire speler zonder audio te starten. Meerdere spelers werkt als geen vaste `media_player` is ingesteld. De selectie en favorieten worden gedeeld met het Control Center in dezelfde browser. Een vaste `station` behoudt het oude kaartgedrag.

</details>

## Afspelen en Media Browser

Voor automatiseringen met meerdere speakers zijn ook `nl_radio.play_station_group` en `nl_radio.stop_group` beschikbaar.

Open **Media → NL Radio** in Home Assistant. De geselecteerde zenders zijn gegroepeerd per radiofamilie; kies een zender en een geschikte mediaspeler. De integratie geeft de directe MP3-stream door, zonder audio zelf te streamen of te transcoderen. Voor spelers die de standaard media-source-API ondersteunen, werkt ook de media-source-URI `media-source://nl_radio/station/joe` (mits de zender is geselecteerd).

In automatiseringen of scripts is de actie **NL Radio: Radiozender afspelen** beschikbaar. Kies een zender en mediaspeler. Bijvoorbeeld:

```yaml
action: nl_radio.play_station
data:
  station: joe
  media_player: media_player.woonkamer
```

Pas de mediaspeler aan je eigen installatie aan. Alleen geconfigureerde zenders zijn afspeelbaar. Metadata-uitval blokkeert afspelen niet. Stop, volume en overige bediening verlopen via de bestaande mediaspeler. De actie is getest met een gesimuleerde ontvanger; de daadwerkelijke Sonos- en Music Assistant-compatibiliteit is afhankelijk van de speler en moet nog fysiek getest worden.

## Blueprints

**[NL Radio – Multiroom-radiowekker](../blueprints/automation/quevinsta/nl_radio_multiroom_alarm.yaml)** — start radio op geselecteerde speakers via groepsbediening.

de AWTRIX-blueprint kan optioneel Music Assistant-nummerinformatie gebruiken als de zenderbron geen actueel nummer of expliciete nieuws-, reclame- of jinglestatus heeft. De zenderbron heeft voorrang; de fallback staat standaard uit omdat mediaspelers soms achterlopen. Lange zendernamen scrollen bovenaan alleen als ze niet passen.

**Nieuwe blueprint — [NL Radio – AWTRIX Radio / Time](../blueprints/automation/quevinsta/nl_radio_awtrix_switch.yaml).** Selecteer de sensor **NL Radio luistertijd**, je Music Assistant-mediaspeler en de bestaande AWTRIX-schakelaars voor NL Radio en Time. Bij herkende radio schakelt de blueprint de radio-app in en de klok uit; bij pauze, stop of andere muziek andersom. Bij tijdelijk onbekende sensor- of schakelaarstatus verandert er niets. Zet **Top 2000 voorrang** aan om jaarlijks van 24 december 20:00 tot 1 januari 00:15 (lokale HA-tijd) beide schakelaars met rust te laten. Je eigen Top 2000-automatisering blijft daarvoor verantwoordelijk. Deze blueprint verandert alleen appschakelaars, niet de audio.

Automatiseringen kunnen ook luisteren naar het nieuwe event `nl_radio_playback_changed`. Het event bevat `media_player`, `previous_station`, `station` (station-ID of null) en `action` (`started`, `changed` of `stopped`). Pauzeren telt als stoppen; hervatten als starten. Geen event bij een nieuw nummer op dezelfde zender, en geen kunstmatige start bij laden van de integratie. Voorbeeld:

```yaml
alias: NL Radio - Zenderwisseling detecteren
triggers:
  - trigger: event
    event_type: nl_radio_playback_changed
    event_data:
      action: changed
      media_player: media_player.woonkamer
actions:
  - action: persistent_notification.create
    data:
      message: "{{ trigger.event.data.previous_station }} → {{ trigger.event.data.station }}"
mode: single
```

Slaaptimers worden nu ook geannuleerd als de radiozendernaam of actieve wachtrij van Music Assistant wijzigt, zelfs wanneer de media-URI gelijk blijft.

Kopieer de acht bestanden uit `blueprints/automation/quevinsta/` naar dezelfde map in je HA-configuratie. Herlaad automatiseringen en open **Instellingen → Automatiseringen & scènes → Blueprints**.

<details>
<summary><strong>Alle acht blueprints en gebruiksinstructies</strong></summary>

- **NL Radio – AWTRIX Now Playing**: kies voor automatische modus de gedeelde sensor **NL Radio luistertijd** en de gewenste mediaspeler (bij Music Assistant bij voorkeur de Music Assistant-entiteit). De zender en het nummer worden automatisch gevolgd; bij pauze, stop, onbekende zender of gewone muziek verdwijnt de radio-app. Bij een beschikbare bron zonder actueel nummer blijft de zender zichtbaar met RADIOPROGRAMMA; expliciet gemeld nieuws, reclame of een jingle krijgt een eigen label. Bij een bronstoring verschijnt BRON NIET BESCHIKBAAR zolang de zender herkend wordt; zenders zonder metadata blijven LIVE RADIO tonen. Kies voor vaste-zendermodus een Nu op de radio-sensor en laat mediaspeler leeg. Stel vervolgens MQTT-prefix, kleur, levensduur, hoofdletteroptie, zendernaam en scrollsnelheid. Op de AWTRIX NG TC002 (52×16) staan de zendernaam (6 pixels) en scrollende artiest/titel (10 pixels) in twee regels, met automatische zenderkleur bovenaan (bijvoorbeeld Veronica blauw, 100% NL oranje, NPO Radio 2 rood) en een instelbare tekstkleur onderaan (standaard wit). Schakel automatische zenderkleuren uit als je bovenaan zelf een kleur wilt kiezen. Themazenders erven doorgaans de kleur van hun hoofdmerk. Het lettertype onderaan is instelbaar. Stel desgewenst een korte vaste zendernaam in; bij langere namen met het voorvoegsel Radio wordt dit voorvoegsel automatisch weggelaten, behalve Radio Veronica. Die naam blijft volledig zichtbaar en scrolt alleen indien nodig. Zet Twee regels uit voor andere NG-displays. AWTRIX 3 blijft eenregelig. Kies de firmware expliciet: AWTRIX NG gebruikt `<prefix>/cmd/apps/pushed/nl_radio`, AWTRIX 3 gebruikt `<prefix>/custom/nl_radio`. Gebruik de MQTT-prefix uit System → MQTT (niet noodzakelijk de hostnaam). Bij een bestaande blueprint: opnieuw importeren, overschrijven, automatiseringen herladen, firmware selecteren en uitvoeren terwijl een nummer bekend is. Kies één actieve zenderautomatisering per display. MQTT en AWTRIX 3/NG vereist.
- **NL Radio – Favorite artist or song**: kies Nu op de radio, zoekterm en een notificatie of andere actie. Matcht exact (hoofdletterongevoelig). Gebruik `{{ message }}` als bericht. Een reconnect kan een herhaalde melding geven.
- **NL Radio – DJ or programme notification**: kies een programmasensor, DJ of programmanaam en actie.
- **NL Radio – Favorite tracks list**: meerdere Nu op de radio-sensoren en een lijst met één artiest – titel per regel.
- **NL Radio – NFC radio shortcut**: kies een NFC-tag-ID, een stream-URL sensor en een mediaspeler.
- **NL Radio – Radio alarm**: selecteer Stream-URL, afspeeltijd en mediaspeler. Optioneel: geleidelijk volume verhogen van een begin- naar eindpercentage in 1–15 minuten (standaard uit). Kies daarvoor één expliciete volume-ondersteunende mediaspeler-entiteit. De speler moet de originele stream-URL als media_content_id rapporteren; anders stopt de opbouw bij de beginwaarde. De opbouw stopt ook bij pauze, gewijzigde stream of een handmatige volumeafwijking van meer dan ongeveer 2 procentpunt. Bij een bestaande blueprint: opnieuw importeren en overschrijven, automatiseringen herladen.

De integratie is NL/EN vertaald. Blueprintteksten zijn Engels (geen automatische vertaling van handmatig geïmporteerde YAML).

</details>

## Entiteiten

Per geselecteerde muziekzender één apparaat en elf basisentiteiten. Voor 33 zenders zijn er daarnaast twee programma-entiteiten. Zenders zonder muziekmetadata hebben een stream-URL sensor en een zenderlogo-afbeelding, indien beschikbaar aangevuld met programma-entiteiten. Naast de gedeelde luistertijdsensor zijn er afspeeloverzichtsensoren voor actieve spelers, afspeelbron en een bevestigde Spotify-playlist wanneer bekend.

Albumhoezen en zenderlogo’s zijn als native `image.*`-entiteiten beschikbaar. De bestaande URL-sensoren blijven compatibel.

<details>
<summary><strong>Entiteiten, attributen en bronbeschikbaarheid</strong></summary>

| Naam | Type | Functie |
|---|---|---|
| Nu op de radio | sensor | Artiest – titel |
| Artiest | sensor | Actuele artiest |
| Titel | sensor | Actuele titel |
| Albumhoes | image | Afbeelding die direct op een HA-kaart te gebruiken is |
| Zenderlogo | image | Logo of website-icoon; eigen NL Radio-logo als veilige fallback |
| NL Radio luistertijd (gedeeld) | sensor | Totaal herkende luistertijd in seconden, statistieken per zender, timerstatus en herkende actieve zenders per mediaspeler als attributen |
| Albumhoes (bestaand) | sensor | HTTPS-link, behouden voor bestaande automatiseringen |
| Starttijd | sensor | Starttijd in de bron |
| Speelduur | sensor | Seconden |
| Stream-URL | sensor | Directe radiostreamlink |
| Actuele nummerinformatie | binary_sensor | Metadata is niet verlopen |
| Recent afgespeelde nummers | sensor | Aantal opgeslagen nummers en playlist in het attribuut `tracks` |
| Programma (33 zenders) | sensor | Gepland huidig programma, start/eindtijd en volgend programma |
| DJ / Presentator (33 zenders) | sensor | Presentatoren indien vermeld of betrouwbaar gekoppeld aan de officiële programmanaam |

De Nu op de radio-sensor bevat attributen zoals `artist`, `title`, `album_art`, `started_at`, `duration`, `stream_url`, `last_reported_track`, `last_reported_at`, `station_key`, `source_station_key`, `provider` en `brand`. De stream-URL sensor bevat ook het attribuut `stream_url`. Verlopen metadata wordt geen actuele muziekstatus; een ontbrekende bron resulteert in onbeschikbare metadata voor de getroffen zenders. De statische stream-URL blijft beschikbaar.

Standaard elke 30 seconden (instelbaar op 30, 45 of 60 seconden) wordt één gebundeld verzoek per geselecteerd Mediahuis-merk en één verzoek per geselecteerde NPO-, Triton- of DPG-zender uitgevoerd (maximaal 60 verzoeken per ronde; commerciële verzoeken met beperkte gelijktijdigheid). Storingen per merk of per station worden geïsoleerd. Bij spraakprogramma's op bijvoorbeeld Radio 1 is actuele muziekinformatie niet altijd beschikbaar. NPO Blend en de Triton-bron (ook KINK, Radio Noordzee en BNR) leveren geen albumhoes-URL. BNR Nieuwsradio levert geen actuele muziektracks; BNR Business Beats levert wel artiest en titel maar tijdens de controle geen speelduur, zodat het laatst gemelde nummer niet als actueel wordt aangemerkt. Bij 538 Ochtendshow was de playlist leeg tijdens de controle; de stream is wel beschikbaar. Qmusic Thema kan per seizoen van genre veranderen. De integratie gebruikt vaste, geverifieerde station-ID's en pollt geen niet-geselecteerde zenders.

</details>

<details>
<summary><strong>Playlistgeschiedenis</strong></summary>

Per geselecteerde zender bewaart NL Radio lokaal maximaal 25 recent waargenomen nummers, nieuwste bovenaan. De nieuwe sensor bevat in het attribuut `tracks` de artiest (`artist`), titel (`title`), starttijd in UTC (`started_at`), speelduur in seconden (`duration`) en indien beschikbaar een albumhoeslink (`album_art`). Gebruik dit attribuut in templates, kaarten en automatiseringen. De sensorstatus is het aantal opgeslagen nummers.

De lijst wordt opgebouwd vanaf de installatie; er worden geen eerdere playlists opgehaald. Alleen geldige actuele nummers worden opgeslagen, zonder dubbele vermeldingen bij herhaalde polling. Er zijn geen extra netwerkverzoeken nodig. De geschiedenis blijft beschikbaar bij tijdelijke bronuitval en wordt lokaal opgeslagen voor herstarts. Bij deselectie stopt het bijhouden, maar blijft de bestaande geschiedenis bewaard; bij verwijdering van de integratie wordt de bijbehorende geschiedenis gewist. De volledige lijst wordt niet door Recorder opgeslagen.

</details>

<details>
<summary><strong>Programma's en DJ's</strong></summary>

De 18 landelijke zenders Radio Veronica, 100% NL, SLAM!, Sublime, NPO Radio 1, Radio 2, 3FM, Klassiek, Radio 5, FunX, Radio 538, Radio 10, Radio Noordzee, Qmusic, JOE, KINK, BNR Nieuwsradio en NPO Blend hebben programma-informatie, plus elf regionale zenders (zie regionale dekking). De twee nieuwe sensoren tonen het geplande programma en DJ/presentator indien de bron die vermeldt. Attributen bevatten `presenters`, `started_at`, `ends_at`, `next_programme`, `next_presenters` en `next_started_at`. Het programma bevat ook `day_schedule` en `available_schedule` met de beschikbare tijdsloten (maximaal zeven kalenderdagen, afhankelijk van de bron). De kaart toont het huidige en volgende programma en de beschikbare presentatoren.

Het gaat om de openbare programmagids, niet om een garantie wie op dat moment daadwerkelijk in de studio zit. Radio 538, Radio 10 en Radio Noordzee leveren geen aparte presentatorvelden; waar de geplande presentator betrouwbaar kan worden gekoppeld wordt deze getoond. Bij een non-stopprogramma zonder DJ, ontbrekende broninformatie of een gat in de agenda wordt niets verzonnen. Sky Radio, BNR Business Beats en de overige themakanalen zonder programmabron tonen geen Programmagids-tab. BNR Nieuwsradio gebruikt de onafhankelijke Oorboekje-gids (succesvolle dagpagina’s worden 12 uur gecachet); Blend gebruikt de officiële weekdaggids. De overige gidsen worden onafhankelijk van muziekmetadata elke vijf minuten opgehaald (uitsluitend geselecteerde zenders), en de programmastatus wordt elke minuut bijgewerkt. Bij bronuitval blijven muziekmetadata en afspelen onafhankelijk werken.

Zie [programmabronnen en beperkingen](PROGRAMMES.md).

</details>

<details>
<summary><strong>Albumhoezen en fallback</strong></summary>

De ondoorzichtige albumhoeslinks van alle 25 Mediahuis-zenders (Radio Veronica, 100% NL, SLAM! en Sublime) worden niet rechtstreeks vertrouwd. De integratie zoekt eerst via de openbare Deezer-catalogus naar artiest én titel en controleert afzonderlijk de albumartiest. Veronica herkent ook beperkte titelvarianten, zoals een ontbrekend `The` aan het begin, komma’s en typografische apostroffen. De artiest- en albumartiestcontrole blijven ongewijzigd. Een coverversie van een andere artiest wordt niet geaccepteerd. Bij samenwerkingen moeten alle opgegeven artiesten via de trackdetails zijn bevestigd. Bij geen betrouwbare match volgt MusicBrainz en Cover Art Archive met extra controle op de albumartiest. De afbeelding kan van een ander album van dezelfde artiest komen waarop het nummer staat; een originele eerste uitgave is niet gegarandeerd. Oude ongeverifieerde Mediahuis-hoezen worden bij het herstellen van de geschiedenis verwijderd; de nummers blijven behouden. Voor andere zenders blijft native artwork de eerste keuze. Voor 538, Radio 10, Sky Radio en Radio Noordzee wordt waar mogelijk de ISRC-opnamecode gebruikt. Alleen openbare muziekinformatie gaat naar deze diensten, zonder account of API-sleutel. Zoekresultaten worden tijdelijk lokaal in het geheugen bewaard; de begrensde achtergrondzoekopdracht kan één of meer verversingen duren. Bij bronuitval of geen betrouwbare match verschijnt het zenderlogo in plaats van een mogelijk verkeerde hoes.

</details>

## Veelgestelde vragen

**Heb ik Music Assistant nodig?** Ja, voor de volledige functionaliteit en Spotify is Music Assistant vereist. Radio-entiteiten en directe streams op compatibele spelers werken ook zonder Music Assistant.

**Waarom zie ik geen albumhoes?** Sommige bronnen leveren geen betrouwbare afbeelding. Als er geen geverifieerde hoes wordt gevonden, verschijnt het zenderlogo in plaats van een verkeerde hoes.

**Waarom ontbreekt de programmagids of dj?** Alleen zenders met een ondersteunde programmabron hebben een gids. Een presentator wordt alleen getoond als deze betrouwbaar bekend is.

**Hoe verberg ik ongewenste speakers?** Kies bij de integratieopties Zichtbare mediaspelers. Laat dit veld leeg om alle compatibele spelers te tonen.

**Hoe werk ik de integratie bij?** Maak een back-up, download de nieuwe stabiele versie via Marketplace, herstart HA en vernieuw je browser. Verwijder de bestaande integratie of entiteiten niet. Importeer gewijzigde blueprints afzonderlijk opnieuw.

**Waarom geven sommige zenders geen actuele nummers?** Metadata verschilt per zender en programma; de directe stream kan nog steeds via een compatibele speler worden afgespeeld.

## Bronnen, privacy en beperkingen

Zie [onderzoek](SOURCES.md) en [testverslag](TESTING.md). Alleen openbare leesaanvragen naar de radiobron; geen account, telemetrie of loggegevens naar Quevinsta. Bij afspelen maakt je mediaspeler zelf verbinding met de streamingdienst. De publiek toegankelijke metadata-interface is geen gedocumenteerde API voor derden. Er is geen garantie of expliciete toestemming voor hergebruik vastgesteld; gebruik blijft afhankelijk van de voorwaarden van de provider. Geen officiële zenderlogo's, albumhoezen of audio worden meegeleverd.

Onafhankelijk communityproject, niet verbonden aan de radiozenders of hun omroepen.

<details>
<summary><strong>Architectuur en roadmap</strong></summary>

Een centrale coordinator en een providerregistry ontkoppelen bronnen van Home Assistant-entiteiten. De Mediahuis-adapter verwerkt vier merken; de NPO-adapter verwerkt de openbare playlists en converteert lokale Nederlandse tijden naar UTC. De Triton-adapter verwerkt XML voor Radio 538, Radio 10, Sky Radio, KINK, Radio Noordzee en BNR; de DPG-adapter verwerkt de JSON-playlists van Qmusic en JOE. Een volgende provider kan apart worden toegevoegd met eigen URL-, metadata- en foutafhandeling.

- Na v1.0.0: verdere compatibiliteits- en apparaatproeven, regressiecontrole en stabiliteitsverbeteringen. Wrapped volgt later.
- Later: uitbreiding zenderaanbod en verdere metadata alleen na bronvalidatie.

Top 2000 blijft een zelfstandige integratie.

Volledig in hoofdletters aangeleverde songtitels en artiestennamen van de Radio 538-familie en Joy Radio worden automatisch leesbaar gemaakt. Bij JOE en Qmusic geldt dit alleen voor artiestennamen. Bestaande gemengde schrijfwijzen en bekende artiestenstijlen blijven behouden; de correctie is een benadering wanneer de bron alleen hoofdletters levert.

</details>

<details>
<summary><strong>Testen</strong></summary>

`python -m unittest discover -s tests -v` (Python 3.12+, aiohttp, PyYAML). Zie het testverslag voor Core-smoketest en blueprintvalidatie.

</details>

Vragen of problemen? Gebruik [GitHub Issues](https://github.com/Quevinsta/home-assistant-nl-radio/issues).

## Documentatie

- [Databronnen en metadata](SOURCES.md)
- [Programmagidsen](PROGRAMMES.md)
- [Zenderlogo’s](LOGOS.md)
- [Migratie en compatibiliteit](MIGRATION.md)
- [Testverslag](TESTING.md)
- [Wijzigingsoverzicht](../CHANGELOG.md)

## Downloadstatistieken

De downloadbadge telt GitHub-releasebestanden, inclusief updates en herhaalde downloads, geen unieke installaties. De [downloadstatistieken](https://github.com/Quevinsta/home-assistant-nl-radio/actions/workflows/download-stats.yml) volgen vanaf v1.1.1 de downloads van `nl_radio.zip` per versie. NL Radio verzamelt of verstuurt zelf geen telemetrie.
