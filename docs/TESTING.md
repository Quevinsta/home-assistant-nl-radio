# Testverslag v0.1.0-beta.1 — 15 december 2026

- 25 unit- en verpakkingstests geslaagd.
- Python compileall geslaagd.
- 3 live openbare catalogi en metadataresponses met in totaal 20 zenders geverifieerd; alle 20 streamredirects gezien.
- Home Assistant Core 2025.12.5 (Python 3.13.18, geïsoleerde configuratie, fictieve muziekmetadata): config flow, foutmelding, 40 Veronica-entiteiten, duplicate guard, reconfigure naar 160 entiteiten, deeluitval SLAM (70 metadata-entiteiten unavailable, overige actief), totale uitval (140 metadata-entiteiten unavailable, 20 stream-URL's beschikbaar), herstel en unload geslaagd.
- Alle 3 blueprints gevalideerd tegen Home Assistant's blueprint- en automation-schema met fictieve input.

Herhalen:
```bash
python -m pip install aiohttp PyYAML
python -m unittest discover -s tests -v
python -m compileall -q custom_components
```

Core-tests in aparte Python 3.13-omgeving:
```bash
python -m pip install homeassistant==2025.12.5
python tests/smoke_ha.py
python tests/check_blueprints_ha.py
```

Nog niet volledig getest: echte Home Assistant OS-installatie, langlopende live polling, HACS-download, concrete audio via Sonos/Music Assistant, AWTRIX-hardware, notificaties en daadwerkelijke migratie van bestaande dashboards. De oude integratie is niet gewijzigd of verwijderd.

## Aanvullende tests voor v0.1.0-beta.2

- 25 unit- en verpakkingstests opnieuw geslaagd.
- HA Core 2025.12.5-smoketest: native multiselect met lijstmodus, boolean voor alle zenders, geldige standaardselectie, foutmelding bij lege selectie, behouden selecties bij verbindingsfout en toevoegen van alle 20 stations via opnieuw configureren. De shortcut wordt niet opgeslagen in de config entry; de station-ID's blijven ongewijzigd.
- De feitelijke visuele weergave op de Home Assistant-installatie van de gebruiker is nog niet getest.

## Aanvullende tests voor v0.1.0-beta.3

- 36 unit- en verpakkingstests geslaagd, inclusief NPO-intervalselectie, zomer-/wintertijd, ontbrekende metadata, veiligheidscontrole artwork, NPO Blend, HTTP-fouten en selectie-isolatie.
- HA Core 2025.12.5-smoketest: bestaande 40 entiteiten, uitbreiding naar 216, bestaande ID's behouden, gedeeltelijke en volledige uitval, herstel en unload. Synthetische gegevens.
- Live: alle zeven NPO JSON-interfaces via de adapter geretourneerd; zes stations met actuele muziek, Radio 1 met verlopen muziekmetadata. Zeven streams HTTP 200 audio/mpeg via HEAD.
- Fysieke afspeelapparatuur en HA OS nog niet getest.

## Aanvullende tests voor v0.1.0-beta.4

- 47 unit- en verpakkingstests geslaagd, inclusief logo, Triton XML, Qmusic JSON, veilige artwork-URL's, ongeldige/verlopen tijdinformatie, lege playlists, selectie en HTTP-storingsisolatie.
- Python compileall geslaagd.
- HA Core 2025.12.5-smoketest: uitbreiding van 40 naar 536 entiteiten (67 stations) met behoud van bestaande ID's, all-stations shortcut, lege selectie, duplicate guard, gedeeltelijke/gehele uitval, herstel en unload. Synthetische gegevens.
- Live via de nieuwe adapters: 30/30 Talpa- en 10/10 Qmusic-stations retourneerden metadataresponses; 28 Talpa en alle 10 Qmusic hadden actuele muziekinformatie. 538 Ochtendshow en Tomorrowland hadden bij deze momentopname geen actuele track. Alle tien Qmusic-stations leverden artwork; de Triton-bron levert geen cover.
- Stream HEAD: 30 Talpa-redirects en 10 Qmusic HTTP 200 audio/mpeg. Niet getest: fysiek afspelen, langdurige belasting met alle stations tegelijk en Marketplace-weergave van het nieuwe logo.

## Aanvullende tests voor v0.1.0-beta.5

- 47 unit- en verpakkingstests geslaagd.
- HA Core 2025.12.5-smoketest: acht native inklapbare secties met volledig geserialiseerde formuliervelden, alle 67 station-ID's precies één keer, lege selectie, alles selecteren, gemengde selecties behouden bij fout, herconfiguratie naar 536 entiteiten met behoud van eerdere ID's, en alle 67 vinkjes opnieuw weergegeven in hun eigen sectie.
- De visuele weergave van de secties op de daadwerkelijke gebruikersinstallatie is nog niet getest.

### Uitbreiding en afspeelbediening

- 50 offline unit- en verpakkingstests geslaagd, inclusief JOE-routes, ontbrekende BNR-speelduur en afspeelactie-catalogus. Compileall geslaagd.
- HA Core 2025.12.5-smoketest: dertien native inklapbare secties, 81 stations en maximaal 648 entiteiten met behoud van bestaande ID's. Echte HA media_source-registratie, radiofamiliefolders, URL-resolutie, afwijzing van niet-geselecteerde zenders, afwijzing van ongeldige mediaspeler en resolutie na unload getest. De `nl_radio.play_station`-actie stuurt de juiste stream door naar een synthetische media_player-service. Alleen netwerkinterface-enumeratie is gesimuleerd vanwege de testcontainer.
- Live: alle 14 nieuwe stream-URL’s retourneerden audio/mpeg (JOE) of een streamredirect; alle 14 gaven metadatarespons, 12 met actuele tracks. JOE en Sublime leverden artwork. BNR Nieuwsradio had geen tracks en Business Beats geen duur.
- Fysieke Sonos/Music Assistant-afspeeltest, visuele weergave op Home Assistant OS en langdurige polling nog niet getest.

## Aanvullende tests voor v0.1.0-beta.6

- 57 unit- en verpakkingstests geslaagd, inclusief zeven nieuwe geschiedenis-tests voor onder andere dubbele/verlopen nummers, herhaalde nummers, stationisolatie, begrenzing en herstel uit lokale opslag. Python compileall geslaagd.
- HA Core 2025.12.5-smoketest: dertien native inklapbare secties met echte merknamen in het geserialiseerde formulier, 45 entiteiten bij de standaardselectie en maximaal 729 bij alle 81 zenders. Behoud van selectie en bestaande entiteits-ID’s, Media Browser, afspeelactie, herconfiguratie, deduplicatie, lokale opslag en beschikbaarheid van geschiedenis bij metadata-uitval getest met fictieve gegevens.
- Nog te testen: visuele weergave op de echte gebruikersinstallatie, fysieke afspeelapparatuur en langlopende live polling.


## Aanvullende tests voor v0.1.0-beta.7

- Alle 57 Python unit- en verpakkingstests geslaagd; compileall met Python 3.13 geslaagd.
- HA Core 2025.12.5-smoketest met frontend: bestaande selectie-, geschiedenis-, afspeel- en storingsscenario's, plus registratie van de lokale kaartmodule, HTTP-route en stabiele sensorattributen; alle geslaagd. Fictieve metadata en mediaspeler.
- Chromium/Playwright-browserfixture geslaagd: gegroepeerde zenders, hernoemde entiteiten, veilige tekstweergave en artwork-URL, afspeel- en stopactie, afhandeling van mislukte actie, metadata-uitval, geschiedenis, NL/EN, editor en smalle weergave.
- Herhalen van de frontendtest: `npm install --no-save playwright`, `npx playwright install chromium`, `node tests/test_dashboard.cjs`. Optioneel `CHROMIUM_PATH` instellen op een lokaal Chromium-executable.
- Nog te testen op een daadwerkelijke HA OS-installatie: kaartpicker, themavarianten, fysiek Sonos/Music Assistant-afspelen en langdurige live polling.

### Programma- en DJ-uitbreiding (bèta 7)

- 66 Python unit- en verpakkingstests geslaagd, waaronder negen aanvullende tests voor de vijf programmaformaten, datum-/kanaalvalidatie, middernacht, tijdzone, overlappende programma's, selectie en fout-/cachegedrag.
- 16/16 publieke bronnen bereikbaar via HTTP 200 zonder redirects; de opgehaalde gegevens met de werkelijke adapters verwerkt. 15 bronnen hadden op het controlemoment een actueel programma; Radio 5 geen nachtprogramma.
- Home Assistant Core 2025.12.5-smoketest: 47 entiteiten voor de standaard Veronica-selectie, maximaal 761 bij alle zenders, bestaande ID's behouden, onafhankelijke programma-uitval bij beschikbare muziek en beschikbare programma's bij muziekuitval.
- Chromium-fixture: programma, meerdere DJ-namen en volgende programma zichtbaar; muziekuitval heeft geen invloed op de programmaweergave en een niet-ondersteunde zender toont geen lege programmakaart.
- Fysieke HA OS-/mediaspelertest en langdurig live gedrag blijven te controleren.

## Aanvullende tests voor v0.1.0-beta.9

- 79 unit- en verpakkingstests geslaagd, inclusief beschermde albumhoesdownloads, caching, begrensde bestandsgrootte, regionale stream-only stations en Talpa-programmatitelkoppeling. Python compileall geslaagd.
- HA Core 2025.12.5-smoketest: 52 entiteiten voor de standaardselectie, maximaal 845 voor alle 84 stations; bestaande ID's behouden; echte `image`-entiteiten met `/api/image_proxy/`-URL en synthetische afbeeldingsbytes; Control Center-register, aan/uit-optie, herconfiguratie, media browser, afspeelactie, geschiedenis, storingsisolatie en unload geslaagd. Netwerkinterface-enumeratie en externe artworkfetch zijn gesimuleerd vanwege de geïsoleerde testcontainer; een niet-gerelateerde analytics-component kon daar geen multicastsocket openen.
- Beide Chromium/Playwright-fixtures geslaagd: dashboardkaart en Control Center; native cover-URL en cache-busting, veilige tekst, zoeken, favorieten na herladen, actuele/volgende programma's en geschiedenis, afspeel/pauze/stop/volume-acties en smalle weergave.
- Live drie regionale streamresponsen bevestigd: Omroep Brabant Radio en Radio M Utrecht (`audio/mpeg`), Omroep Flevoland Radio (`audio/aacp`). Geen bevestigde regionale muziek- of programmametadata.
- Nog te testen op de eigen HA OS-installatie: daadwerkelijke afspeelapparaten, langlopende metadata- en artwork-actualiteit, logo's bij alle providers en de sidebar-/dashboardweergave.

## Aanvullende tests voor v0.1.0-beta.10

- Live Radio 538 Triton XML bevestigde volledig hoofdlettergebruik bij `FEVER DREAM` en `NEVER FORGET YOU`.
- 81 unit- en verpakkingstests geslaagd, inclusief omzetting voor alle 12 Radio 538-stations, behoud van artiestennamen en andere zenderfamilies, afkortingen, apostrofs, accenten en bestaande afspeelgeschiedenis. Python 3.13 compileall geslaagd.
- De visuele weergave op Home Assistant OS is nog niet opnieuw getest.

### Uitbreiding op 19 december

- 84 Python unit- en verpakkingstests geslaagd, inclusief listening-statistieken, aanvullende Talpa-presentatoren, native artwork-fallback en regionale catalogus. Python 3.13 compileall en JavaScript-syntaxcontrole geslaagd.
- HA Core 2025.12.5-smoketest: 58 entiteiten bij de standaardselectie, maximaal 950 voor alle 94 stations, bestaande ID's behouden, native albumhoes- en logo-entiteiten, lokale luisterstatistieken en aflooptijd/annulering van de slaaptimer (ook bij bronwissel), onafhankelijke storingen en herstel. Externe artworkfetch en netwerkinterface-enumeratie zijn gesimuleerd; de niet-gerelateerde analytics-component kon geen multicastsocket openen in de testcontainer.
- Alle zes blueprints zijn geldig volgens het Home Assistant-schema.
- Beide Chromium/Playwright-fixtures geslaagd: dashboardkaart en Control Center, native afbeeldingen, meerdaagse programmagids, favorieten, aanpasbare indeling, fullscreen, acht losse kaarten, gedeelde zenderselectie, timerbediening, veilige tekst, foutafhandeling, vertalingen en mobiele viewport.
- Live tien nieuwe regionale streams gecontroleerd: negen GET-responses en één HEAD-response met audio/mpeg. Regionale stations zijn stream-only; muziekmetadata is niet bevestigd. Qmusic en JOE leverden meerdere dagen programmaplanning; overige bronnen tonen alleen daadwerkelijk beschikbare programma's.
- Nog te testen op de eigen HA OS-installatie: fysieke Sonos/Music Assistant-afspeelapparatuur, werkelijke browser-/tv-weergave en langdurige stream- en metadata-actualiteit.

## Aanvullende tests voor v0.1.0-beta.11

- 85 unit- en verpakkingstests geslaagd, inclusief ICO met ontbrekend MIME-type, afgekapte/onjuiste bestandsinhoud, HTML, verkeerde extensie en behoud van het albumhoesbeleid.
- Live GET op alle vier Mediahuis-logo-URL’s: HTTP 200 zonder Content-Type; de nieuwe downloader levert alle vier geldige ICO-afbeeldingen als `image/x-icon`.
- HA Core 2025.12.5-smoketest geslaagd, inclusief omschakeling van de PNG-fallback naar een ICO-afbeelding via Home Assistants native image-API. Synthetische metadata en afbeeldingsfetch; live broncontrole hierboven.

### Regionale uitbreiding op 20 december

- 90 unit- en verpakkingstests geslaagd, inclusief ICY-sampling, cache, bronisolatie, onbekende tijden, geschiedenis, Regiogroei-literalparser, zender-/datumvalidatie en Brabant-gids. Python 3.13 compileall en JavaScript-syntaxcontrole geslaagd.
- Twee live ICY-rondes leverden verschillende artiest/titel-combinaties bij Brabant, Zeeland, Fryslân, Gelderland en Rijnmond. Een derde live controle met de werkelijke adapter leverde vier actuele nummers en één lege labelresponse (Gelderland). Alle elf nieuwe officiële programmabronnen via de werkelijke adapter succesvol gelezen (4–11 samengevoegde slots per bron op het controlemoment).
- Home Assistant Core 2025.12.5-smoketest: 58 entiteiten bij de standaardselectie, 1017 bij alle 94 stations, bestaande ID's behouden, regionale muziekwaarneming zonder verzonnen starttijd/speelduur, onafhankelijke programma-entiteiten, geschiedenis, afspelen via synthetische speler en bronuitval/herstel geslaagd. Netwerkinterfaces en externe artworkfetch opnieuw gesimuleerd; de niet-gerelateerde analytics-component kon geen multicastsocket openen in de container.
- Niet opnieuw visueel getest in een echte HA OS-browser of met fysieke mediaspelers. ICY-gegevens kunnen tijdelijk leeg of onvolledig zijn; geen lange duurtest gedaan.

### Music Assistant-luisterstatistieken

- 94 unit- en verpakkingstests geslaagd, inclusief radio-URI's, exacte zenderalias, wisselende trackmetadata, onbekende en niet-geselecteerde zenders, gedeelde en onafhankelijke wachtrijen, gelijktijdige directe streams, deduplicatie via apparaatregistratie en pauzeren.
- HA Core 2025.12.5-smoketest geslaagd met synthetische Music Assistant-spelerstatussen via de echte Home Assistant-eventbus: twee spelers op dezelfde wachtrij vormen één sessie, wisselende songtitels starten geen nieuwe sessie en pauzeren beëindigt de telling zodra geen groepsspeler meer afspeelt.
- Werkelijke Music Assistant-server, fysieke Sonos-spelers en andere HA Core-versies zijn niet live getest. Herkenning vereist een bekende stream-URL of radio-URI met herkenbare stationsnaam; dubbele spelers zonder herkenbare apparaat-/groepsrelatie kunnen afzonderlijk worden geteld. Geen import van oude Music Assistant-luistergeschiedenis.

## Voorbereiding v0.1.0-beta.12

- Alle 94 Python-unit- en verpakkingstests geslaagd, inclusief de nieuwe afmetingen, PNG-signatuur, bestandsgrootte en versie. Python 3.13 compileall en JavaScript-syntaxcontroles uitgevoerd.
- De dependency-vrije Node-layouttest gebruikt de echte paneelcode en een kleine DOM-fixture: migratie van oude standaardbreedtes, behoud van favorieten/spelerkeuze, één actief informatietabblad, HA-statusupdates, statistiekentotalen, verborgen tabbladen, mobiele zenderknop, fullscreen, losse kaarten en vertalingen.
- De Chromium-test is uitgebreid voor de nieuwe navigatie, statistieken, mobiele zenderkiezer en bestaande widgetgedragingen. Nog niet uitgevoerd: de lokale Chromium-binary is niet beschikbaar en de download werd geblokkeerd; de cloudbrowser kon de lokale ontwikkelserver niet bereiken. Visuele desktop-/mobiele layout, thema's, echte Home Assistant en fullscreenweergave moeten bij publicatie nog in de browser worden gecontroleerd.

## Voorbereiding v0.1.0-beta.13

- Regressie van verspringende hoofdkaarten bij herhaaldelijke HA-updates gereproduceerd met de DOM-fixture vóór de fix. Na de fix blijven compacte en aangepaste brede kaarten stabiel; een enkele zichtbare hoofdkaart vult de rij.
- Alle 94 Python-tests, JavaScript-syntaxcontrole en de Node-layouttest geslaagd. Browserfixture uitgebreid met geometriecontrole bij zes metadata-updates; lokaal niet uitgevoerd doordat de Chromium-binary ontbreekt.
- Browserfixture uitgebreid met expliciete zwarte HA-themavariabelen: controle van de paneelgradiënten, zoekveld, rode nummerlabel, actieve tab en themabehoud in een losse albumhoeskaart. Deze browsertest is lokaal nog niet uitgevoerd door de ontbrekende Chromium-binary.

## Voorbereiding v0.1.0-beta.14

- 95 Python-tests geslaagd, inclusief controle van vijf afzonderlijke 100% NL-stationafbeeldingen en scheiding van logo- en albumart-allowlists.
- Node-layoutfixture geslaagd: nieuwe header-URL, alias van oude gecachte brand-URL, native-size fallback bij ontbrekende en mislukte artwork, behoud van normale albumhoesweergave.
- JavaScript-syntaxcontrole geslaagd. Browserfixture uitgebreid met nieuwe header-URL en CSS scale-down-regressie; de volledige Chromium-run en controle in Home Assistant OS zijn nog open.

### Fullscreen, logo-audit en Mediahuis-datum

- 97 Python-tests geslaagd, inclusief afzonderlijke artwork-URL’s voor alle 25 Mediahuis-kanalen en datums rond de Nederlandse dagwisseling voor de vier hoofdmerken.
- Node-layoutfixture geslaagd: native fullscreen in een shadow root (gesimuleerde DOM), sluiten en CSS-fallback; JavaScript-syntax en Python compileall geslaagd. Browserfixture uitgebreid met geneste shadow root en browsergeïnitieerde exit; echte Chromium-run lokaal nog niet mogelijk.
- Alle 94 stationlogo’s live opgehaald en gedecodeerd: 57 minimaal 512 pixels, 37 tussen 180 en 300 pixels, geen onder 128. Zie [logo-audit](LOGOS.md).
- Live Mediahuis-EPG: alle vier bronnen met expliciete maandagdatum, inclusief Veronica met Ekdom in de Morgen om 06:00.

## AWTRIX NG blueprintfix (unreleased)

- 97 bestaande Python-tests opnieuw geslaagd; 4 aanvullende Jinja2-rendertests geslaagd met `/usr/bin/python3 -m unittest discover -s tests -p test_awtrix_blueprint.py -v`. Met Jinja2 geïnstalleerd draait deze test ook mee in de algemene suite.
- Controleert de legacy- en NG-topics, de verschillende JSON-velden, omzetting naar milliseconden, hoofdletteroptie, ontbrekende metadata en verwijderen van de app.
- Officiële NG-specificatie: https://blueforcer.github.io/awtrix-ng/esp32/reference/payload/ en https://github.com/Blueforcer/awtrix-ng/blob/main/docs/reference/mqtt.md.
- Geen fysieke AWTRIX of productie-MQTT-broker getest. De echte MQTT-prefix moet uit de firmware-instellingen komen.

## Voorbereiding v0.1.0-beta.15

- De Node-fixture controleert dat een reeds geregistreerde oude component de v15-component niet blokkeert, dat een succesvolle native aanvraag ook bij een geretargete fullscreen-eigenaar afsluit en dat een mislukte native exit de sluitknop beschikbaar houdt. CSS-only fullscreen sluit geen andere native fullscreen af.
- De browsertest is uitgebreid met de versiegebonden component, een reeds geregistreerde oude component, een vierkant fullscreen-beeldvlak zonder kader en transparante achtergrond. Door ontbrekende lokale Chromium-binary is de browserrun nog niet uitgevoerd. De daadwerkelijke Home Assistant-installatie is nog niet getest.
- 97 bestaande Python-tests en vier AWTRIX Jinja2-rendertests geslaagd.

### AWTRIX TC002-tweeregelige weergave

- Zeven Jinja2-rendertests geslaagd, inclusief de twee onafhankelijke regio’s van 52×6 en 52×10, kleurinstellingen, vaste zendernaam, scroll, optionele naam, hoofdletters, kleinere displays, ongeldige prefix en lege metadata. 97 bestaande Python-tests opnieuw geslaagd.
- Gebruikt dezelfde regionale layout als de Top 2000-blueprint; het 52×16-layoutprotocol is gecontroleerd tegen https://blueforcer.github.io/awtrix-ng/tc002/guides/layouts/. De werkelijke TC002-weergave en HA-automatisering zijn nog niet op fysieke hardware getest.

## Voorbereiding v0.1.0-beta.16

- 100 Python-unit-/verpakkingstests en 9 AWTRIX Jinja2-rendertests geslaagd. Testen meerdere onafhankelijke spelers, zenderwisseling, pauze, niet-radio, directe streams, ontbrekende/verlopen metadata en behoud van gedeelde queue-statistieken.
- De HA-smokefixture controleert nu de actieve-spelerattributen en het verdwijnen van een gepauzeerde groepsspeler. De echte HA Core-/Music Assistant-omgeving en fysieke AWTRIX zijn nog niet getest.
- De herkenning verwerkt alleen lokaal bekende geselecteerde zenders met een exacte stream-URL of een Music Assistant-radio-URI en ondubbelzinnige naam. Bij ontbrekende/onherkenbare informatie wordt geen zender geraden.

- Zenderkleuren: 102 Python-unit-/verpakkingstests plus 11 AWTRIX Jinja2-rendertests geslaagd. Alle huidige stations hebben een expliciete kleur of merkkleur; de tests controleren de drie gewenste kleuren, zenderwisseling, onafhankelijke onderste kleur, handmatige override en fallback. Geen fysieke LED-test. De RGB-kleuren zijn gekozen voor leesbaarheid, niet als exacte huisstijlwaarden.

### Programmagidsen en tabzichtbaarheid (bèta 16)

- 107 reguliere Python-tests en 11 Jinja2 AWTRIX-rendertests geslaagd, inclusief gedateerde NPO-gidsen, nachtoverlap, dubbele programmaslots, Blend-weekdagvalidatie, BNR-datum- en zendercontrole, twee uitzenddagen en caching. De Node-paneltest controleert de verborgen thematab, terugschakelen, bronuitval en oude componentregistraties.
- Op 21 december 2026 omstreeks 00:45 Nederlandse tijd zijn de openbare HTML-responses opgehaald en met de nieuwe client verwerkt: alle zeven NPO-zenders en BNR Nieuwsradio leverden een actuele geplande uitzending en volgende uitzending. BNR gebruikt de onafhankelijke Oorboekje-bron, omdat de officiële website directe requests blokkeerde.
- De echte Chromium-tests konden niet starten: Playwrights browser ontbreekt en de systeemwrapper verwijst naar een ontbrekend executable. De wijziging is niet in een echte HA-installatie getest.

### Zendervolgorde (bèta 16)

- 110 reguliere Python-tests en 11 Jinja2-tests geslaagd; de Node-paneltest controleert nu ook de hoofdzender vóór themakanalen, de volledige NPO-volgorde, favorieten en de sorteervolgorde in de losse kaart/editor. De HA-smokefixture is aangepast voor de configuratie- en mediabrowser-volgorde, maar niet uitgevoerd op echte HA Core.

## Voorbereiding v0.1.0-beta.17

- Op 21 december 2026 gaf de publieke Mediahuis-now-playing-bron bij Radio Veronica artiest America, titel A Horse With No Name, en de UUID-hoes `bd3e5c70-925e-467d-8556-d1eb15e7431f.jpg`. De opgehaalde 640×640 afbeelding is visueel gecontroleerd: CYRIL – To The World. De integratie gebruikt voor alle Mediahuis-zenders voortaan een onafhankelijke exacte opname-match; bij geen match is er geen albumhoes en verschijnt het stationslogo. Het werkelijke MusicBrainz-verzoek was vanuit de testomgeving geblokkeerd; de fallback is met gesimuleerde metadata getest, niet met een live gevonden America-hoes.
- 128 Python-tests (inclusief 13 AWTRIX-Jinja2-rendertests) en de Node-panel/lokale kaartlogica geslaagd. Tests controleren foutieve Mediahuis-hoes, ontbrekende match, ongerelateerde release-artiest, compilaties, oude image-entity bij wisseling, identieke URL voor een andere track, onderbroken downloads, historieherstel en volledige Radio Veronica-kop in beide AWTRIX-modi.
- De hoofdregel op de TC002 blijft stilstaan als de volledige naam past en scrolt anders. Dit is als MQTT-payload getest; de fysieke TC002 en echte Home Assistant-installatie zijn niet getest. De Chromium-browseruitvoering was niet mogelijk: het executable ontbreekt.

- Veronica 80s: de gemelde Music Assistant-attributen gebruiken Radio Veronica De Beste 80s als albumnaam en een radio-URI met contenttype music. De nieuwe exacte alias koppelt die aan Veronica 80s. Een geschoonde end-to-end fixture controleert de herkenning, blauwe kop, witte tracktekst en LIVE RADIO bij ontbrekende muziekmetadata. Geen persoonlijke entiteit-ID's, apparaat-ID's of tokens opgenomen.

## Voorbereiding v0.1.0-beta.18

- Regressie uit bèta 17: alle Mediahuis-albumhoezen werden vervangen door een externe zoekopdracht, ook als de oorspronkelijke bron een valide afbeeldingslink gaf. Op 21 december 2026 retourneerden de vier openbare Mediahuis-merkrequests alle 25 zenders; 19 hadden een albumhoeslink (Veronica 5/5, 100% NL 5/5, SLAM! 5/10, Sublime 4/5). Vier voorbeeldafbeeldingen (één per merk) zijn succesvol als JPEG geopend, met afmetingen rond 600–640 pixels. Dit bewijst de beschikbaarheid, niet de juistheid van elk individueel hoesontwerp.
- 131 Python-/Jinja2-tests en Node-paneltest geslaagd. Tests controleren directe voorkeursartwork voor alle 25 Mediahuis-zenders zonder externe zoekopdracht, de bevestigde America/CYRIL-mismatch, geldige herhaling voor dezelfde artiest, verdacht hergebruik tussen verschillende artiesten (ook met afwijkende querystring), herstel zodra een nieuwe bronhoes beschikbaar komt, externe bronuitval en herstel van geldige geschiedenislinks.
- De detectie van hergebruik is begrensd tot recente waarnemingen in het geheugen. Een echte verzamelalbumhoes kan daardoor soms als verdacht worden behandeld; een unieke, foutief gekoppelde bronhoes is niet altijd herkenbaar. De native track-identiteit/caching uit bèta 17 blijft ongewijzigd. Geen volledige live HA-installatie of fysieke AWTRIX-test.

## Voorbereiding v0.1.0-beta.19

- NL Radio heeft een lokale, monochrome NL-monogramversie van het bestaande logo voor het 24px zijbalkpictogram. Dezelfde moderne en legacy HA-iconenset-API als bij Top 2000 wordt gebruikt; geen wijziging aan andere iconensets of aan de kleurenlogo's.
- 118 Python-tests uitgevoerd, 13 AWTRIX-Jinja2-tests overgeslagen wegens ontbrekende Jinja2; Node-iconenset- en panelstatus-tests geslaagd. De HA-smoketest bevat controles op de nieuwe statische resource, module en het geregistreerde zijbalkpictogram, maar is niet uitgevoerd in een echte HA-installatie. Controleer het pictogram na update, herstart en browserverversing.

## Voorbereiding v0.1.0-beta.20

- De screenshot toont Stevie Wonder – What Christmas Means To Me met een John Legend-albumhoes. Deezer retourneerde bij de gerichte zoekopdracht John Legend met Stevie Wonder als eerste resultaat; de onafhankelijke controle wees zowel die opname als de verzamelplaat van diverse artiesten af en koos The Complete Stevie Wonder. De eerdere America-mismatch is eveneens opnieuw getest. Beide afbeeldingen zijn via de native image-downloader als JPEG geopend en afzonderlijk met afbeeldingsmetadata gecontroleerd op 1000 × 1000 pixels.
- Een live steekproef van de hoofdzenders leverde Phil Lynott – Old Town, De Dijk – Mag Het Licht Uit, Nathan Dawe & Bebe Rexha – Heart Still Beating en St Germain – Rose Rouge. De eerste zoekmethode miste drie van de vier. Na toevoeging van vrije zoektermen en bevestiging van elke artiest via trackdetails bij samenwerkingen retourneerde de uiteindelijke resolver voor alle zes genoemde nummers een gecontroleerde Deezer-cover-URL. De MusicBrainz-interface was vanuit deze testomgeving niet bereikbaar; de fallback is met fixtures getest.
- 121 Python-tests geslaagd, 13 AWTRIX-Jinja2-tests overgeslagen wegens ontbrekende Jinja2; Node-panelstatus- en zijbalkicoontests geslaagd. Testen omvatten alle 25 Mediahuis-zenders, een unieke verkeerde cover, catalogusuitval, verkeerde albumartiest, samenwerkingen, afwijzing van onbetrouwbare afbeeldings-URL's en behoud van historie zonder ongeverifieerde hoezen. Geen live HA-installatietest. Correcte albumhoezen kunnen bij catalogusuitval of niet-herkende metadata ontbreken; er wordt dan geen ongeverifieerde native Mediahuis-hoes getoond.
- Vormgeving in bèta 20: Node-DOM-test controleert standaard systeemmodus, HA darkMode-wisselingen, apparaatvoorkeur en listener-opruiming, handmatige dag-/nachtmodus, live kleurwijziging en opslag, geen herbouw van de kleurenkiezer tijdens polling, opnieuw openen, ongeldige voorkeuren, reset zonder moduswijziging, afzonderlijke instellingentabs, fullscreen en theme-native losse kaarten. Testpaletten met zwart, wit, rood, groen en blauw halen minimaal 4,5:1 voor hoofdtekst, gedempte tekst, beide accenten op het verhoogde kaartvlak en tekst op primaire knoppen. De volledige Chromium-test is uitgebreid maar lokaal niet uitvoerbaar: Playwrights browser-executable ontbreekt en de systeemwrapper kan Chromium niet starten. De daadwerkelijke mobiele en fullscreen-weergave moet nog in HA/browser worden gecontroleerd.

## Voorbereiding v0.1.0-beta.21

- De openbare Veronica-feed gaf alle vijf zenders met artiest/titel. De strikte bèta 20-resolver miste Michael Jackson – Way You Make Me Feel en A Flock Of Seagulls – More You Live The More You Love. Deezer vermeldt die als The Way You Make Me Feel en The More You Live, The More You Love. De beperkte Veronica-specifieke titelnormalisatie leverde voor deze twee nummers en Bill Withers – Ain't No Sunshine, The Police – So Lonely, 2Pac – Changes, Stevie Wonder – What Christmas Means To Me en America – A Horse With No Name een geverifieerde Deezer-albumhoes op. Alle zeven afbeeldingen zijn via de native image-downloader opgehaald; Michael Jackson vereiste een tweede poging wegens tijdelijke bronuitval. MusicBrainz was vanuit de testomgeving niet bereikbaar.
- Nieuwe regressietests voor de vijf Veronica-kanalen, scheiding van de andere Mediahuis-cache, afwijzing van verkeerde artiesten/remixes, voorkeur voor exact titels, wachtrijvolgorde en kortere retry bij tijdelijke bronuitval. Geen echte Home Assistant-installatietest.

## Voorbereiding v0.1.0-beta.22

- Alle 148 Python-tests geslaagd, inclusief 13 AWTRIX-Jinja2-rendertests. Nieuwe regressies controleren herstel, begrenzing en verloop van geverifieerde artworklinks, cache-isolatie, afwijzing van onjuiste zoekresultaten, metadata-backoff, instelbare polling en gedeelde image-cache.
- Een gesimuleerde ronde van 94 gelijktijdige metadata-aanvragen respecteert de limiet van 12 actieve verzoeken. De test simuleert niet de daadwerkelijke HA-belasting of alle live zenders. De Node-tests voor panelstatus, layoutlogica en sidebar-iconen, JavaScript-syntax, Python-compilatie en diff-controle zijn geslaagd.
- De live catalogusproef voor onder meer Michael Jackson, A Flock of Seagulls en Stevie Wonder liep tegen time-outs of tijdelijke onbereikbaarheid aan. De nieuwe fallback en herstelpaden zijn daarom met gesimuleerde antwoorden getest. De volledige Chromium-panel- en dashboardtests konden niet starten doordat Playwrights browser-executable ontbreekt. Geen echte Home Assistant-installatietest uitgevoerd.

## Voorbereiding v0.1.0-beta.23

- Alle 148 Python-tests (inclusief 13 AWTRIX-Jinja2-tests) geslaagd. De bestaande metadata- en artworkresolver zijn ongewijzigd.
- Dependencyvrije Node-panel-/kaarttests geslaagd, inclusief gecombineerd merk-, zoek- en favorietenfilter, accentnormalisatie, herkenbare actieve speler, veilige ontbrekende vaste zender, visuele kaarteditors, nieuwe statistiek-/bronstatuskaarten, optionele kaartonderdelen en behouden legacy-configuratie. Sidebar-registratie, JavaScript-syntax, Python-compilatie en diff-controle geslaagd.
- De volledige Playwright-tests voor paneel en dashboard zijn aangepast voor de inklapbare slaaptimer, merkfilter en compacte kaart. Beide konden lokaal niet starten: het Chromium-browser-executable ontbreekt. Responsive geometrie, touchbediening, fullscreen en integratie in een daadwerkelijke HA-installatie moeten daarom nog in de browser/HA worden geverifieerd. De Node-fixture controleert DOM-toestand en interactielogica, niet de visuele afmetingen.

## Voorbereiding v0.1.0-beta.24

- Alle 158 Python-tests geslaagd, inclusief 19 AWTRIX-Jinja2-rendertests. Nieuwe regressies controleren media-source-ID's, optionele MA-trackmetadata, onderdrukking van achtergebleven tracktekst bij zenderwissel, afspeelevents, slaaptimer-identiteit en het schakelen tussen AWTRIX-radio en klok (inclusief de jaarlijkse Top 2000-grenzen).
- Node-panelstatus- en sidebar-iconentests geslaagd. De paneltest controleert nu het opnieuw openen van de gekozen zender, een tijdelijk onvolledige HA-status, geblokkeerde browseropslag, gebruikersisolatie en een vaste dashboardkaart die de globale zenderkeuze niet verandert. Python-compilatie, JavaScript-syntax en diff-controle geslaagd.
- De echte Home Assistant Core-smoketest en fysieke AWTRIX-/Music Assistant-test zijn niet uitgevoerd. Playwright kan de volledige browsertest lokaal niet starten omdat het Chromium-executable ontbreekt; de uitgebreide Node-fixture controleert wel de toestand en interactielogica.

- Sonos-tab: Node-regressietest voor automatische groepsleiderselectie, scheiding van Sonos en Music Assistant, actuele group_members, join/unjoin-serviceparameters, uitsluiten van incompatibele/uitgevallen/virtuele groepsspelers, geen redundante of cross-integratiecommando’s, foutmelding, ontbrekende services, Engelse labels, behoud van zender/mediaspeler, herkenning via het apparaatregister (Sonos-fabrikant of identifier) en verborgen tab bij installaties zonder Sonos. De mobiele Playwright-test is uitgebreid met speakerbediening; fysieke Sonos/MA-test blijft nodig.

## Voorbereiding v0.1.0-beta.25

- Alle 158 Python-tests en Node-panelstatus- en sidebar-iconentests geslaagd, inclusief regressies voor zichtbaar gekozen station bij filters, herstel van de selectie, markering, interne lijstscroll zonder pagina-scroll, behoud van handmatig scrollen bij HA-updates en Nederlandse/Engelse labels.
- De Playwright-test bevat nu een lange zenderlijst met herstelde selectie en expliciet lokaliseren van een uitgefilterde zender. Het Chromium-executable ontbreekt lokaal, dus echte browsergeometrie en HA-weergave moeten nog worden gecontroleerd. JavaScript-syntax, Python-compilatie en diff-controle geslaagd.

### Uitbreiding roadmapfunctionaliteit in bèta 25

- 163 Python-tests geslaagd, inclusief validatie en stabiele ID's van eigen streams, radioherkenning, migratie van bestaande totalen, daggrenzen, zomer-/wintertijd, meerdere queues en begrensde geschiedenis.
- Node-paneltest uitgebreid met minispeler (ook bij verborgen hoofdkaarten), perioden, CSV-inhoud, account-synchronisatie (opt-in, opslag, tweede browser, uitschakelen, foutafhandeling). Sidebar-iconentest, JavaScript-syntax, Python-compilatie en diff-controle geslaagd.
- Nog te verifiëren in een echte HA-installatie: nieuwe optiesflow en herladen, eigen zenders in Media Browser/AWTRIX, HA-gebruikersopslag met twee echte browsers, responsive minispeler, CSV-download en upgrade vanaf bèta 24. Geen lokale Home Assistant Core of Chromium beschikbaar.

## Voorbereiding v0.1.0-beta.26

- 166 Python-tests, Node panel-/kaartstatus en sidebar-iconentests, JavaScript-syntax, Python-compilatie en diff-controle geslaagd.
- Testuitbreiding: lege/ontbrekende selectie, deduplicatie en ongeldige entiteiten; selectie in Control Center en beide dashboardkaarten; behoud van oude voorkeur, geen automatische spelerwissel of bediening van uitgesloten spelers, herstel bij lege selectie, beschikbaarheidswissels, verborgen Sonos-groepsleider en blokkering van niet-geselecteerde groepstargets.
- Native HA-smoke uitgebreid voor optiesflow en directe filterupdate zonder coordinatorherstart. Nog niet uitgevoerd: echte HA-installatie en Chromium-geometrie.

## Voorbereiding v0.1.0-beta.27

- 168 Python-tests geslaagd (inclusief Jinja2-blueprinttests), Node panel- en sidebar-tests, compilatie en diff-controle geslaagd.
- Regressietest voor optionele tekst- en speakerselectors zonder gedwongen defaults; ontbrekende en lege eigen streams met gekozen speakers.
- Native HA-smoke uitgebreid: controleert de geserialiseerde optionele velden, verwijderen van eerder opgeslagen eigen zenders via weglaten van het veld, lege en ontbrekende speakerselectie en behoud van de coordinator. Niet lokaal uitgevoerd: HA Core ontbreekt.

## Voorbereiding v0.1.0-beta.28

- 168 Python-tests, Node panel- en sidebar-tests, compilatie en diff-controle geslaagd.
- Versielabeltest controleert configuratie vóór en na initialisatie, gewijzigde versie en afwezige versie; nieuwe panel-tag voorkomt stale registratie.
- Chromium-tests uitgebreid met positionering en typografie op desktop en mobiel. Niet uitgevoerd: Chromium-executable ontbreekt; native HA-smoke uitgebreid maar HA Core ontbreekt.

### Uitbreiding roadmapfunctionaliteit in bèta 28

- 171 Python-tests, Node panel-/kaartstatus en sidebar-iconentests, JavaScript-syntax, Python-compilatie en diff-controle geslaagd.
- Nieuwe regressies controleren presets en toegestane spelers, volgen zonder afspeelcommando, recente en voorgestelde zenders, favorietenvolgorde, stationkleuren, gevalideerde voorkeurenimport/export en individuele Sonos-volumes. Drie aanvullende blueprinttests controleren de geleidelijke volumeregeling en veilige doel- en afspeelvoorwaarden.
- Nog nodig voor v1.0.0: praktijktest met Home Assistant Core, echte desktop-/mobiele browser, Sonos/Music Assistant en bestaande automatiseringen. De wekkeropbouw werkt alleen als de gekozen speler de originele stream-URL rapporteert. Wrapped uitgesteld.

## Voorbereiding v1.0.0-rc.1

- Vijf nieuwe regressies voor opruimen eigen zenders: stream/logo en apparaat, losgekoppelde entiteit of leeg apparaat, gedeelde apparaten en vreemde entiteiten, exacte identiteit en eigenaarschap, en naamswijziging met behoud van stream-ID.
- Native HA-smoke uitgebreid met verwijdering na optiesflow, achtergebleven apparaat en uitgeschakelde entiteit, behoud van alle vaste entiteiten. HA Core lokaal niet beschikbaar; native smoke niet uitgevoerd.

- Release candidate: 176 Python-tests, Node panel-/kaartstatus en sidebar-iconen, JavaScript-syntax, Python-compilatie en diff-controle geslaagd. Werkelijke HA- en browsertest blijven open.

## Release v1.0.0

- De maker bevestigde dat RC 1 goed werkt in zijn eigen Home Assistant-installatie en gaf akkoord voor de stabiele release.
- Geen functionele wijzigingen ten opzichte van RC 1. Alle 176 Python-tests, Node panel-/kaartstatus en sidebar-iconen, JavaScript-syntax, Python-compilatie en diff-controle opnieuw geslaagd.
- De onafhankelijke native Core-smoke, volledige Chromium-test en apparaatmatrix zijn niet opnieuw uitgevoerd; de praktijktest betreft de installatie van de maker.

## v1.1.0-beta.1

- Alle 176 Python unit-/verpakkingstests (inclusief Jinja2-blueprinttests) geslaagd; Python compileall en JavaScript syntaxcontroles geslaagd.
- Node panel-/sidebar-tests geslaagd, inclusief multi-select, bediening en individueel volume, bewaren en herstellen van oude en gecombineerde presets, blokkeren van onbeschikbare spelers, bestaande groepen, incompatibele platforms, falende join, dashboardkaart-isolatie en feestdaggrenzen in Europe/Amsterdam. Thema en animaties zijn onafhankelijk schakelbaar; persoonlijke kleuren blijven behouden.
- Chromium-regressietest uitgebreid met mobiele multi-select, automatisch groeperen en kerstweergave. Niet lokaal uitgevoerd: het Chromium-startprogramma is aanwezig, maar het uitvoerbare Chromium-bestand ontbreekt. CI moet de echte browsertest uitvoeren.
- Echte HA-installatie, visuele weergave en multiroom-audio op fysiek hardware zijn nog niet getest voor deze bèta. Synchroon afspelen vereist compatibele groepsondersteuning; de slaaptimer en automatisch volgen gelden voor de hoofdmediaspeler.

## v1.1.0-beta.2 (opgenomen in v1.1.0; niet afzonderlijk gepubliceerd)

- Alle 176 Python-tests en Node panel-/sidebar-tests geslaagd; Python-compilatie, JavaScript-syntax en diff-controle geslaagd.
- Nieuwe regressies controleren de vijf themakeuzes buiten de feestdagen, terugschakelen naar automatisch op een feestdag, normale weergave tijdens feestdagen, fullscreen/minispeler, behoud van kleuren en animatievoorkeur, herstel na heropenen, migratie van beta 1, sync en JSON-back-up.
- De mobiele Chromium-test is uitgebreid met de themakeuze, maar kan lokaal niet starten doordat het Chromium-binair bestand ontbreekt. Visuele controle in een echte browser en Home Assistant blijft openstaan.

### Gebruiksstatistieken in beta 2

- Vijf extra tests voor openbare analytics, ontbrekende waarden versus nul, normalisatie van versies, release-assets en paginering. Alle 181 Python-tests en Node panel-/sidebar-tests geslaagd.
- De rapportagescript is ook live uitgevoerd: de GitHub API retourneert de bestaande releases, maar geen meetbare asset-downloads; Home Assistant Analytics retourneert op dit moment geen totaal voor nl_radio. Het rapport toont onbekende cijfers als een streepje. De GitHub Actions-run zelf en de README-badge zijn nog niet op GitHub gecontroleerd.
- Geen runtime-telemetrie, geen wijzigingen aan hacs.json of bestaande installatie- en updateprocedure. De workflow leest uitsluitend publieke geaggregeerde data en maakt een samenvatting (dagelijks of handmatig), zonder repository te wijzigen.

## Release v1.1.0

- De maker gaf opdracht de voorbereide beta 2 inclusief gebruiksstatistieken direct als stabiele v1.1.0 uit te brengen.
- Alle 181 Python-tests, Node panel-/sidebar-tests, JavaScript-syntax, Python-compilatie en diff-controle opnieuw geslaagd. Versie, cache-onafhankelijk paneelpad en documentatie bijgewerkt.
- Volledige Chromium-/native HA-test en fysieke multiroom-praktijktest niet lokaal uitgevoerd; de nieuwe workflow wordt na publicatie voor het eerst op GitHub gecontroleerd. De release bevat geen extra telemetrie.
