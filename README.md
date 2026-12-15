# NL Radio voor Home Assistant

[English](README.en.md) · **v0.1.0-beta.1 — eerste publieke bèta**

De onafhankelijke Nederlandse radio-integratie van Quevinsta, gebouwd als opvolger van Radio Veronica voor Home Assistant. Eén integratie, geen server-app, geen account of API-sleutel.

## Zenders (20)

| Radiofamilie | Stations |
|---|---|
| Radio Veronica (5) | Radio Veronica, Non-Stop, 80s, Rock Radio, Top 3000 |
| 100% NL (5) | 100% NL, Non-stop, Feest, 70s & 80s, 90s & 00s |
| SLAM! (10) | SLAM!, Non-stop, Housuh in de Pauzuh, MixMarathon, 90s, 00s, 10s, The Boom Room, WKNDMX, Juize |

De vijf Veronica-zenders staan standaard geselecteerd, voor een gemakkelijke overstap. Je kunt tijdens installatie de andere stations selecteren of later toevoegen via **Instellingen → Apparaten & diensten → NL Radio → ⋮ → Opnieuw configureren**. Bij verwijderde selecties blijven geregistreerde entiteiten eventueel als niet-beschikbaar achter; deze kun je zelf opruimen nadat je eventuele verwijzingen hebt gecontroleerd. De integratie pollt uitsluitend de geselecteerde stations.

### Installatie van de lokale testversie

1. Maak een back-up van Home Assistant.
2. Pak de ZIP uit en kopieer `custom_components/nl_radio` naar `/config/custom_components/nl_radio`.
3. Herstart Home Assistant.
4. Ga naar **Instellingen → Apparaten & diensten → Integratie toevoegen** en zoek **NL Radio**.
5. Selecteer de gewenste stations en bevestig.
6. Controleer de sensoren en het logboek.

Minimale beoogde HA-versie: 2025.12.5. De Core-smoketest is geslaagd met fictieve gegevens; HA OS en fysieke mediaspelers nog testen.

### HACS

Voeg `https://github.com/Quevinsta/home-assistant-nl-radio` als aangepaste repository toe, categorie Integratie. Selecteer de bètaversie v0.1.0-beta.1 (schakel zo nodig prereleases in) en herstart Home Assistant. Voeg NL Radio toe via Instellingen → Apparaten & diensten.

## Overstappen van Radio Veronica

NL Radio gebruikt het nieuwe integratiedomein `nl_radio`. De bestaande integratie `radio_veronica` wordt niet automatisch verwijderd of aangepast. Zo blijft teruggaan mogelijk.

1. Laat de huidige Veronica-integratie actief tijdens de eerste test met NL Radio. Kies de vijf Veronica-zenders (standaard) plus de eventuele andere zenders.
2. Vergelijk de sensoren. Als beide integraties tegelijk staan geïnstalleerd kan Home Assistant nieuwe entiteits-ID's met een suffix toekennen.
3. Pas dashboards, automatiseringen en de AWTRIX-bron aan via de entiteitskiezer. Vermijd oude en nieuwe AWTRIX-automatiseringen tegelijk op hetzelfde display.
4. Importeer de NL Radio-blueprints en maak de nieuwe automatiseringen aan. Schakel overeenkomstige oude automatiseringen uit voordat je de nieuwe inschakelt.
5. Werkt alles? Verwijder dan de oude integratie via Instellingen → Apparaten & diensten; verwijder eventueel ook het oude HACS-pakket. Wil je bestaande entiteits-ID's behouden, hernoem de nieuwe entiteiten na verwijdering van de oude als de ID's vrij zijn. Controleer alle verwijzingen en back-up voor je iets verwijdert.

Er wordt geen automatische migratie van entity-registry, historie of automatiseringen uitgevoerd. Dat voorkomt onbedoelde wijzigingen in bestaande dashboards. Zie [migratie-instructies](docs/MIGRATION.md).

## Entiteiten

Per geselecteerde zender één apparaat en acht entiteiten; maximaal 160 bij alle 20 zenders.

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

De Nu op de radio-sensor bevat attributen zoals `artist`, `title`, `album_art`, `started_at`, `duration`, `stream_url`, `last_reported_track`, `last_reported_at`, `station_key`, `source_station_key`, `provider` en `brand`. De stream-URL sensor bevat ook het attribuut `stream_url`. Verlopen metadata wordt geen actuele muziekstatus; een ontbrekende bron resulteert in onbeschikbare metadata voor de getroffen zenders. De statische stream-URL blijft beschikbaar.

Elke 30 seconden wordt maximaal één request per geselecteerde brand uitgevoerd. Een storing bij SLAM! onderbreekt dus niet Veronica of 100% NL. De integratie gebruikt vaste, geverifieerde station-ID's en pollt geen niet-geselecteerde zenders.

## Blueprints

Kopieer de drie bestanden uit `blueprints/automation/quevinsta/` naar dezelfde map in je HA-configuratie. Herlaad automatiseringen en open **Instellingen → Automatiseringen & scènes → Blueprints**.

- **NL Radio – AWTRIX Now Playing**: kies een Nu op de radio-sensor, MQTT-prefix, kleur en levensduur. Topic `<prefix>/custom/nl_radio`. Kies één actieve zenderautomatisering per display. MQTT en AWTRIX 3/NG vereist.
- **NL Radio – Favorite artist or song**: kies Nu op de radio, zoekterm en een notificatie of andere actie. Matcht exact (hoofdletterongevoelig). Gebruik `{{ message }}` als bericht. Een reconnect kan een herhaalde melding geven.
- **NL Radio – Radio alarm**: selecteer Stream-URL, afspeeltijd en mediaspeler. De mediaspeler moet de directe stream ondersteunen.

De integratie is NL/EN vertaald. Blueprintteksten zijn Engels (geen automatische vertaling van handmatig geïmporteerde YAML).

## Architectuur en roadmap

Een centrale coordinator en een providerregistry ontkoppelen bronnen van Home Assistant-entiteiten. De Mediahuis-adapter verwerkt de drie merken. Een volgende provider kan apart worden toegevoegd met eigen URL-, metadata- en foutafhandeling.

- Beta 2: nieuwe radiofamilies onderzoeken, bijvoorbeeld Radio 538, Radio 10 en Sky Radio.
- Volgende bèta's: Qmusic, JOE, NPO en overige landelijke radio; alleen na validatie van databronnen.
- Later: afspeelbediening, recente playlist, programmering, kaarten, favorieten, personaliseerbaar Control Center en fullscreenmodus.

Top 2000 blijft een zelfstandige integratie.

## Bronnen, privacy en beperkingen

Zie [onderzoek](docs/SOURCES.md) en [testverslag](docs/TESTING.md). Alleen openbare leesaanvragen naar de radiobron; geen account, telemetrie of loggegevens naar Quevinsta. Bij afspelen maakt je mediaspeler zelf verbinding met de streamingdienst. De publiek toegankelijke metadata-interface is geen gedocumenteerde API voor derden. Er is geen garantie of expliciete toestemming voor hergebruik vastgesteld; gebruik blijft afhankelijk van de voorwaarden van de provider. Geen officiële logo's, albumhoezen of audio worden meegeleverd.

Onafhankelijk communityproject, niet verbonden aan de radiozenders of Mediahuis.

## Testen

`python -m unittest discover -s tests -v` (Python 3.12+, aiohttp, PyYAML). Zie het testverslag voor Core-smoketest en blueprintvalidatie.
