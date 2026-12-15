# NL Radio voor Home Assistant

![HA NL Radio](custom_components/nl_radio/brand/logo.png)

[English](README.en.md) · **v0.1.0-beta.6 — bèta**

De onafhankelijke Nederlandse radio-integratie van Quevinsta voor Home Assistant. Eén integratie, geen server-app, geen account of API-sleutel.

## Zenders (81)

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

De vijf Veronica-zenders staan standaard geselecteerd. Open een van de dertien standaard ingeklapte radiofamilies met hun eigen merknaam om meerdere stations aan te vinken, of alle zenders in één keer toevoegen met de schakelaar **Alle radiozenders toevoegen**. Wijzig je selectie later via **Instellingen → Apparaten & diensten → NL Radio → ⋮ → Opnieuw configureren**. Bij verwijderde selecties blijven geregistreerde entiteiten eventueel als niet-beschikbaar achter; deze kun je zelf opruimen nadat je eventuele verwijzingen hebt gecontroleerd. De integratie pollt uitsluitend de geselecteerde stations.

### Handmatige installatie

1. Maak een back-up van Home Assistant.
2. Pak de ZIP uit en kopieer `custom_components/nl_radio` naar `/config/custom_components/nl_radio`.
3. Herstart Home Assistant.
4. Ga naar **Instellingen → Apparaten & diensten → Integratie toevoegen** en zoek **NL Radio**.
5. Selecteer de gewenste stations en bevestig.
6. Controleer de sensoren en het logboek.

Minimale beoogde HA-versie: 2025.12.5. De Core-smoketest is geslaagd met fictieve gegevens; HA OS en fysieke mediaspelers nog testen.

### HACS

Voeg `https://github.com/Quevinsta/home-assistant-nl-radio` als aangepaste repository toe, categorie Integratie. Selecteer de nieuwste gepubliceerde bètaversie (schakel zo nodig prereleases in) en herstart Home Assistant. Voeg NL Radio toe via Instellingen → Apparaten & diensten.

## Entiteiten

Per geselecteerde zender één apparaat en negen entiteiten; maximaal 729 bij alle 81 zenders.

| Naam | Type | Functie |
|---|---|---|
| Nu op de radio | sensor | Artiest – titel |
| Artiest | sensor | Actuele artiest |
| Titel | sensor | Actuele titel |
| Albumhoes | sensor | HTTPS-link naar albumhoes |
| Starttijd | sensor | Starttijd in de bron |
| Speelduur | sensor | Seconden |
| Stream-URL | sensor | Directe radiostreamlink |
| Actuele nummerinformatie | binary_sensor | Metadata is niet verlopen |
| Recent afgespeelde nummers | sensor | Aantal opgeslagen nummers en playlist in het attribuut `tracks` |

De Nu op de radio-sensor bevat attributen zoals `artist`, `title`, `album_art`, `started_at`, `duration`, `stream_url`, `last_reported_track`, `last_reported_at`, `station_key`, `source_station_key`, `provider` en `brand`. De stream-URL sensor bevat ook het attribuut `stream_url`. Verlopen metadata wordt geen actuele muziekstatus; een ontbrekende bron resulteert in onbeschikbare metadata voor de getroffen zenders. De statische stream-URL blijft beschikbaar.

Elke 30 seconden wordt één gebundeld verzoek per geselecteerd Mediahuis-merk en één verzoek per geselecteerde NPO-, Triton- of DPG-zender uitgevoerd (maximaal 60 verzoeken per ronde; commerciële verzoeken met beperkte gelijktijdigheid). Storingen per merk of per station worden geïsoleerd. Bij spraakprogramma's op bijvoorbeeld Radio 1 is actuele muziekinformatie niet altijd beschikbaar. NPO Blend en de Triton-bron (ook KINK, Radio Noordzee en BNR) leveren geen albumhoes-URL. BNR Nieuwsradio levert geen actuele muziektracks; BNR Business Beats levert wel artiest en titel maar tijdens de controle geen speelduur, zodat het laatst gemelde nummer niet als actueel wordt aangemerkt. Bij 538 Ochtendshow was de playlist leeg tijdens de controle; de stream is wel beschikbaar. Qmusic Thema kan per seizoen van genre veranderen. De integratie gebruikt vaste, geverifieerde station-ID's en pollt geen niet-geselecteerde zenders.

