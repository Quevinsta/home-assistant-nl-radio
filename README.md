<div align="center">

**Nederlands** | [English](README.en.md)

<img src="custom_components/nl_radio/brand/icon@2x.png" width="120" alt="NL Radio">

# NL Radio voor Home Assistant

**Heel Nederland op de radio. Gewoon in Home Assistant.**

[![Stabiele release](https://img.shields.io/github/v/release/Quevinsta/home-assistant-nl-radio?label=integratie&cacheSeconds=300)](https://github.com/Quevinsta/home-assistant-nl-radio/releases/latest)
[![Automatische controles](https://github.com/Quevinsta/home-assistant-nl-radio/actions/workflows/tests.yml/badge.svg)](https://github.com/Quevinsta/home-assistant-nl-radio/actions/workflows/tests.yml)
[![Releasebestanden gedownload](https://img.shields.io/github/downloads/Quevinsta/home-assistant-nl-radio/total?label=Releasebestanden%20gedownload&cacheSeconds=3600)](https://github.com/Quevinsta/home-assistant-nl-radio/actions/workflows/download-stats.yml)

[Installatie](#installatie) · [Functies](#functies) · [Screenshots](#screenshots) · [Documentatie](#documentatie) · [Downloads](#downloadstatistieken)

<a href="https://ko-fi.com/quevinsta"><img src="https://img.shields.io/badge/Trakteer%20me%20op%20koffie-FF5E5B?style=for-the-badge&amp;logo=ko-fi&amp;logoColor=white" height="38" alt="Trakteer me op koffie via Ko-fi"></a>

Blij met de integratie? [Steun de ontwikkeling met een kopje koffie](https://ko-fi.com/quevinsta). De integratie blijft gratis.

</div>

Luister naar Nederlandse radio, ontdek wat er nu speelt en bedien radio en Spotify vanuit één persoonlijk Control Center in Home Assistant.

> [!IMPORTANT]
> **Music Assistant is vereist voor de volledige functionaliteit van NL Radio, waaronder Spotify.** Installeer de Music Assistant-server én de bijbehorende [Home Assistant-integratie](https://www.home-assistant.io/integrations/music_assistant/). Zonder Music Assistant blijven radio-entiteiten en ondersteunde directe radiostreams beschikbaar, maar Spotify en Music Assistant-specifieke bediening niet.

## Functies

- **Live radio:** 100 landelijke, digitale en regionale zenders; waar beschikbaar actuele artiest en titel, albumhoes, recente nummers, programmagids en dj-informatie (33 ondersteunde gidsen). Voeg maximaal 30 eigen streams toe.
- **Control Center:** desktop, mobiel, fullscreen en minispeler; personaliseer kleuren, thema’s, favoriete zenders en nummers.
- **Spotify:** eigen afspeelpagina met bibliotheek, playlists en wachtrij via Music Assistant.
- **Multiroom en Sonos:** centrale speakerselectie, groepsbediening en volume per speaker waar ondersteund. Kies tussen een slider en +/− knoppen.
- **Home Assistant:** tien losse dashboardkaarten, sensoren, Media Browser en acht blueprints, waaronder AWTRIX 3/NG en radiowekker.
- **Luisterstatistieken:** luistertijd, sessiegeschiedenis, CSV-export, voorkeurenback-up en privacyvriendelijke diagnostiek.

**Let op:** voor Drechtstad FM en 1Achterhoek zijn zenderlogo’s en programmagidsen toegevoegd, maar er is nog geen bevestigde bron voor eigen nummerinformatie. RADIONL toont een beperkte gids; Tukker FM heeft nog geen ondersteunde programmagids. Live afspelen van de vijf nieuwe stations op echte hardware is nog niet getest.

## Installatie

Aanbevolen: **Home Assistant 2025.12.5 of nieuwer** met Marketplace en een werkende Music Assistant-installatie.

[![Voeg toe aan Marketplace](https://my.home-assistant.io/badges/marketplace_repository.svg)](https://my.home-assistant.io/redirect/marketplace_repository/?owner=Quevinsta&repository=home-assistant-nl-radio&category=integration)

1. Installeer NL Radio via Marketplace en herstart Home Assistant.
2. Voeg **NL Radio** toe via Instellingen → Apparaten & diensten → Integratie toevoegen.
3. Selecteer de gewenste radiozenders en open **NL Radio** in de zijbalk.

De [uitgebreide handleiding](docs/HANDLEIDING.md#installatie) bevat ook handmatige installatie, vereisten en Spotify-configuratie.

**Bijwerken:** maak een back-up, update de integratie en herstart Home Assistant. Verwijder bestaande entiteiten niet; voeg nieuwe stations toe via Opnieuw configureren.

## Screenshots

![NL Radio Control Center in nachtmodus](docs/screenshots/control-center-dark.webp)

*Illustratieve weergave van een eerdere versie.* [Meer screenshots (dagmodus, mobiel, fullscreen en statistieken)](docs/HANDLEIDING.md#screenshots).

## Documentatie

- [Uitgebreide handleiding](docs/HANDLEIDING.md) · [Control Center en Spotify](docs/HANDLEIDING.md#nl-radio-control-center)
- [Alle 100 radiozenders](docs/HANDLEIDING.md#zenders-100) · [Programmagidsen](docs/PROGRAMMES.md) · [Zenderlogo’s](docs/LOGOS.md)
- [Dashboardkaarten](docs/HANDLEIDING.md#dashboardkaart) · [Entiteiten](docs/HANDLEIDING.md#entiteiten) · [Afspelen en Media Browser](docs/HANDLEIDING.md#afspelen-en-media-browser)
- [AWTRIX en automatiseringsblueprints](docs/HANDLEIDING.md#blueprints) · [Alle blueprints](blueprints/automation/quevinsta)
- [Veelgestelde vragen](docs/HANDLEIDING.md#veelgestelde-vragen) · [Migratie en compatibiliteit](docs/MIGRATION.md)
- [Databronnen, privacy en beperkingen](docs/HANDLEIDING.md#bronnen-privacy-en-beperkingen) · [Technische bronnen](docs/SOURCES.md) · [Testverslag](docs/TESTING.md)
- [Laatste release](https://github.com/Quevinsta/home-assistant-nl-radio/releases/latest) · [Volledig wijzigingsoverzicht](CHANGELOG.md)

## Over het project

Onafhankelijk communityproject van Quevinsta, niet verbonden aan de radiozenders, omroepen of Home Assistant. Geen officiële zenderlogo’s, albumhoezen of audio worden als bestanden meegeleverd.

Vragen, suggesties of problemen? [Open een GitHub-issue](https://github.com/Quevinsta/home-assistant-nl-radio/issues).

## Downloadstatistieken

De badge telt downloads van GitHub-releasebestanden, inclusief updates en herhaalde downloads, niet unieke of actieve installaties. De [Download statistics-workflow](https://github.com/Quevinsta/home-assistant-nl-radio/actions/workflows/download-stats.yml) volgt downloads van `nl_radio.zip` per versie. NL Radio verzamelt of verstuurt zelf geen telemetrie.
