<div align="center">

[Nederlands](README.md) | **English**

<img src="custom_components/nl_radio/brand/icon@2x.png" width="120" alt="NL Radio">

# NL Radio for Home Assistant

**Your favorite Dutch radio stations, all in one place.**

[![Stable release](https://img.shields.io/github/v/release/Quevinsta/home-assistant-nl-radio?label=integration&cacheSeconds=300)](https://github.com/Quevinsta/home-assistant-nl-radio/releases/latest)
[![Automated checks](https://github.com/Quevinsta/home-assistant-nl-radio/actions/workflows/tests.yml/badge.svg)](https://github.com/Quevinsta/home-assistant-nl-radio/actions/workflows/tests.yml)
[![Reported installations](https://img.shields.io/badge/dynamic/json?url=https%3A%2F%2Fanalytics.home-assistant.io%2Fcustom_integrations.json&query=%24.nl_radio.total&label=Reported+installations&logo=home-assistant&color=41BDF5&cacheSeconds=21600)](https://analytics.home-assistant.io/custom_integrations.json)
[![Release asset downloads](https://img.shields.io/github/downloads/Quevinsta/home-assistant-nl-radio/total?label=Release%20asset%20downloads&cacheSeconds=3600)](https://github.com/Quevinsta/home-assistant-nl-radio/actions/workflows/download-stats.yml)

[New in v1.1.4](#new-in-v114) · [Installation](#installation) · [Screenshots](#screenshots) · [Features](#features) · [Control Center](#radio-control-center) · [Stations](#stations-95) · [Cards](#dashboard-card) · [Blueprints](#blueprints) · [FAQ](#frequently-asked-questions)

</div>

> Independent community project by Quevinsta. Current stable release: [**v1.1.4**](https://github.com/Quevinsta/home-assistant-nl-radio/releases/tag/v1.1.4). Runs entirely inside Home Assistant without a separate server app, account or API key. The maintainer confirmed RC 1 worked in practice; not every hardware combination has been individually tested.

| Radio stations | Regional stations | Programme guides | Standalone cards |
| :---: | :---: | :---: | :---: |
| **95** | **14** | **29** | **10** |

## Usage statistics

The badge above shows reported installations from voluntary Home Assistant Analytics. Only participating installations are counted; missing data does not mean zero. NL Radio does not collect or transmit its own telemetry.

The [daily GitHub report by version](https://github.com/Quevinsta/home-assistant-nl-radio/actions/workflows/usage.yml) lists these figures alongside available release-asset downloads. Updates and repeated downloads count; automatic source archive downloads are not available through the release API. Starting with v1.1.1, HACS releases use `nl_radio.zip` so GitHub tracks downloads of that asset separately. Older releases without the ZIP cannot be measured. The download badge counts all GitHub release assets, not just HACS downloads. The [Download statistics workflow](https://github.com/Quevinsta/home-assistant-nl-radio/actions/workflows/download-stats.yml) reports ZIP downloads per version, stable/prerelease totals and 1-, 7- and 30-day changes when snapshots exist. JSON snapshots are retained for up to 90 days.

Maintainers: publish future versions using **Publish release with HACS ZIP** on main after updating the manifest. The workflow verifies the ZIP and automatically records a download report after publishing. ZIP contents have been tested; practical HACS installation and downgrade verification is pending. Older releases without the ZIP may require manual installation from the source archive.

## Screenshots

Open any image to view it at full resolution. These screenshots were captured with NL Radio v1.0.0.

<p align="center">
  <a href="docs/screenshots/control-center-dark.webp"><img src="docs/screenshots/control-center-dark.webp" alt="Control Center – dark mode" width="100%"></a>
  <br><strong>Control Center – dark mode</strong>
</p>

| Light mode | Fullscreen |
| :---: | :---: |
| <a href="docs/screenshots/control-center-light.webp"><img src="docs/screenshots/control-center-light.webp" alt="Light mode" width="100%"></a> | <a href="docs/screenshots/fullscreen.webp"><img src="docs/screenshots/fullscreen.webp" alt="Fullscreen" width="100%"></a> |

<details>
<summary><strong>Mobile view &amp; Listening statistics</strong></summary>

<p align="center">
  <a href="docs/screenshots/mobile.webp"><img src="docs/screenshots/mobile.webp" alt="Mobile view" width="300"></a>
  <br><strong>Mobile view</strong>
</p>

<p align="center">
  <a href="docs/screenshots/statistics.webp"><img src="docs/screenshots/statistics.webp" alt="Listening statistics" width="100%"></a>
  <br><strong>Listening statistics</strong>
</p>

</details>

## Features

**Live radio and programme guides**
- 95 national, digital and regional stations across 14 radio families; add up to 30 custom streams.
- Live artist/title, album artwork as native image entities, programme guides and presenters where provided, and recent tracks.
- Direct radio playback through compatible Home Assistant players and Media Browser.

**Personal Control Center**
- Compact desktop and mobile layouts, fullscreen and mini player, day/night/system themes and customizable colors.
- Favorite stations and tracks, one-click presets, recently listened stations and optional automatic station following.
- Ten standalone dashboard cards; configurable visible speakers and Sonos grouping and volume controls when supported.

**Automation and statistics**
- Seven blueprints, including AWTRIX 3/NG, notifications, NFC and a radio alarm with optional volume ramp.
- Listening statistics for recognized radio playback including Music Assistant, period totals, session history and CSV export.
- Optional account preference synchronization, JSON preference backup and privacy-friendly diagnostics.

## New in v1.1.4

- Adjust volume with the mouse wheel over a volume slider in one-percentage-point steps. Supports shared and individual speaker controls, Sonos tab and standalone playback card. Scrolling outside the slider is unchanged.

- Switch stations directly on the dashboard using the playback card: station search, favorites and optional instant playback, multiple speakers and follow playing station. (Thanks to Rob Geerts for the feedback.)

## New in v1.1.3

- Sonos: known extensionless MP3 radio streams (including SLAM!, Sublime Jazz and 100% NL) use the Sonos radio URI format when played directly via NL Radio. Other players and custom streams are unchanged. Listening statistics recognize both Sonos URI forms.

## New in v1.1.2

- The Favorites filter survives dashboard navigation (per user and browser).
- Joy Radio added under Regional, with live artist/title and official logo. Select it in the integration options.

## New in v1.1.1

- Christmas hat anchored to the logo; independent snowflakes, sparkling stars and confetti without a moving bar.
- The tricolor divider stays still and animation remains optional.
- Measurable HACS ZIP downloads with daily statistics and historical snapshots; no integration telemetry.

## New in v1.1.0

In **Settings → Appearance → Holiday theme**, choose Automatic, Normal appearance, Christmas, New Year's Eve or New Year. Preview any theme instantly regardless of the date. The selection persists until changed; select Automatic to follow the calendar again. Personal colors, day/night mode and animation settings are preserved.

**Multiple media players:** choose a primary player and open **Additional media players** to select additional visible speakers. Selection is saved locally. Playback, pause, stop, mute and shared volume target selected supported players; **Volume per speaker** controls them individually. Mixed volumes display their average on the shared slider. Save a station and speaker combination under **Settings → Radio**. Existing presets remain compatible. The sleep timer and automatic station following remain tied to the primary player.

**Automatically group on playback** is optional. Only compatible Sonos or Music Assistant players on the same integration with known topology are joined. Unsafe or mixed groups block automatic playback; existing groups are never automatically dissolved. Avoid selecting the same physical speaker via two integrations. Independent streams may be out of sync; existing groups follow their media player integration's behavior.

**Holiday themes:** under **Settings → Appearance**, choose Automatic to follow the calendar, or choose a manual Christmas, New Year's Eve or New Year theme; animation has a separate toggle. Themes apply December 24–26, December 31 and January 1 (Amsterdam time), including fullscreen and mini player. They temporarily override colors without erasing preferences; day/night mode and reduced-motion preferences remain respected. Dashboard cards retain the HA theme.

## New in v1.0.0

The first stable release brings together 28 beta releases and RC 1. The functionality of the successfully tested release candidate is unchanged.


- Removing a line from Custom stations now also removes obsolete Home Assistant stream and logo entities and the unshared station device after setup/reload. Previously removed custom stations are cleaned up automatically. Built-in stations and other devices are unaffected.

### New in beta 28

- Open **Quick selection** in the station list for recent recognized radio stations, suggestions from listened-to radio families and up to 30 one-click station/player presets. Save presets under **Settings → Radio**; unavailable or excluded targets are blocked.
- A live indicator distinguishes the selected player's recognized station. Optional **Follow playing radio station** changes the view without playback commands; manual browsing stays until the next playback change.
- Reorder favorites, optionally use station-inspired accent colors (your saved colors are retained), and independently adjust supported visible Sonos speakers in the Sonos tab.
- Export/import versioned personal-preferences JSON via **Settings → Radio**. The backup includes presets and their speaker entity IDs, favorites, colors and layout, but not credentials, stream URLs or listening history. Apply the validated import explicitly; current player/station and integration configuration remain intact. Presets and following are browser-local; favorite order and station colors may sync.
- The radio alarm blueprint optionally raises volume gradually from a chosen start to end percentage over 1–15 minutes (off by default). For the ramp, select one explicit volume-capable media-player entity that reports the original stream URL as its media_content_id. Otherwise the ramp stops at the initial volume. Pausing, changing the stream or manually adjusting the volume by more than about two percentage points also stops the ramp. Re-import the blueprint and reload automations to refresh an existing installation. Wrapped is deferred.

[Release notes](https://github.com/Quevinsta/home-assistant-nl-radio/releases/tag/v1.1.4) · [Full changelog](CHANGELOG.md) · [All releases](https://github.com/Quevinsta/home-assistant-nl-radio/releases)

## Installation

### Marketplace / HACS — recommended

[![Add to Marketplace](https://my.home-assistant.io/badges/marketplace_repository.svg)](https://my.home-assistant.io/redirect/marketplace_repository/?owner=Quevinsta&repository=home-assistant-nl-radio&category=integration)

Use the button to add NL Radio to Marketplace as an integration. If you use HACS, add the repository manually instead.

1. Open Marketplace (or HACS) and, if needed, add [Quevinsta/home-assistant-nl-radio](https://github.com/Quevinsta/home-assistant-nl-radio) as a custom repository, category **Integration**.
2. Download the latest stable release and restart Home Assistant.
3. Open **Settings > Devices & services > Add integration** and search for **NL Radio**.
4. Choose your favorite stations or select them all at once.

Target HA Core 2025.12.5 or later. Previous synthetic-data smoke tests passed; the maintainer confirmed RC 1 worked in practice; not every hardware combination has been tested. Local branding requires HA 2026.3 or later; Marketplace visibility may depend on its version and catalog status.

<details>
<summary><strong>Manual installation</strong></summary>

1. Back up Home Assistant.
2. Copy the complete `custom_components/nl_radio` folder to `/config/custom_components/nl_radio`.
3. Restart, add **NL Radio** under Devices & services, and choose stations.
4. Check metadata entities and logs.

</details>

## Radio Control Center

Open **NL Radio** using its own sidebar icon after installation and restart. The monochrome icon follows your Home Assistant theme. The compact radio dashboard brings station selection, live track information and playback together. The installed version appears subtly next to the title (below it on narrow screens).

The station picker displays **All stations**. The Control Center remembers the last viewed station per user and browser, including when navigating away or refreshing. A temporarily unavailable station remains selected, and another station is never played in its place. If browser storage is blocked, the selection is retained only for the current loaded session.

The **selected station** stays visible above the station list with its logo and name, regardless of search filters. Click it to locate the highlighted station in the list; filters are cleared only when necessary. On return, the station list scrolls to the saved selection without moving the page or changing playback.

### Group Sonos speakers

Open the **Sonos** tab to join or unjoin speakers from a group leader. By default the leader follows the selected media player (or its current group leader). Choose another leader if desired. See which speakers are already grouped or belong to another group, then use **Join**, **Unjoin** or **Move**. This does not change the selected station or playback player or issue a new playback command.

Grouping uses the existing Home Assistant Sonos integration or compatible Music Assistant players identified as Sonos hardware in the HA device registry. Without recognized Sonos speakers the tab is hidden. The integrations remain separate: when playing through Music Assistant, preferably select its group leader. Live group membership comes from Home Assistant; actions are disabled if group state or action support is missing. A speaker leading another group cannot be moved directly. The tab appears automatically when compatible players are available and can be hidden in Layout.

### Choose your speakers

Open **Settings → Devices & services → NL Radio → Configure → Visible media players**. Select the speakers or other players to display; leave empty to display all players. The filter applies to Control Center, mini player, Sonos grouping and dashboard cards. Existing automations, playback services and listening statistics are unaffected. Include the leader of an existing Sonos group if you want to control that group.

### Custom stations, mini player and preferences

- The selected station is pinned above the list and clearly marked. Click it to reveal it even when filters exclude it.
- Add up to 30 custom direct audio streams from the integration options: one line per station, e.g. `My radio | https://example.org/radio.mp3`. Delete a line to remove a station from the configuration and its obsolete entity and device registrations after a successful reload. Check any automations that refer to the removed station. Leave the field empty if you do not want custom stations. Do not include passwords, tokens or secrets; stream URLs are visible in HA. Custom stations work with playback, Media Browser, recognition and AWTRIX. They have no built-in provider metadata or schedule, but recognized Music Assistant track text can be displayed.
- The **Mini player** shows the station, track and playback controls while preserving the original layout.
- Enable preference sync in **Settings → Appearance** to share favorites, saved tracks, colors and layout through your personal Home Assistant account when opening the panel in another browser. Station/player selection remains local; local preferences remain available when sync fails.
- **Listening statistics** offers today, last 7/30/365 days, all time, rankings, up to 100 recent listening sessions and CSV exports. Existing lifetime totals are retained; period and session records start with beta 25. Days use Dutch local time; independent queues add together and a shared MA queue counts once.

### Customize appearance

In **Settings → Appearance**, choose **Day**, **Night** or **Follow system** (the active Home Assistant light/dark mode, falling back to the device preference). Choose a background tint and two accent colors. The Control Center derives legible colors for the selected mode and applies them in fullscreen too. Preferences are saved per user and browser by default; optional account synchronization is available. **Reset default colors** restores the palette without changing the mode or layout. The separate **Layout** tab retains the existing controls; standalone dashboard cards continue to use the HA theme.

| Live & playback | Programmes & music |
|---|---|
| **Station picker** — search, groups and favorites | **Programme guide** — current/next show, presenter and available days |
| **Now playing** — artist, title and album cover | **History** — recently played tracks |
| **Playback controls** — select your player, play, pause or stop | **Favorite tracks** — save the songs you love |
| **Layout & fullscreen** — customize the view | **Statistics & source status** — listening time, sessions and availability |


<details>
<summary><strong>Earlier Control Center improvements (beta 12–17)</strong></summary>

> **Beta 17:** Mediahuis artwork is independently matched by artist and title. The station logo is used when no reliable match is found; a stale native image cannot be displayed for a new track.

> **Beta 16:** one AWTRIX automation automatically follows a selected Music Assistant or direct radio player. Main stations appear first within each family, followed by themed channels; NPO stations follow their logical channel order.

> **Beta 15:** a new Control Center module path and version-specific element avoid stale cached frontend code; fullscreen exit and artwork framing have been revised. The AWTRIX blueprint supports both NG and 3.

> **Beta 14:** refreshed NL emblem, [verified artwork for all 94 stations](docs/LOGOS.md), high-resolution Mediahuis artwork, corrected native fullscreen exit and Amsterdam calendar dates for Mediahuis programme guides.

> **Beta 13:** stable primary cards and a distinct deep-blue NL Radio studio palette with Dutch tricolor accents, even under a pure-black Home Assistant theme. Standalone dashboard cards remain theme-native.

**Visual redesign**

- Original Dutch-flag NL monogram with a radio signal for HACS and the Control Center; refresh the browser after updating if the previous logo is cached.
- Compact player and now-playing tiles, side by side on wider screens; independently scrollable station list and one secondary information tab at a time (programme guide, history, favorite tracks, statistics and source status).
- The mobile station picker opens from the header and closes after selection. Fullscreen and all existing standalone cards remain available.
- Listening totals, recognized stations and session counts with per-station relative bars. Existing statistics, favorites and chosen station/player are retained. The old default layout migrates to the compact layout; custom primary-card widths remain available in Layout settings.

</details>

<details>
<summary><strong>Playback, personalization and compatibility</strong></summary>

Open NL Radio in the sidebar after restarting Home Assistant. Search grouped stations, save favorites, show native album-cover image entities, today's available programme schedule and track history; control playback, pause/resume, stop, mute and volume on existing compatible media players. Favorites and last selection are stored per user in the browser. Hide/show the sidebar panel through integration options. Legacy album-art URL sensors remain compatible. Website icons and broadcaster logos are used for station tiles; several theme channels share their family logo. Thirteen regional stations support direct playback; beta 11 adds verified metadata and programme guides where available.

</details>

<details>
<summary><strong>More features: sleep timer, statistics, favorites and diagnostics</strong></summary>

- Layout settings let you hide, reorder and resize sections (compact/wide); restore defaults or enter fullscreen. Preferences and saved tracks (up to 200) are browser-local by default; optional account synchronization is available.
- The guide selects any available day for the chosen station (up to seven days; Qmusic/JOE request seven days, other sources may offer less). Unknown slots are not invented.
- Station-logo `image.*` entities use broadcaster icons or a generic NL Radio fallback. Failed native album artwork is temporarily rejected and a verified fallback is attempted.
- Local listening statistics count actual time for recognized direct streams and, from beta 11, Music Assistant radio URIs with a recognizable station name. Beta 17 also recognizes current and historical names for Veronica 80s, including Radio Veronica De Beste 80s, and explicit Music Assistant radio URLs and channel names. A shared Music Assistant queue counts once; independent queues and players are added together. Identifiable mirrors on the same device or group playing the same station are deduplicated. Paused and unrecognized sources are excluded. Listening data begins at installation and is aggregate, not a measure of an individual listener. Existing Music Assistant history is not imported.
- Server-side sleep timer: 1–180 minutes, requires a playing media player with a media-content ID, cancels if the source changes or playback stops. Reloading/restarting the integration cancels timers; no persistent timer restoration.
- Source status in Control Center and HA integration diagnostics; no personal player IDs in diagnostics.

</details>

### Performance and source status

Use **Settings → Devices & services → NL Radio → Configure** to select a 30, 45 or 60-second metadata refresh interval (30 remains the default). A 60-second interval halves scheduled metadata rounds, not all other requests. At most 12 music metadata requests run concurrently; repeated brand outages trigger bounded retry backoff. Programme guides retain their own interval. Up to 1024 verified artwork links are retained for up to 24 hours, including across restart; no cover image files are stored on disk. Album and station images share a 16 MiB memory cache and four parallel downloads. **Source status** shows the cover source or search state for current tracks. Outside Mediahuis, missing artwork without an ISRC can use Deezer as a fallback after MusicBrainz.

## Stations (95)

95 national, digital and regional stations, covering all Dutch provinces. Expand one of the fourteen initially collapsed radio families labeled with their station brands and check the stations you want, or turn on **Add all radio stations** to select all at once; the five Veronica channels are selected by default. Change selection using **Settings > Devices & services > NL Radio > Reconfigure**.

See the [complete station selection](README.md#zenders-95) in the Dutch README.

<details>
<summary><strong>Radio families</strong></summary>

| Radio family | Stations |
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
| Regional (14) | Omroep Brabant Radio, Radio M Utrecht, Omroep Flevoland Radio, L1 Radio, Omroep Zeeland Radio, Omrop Fryslân Radio, Radio Drenthe, Radio Gelderland, Radio Noord, NH Radio, Radio Rijnmond, Radio West, Radio Oost, Joy Radio |

</details>

<details>
<summary><strong>Regional data (beta 11)</strong></summary>

- Music: Omroep Brabant, Zeeland, Fryslân, Gelderland, Rijnmond and Joy Radio expose artist/title in their own ICY audio streams. Cover lookup and local history are available. `observed_at` records detection time, not broadcast start; duration and exact start remain unknown. Only selected ICY stations are sampled every 60 seconds, reading at most two bounded audio blocks; audio is not stored or relayed. This adds network traffic. Identical consecutive labels are conservatively deduplicated.
- Programme guide: those five plus Radio M Utrecht, L1, Drenthe, Noord, West and Oost (eleven in total). Official regional guides do not expose reliable structured presenter names, so they remain unknown. Brabant guide derives end from the next listed start and omits the final slot without a confirmed end.
- NH Radio and Omroep Flevoland remain stream-only; six other regional stations have programme but no verified music metadata.

</details>

## Dashboard card

**New in beta 23:** filter stations by brand, combine with search and favorites, and see the result count. When the selected player is recognized as playing a supported radio station, **Show playing station** opens its details without changing playback. Narrow layouts use horizontally scrolling detail tabs and a collapsible sleep timer showing the active end time.

After updating and restarting Home Assistant, refresh the browser, edit a dashboard and add the **NL Radio** custom card. It shows active stations grouped by brand, current artist/title and available artwork, a media player selector, play/stop and a recent playlist. Its visual editor supports a title, default station, default player and 0–25 recent tracks. Runtime selections do not change saved defaults. Stop stops the selected player regardless of its current source.

```yaml
type: custom:nl-radio-card
title: NL Radio
station: joe
media_player: media_player.living_room
history_limit: 5
compact: true
show_artwork: true
show_programme: true
show_controls: true
```

Station and player are optional; the station ID comes from the `station_key` attribute. With no default station, the first available station is selected; with no default player, choose one on the card. Set `history_limit: 0` to hide the history. No extra entities or polling are introduced. If automatic loading does not work after refreshing, add `/nl_radio/nl-radio-card.js?v=1.0.0` as a JavaScript module in Dashboard Resources.

<details>
<summary><strong>Standalone dashboard cards (10)</strong></summary>

Choose from the card picker or use one of the following YAML card types:

| Card | Type |
|---|---|
| Now playing | `custom:nl-radio-now-card` |
| Album cover | `custom:nl-radio-cover-card` |
| Programme & presenter | `custom:nl-radio-programme-card` |
| Station picker | `custom:nl-radio-stations-card` |
| Programme guide | `custom:nl-radio-schedule-card` |
| Recently played | `custom:nl-radio-history-card` |
| Favorite tracks | `custom:nl-radio-favorites-card` |
| Playback controls | `custom:nl-radio-playback-card` |
| Listening statistics | `custom:nl-radio-statistics-card` |
| Source status | `custom:nl-radio-status-card` |

The visual editor supports compact layout and optional artwork, programme and playback controls on the original card. Standalone cards have a visual editor for applicable station/player selections. Optional YAML `station` and `media_player` pin selections; otherwise cards follow the last browser selection. The original card stays compatible. If automatic loading fails, use `/nl_radio/nl-radio-panel-v28.js?v=1.0.0` as a JavaScript resource.

**Quick station switching on your dashboard (v1.1.4)**

Add the **NL Radio – Playback controls** card in the dashboard editor. Leave the fixed station empty to show the station picker, search and favorite shortcuts. Use the star to manage shared NL Radio favorites. Enable the optional settings in the visual editor or use:

```yaml
type: custom:nl-radio-playback-card
play_on_select: true
follow_playing: true
multiple_players: true
```

All three options default to off. Instant playback runs only on explicit station selection; following displays the recognized station on the primary player without starting audio. Multiple players requires leaving fixed `media_player` empty. Selection and favorites are shared with the Control Center in the same browser. A fixed `station` retains the previous card behavior.

</details>

## Playback and Media Browser

Open **Media > NL Radio** and browse your configured stations by radio family. Players that support direct MP3 streams can play them without an additional server. In scripts and automations, the `nl_radio.play_station` action accepts a selected `station` (e.g. `joe`) and a `media_player` entity. Standard media-source IDs such as `media-source://nl_radio/station/joe` work with players that support that API. The action and Media Browser have synthetic tests; physical Sonos and Music Assistant playback still need verification.

## Blueprints

**Beta 24:** the AWTRIX Now Playing blueprint offers an opt-in Music Assistant track fallback when the broadcaster feed has no current track. Broadcaster data takes priority; the option defaults to off because player metadata may lag. All long TC002 headings now scroll only if they do not fit.

**New — [NL Radio – AWTRIX Radio / Time](blueprints/automation/quevinsta/nl_radio_awtrix_switch.yaml):** choose the shared listening sensor, a player and your existing radio/time app switches. The blueprint switches the display to radio on recognized playback and back to the clock when it stops, pauses or becomes other media. Unknown sensor/switch state leaves the display unchanged. Optional annual Top 2000 priority leaves both switches untouched from December 24 at 20:00 to January 1 at 00:15 (HA local time); your separate Top 2000 automation remains responsible for that display. It never changes audio playback.

The `nl_radio_playback_changed` event exposes `media_player`, `previous_station`, `station` (station ID or null) and `action` (`started`, `changed`, `stopped`). Pausing counts as stopping and resuming as starting. No event for track or volume changes or initial integration load. Sleep timers now cancel on changes to the active queue or radio station label even if the content URI remains unchanged.


Copy the seven YAML files under `blueprints/automation/quevinsta` into the corresponding config folder. AWTRIX Now Playing requires MQTT/AWTRIX 3/NG; Favorite artist/song uses an action of your choice; Radio alarm requires a player that supports the HTTP stream. New blueprints cover DJ/programme notifications, a multiline favorite track list and NFC shortcuts. AWTRIX supports automatic station following: choose the shared NL Radio listening time sensor and the desired media player (prefer the Music Assistant entity). When playback stops, pauses or is not recognized as a selected radio station, the app is removed. If the station is known but the track is not, LIVE RADIO is shown. For a fixed station, choose its Now Playing sensor and leave the player empty. AWTRIX adds optional case, station name and scrolling speed. On the AWTRIX NG TC002 (52×16), the station name is displayed in the upper 6 pixels and artist/title scroll in the lower 10 pixels, with automatic station-inspired heading colors (e.g. Veronica blue, 100% NL orange, NPO Radio 2 red) and an independent customizable track color (white by default). Disable automatic station colors to set a manual heading color. Themed stations generally inherit their parent brand color. The track font is selectable. An optional short station label prevents clipping; long names starting with Radio drop that prefix automatically except Radio Veronica, which is shown in full and scrolls only if necessary. Disable two rows for smaller NG displays. AWTRIX 3 remains single-row. Select the firmware explicitly: NG uses `<prefix>/cmd/apps/pushed/nl_radio`, while AWTRIX 3 uses `<prefix>/custom/nl_radio`. The real prefix is in the device’s MQTT settings. Re-import the blueprint, overwrite it, reload automations, select the firmware and run with a current track.

<a id="entities-and-blueprints"></a>

## Entities

Native album-cover and station-logo image entities, music metadata, programme information and listening statistics are available directly in Home Assistant.

<details>
<summary><strong>Entities, attributes, polling and playlist history</strong></summary>

Each music station has eleven entities including native images: now playing, artist, title, album art URL, start time, duration, stream URL, current metadata flag, recently played tracks, the native album-cover image and station-logo image. Polling is shared by Mediahuis brand and per selected NPO, Triton or DPG station every 30 seconds by default (configurable to 30, 45 or 60 seconds); provider/brand and individual station failures are isolated, with bounded commercial concurrency. Talk programmes may have no current music metadata; NPO Blend and the Triton metadata feed do not directly expose album art; beta 8 introduces a fallback lookup. 538 Ochtendshow returned an empty playlist during verification; its stream is available. Qmusic Thema is seasonal. The 86 music-metadata stations have eleven base entities each, plus 58 programme/presenter entities for 29 supported stations, eight stations without music metadata with two base entities each, and a shared listening-time sensor (1021 maximum). BNR News has no current track metadata; BNR Business Beats reports titles but not duration, so only last-reported metadata is shown. A stream URL remains available when metadata is unavailable.

The recently played tracks sensor stores up to 25 observed tracks per selected station, newest first. Its state is the count; the `tracks` attribute contains `artist`, `title`, `started_at` (UTC), `duration` (seconds) and optional `album_art`. History starts with beta 6 (no historical backfill), uses no extra network requests and retains data during source outages and restarts. Deselection stops collection but retains previous history; removing the integration entry deletes its history. The track list is excluded from Recorder.

</details>

<details>
<summary><strong>Programmes and presenters</strong></summary>

The main channels of Radio Veronica, 100% NL, SLAM!, Sublime, NPO Radio 1, Radio 2, 3FM, Klassiek, Radio 5, FunX, Radio 538, Radio 10, Radio Noordzee, Qmusic, JOE, KINK, BNR Nieuwsradio and NPO Blend expose scheduled programmes. The programme and DJ/presenter sensors provide start/end times and next programme attributes; the card displays them when available. This is published schedule data, not a guarantee of who's in the studio. The three Talpa schedules do not provide separate presenter fields; beta 9 matches verified scheduled presenters to programme titles where available. Sky Radio, BNR Business Beats and theme stations without a programme source hide the guide tab. BNR uses the independent Oorboekje guide, cached for 12 hours per broadcast day; Blend uses the official weekday guide. Other schedules are fetched independently every five minutes for selected supported channels; status is recalculated every minute. See [programme sources](docs/PROGRAMMES.md).

</details>

<details>
<summary><strong>Talpa presenters</strong></summary>

Beta 9 matches dated schedule titles to verified presenter names for Radio 538, Radio 10 and Radio Noordzee. These are scheduled presenters, not live confirmation. Unknown shows and non-stop broadcasts may return no presenter; substitutions not reflected in the schedule may differ. Sky Radio and non-stop theme channels have no verified presenter schedule.

</details>

<details>
<summary><strong>Album artwork</strong></summary>

Since beta 20, opaque cover URLs from all 25 Mediahuis stations (Radio Veronica, 100% NL, SLAM! and Sublime) are not trusted directly. An independent public Deezer catalog search requires the exact track title and primary artist, then verifies the album artist separately. Since beta 21, Veronica additionally recognizes limited title transcription differences (a leading The, commas and typographic apostrophes), without relaxing artist or album credits. For collaborations the track details must confirm every credited artist. MusicBrainz and Cover Art Archive remain the fallback with an additional album-credit check. The cover may represent another release by the same artist containing that recording, not necessarily the original release. Old unverified Mediahuis covers are removed on history restoration without deleting track entries. Other providers still prefer native art; Talpa uses ISRC-based artwork when available. Only public musical metadata is sent, with no account or API key. Lookups are bounded and cached in memory; they may take one or more refreshes. If no reliable image is found or the catalogs are unavailable, the station logo is used instead of a potentially incorrect cover.

</details>

## Frequently asked questions

**Do I need a separate server or Music Assistant?** No. NL Radio runs within Home Assistant. Music Assistant and Sonos are optional playback integrations.

**Why is an album cover missing?** Some sources do not provide reliable artwork. When a verified cover is unavailable, the station logo is used rather than an incorrect image.

**Why is the programme guide or DJ missing?** The guide is shown only for stations with a supported programme source; a scheduled presenter is shown only when reliably known.

**How do I hide unwanted speakers?** In integration options, select Visible media players. Leave the field empty to show all compatible players.

**How do I update?** Back up Home Assistant, download the new stable release through Marketplace/HACS, restart HA and refresh your browser. Do not remove your existing integration or entities. Re-import changed blueprints separately.

**Why don't all stations show current tracks?** Metadata availability varies by station and programme; a compatible player can still play the direct stream.

## Roadmap and limitations

After v1.0.0, continue compatibility and device testing across Home Assistant installations, browsers, Sonos, Music Assistant and AWTRIX. Wrapped is deferred. Additional providers and programme sources remain possible after source validation. Source links and stream responses were verified on 2026-12-15. Actual playback, notifications and physical AWTRIX still need device tests. Public endpoints are not documented third-party APIs; observe the source providers’ terms. No official station logos, cover artwork or audio files are distributed. See [sources](docs/SOURCES.md) and [testing](docs/TESTING.md).

This independent community project is not affiliated with any radio station or broadcaster.

Since beta 10, all-uppercase song titles from the Radio 538 family are formatted for readability; mixed-case titles and artist names remain unchanged.

Questions or issues? Use [GitHub Issues](https://github.com/Quevinsta/home-assistant-nl-radio/issues).

## Documentation

- [Sources and metadata](docs/SOURCES.md)
- [Programme guides](docs/PROGRAMMES.md)
- [Station logos](docs/LOGOS.md)
- [Migration and compatibility](docs/MIGRATION.md)
- [Testing](docs/TESTING.md)
- [Changelog](CHANGELOG.md)
