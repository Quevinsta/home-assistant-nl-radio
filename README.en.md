<div align="center">

[Nederlands](README.md) | **English**

<img src="custom_components/nl_radio/brand/icon@2x.png" width="120" alt="NL Radio">

# NL Radio for Home Assistant

**Your favorite Dutch radio stations, all in one place.**

[![Stable release](https://img.shields.io/github/v/release/Quevinsta/home-assistant-nl-radio?label=integration&cacheSeconds=300)](https://github.com/Quevinsta/home-assistant-nl-radio/releases/latest)
[![Automated checks](https://github.com/Quevinsta/home-assistant-nl-radio/actions/workflows/tests.yml/badge.svg)](https://github.com/Quevinsta/home-assistant-nl-radio/actions/workflows/tests.yml)
[![Release asset downloads](https://img.shields.io/github/downloads/Quevinsta/home-assistant-nl-radio/total?label=Release%20asset%20downloads&cacheSeconds=3600)](https://github.com/Quevinsta/home-assistant-nl-radio/actions/workflows/download-stats.yml)

[Installation](#installation) · [Features](#features) · [Screenshots](#screenshots) · [Documentation](#documentation) · [Downloads](#download-statistics)

<a href="https://ko-fi.com/quevinsta"><img src="https://img.shields.io/badge/Buy%20me%20a%20coffee-FF5E5B?style=for-the-badge&amp;logo=ko-fi&amp;logoColor=white" height="38" alt="Buy me a coffee via Ko-fi"></a>

Enjoy the integration? [Support development with a coffee](https://ko-fi.com/quevinsta). The integration remains free.

</div>

Listen to Dutch radio, discover what's playing and control radio and Spotify from one personal Control Center in Home Assistant.

> [!IMPORTANT]
> **Music Assistant is required for full NL Radio functionality, including Spotify.** Install the Music Assistant server and its [Home Assistant integration](https://www.home-assistant.io/integrations/music_assistant/). Radio entities and supported direct radio streams remain available without Music Assistant, but Spotify and Music Assistant-specific controls do not.

## Features

- **Live radio:** 100 national, digital and regional stations; current artist and title, album artwork, recent tracks, programme guides and presenters where available (33 supported guides). Add up to 30 custom streams.
- **Control Center:** desktop, mobile, fullscreen and mini player; customize colors, themes, favorite stations and tracks.
- **Spotify:** dedicated playback page, library, playlists and queue through Music Assistant.
- **Multiroom and Sonos:** central speaker selection, supported grouping and individual volumes. Choose a slider or +/− buttons.
- **Home Assistant:** ten standalone dashboard cards, sensors, Media Browser and eight blueprints including AWTRIX 3/NG and radio alarms.
- **Listening statistics:** listening time, session history, CSV export, preference backup and privacy-friendly diagnostics.

**Please note:** Drechtstad FM and 1Achterhoek have station logos and programme guides, but no confirmed dedicated track feed yet. RADIONL has a partial guide; Tukker FM has no supported guide yet. Live playback of the five new stations on actual hardware has not been tested.

## Installation

Recommended: **Home Assistant 2025.12.5 or later** with Marketplace and a working Music Assistant installation.

[![Add to Marketplace](https://my.home-assistant.io/badges/marketplace_repository.svg)](https://my.home-assistant.io/redirect/marketplace_repository/?owner=Quevinsta&repository=home-assistant-nl-radio&category=integration)

1. Install NL Radio through Marketplace and restart Home Assistant.
2. Add **NL Radio** under Settings → Devices & services → Add integration.
3. Select your preferred radio stations and open **NL Radio** in the sidebar.

The [full guide](docs/GUIDE.md#installation) includes manual installation, requirements and Spotify configuration.

**Updating:** back up Home Assistant, update the integration and restart. Do not remove existing entities; add new stations using Reconfigure.

## Screenshots

![NL Radio Control Center in dark mode](docs/screenshots/control-center-dark.webp)

*Illustrative screenshot from an earlier version.* [More screenshots (light mode, mobile, fullscreen and statistics)](docs/GUIDE.md#screenshots).

## Documentation

- [Full guide](docs/GUIDE.md) · [Control Center and Spotify](docs/GUIDE.md#radio-control-center)
- [All 100 radio stations](docs/HANDLEIDING.md#zenders-100) · [Programme guides](docs/PROGRAMMES.md) · [Station logos](docs/LOGOS.md)
- [Dashboard cards](docs/GUIDE.md#dashboard-card) · [Entities](docs/GUIDE.md#entities) · [Playback and Media Browser](docs/GUIDE.md#playback-and-media-browser)
- [AWTRIX and automation blueprints](docs/GUIDE.md#blueprints) · [All blueprints](blueprints/automation/quevinsta)
- [Frequently asked questions](docs/GUIDE.md#frequently-asked-questions) · [Migration and compatibility](docs/MIGRATION.md)
- [Sources and limitations](docs/GUIDE.md#roadmap-and-limitations) · [Technical sources](docs/SOURCES.md) · [Testing](docs/TESTING.md)
- [Latest release](https://github.com/Quevinsta/home-assistant-nl-radio/releases/latest) · [Full changelog](CHANGELOG.md)

## About the project

Independent community project by Quevinsta, not affiliated with radio stations, broadcasters or Home Assistant. No official station logos, album covers or audio files are distributed.

Questions, suggestions or issues? [Open a GitHub issue](https://github.com/Quevinsta/home-assistant-nl-radio/issues).

## Download statistics

The badge counts downloads of GitHub release assets, including updates and repeated downloads, not unique or active installations. The [Download statistics workflow](https://github.com/Quevinsta/home-assistant-nl-radio/actions/workflows/download-stats.yml) tracks `nl_radio.zip` downloads by version. NL Radio does not collect or transmit its own telemetry.