## Playlistgeschiedenis

Per geselecteerde zender bewaart NL Radio lokaal maximaal 25 recent waargenomen nummers, nieuwste bovenaan. De nieuwe sensor bevat in het attribuut `tracks` de artiest (`artist`), titel (`title`), starttijd in UTC (`started_at`), speelduur in seconden (`duration`) en indien beschikbaar een albumhoeslink (`album_art`). Gebruik dit attribuut in templates, kaarten en automatiseringen. De sensorstatus is het aantal opgeslagen nummers.

De lijst wordt opgebouwd vanaf de installatie van bèta 6; er worden geen eerdere playlists opgehaald. Alleen geldige actuele nummers worden opgeslagen, zonder dubbele vermeldingen bij herhaalde polling. Er zijn geen extra netwerkverzoeken nodig. De geschiedenis blijft beschikbaar bij tijdelijke bronuitval en wordt lokaal opgeslagen voor herstarts. Bij deselectie stopt het bijhouden, maar blijft de bestaande geschiedenis bewaard; bij verwijdering van de integratie wordt de bijbehorende geschiedenis gewist. De volledige lijst wordt niet door Recorder opgeslagen.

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

Kopieer de drie bestanden uit `blueprints/automation/quevinsta/` naar dezelfde map in je HA-configuratie. Herlaad automatiseringen en open **Instellingen → Automatiseringen & scènes → Blueprints**.

- **NL Radio – AWTRIX Now Playing**: kies een Nu op de radio-sensor, MQTT-prefix, kleur en levensduur. Topic `<prefix>/custom/nl_radio`. Kies één actieve zenderautomatisering per display. MQTT en AWTRIX 3/NG vereist.
- **NL Radio – Favorite artist or song**: kies Nu op de radio, zoekterm en een notificatie of andere actie. Matcht exact (hoofdletterongevoelig). Gebruik `{{ message }}` als bericht. Een reconnect kan een herhaalde melding geven.
- **NL Radio – Radio alarm**: selecteer Stream-URL, afspeeltijd en mediaspeler. De mediaspeler moet de directe stream ondersteunen.

De integratie is NL/EN vertaald. Blueprintteksten zijn Engels (geen automatische vertaling van handmatig geïmporteerde YAML).

## Architectuur en roadmap

Een centrale coordinator en een providerregistry ontkoppelen bronnen van Home Assistant-entiteiten. De Mediahuis-adapter verwerkt vier merken; de NPO-adapter verwerkt de openbare playlists en converteert lokale Nederlandse tijden naar UTC. De Triton-adapter verwerkt XML voor Radio 538, Radio 10, Sky Radio, KINK, Radio Noordzee en BNR; de DPG-adapter verwerkt de JSON-playlists van Qmusic en JOE. Een volgende provider kan apart worden toegevoegd met eigen URL-, metadata- en foutafhandeling.

- Volgende bèta's: overige landelijke radio; alleen na validatie van databronnen.
- Later: programmering, kaarten, favorieten, personaliseerbaar Control Center en fullscreenmodus.

Top 2000 blijft een zelfstandige integratie.

## Bronnen, privacy en beperkingen

Zie [onderzoek](docs/SOURCES.md) en [testverslag](docs/TESTING.md). Alleen openbare leesaanvragen naar de radiobron; geen account, telemetrie of loggegevens naar Quevinsta. Bij afspelen maakt je mediaspeler zelf verbinding met de streamingdienst. De publiek toegankelijke metadata-interface is geen gedocumenteerde API voor derden. Er is geen garantie of expliciete toestemming voor hergebruik vastgesteld; gebruik blijft afhankelijk van de voorwaarden van de provider. Geen officiële zenderlogo's, albumhoezen of audio worden meegeleverd.

Onafhankelijk communityproject, niet verbonden aan de radiozenders of hun omroepen.

## Testen

`python -m unittest discover -s tests -v` (Python 3.12+, aiohttp, PyYAML). Zie het testverslag voor Core-smoketest en blueprintvalidatie.

Het eigen integratielogo is beschikbaar vanaf Home Assistant 2026.3; weergave in Marketplace kan verschillen afhankelijk van versie en catalogusstatus.
