<div align="center">

**Nederlands** | [English](README.en.md)

<img src="custom_components/nl_radio/brand/icon@2x.png" width="120" alt="NL Radio">

# NL Radio voor Home Assistant

**Heel Nederland op de radio. Gewoon in Home Assistant.**

[![Stabiele release](https://img.shields.io/github/v/release/Quevinsta/home-assistant-nl-radio?label=integratie&cacheSeconds=300)](https://github.com/Quevinsta/home-assistant-nl-radio/releases/latest)
[![Automatische controles](https://github.com/Quevinsta/home-assistant-nl-radio/actions/workflows/tests.yml/badge.svg)](https://github.com/Quevinsta/home-assistant-nl-radio/actions/workflows/tests.yml)
[![Gemelde installaties](https://img.shields.io/badge/dynamic/json?url=https%3A%2F%2Fanalytics.home-assistant.io%2Fcustom_integrations.json&query=%24.nl_radio.total&label=Gemelde+installaties&logo=home-assistant&color=41BDF5&cacheSeconds=21600)](https://analytics.home-assistant.io/custom_integrations.json)
[![Releasebestanden gedownload](https://img.shields.io/github/downloads/Quevinsta/home-assistant-nl-radio/total?label=Releasebestanden%20gedownload&cacheSeconds=3600)](https://github.com/Quevinsta/home-assistant-nl-radio/actions/workflows/download-stats.yml)

[Nieuw in v1.1.4](#nieuw-in-v114) · [Installatie](#installatie) · [Screenshots](#screenshots) · [Functies](#functies) · [Control Center](#nl-radio-control-center) · [Zenders](#zenders-95) · [Kaarten](#dashboardkaart) · [Blueprints](#blueprints) · [Veelgestelde vragen](#veelgestelde-vragen)

</div>

> Onafhankelijk communityproject van Quevinsta. Huidige stabiele versie: [**v1.1.4**](https://github.com/Quevinsta/home-assistant-nl-radio/releases/tag/v1.1.4). Draait volledig binnen Home Assistant, zonder aparte server-app, account of API-sleutel. RC 1 is in de praktijk goed bevonden door de maker; niet alle hardwarecombinaties zijn afzonderlijk getest.

| Radiozenders | Regionale zenders | Programmagidsen | Losse kaarten |
| :---: | :---: | :---: | :---: |
| **95** | **14** | **29** | **10** |

## Gebruiksstatistieken

De teller bovenaan toont gemelde installaties via de vrijwillige Home Assistant Analytics. Alleen deelnemende installaties worden geteld; ontbrekende cijfers betekenen niet nul. NL Radio verzamelt of verstuurt zelf geen telemetrie.

Het [dagelijkse GitHub-rapport per versie](https://github.com/Quevinsta/home-assistant-nl-radio/actions/workflows/usage.yml) toont deze cijfers naast beschikbare downloads van releasebestanden. Updates en herhaalde downloads tellen mee; downloads van automatische broncode-archieven zijn niet beschikbaar via de release-API. Vanaf v1.1.1 gebruiken HACS-releases `nl_radio.zip`, zodat GitHub downloads van dat bestand afzonderlijk telt. Oudere versies zonder ZIP zijn niet meetbaar. De downloadbadge telt alle GitHub-releasebestanden, niet uitsluitend HACS-downloads. De [Download statistics-workflow](https://github.com/Quevinsta/home-assistant-nl-radio/actions/workflows/download-stats.yml) toont specifiek ZIP-downloads per versie, stabiel/bèta en wijzigingen over 1, 7 en 30 dagen zodra snapshots bestaan. JSON-snapshots blijven maximaal 90 dagen beschikbaar.

Voor beheerders: publiceer volgende versies via **Publish release with HACS ZIP** op main nadat het manifest is bijgewerkt. De workflow controleert het ZIP-bestand en maakt na publicatie automatisch een downloadrapport. De ZIP-inhoud is getest; praktijkcontrole van installatie en downgrade via HACS volgt. Oudere releases zonder ZIP kunnen een handmatige installatie uit het bronarchief vereisen.

## Screenshots

Open een afbeelding voor de volledige resolutie. De screenshots zijn gemaakt met NL Radio v1.0.0.

<p align="center">
  <a href="docs/screenshots/control-center-dark.webp"><img src="docs/screenshots/control-center-dark.webp" alt="Control Center – nachtmodus" width="100%"></a>
  <br><strong>Control Center – nachtmodus</strong>
</p>

| Dagmodus | Fullscreen |
| :---: | :---: |
| <a href="docs/screenshots/control-center-light.webp"><img src="docs/screenshots/control-center-light.webp" alt="Dagmodus" width="100%"></a> | <a href="docs/screenshots/fullscreen.webp"><img src="docs/screenshots/fullscreen.webp" alt="Fullscreen" width="100%"></a> |

<details>
<summary><strong>Mobiele weergave &amp; Luisterstatistieken</strong></summary>

<p align="center">
  <a href="docs/screenshots/mobile.webp"><img src="docs/screenshots/mobile.webp" alt="Mobiele weergave" width="300"></a>
  <br><strong>Mobiele weergave</strong>
</p>

<p align="center">
  <a href="docs/screenshots/statistics.webp"><img src="docs/screenshots/statistics.webp" alt="Luisterstatistieken" width="100%"></a>
  <br><strong>Luisterstatistieken</strong>
</p>

</details>

## Functies

**Live radio en programmagids**
- 95 landelijke, digitale en regionale stations in 14 radiofamilies; voeg maximaal 30 eigen streams toe.
- Actuele artiest en titel, albumhoes als native afbeeldingsentiteit, programmagids, dj indien bekend en recent afgespeelde nummers.
- Direct radio afspelen via compatibele Home Assistant-mediaspelers en de Media Browser.

**Persoonlijk Control Center**
- Compacte desktop- en mobiele indeling, fullscreen en minispeler, dag-/nacht-/systeemmodus en eigen kleuren.
- Favoriete zenders en nummers, presets, recent beluisterde stations en optioneel automatisch volgen van de spelende zender.
- Tien losse dashboardkaarten, instelbare zichtbare speakers en Sonos-groeps- en volumebediening indien ondersteund.

**Automatiseringen en statistieken**
- Zeven blueprints, waaronder AWTRIX 3/NG, meldingen, NFC en radiowekker met optionele geleidelijke volumeopbouw.
- Luisterstatistieken van herkenbare radio, ook via Music Assistant, met periodes, sessiegeschiedenis en CSV-export.
- Optionele accountsynchronisatie van voorkeuren, JSON-back-up en privacyvriendelijke diagnostiek.

## Nieuw in v1.1.4

- Regel het volume met het muiswieltje boven de volumeschuif: omhoog of omlaag in stappen van één procentpunt. Werkt voor gezamenlijke en individuele speakerregelaars, de Sonos-tab en de losse afspeelbedieningskaart. Scrollen buiten de volumeschuif blijft ongewijzigd.

- Wissel direct van radiozender op je dashboard met de afspeelbedieningskaart: zoekfunctie, zenderkeuze, favoriete zenders en optioneel direct afspelen, meerdere speakers en de actieve zender volgen. (Dank aan Rob Geerts voor de feedback.)

## Nieuw in v1.1.3

- Sonos: bekende MP3-radiostreams zonder `.mp3`-extensie (onder andere SLAM!, Sublime Jazz en 100% NL) krijgen bij rechtstreeks afspelen via NL Radio het juiste Sonos-radioformaat. Andere mediaspelers en eigen streams blijven ongewijzigd. Luisterstatistieken herkennen beide Sonos-URL-vormen.

## Nieuw in v1.1.2

- De Favorieten-filter blijft actief na het wisselen van dashboard (per gebruiker en browser).
- Joy Radio toegevoegd onder Regionaal, inclusief live artiest/titel en officieel logo. Selecteer de zender bij de integratieopties.

## Nieuw in v1.1.1

- Kerstmuts vast aan het logo; losse sneeuwvlokken, fonkelende sterren en confetti zonder bewegende balk.
- De rood-wit-blauwe lijn blijft stil en de animatie blijft uitschakelbaar.
- Meetbare HACS-ZIP-downloads met dagelijkse statistieken en historische snapshots; geen integratietelemetrie.

## Nieuw in v1.1.0

Via **Instellingen → Vormgeving → Feestdagenthema** kies je Automatisch, Normale vormgeving, Kerst, Oudjaar of Nieuwjaar. Je ziet het gekozen thema direct, ook buiten de feestdagen. De keuze blijft bewaard totdat je deze wijzigt; kies Automatisch om de kalender weer te volgen. Persoonlijke kleuren, dag/nachtmodus en de animatie-instelling blijven behouden.

**Meerdere mediaspelers:** selecteer je hoofdmediaspeler en open **Extra mediaspelers** om extra zichtbare speakers te kiezen. De selectie blijft lokaal bewaard. Afspelen, pauzeren, stoppen, dempen en gezamenlijk volume werken op de geselecteerde ondersteunde spelers; onder **Volume per speaker** regel je ze afzonderlijk. Bij een mix van volumes toont de gezamenlijke slider het gemiddelde. Sla een combinatie inclusief zender op onder **Instellingen → Radio**. De bestaande presets blijven werken. De slaaptimer en automatisch volgen blijven gekoppeld aan de hoofdmediaspeler.

**Automatisch groeperen bij afspelen** is optioneel. Alleen compatibele Sonos- of Music Assistant-spelers van dezelfde integratie met bekende groepsstatus worden gekoppeld. Onveilige of gemengde groepen blokkeren de automatische actie; bestaande groepen worden nooit automatisch opgeheven. Kies niet tweemaal dezelfde fysieke speaker via verschillende integraties. Losse streams kunnen onderling vertraging hebben; bestaande groepen volgen het gedrag van hun mediaspelerintegratie.

**Feestdagenthema’s:** onder **Instellingen → Vormgeving** kies je Automatisch om de kerst-, oudjaar- en nieuwjaarweergave de kalender te laten volgen, of een handmatig thema; animaties schakel je afzonderlijk in/uit. De thema’s gelden op 24–26 december, 31 december en 1 januari (Nederlandse tijd), ook in fullscreen en de minispeler. Ze overschrijven tijdelijk de kleuren, maar wissen je voorkeuren niet. De dag-/nachtmodus blijft actief en de systeemvoorkeur voor minder beweging wordt gerespecteerd. Dashboardkaarten blijven het HA-thema volgen.

## Nieuw in v1.0.0

De eerste stabiele release bundelt 28 bètaversies en RC 1. De functionaliteit van de goed bevonden release candidate blijft ongewijzigd.


- Verwijder een regel uit Eigen zenders om ook het bijbehorende apparaat en de twee entiteiten automatisch op te ruimen na succesvol herladen. Eerder verwijderde eigen zenders worden eveneens opgeruimd. De vaste zenders en andere apparaten blijven ongemoeid.

### Nieuw in bèta 28

- **Snelkeuze:** open de compacte sectie in de zenderlijst. Bewaar via **Instellingen → Radio** maximaal 30 combinaties van een zender en een afspeelspeler. Klik op een preset om direct af te spelen; verborgen of niet-beschikbare spelers/zenders worden geblokkeerd.
- **Recent beluisterd** en **Ook iets voor jou** gebruiken de lokale, herkende luistergegevens van de HA-installatie. Suggesties komen uit radiofamilies waar je al naar luistert; nooit automatisch afspelen.
- De spelende zender op de gekozen speaker krijgt een live-indicator. Zet **Volg spelende radiozender** optioneel aan om de weergave mee te laten schakelen bij herkenbare radio via Music Assistant of directe streams. Handmatige zenderkeuze blijft staan tot een volgende wijziging in playback; er wordt geen afspeelopdracht verzonden.
- Kies een eigen volgorde van favorieten via **Instellingen → Radio**. **Gebruik zenderkleuren** past het primaire accent aan bij de gekozen zender en behoudt je oorspronkelijke kleuren wanneer je dit uitschakelt.
- In het Sonos-tabblad regel je per zichtbare, ondersteunde speaker het volume, onafhankelijk van groepsacties.
- **JSON exporteren/importeren** onder **Instellingen → Radio** bewaart of herstelt persoonlijke voorkeuren, presets, favorieten, kleuren en indeling. Controleer het bestand en klik op Import toepassen. Het bevat speaker-entiteit-ID’s voor presets, maar geen stream-URL’s, inloggegevens of luistergeschiedenis. De actuele speler/zender en integratieconfiguratie blijven behouden. Presets en automatisch volgen blijven browser-lokaal; eigen favorietenvolgorde en zenderkleuren kunnen optioneel synchroniseren.
- De radiowekker kan optioneel het volume geleidelijk verhogen (zie Blueprints). Wrapped volgt later.

[Release notes](https://github.com/Quevinsta/home-assistant-nl-radio/releases/tag/v1.1.4) · [Volledig wijzigingsoverzicht](CHANGELOG.md) · [Alle releases](https://github.com/Quevinsta/home-assistant-nl-radio/releases)

## Installatie

### Marketplace / HACS — aanbevolen

[![Voeg toe aan Marketplace](https://my.home-assistant.io/badges/marketplace_repository.svg)](https://my.home-assistant.io/redirect/marketplace_repository/?owner=Quevinsta&repository=home-assistant-nl-radio&category=integration)

Klik op de knop om NL Radio als integratie toe te voegen aan Marketplace. Gebruik je HACS? Voeg de repository dan handmatig toe.

1. Open Marketplace (of HACS) en voeg indien nodig de repository [Quevinsta/home-assistant-nl-radio](https://github.com/Quevinsta/home-assistant-nl-radio) toe als aangepaste repository, categorie **Integratie**.
2. Download de nieuwste stabiele versie en herstart Home Assistant.
3. Ga naar **Instellingen → Apparaten & diensten → Integratie toevoegen** en zoek **NL Radio**.
4. Vink je favoriete zenders aan of selecteer alles in één keer.

Minimale beoogde HA-versie: 2025.12.5. Het eigen integratielogo is beschikbaar vanaf HA 2026.3; weergave in Marketplace kan verschillen afhankelijk van versie en catalogusstatus.

<details>
<summary><strong>Handmatige installatie</strong></summary>

1. Maak een back-up van Home Assistant.
2. Pak de ZIP uit en kopieer `custom_components/nl_radio` naar `/config/custom_components/nl_radio`.
3. Herstart Home Assistant.
4. Ga naar **Instellingen → Apparaten & diensten → Integratie toevoegen** en zoek **NL Radio**.
5. Selecteer de gewenste stations en bevestig.
6. Controleer de sensoren en het logboek.

Minimale beoogde HA-versie: 2025.12.5. Eerdere Core-smoketests met fictieve gegevens zijn geslaagd; RC 1 is in de praktijk goed bevonden door de maker; afzonderlijke apparaatcombinaties zijn niet volledig getest.

</details>

## NL Radio Control Center

Open **NL Radio** via het eigen NL Radio-pictogram in de zijbalk na installatie en herstart. Het monochrome pictogram volgt je Home Assistant-thema. Het Control Center brengt je radiozenders, actuele muziek en afspeelbediening samen in één compacte weergave. Het actuele versienummer staat subtiel naast de titel in het Control Center (op smalle schermen eronder).

De zenderkiezer toont **Alle stations**. Het Control Center onthoudt de laatst geopende zender per gebruiker en browser, ook als je naar een andere Home Assistant-pagina gaat of de browser vernieuwt. Bij tijdelijke uitval blijft de gekozen zender geselecteerd; er wordt geen andere zender afgespeeld. Als de browser lokale opslag blokkeert, blijft de keuze alleen binnen de huidige geladen sessie bewaard.

Boven de zenderlijst staat de **geselecteerde zender** met logo en naam, onafhankelijk van zoekfilters. Klik erop om de gemarkeerde zender in de lijst terug te vinden; alleen indien nodig worden filters gewist. De zenderlijst scrollt bij terugkeer naar de geselecteerde zender zonder de pagina of het afspelen te wijzigen.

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

- De gekozen zender blijft bovenaan de zenderlijst herkenbaar, ook met zoekfilters; klik erop om hem in de lijst te vinden.
- Via **Instellingen → Apparaten & diensten → NL Radio → Configureren** voeg je maximaal 30 eigen streams toe. Gebruik één regel per zender, bijvoorbeeld `Mijn radio | https://example.org/radio.mp3`. Verwijder een regel om die zender uit de configuratie te halen en de achtergebleven entiteiten en het niet-gedeelde apparaat na een succesvolle herlaadbeurt op te ruimen. Controleer eventuele automatiseringen die naar deze zender verwijzen. Laat het veld helemaal leeg als je geen eigen zenders wilt. Gebruik directe audiostreams zonder wachtwoorden, tokens of andere geheimen; URL's zijn zichtbaar in HA. Eigen zenders verschijnen onder **Eigen zenders** en werken met afspeelbediening, Media Browser, herkenning van radio en AWTRIX. Er is geen externe metadata- of programmagidsbron ingebouwd; herkende Music Assistant-tracktekst kan wel worden weergegeven.
- Met **Minispeler** toon je alleen de actuele zender, het nummer en de belangrijkste afspeelbediening. Je bestaande indeling blijft behouden.
- Via **Instellingen → Vormgeving → Voorkeuren synchroniseren** kun je favorieten, opgeslagen nummers, kleuren en indeling optioneel opslaan in je eigen HA-account. Andere browsers laden deze voorkeuren bij het openen. Bij uitval blijven lokale voorkeuren behouden; zender- en mediaspelerkeuze blijven lokaal.
- **Statistieken** ondersteunt vandaag, de laatste 7, 30 of 365 dagen en alle tijd, een ranglijst, maximaal 100 recente luistersessies en CSV-export. De bestaande totale luisterduur blijft behouden; periodes en sessiegeschiedenis beginnen vanaf bèta 25. Dagen volgen Nederlandse tijd; onafhankelijke spelers tellen samen, een gedeelde MA-wachtrij één keer.

<details>
<summary><strong>Eerdere Control Center-verbeteringen (bèta 12–17)</strong></summary>

> **Bèta 17:** albumhoezen van Mediahuis worden onafhankelijk gematcht op artiest én titel. Zonder betrouwbare match toont het Control Center het zenderlogo; een oude native afbeelding mag niet bij een nieuw nummer verschijnen.

> **Bèta 16:** één AWTRIX-automatisering volgt een gekozen Music Assistant- of directe radiomediaspeler automatisch. De zenderlijsten zetten hoofdzenders boven hun themakanalen en gebruiken de logische NPO-volgorde.

> **Bèta 15:** de Control Center-frontend gebruikt een nieuw modulepad en componentnaam tegen verouderde cache; fullscreen sluiten en het beeldkader zijn aangepast. De AWTRIX-blueprint ondersteunt NG en 3 afzonderlijk.

> **Bèta 14:** vernieuwd NL-logo, gecontroleerde [zenderafbeeldingen voor alle 94 stations](docs/LOGOS.md), scherpe officiële Mediahuis-afbeeldingen, herstellen van fullscreen met Sluiten/Esc en een gecorrigeerde Nederlandse Mediahuis-programmadatum.

> **Bèta 13:** stabiele hoofdkaarten en een eigen diepblauwe NL Radio-huisstijl met rood-wit-blauwe accenten, ook bij een zwart Home Assistant-thema. Losse dashboardkaarten blijven het HA-thema volgen.

**Vernieuwde vormgeving**

- Een nieuw rood-wit-blauw NL-monogram met radiosignaal voor HACS, de integratie en het Control Center; herstart Home Assistant en vernieuw de browser als het oude logo nog in de cache staat.
- Een compact Control Center met een eigen scrollbare zenderkolom, een kleinere actuele-nummertile en afspeelbediening. Op ruime schermen staan de twee hoofdkaarten naast elkaar.
- Programmagids, geschiedenis, favoriete nummers, statistieken en bronstatus op afzonderlijke tabbladen. Alleen het geopende tabblad neemt ruimte in; langere lijsten scrollen binnen het tabblad.
- Op mobiel klap je de zenderkiezer open met de radioknop in de bovenbalk. Na een zenderkeuze sluit de lijst automatisch.
- Luisterstatistieken tonen ook de totale luistertijd, afspeelsessies, het aantal herkende beluisterde zenders en relatieve balkjes per station. Bestaande statistieken, favorieten en zender-/spelerselectie blijven behouden.
- Bestaande standaardindelingen worden automatisch compacter; eigen ingestelde breedte van de hoofdkaarten blijft behouden. Via **Indeling** kun je de hoofdkaarten en informatietabs afzonderlijk ordenen/verbergen. De losse dashboardkaarten en fullscreenweergave blijven beschikbaar.

</details>

<details>
<summary><strong>Bediening, personalisatie en compatibiliteit</strong></summary>

Na installatie en herstart verschijnt **NL Radio** in de zijbalk. Open het Control Center voor zendergroepen, zoeken, favorieten, albumhoezen, programmagids en recente nummers. Kies je bestaande Sonos-, Music Assistant- of andere compatibele mediaspeler. Afspelen gebruikt de directe stream; pauzeren, stoppen, hervatten, dempen en volume werken als de speler die acties ondersteunt. Radio is live en kan niet naar een volgend individueel nummer springen. Favorieten en laatst gekozen zender/speler worden per gebruiker in de browser bewaard. Schakel het Control Center uit via **Instellingen → Apparaten & diensten → NL Radio → Configureren**.

Albumhoezen hebben nu een eigen `image.*`-entiteit, te kiezen via het apparaat of een Afbeeldingsentiteit-kaart. De afbeelding wordt via Home Assistant opgehaald en tijdelijk in het geheugen bewaard. Oude URL-sensoren blijven beschikbaar voor compatibiliteit. Zenderlogo's komen uit openbare bronlogo's en website-iconen; themakanalen gebruiken soms het logo van hun radiofamilie.

Vanaf bèta 11 leveren vijf regionale zenders artiest en titel via hun eigen ICY-stream; elf hebben een officiële dagprogrammagids. De overige acht hebben geen geverifieerde muziekmetadata. Zie de regionale dekking hieronder.

</details>

<details>
<summary><strong>Meer functies: slaaptimer, statistieken, favorieten en diagnostiek</strong></summary>

- **Indeling:** klik op Indeling in het Control Center om secties te tonen/verbergen en te ordenen; de hoofdkaarten kun je compact of breed instellen. Herstel de standaardindeling met één knop. Fullscreen toont een grote albumhoes, titel, artiest, zender en programma.
- **Favoriete nummers:** bewaar een nummer via het hartje bij de actuele track of de afspeelgeschiedenis. Maximaal 200 nummers, standaard lokaal per gebruiker/browser. Optionele accountsynchronisatie is beschikbaar; blueprint-invoerlijsten staan hier los van.
- **Programmagids:** kies de beschikbare dag voor de gekozen zender. Qmusic en JOE vragen maximaal zeven dagen op; andere bronnen kunnen alleen vandaag of een korter bereik aanbieden. Niet-aangeleverde tijdsloten worden niet verzonnen.
- **Luisterstatistieken:** Home Assistant telt afgespeelde tijd en herkende afspeelsessies per station vanaf bèta 10. Bèta 11 herkent naast directe stream-URL’s ook radio-URI’s van Music Assistant met een herkenbare zendernaam. Bèta 17 herkent ook de actuele en historische namen van Veronica 80s, waaronder Radio Veronica De Beste 80s, en expliciete radio-URL’s en kanaalnamen van Music Assistant. Een gedeelde Music Assistant-wachtrij telt één keer; afzonderlijke wachtrijen en onafhankelijke spelers worden opgeteld. Herkenbare dubbele entiteiten van hetzelfde apparaat of dezelfde groep worden bij dezelfde zender samengevoegd. Gepauzeerde of onherkenbare bronnen tellen niet mee. De telling is lokaal gedeeld, geen persoonsmeting en geen historische import uit Music Assistant.
- **Slaaptimer:** kies een actieve mediaspeler met een herkenbare media-content-ID en 1–180 minuten. De timer loopt server-side, ook met de browser gesloten. Bij bronwissel, stoppen of offline gaan wordt hij geannuleerd. Herstart/herlaad van HA annuleert timers; timers worden niet persistent hersteld.
- **Diagnostiek:** uitklapbare bronstatus in Control Center en HA-integratiediagnostiek met actuele metadata-, artwork- en programmastatus, zonder persoonlijke speler-ID’s. Bronstatus is geen stream-/audio-garantie.
- **Albumhoes:** als ophalen van een bronhoes mislukt, wordt die URL tijdelijk vermeden en wordt een betrouwbare fallback opgezocht; geen verkeerde oude hoes.

</details>

### Prestaties en bronstatus

Via **Instellingen → Apparaten & diensten → NL Radio → Configureren** kies je een metadata-interval van 30, 45 of 60 seconden. Standaard blijft 30 seconden; 60 halveert het geplande aantal metadata-rondes (niet alle overige API-verzoeken). Maximaal 12 metadata-verzoeken lopen tegelijk; bij herhaalde merkstoringen wordt tijdelijk minder vaak geprobeerd. Programmagidsen houden hun eigen interval. De integratie bewaart maximaal 1024 geverifieerde hoeslinks met een geldigheid tot 24 uur, ook na een herstart; er worden geen albumhoesbestanden op schijf opgeslagen. Album- en zenderafbeeldingen delen een 16 MiB-geheugencache met maximaal vier gelijktijdige downloads. In **Bronstatus** zie je per actuele track de artworkbron of zoekstatus. Bij ontbrekende artwork zonder ISRC kan ook buiten Mediahuis Deezer als fallback gebruikt worden na MusicBrainz.

## Zenders (95)

95 landelijke, digitale en regionale stations, verdeeld over veertien radiofamilies. Alle Nederlandse provincies zijn vertegenwoordigd.

De vijf Veronica-zenders staan standaard geselecteerd. Open een van de veertien standaard ingeklapte radiofamilies met hun eigen merknaam om meerdere stations aan te vinken, of alle zenders in één keer toevoegen met de schakelaar **Alle radiozenders toevoegen**. Wijzig je selectie later via **Instellingen → Apparaten & diensten → NL Radio → ⋮ → Opnieuw configureren**. Bij verwijderde selecties blijven geregistreerde entiteiten eventueel als niet-beschikbaar achter; deze kun je zelf opruimen nadat je eventuele verwijzingen hebt gecontroleerd. De integratie pollt uitsluitend de geselecteerde stations.

<details>
<summary><strong>Bekijk alle 95 radiozenders</strong></summary>

| Radiofamilie | Stations |
|---|---|
| Radio Veronica (5) | Radio Veronica, Non-Stop, 80s, Rock Radio, Top 3000 |
| 100% NL (5) | 100% NL, Non-stop, Feest, 70s & 80s, 90s & 00s |
| SLAM! (10) | SLAM!, Non-stop, Housuh in de Pauzuh, MixMarathon, 90s, 00s, 10s, The Boom Room, WKNDMX, Juize |
| NPO (7) | NPO Radio 1, NPO Radio 2, NPO 3FM, NPO Klassiek, NPO Radio 5, NPO FunX, NPO Blend |
| Radio 538 (12) | Radio 538, Non-Stop, Greatest Hits, 90s, Ochtendshow, Ibiza, Dance Department, Party, Hitzone, Top 50, Zomer, Tomorrowland |
| Radio 10 (8) | Radio 10, 60s & 70s, 80s, 90s, Disco Classics, Soul & Jazz, Non-Stop, Top 4000 |
| Sky Radio (10) | Sky Radio, Hits, Love Songs, Non-Stop, 00s & 10s, Christmas, 80s, Smooth Hits, Summer Hits, Top 1000 |
| Qmusic (10) | Qmusic, Non-stop, Foute Uur, Thema (Christmas), Top 40, 90s & 00s, 10s, Energy, Easy, Limburg |
| JOE (2) | JOE, Non-Stop |
| KINK (4) | KINK, 80s, 90s, Distortion |
| Sublime (5) | Sublime, Jazz, R&B 90s & 00s, Soul Classics, Sunday Chill |
| Radio Noordzee (1) | Radio Noordzee |
| BNR (2) | BNR Nieuwsradio, Business Beats |
| Regionaal (14) | Omroep Brabant Radio, Radio M Utrecht, Omroep Flevoland Radio, L1 Radio, Omroep Zeeland Radio, Omrop Fryslân Radio, Radio Drenthe, Radio Gelderland, Radio Noord, NH Radio, Radio Rijnmond, Radio West, Radio Oost, Joy Radio |

</details>

<details>
<summary><strong>Regionale dekking (bèta 11)</strong></summary>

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

ICY levert geen begintijd of speelduur. `observed_at` is het tijdstip waarop de integratie het nummer waarnam; deze tijd wordt ook gebruikt voor de lokale geschiedenis, niet als exacte uitzendtijd. Een leeg of ongeldig streamlabel geeft geen actuele track. Alleen geselecteerde ICY-zenders worden eenmaal per minuut bemonsterd (maximaal twee kleine audioblokken, geen audio-opslag of -doorgifte). Afhankelijk van de metadata-interval en streamrespons gebruikt dit extra netwerkverkeer. Bij een herhaald identiek label wordt conservatief één geschiedenisitem bijgehouden. De bestaande MusicBrainz/Cover Art Archive-fallback kan albumhoezen vinden. De regionale gidsen hebben geen betrouwbaar apart presentatorenveld; DJ blijft onbekend. Brabant gebruikt de volgende gepubliceerde starttijd als einde; een laatste blok zonder bevestigde eindtijd wordt niet getoond.

</details>

## Dashboardkaart

**Nieuw in bèta 23:** filter de zenderlijst op merk, combineer met zoeken en favorieten, en bekijk het aantal resultaten. Als de gekozen mediaspeler herkenbaar NL Radio of Music Assistant-radio afspeelt, kun je via **Toon spelende zender** de informatie van die zender openen zonder het afspelen te wijzigen. Op smalle schermen scrollen de informatietabs horizontaal; de slaaptimer is inklapbaar en toont bij een actieve timer de eindtijd.

Vanaf bèta 7 is de kaart **NL Radio** automatisch beschikbaar in Home Assistant. Herstart Home Assistant na de update en vernieuw de browser. Open een dashboard, kies **Bewerken → Kaart toevoegen** en zoek naar **NL Radio** onder aangepaste kaarten.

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

De losse kaarten hebben een visuele editor voor een vaste zender en, bij afspeelbediening, een vaste mediaspeler. De zenderkiezer, favorieten, statistieken en bronstatus zijn gedeelde overzichten. De bestaande `custom:nl-radio-card` blijft compatibel. Als de losse kaarten niet verschijnen na verversen, voeg alleen indien nodig `/nl_radio/nl-radio-panel-v28.js?v=1.0.0` als JavaScript-module toe.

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

**Bèta 24:** de AWTRIX-blueprint kan optioneel Music Assistant-nummerinformatie gebruiken als de zenderbron geen actueel nummer heeft. De zenderbron heeft voorrang; de fallback staat standaard uit omdat mediaspelers soms achterlopen. Lange zendernamen scrollen bovenaan alleen als ze niet passen.

**Nieuwe blueprint — [NL Radio – AWTRIX Radio / Time](blueprints/automation/quevinsta/nl_radio_awtrix_switch.yaml).** Selecteer de sensor **NL Radio luistertijd**, je Music Assistant-mediaspeler en de bestaande AWTRIX-schakelaars voor NL Radio en Time. Bij herkende radio schakelt de blueprint de radio-app in en de klok uit; bij pauze, stop of andere muziek andersom. Bij tijdelijk onbekende sensor- of schakelaarstatus verandert er niets. Zet **Top 2000 voorrang** aan om jaarlijks van 24 december 20:00 tot 1 januari 00:15 (lokale HA-tijd) beide schakelaars met rust te laten. Je eigen Top 2000-automatisering blijft daarvoor verantwoordelijk. Deze blueprint verandert alleen appschakelaars, niet de audio.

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


Kopieer de zeven bestanden uit `blueprints/automation/quevinsta/` naar dezelfde map in je HA-configuratie. Herlaad automatiseringen en open **Instellingen → Automatiseringen & scènes → Blueprints**.

<details>
<summary><strong>Alle zeven blueprints en gebruiksinstructies</strong></summary>

- **NL Radio – AWTRIX Now Playing**: kies voor automatische modus de gedeelde sensor **NL Radio luistertijd** en de gewenste mediaspeler (bij Music Assistant bij voorkeur de Music Assistant-entiteit). De zender en het nummer worden automatisch gevolgd; bij pauze, stop, onbekende zender of gewone muziek verdwijnt de radio-app. Als alleen de zender bekend is, blijft deze zichtbaar met LIVE RADIO. Kies voor vaste-zendermodus een Nu op de radio-sensor en laat mediaspeler leeg. Stel vervolgens MQTT-prefix, kleur, levensduur, hoofdletteroptie, zendernaam en scrollsnelheid. Op de AWTRIX NG TC002 (52×16) staan de zendernaam (6 pixels) en scrollende artiest/titel (10 pixels) in twee regels, met automatische zenderkleur bovenaan (bijvoorbeeld Veronica blauw, 100% NL oranje, NPO Radio 2 rood) en een instelbare tekstkleur onderaan (standaard wit). Schakel automatische zenderkleuren uit als je bovenaan zelf een kleur wilt kiezen. Themazenders erven doorgaans de kleur van hun hoofdmerk. Het lettertype onderaan is instelbaar. Stel desgewenst een korte vaste zendernaam in; bij langere namen met het voorvoegsel Radio wordt dit voorvoegsel automatisch weggelaten, behalve Radio Veronica. Die naam blijft volledig zichtbaar en scrolt alleen indien nodig. Zet Twee regels uit voor andere NG-displays. AWTRIX 3 blijft eenregelig. Kies de firmware expliciet: AWTRIX NG gebruikt `<prefix>/cmd/apps/pushed/nl_radio`, AWTRIX 3 gebruikt `<prefix>/custom/nl_radio`. Gebruik de MQTT-prefix uit System → MQTT (niet noodzakelijk de hostnaam). Bij een bestaande blueprint: opnieuw importeren, overschrijven, automatiseringen herladen, firmware selecteren en uitvoeren terwijl een nummer bekend is. Kies één actieve zenderautomatisering per display. MQTT en AWTRIX 3/NG vereist.
- **NL Radio – Favorite artist or song**: kies Nu op de radio, zoekterm en een notificatie of andere actie. Matcht exact (hoofdletterongevoelig). Gebruik `{{ message }}` als bericht. Een reconnect kan een herhaalde melding geven.
- **NL Radio – DJ or programme notification**: kies een programmasensor, DJ of programmanaam en actie.
- **NL Radio – Favorite tracks list**: meerdere Nu op de radio-sensoren en een lijst met één artiest – titel per regel.
- **NL Radio – NFC radio shortcut**: kies een NFC-tag-ID, een stream-URL sensor en een mediaspeler.
- **NL Radio – Radio alarm**: selecteer Stream-URL, afspeeltijd en mediaspeler. Optioneel: geleidelijk volume verhogen van een begin- naar eindpercentage in 1–15 minuten (standaard uit). Kies daarvoor één expliciete volume-ondersteunende mediaspeler-entiteit. De speler moet de originele stream-URL als media_content_id rapporteren; anders stopt de opbouw bij de beginwaarde. De opbouw stopt ook bij pauze, gewijzigde stream of een handmatige volumeafwijking van meer dan ongeveer 2 procentpunt. Bij een bestaande blueprint: opnieuw importeren en overschrijven, automatiseringen herladen.

De integratie is NL/EN vertaald. Blueprintteksten zijn Engels (geen automatische vertaling van handmatig geïmporteerde YAML).

</details>

## Entiteiten

Per geselecteerde muziekzender één apparaat en elf basisentiteiten. Voor 29 zenders zijn er daarnaast twee programma-entiteiten. De acht regionale stations zonder muziekmetadata hebben een stream-URL sensor en een zenderlogo-afbeelding, indien beschikbaar aangevuld met programma-entiteiten. Er is één gedeelde sensor voor luistertijd. Maximaal 1032 entiteiten bij alle 95 zenders.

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
| Programma (29 zenders) | sensor | Gepland huidig programma, start/eindtijd en volgend programma |
| DJ / Presentator (29 zenders) | sensor | Presentatoren indien vermeld of betrouwbaar gekoppeld aan de officiële programmanaam |

De Nu op de radio-sensor bevat attributen zoals `artist`, `title`, `album_art`, `started_at`, `duration`, `stream_url`, `last_reported_track`, `last_reported_at`, `station_key`, `source_station_key`, `provider` en `brand`. De stream-URL sensor bevat ook het attribuut `stream_url`. Verlopen metadata wordt geen actuele muziekstatus; een ontbrekende bron resulteert in onbeschikbare metadata voor de getroffen zenders. De statische stream-URL blijft beschikbaar.

Standaard elke 30 seconden (instelbaar op 30, 45 of 60 seconden) wordt één gebundeld verzoek per geselecteerd Mediahuis-merk en één verzoek per geselecteerde NPO-, Triton- of DPG-zender uitgevoerd (maximaal 60 verzoeken per ronde; commerciële verzoeken met beperkte gelijktijdigheid). Storingen per merk of per station worden geïsoleerd. Bij spraakprogramma's op bijvoorbeeld Radio 1 is actuele muziekinformatie niet altijd beschikbaar. NPO Blend en de Triton-bron (ook KINK, Radio Noordzee en BNR) leveren geen albumhoes-URL. BNR Nieuwsradio levert geen actuele muziektracks; BNR Business Beats levert wel artiest en titel maar tijdens de controle geen speelduur, zodat het laatst gemelde nummer niet als actueel wordt aangemerkt. Bij 538 Ochtendshow was de playlist leeg tijdens de controle; de stream is wel beschikbaar. Qmusic Thema kan per seizoen van genre veranderen. De integratie gebruikt vaste, geverifieerde station-ID's en pollt geen niet-geselecteerde zenders.

</details>

<details>
<summary><strong>Playlistgeschiedenis</strong></summary>

Per geselecteerde zender bewaart NL Radio lokaal maximaal 25 recent waargenomen nummers, nieuwste bovenaan. De nieuwe sensor bevat in het attribuut `tracks` de artiest (`artist`), titel (`title`), starttijd in UTC (`started_at`), speelduur in seconden (`duration`) en indien beschikbaar een albumhoeslink (`album_art`). Gebruik dit attribuut in templates, kaarten en automatiseringen. De sensorstatus is het aantal opgeslagen nummers.

De lijst wordt opgebouwd vanaf de installatie van bèta 6; er worden geen eerdere playlists opgehaald. Alleen geldige actuele nummers worden opgeslagen, zonder dubbele vermeldingen bij herhaalde polling. Er zijn geen extra netwerkverzoeken nodig. De geschiedenis blijft beschikbaar bij tijdelijke bronuitval en wordt lokaal opgeslagen voor herstarts. Bij deselectie stopt het bijhouden, maar blijft de bestaande geschiedenis bewaard; bij verwijdering van de integratie wordt de bijbehorende geschiedenis gewist. De volledige lijst wordt niet door Recorder opgeslagen.

</details>

<details>
<summary><strong>Programma's en DJ's</strong></summary>

De 18 landelijke zenders Radio Veronica, 100% NL, SLAM!, Sublime, NPO Radio 1, Radio 2, 3FM, Klassiek, Radio 5, FunX, Radio 538, Radio 10, Radio Noordzee, Qmusic, JOE, KINK, BNR Nieuwsradio en NPO Blend hebben programma-informatie, plus elf regionale zenders (zie regionale dekking). De twee nieuwe sensoren tonen het geplande programma en DJ/presentator indien de bron die vermeldt. Attributen bevatten `presenters`, `started_at`, `ends_at`, `next_programme`, `next_presenters` en `next_started_at`. Het programma bevat ook `day_schedule` en `available_schedule` met de beschikbare tijdsloten (maximaal zeven kalenderdagen, afhankelijk van de bron). De kaart toont het huidige en volgende programma en de beschikbare presentatoren.

Het gaat om de openbare programmagids, niet om een garantie wie op dat moment daadwerkelijk in de studio zit. Radio 538, Radio 10 en Radio Noordzee leveren geen aparte presentatorvelden; waar de geplande presentator betrouwbaar kan worden gekoppeld wordt deze sinds bèta 9 getoond. Bij een non-stopprogramma zonder DJ, ontbrekende broninformatie of een gat in de agenda wordt niets verzonnen. Sky Radio, BNR Business Beats en de overige themakanalen zonder programmabron tonen geen Programmagids-tab. BNR Nieuwsradio gebruikt de onafhankelijke Oorboekje-gids (succesvolle dagpagina’s worden 12 uur gecachet); Blend gebruikt de officiële weekdaggids. De overige gidsen worden onafhankelijk van muziekmetadata elke vijf minuten opgehaald (uitsluitend geselecteerde zenders), en de programmastatus wordt elke minuut bijgewerkt. Bij bronuitval blijven muziekmetadata en afspelen onafhankelijk werken.

Zie [programmabronnen en beperkingen](docs/PROGRAMMES.md).

</details>

<details>
<summary><strong>DJ’s bij Talpa</strong></summary>

Sinds bèta 9 koppelen Radio 538, Radio 10 en Radio Noordzee de actuele officiële programmatitels aan geverifieerde DJ-namen. De bron bevat geen apart presentatorenveld; de gegevens geven de geplande presentator weer, niet een live bevestiging. Bij onbekende shows, vervanging zonder aangepaste titel of non-stop programmering kunnen DJ-gegevens ontbreken of afwijken. Sky Radio en de non-stop themakanalen hebben geen geverifieerde DJ-programmering.

</details>

<details>
<summary><strong>Albumhoezen en fallback</strong></summary>

Vanaf bèta 20 worden de ondoorzichtige albumhoeslinks van alle 25 Mediahuis-zenders (Radio Veronica, 100% NL, SLAM! en Sublime) niet meer rechtstreeks vertrouwd. De integratie zoekt eerst via de openbare Deezer-catalogus naar artiest én titel en controleert afzonderlijk de albumartiest. Sinds bèta 21 herkent Veronica ook beperkte titelvarianten, zoals een ontbrekend `The` aan het begin, komma’s en typografische apostroffen. De artiest- en albumartiestcontrole blijven ongewijzigd. Een coverversie van een andere artiest wordt niet geaccepteerd. Bij samenwerkingen moeten alle opgegeven artiesten via de trackdetails zijn bevestigd. Bij geen betrouwbare match volgt MusicBrainz en Cover Art Archive met extra controle op de albumartiest. De afbeelding kan van een ander album van dezelfde artiest komen waarop het nummer staat; een originele eerste uitgave is niet gegarandeerd. Oude ongeverifieerde Mediahuis-hoezen worden bij het herstellen van de geschiedenis verwijderd; de nummers blijven behouden. Voor andere zenders blijft native artwork de eerste keuze. Voor 538, Radio 10, Sky Radio en Radio Noordzee wordt waar mogelijk de ISRC-opnamecode gebruikt. Alleen openbare muziekinformatie gaat naar deze diensten, zonder account of API-sleutel. Zoekresultaten worden tijdelijk lokaal in het geheugen bewaard; de begrensde achtergrondzoekopdracht kan één of meer verversingen duren. Bij bronuitval of geen betrouwbare match verschijnt het zenderlogo in plaats van een mogelijk verkeerde hoes.

</details>

## Veelgestelde vragen

**Heb ik een aparte server-app of Music Assistant nodig?** Nee. NL Radio draait binnen Home Assistant. Music Assistant en Sonos zijn optioneel.

**Waarom zie ik geen albumhoes?** Sommige bronnen leveren geen betrouwbare afbeelding. Als er geen geverifieerde hoes wordt gevonden, verschijnt het zenderlogo in plaats van een verkeerde hoes.

**Waarom ontbreekt de programmagids of dj?** Alleen zenders met een ondersteunde programmabron hebben een gids. Een presentator wordt alleen getoond als deze betrouwbaar bekend is.

**Hoe verberg ik ongewenste speakers?** Kies bij de integratieopties Zichtbare mediaspelers. Laat dit veld leeg om alle compatibele spelers te tonen.

**Hoe werk ik de integratie bij?** Maak een back-up, download de nieuwe stabiele versie via Marketplace/HACS, herstart HA en vernieuw je browser. Verwijder de bestaande integratie of entiteiten niet. Importeer gewijzigde blueprints afzonderlijk opnieuw.

**Waarom geven sommige zenders geen actuele nummers?** Metadata verschilt per zender en programma; de directe stream kan nog steeds via een compatibele speler worden afgespeeld.

## Bronnen, privacy en beperkingen

Zie [onderzoek](docs/SOURCES.md) en [testverslag](docs/TESTING.md). Alleen openbare leesaanvragen naar de radiobron; geen account, telemetrie of loggegevens naar Quevinsta. Bij afspelen maakt je mediaspeler zelf verbinding met de streamingdienst. De publiek toegankelijke metadata-interface is geen gedocumenteerde API voor derden. Er is geen garantie of expliciete toestemming voor hergebruik vastgesteld; gebruik blijft afhankelijk van de voorwaarden van de provider. Geen officiële zenderlogo's, albumhoezen of audio worden meegeleverd.

Onafhankelijk communityproject, niet verbonden aan de radiozenders of hun omroepen.

<details>
<summary><strong>Architectuur en roadmap</strong></summary>

Een centrale coordinator en een providerregistry ontkoppelen bronnen van Home Assistant-entiteiten. De Mediahuis-adapter verwerkt vier merken; de NPO-adapter verwerkt de openbare playlists en converteert lokale Nederlandse tijden naar UTC. De Triton-adapter verwerkt XML voor Radio 538, Radio 10, Sky Radio, KINK, Radio Noordzee en BNR; de DPG-adapter verwerkt de JSON-playlists van Qmusic en JOE. Een volgende provider kan apart worden toegevoegd met eigen URL-, metadata- en foutafhandeling.

- Na v1.0.0: verdere compatibiliteits- en apparaatproeven, regressiecontrole en stabiliteitsverbeteringen. Wrapped volgt later.
- Later: uitbreiding zenderaanbod en verdere metadata alleen na bronvalidatie.

Top 2000 blijft een zelfstandige integratie.


Sinds bèta 10 worden volledig in hoofdletters aangeleverde songtitels van de Radio 538-familie automatisch leesbaar gemaakt; reeds gemengde titels en artiestennamen blijven behouden.

</details>

<details>
<summary><strong>Testen</strong></summary>

`python -m unittest discover -s tests -v` (Python 3.12+, aiohttp, PyYAML). Zie het testverslag voor Core-smoketest en blueprintvalidatie.

</details>

Vragen of problemen? Gebruik [GitHub Issues](https://github.com/Quevinsta/home-assistant-nl-radio/issues).

## Documentatie

- [Databronnen en metadata](docs/SOURCES.md)
- [Programmagidsen](docs/PROGRAMMES.md)
- [Zenderlogo’s](docs/LOGOS.md)
- [Migratie en compatibiliteit](docs/MIGRATION.md)
- [Testverslag](docs/TESTING.md)
- [Wijzigingsoverzicht](CHANGELOG.md)
