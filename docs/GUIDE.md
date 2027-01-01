# Full guide – NL Radio

[Back to README](../README.en.md) · [Nederlandse handleiding](HANDLEIDING.md)

[Installation](#installation) · [Control Center](#radio-control-center) · [Stations](#stations-100) · [Dashboard cards](#dashboard-card) · [Blueprints](#blueprints) · [Entities](#entities) · [FAQ](#frequently-asked-questions) · [Screenshots](#screenshots)

> Independent community project by Quevinsta. Current stable release: [**v1.3.3**](https://github.com/Quevinsta/home-assistant-nl-radio/releases/tag/v1.3.3). Not every hardware combination has been individually tested.

> [!IMPORTANT]
> **Music Assistant is required for full NL Radio functionality, including Spotify.** Install the Music Assistant server and its [Home Assistant integration](https://www.home-assistant.io/integrations/music_assistant/). Radio entities and supported direct radio streams remain available without Music Assistant, but Spotify and Music Assistant-specific controls do not.

| Radio stations | Regional stations | Programme guides | Standalone cards |
| :---: | :---: | :---: | :---: |
| **100** | **18** | **33** | **10** |

## Screenshots

Open any image to view it at full resolution. These screenshots were captured with NL Radio v1.0.0.

<p align="center">
  <a href="screenshots/control-center-dark.webp"><img src="screenshots/control-center-dark.webp" alt="Control Center – dark mode" width="100%"></a>
  <br><strong>Control Center – dark mode</strong>
</p>

| Light mode | Fullscreen |
| :---: | :---: |
| <a href="screenshots/control-center-light.webp"><img src="screenshots/control-center-light.webp" alt="Light mode" width="100%"></a> | <a href="screenshots/fullscreen.webp"><img src="screenshots/fullscreen.webp" alt="Fullscreen" width="100%"></a> |

<details>
<summary><strong>Mobile view &amp; Listening statistics</strong></summary>

<p align="center">
  <a href="screenshots/mobile.webp"><img src="screenshots/mobile.webp" alt="Mobile view" width="300"></a>
  <br><strong>Mobile view</strong>
</p>

<p align="center">
  <a href="screenshots/statistics.webp"><img src="screenshots/statistics.webp" alt="Listening statistics" width="100%"></a>
  <br><strong>Listening statistics</strong>
</p>

</details>

## Features

**Live radio and programme guides**
- 100 national, digital and regional stations across 14 radio families; add up to 30 custom streams.
- Live artist/title, album artwork as native image entities, programme guides and presenters where provided, and recent tracks.
- Direct radio playback through compatible Home Assistant players and Media Browser.

**Personal Control Center**
- Compact desktop and mobile layouts, fullscreen and mini player, day/night/system themes and customizable colors.
- Favorite stations and tracks, one-click presets, recently listened stations and optional automatic station following.
- Ten standalone dashboard cards; configurable visible speakers and Sonos grouping and volume controls when supported.

**Spotify and Multiroom**
- Dedicated Spotify player, library and playlist controls via Music Assistant.
- Central speaker management for both sources with individual volume and supported grouping.

**Automation and statistics**
- Eight blueprints, including AWTRIX 3/NG, notifications, NFC and a radio alarm with optional volume ramp.
- Listening statistics for recognized radio playback including Music Assistant, period totals, session history and CSV export.
- Optional account preference synchronization, JSON preference backup and privacy-friendly diagnostics.

## New in v1.3.3

- Prioritize album artwork for the actively playing station and improve fallback for 100% NL, Radio Veronica and NPO Blend.
- Retry temporary lookup failures sooner while preserving strict artist and title verification.

## New in v1.3.1

- **Station coverage:** logo URLs for Drechtstad FM, 1Achterhoek, Tukker FM, RADIONL and NPO Sterren NL. Dedicated track metadata and cover fallback for the latter three; programme guides for Drechtstad FM, 1Achterhoek, RADIONL (partial) and Sterren NL. Dedicated track feeds for Drechtstad FM and 1Achterhoek and a Tukker FM guide are still unconfirmed.
- **Artist names:** normalize uppercase artist names on all JOE and Qmusic channels, including saved history and player fallback, while leaving song titles unchanged.
- Actual hardware playback remains untested; external artwork URLs may change.

## New in v1.3.0

- **100 radio stations:** Drechtstad FM, 1Achterhoek, Tukker FM, RADIONL and NPO Sterren NL. Select them via **Settings → Devices & services → NL Radio → Reconfigure**. Initially stream-only; see v1.3.1 for expanded support. Live playback on hardware has not been tested.
- **Metadata:** fully uppercase artist names on 538 and Joy Radio are formatted for readability, preserving recognizable stylizations such as ABBA, AC/DC and P!nk. Saved listening history and radio-specific player metadata fallback are also normalized.

## New in v1.2.3

- **Radio information:** displays Radio programme when no current song is available, and News, Advertising or Jingle only when explicitly and currently reported by the broadcaster. A source outage remains distinct. Not every station supplies these event labels.
- **AWTRIX Now Playing:** the same statuses (Dutch display labels) in automatic and fixed-station modes; explicit events take precedence over the optional Music Assistant track fallback. Re-import the updated blueprint after installing v1.2.3.

## New in v1.2.2

- **Volume controls:** prevent brief flicker when using + and − by updating only volume controls instead of the rest of the Control Center.

## New in v1.2.1

- **Volume controls:** choose + and − under **Settings → Appearance → Controls**. The slider remains the default. Large buttons adjust volume by one percentage point (0–100%) in Radio, Spotify, Multiroom, Sonos and the standalone playback widget. The option is saved locally per user and browser.

## New in v1.2.0

- **Spotify:** dedicated player, search, library, playlists, albums, artists and tracks. Open playlists, sort tracks, play in the selected order or shuffle, manage the queue and add tracks to supported playlists.
- **Multiroom:** one overview for Radio and Spotify with separate speaker selections, saved combinations, individual volumes, group controls and supported queue transfers.
- **Control Center:** customizable navigation, initial page, tab order, optional playback bar, keyboard shortcuts and appearance. Holiday themes also apply to Spotify.
- **Usability:** remembers open playlists, sorting and tabs, improves mobile scrolling and queue cancellation. Mouse-wheel volume adjustment is optional and off by default.
- **Automations:** additional playback overview sensors, group actions and a Multiroom radio alarm.
- Existing radio entities, dashboard cards and improvements from v1.1.6 remain available.

[Release notes](https://github.com/Quevinsta/home-assistant-nl-radio/releases/tag/v1.3.3) · [Full changelog](../CHANGELOG.md) · [All releases](https://github.com/Quevinsta/home-assistant-nl-radio/releases)

## Installation

### Requirements

- Home Assistant (target minimum: 2025.12.5).
- **Music Assistant (required for the full experience):** a working server, its Home Assistant integration and at least one compatible media player.
- **Spotify:** connect your Spotify account as a music provider in Music Assistant and verify playback there first. NL Radio does not require a separate Spotify API key.

### Marketplace — recommended

[![Add to Marketplace](https://my.home-assistant.io/badges/marketplace_repository.svg)](https://my.home-assistant.io/redirect/marketplace_repository/?owner=Quevinsta&repository=home-assistant-nl-radio&category=integration)

Use the button to add NL Radio to Marketplace as an integration. If the button does not work, add the repository manually.

1. Open Marketplace and, if needed, add [Quevinsta/home-assistant-nl-radio](https://github.com/Quevinsta/home-assistant-nl-radio) as a custom repository, category **Integration**.
2. Download the latest stable release and restart Home Assistant.
3. Open **Settings > Devices & services > Add integration** and search for **NL Radio**.
4. Choose your favorite stations or select them all at once.

Target HA Core 2025.12.5 or later. Local branding requires HA 2026.3 or later; Marketplace visibility may depend on its version and catalog status.

<details>
<summary><strong>Manual installation</strong></summary>

1. Back up Home Assistant.
2. Download `nl_radio.zip` from the latest release and extract its contents into `/config/custom_components/nl_radio/`. When using the source archive instead, copy the complete `custom_components/nl_radio` folder to that location.
3. Restart, add **NL Radio** under Devices & services, and choose stations.
4. Check metadata entities and logs.

</details>

## Radio Control Center

Open **NL Radio** using its own sidebar icon after installation and restart. The monochrome icon follows your Home Assistant theme. The compact radio dashboard brings station selection, live track information and playback together. The installed version appears subtly next to the title (below it on narrow screens).

The station picker displays **All stations**. The Control Center remembers the last viewed station per user and browser, including when navigating away or refreshing. A temporarily unavailable station remains selected, and another station is never played in its place. If browser storage is blocked, the selection is retained only for the current loaded session.

The **selected station** stays visible above the station list with its logo and name, regardless of search filters. Click it to locate the highlighted station in the list; filters are cleared only when necessary. On return, the station list scrolls to the saved selection without moving the page or changing playback.

On mobile, open **Stations** to search and filter the full list. The picker closes after selecting a station, returning you to the radio overview.

### Group Sonos speakers

Open the **Sonos** tab to join or unjoin speakers from a group leader. By default the leader follows the selected media player (or its current group leader). Choose another leader if desired. See which speakers are already grouped or belong to another group, then use **Join**, **Unjoin** or **Move**. This does not change the selected station or playback player or issue a new playback command.

Grouping uses the existing Home Assistant Sonos integration or compatible Music Assistant players identified as Sonos hardware in the HA device registry. Without recognized Sonos speakers the tab is hidden. The integrations remain separate: when playing through Music Assistant, preferably select its group leader. Live group membership comes from Home Assistant; actions are disabled if group state or action support is missing. A speaker leading another group cannot be moved directly. The tab appears automatically when compatible players are available and can be hidden in Layout.

### Choose your speakers

Open **Settings → Devices & services → NL Radio → Configure → Visible media players**. Select the speakers or other players to display; leave empty to display all players. The filter applies to Control Center, mini player, Sonos grouping and dashboard cards. Existing automations, playback services and listening statistics are unaffected. Include the leader of an existing Sonos group if you want to control that group.

### Custom stations, mini player and preferences

- Add up to 30 custom direct audio streams from the integration options: one line per station, e.g. `My radio | https://example.org/radio.mp3`. Delete a line to remove a station from the configuration and its obsolete entity and device registrations after a successful reload. Check any automations that refer to the removed station. Leave the field empty if you do not want custom stations. Do not include passwords, tokens or secrets; stream URLs are visible in HA. Custom stations work with playback, Media Browser, recognition and AWTRIX. They have no built-in provider metadata or schedule, but recognized Music Assistant track text can be displayed.
- The **Mini player** shows the station, track and playback controls while preserving the original layout.
- Enable preference sync in **Settings → Appearance** to share favorites, saved tracks, colors and layout through your personal Home Assistant account when opening the panel in another browser. Station/player selection remains local; local preferences remain available when sync fails.
- **Listening statistics** offers today, last 7/30/365 days, all time, rankings, up to 100 recent listening sessions and CSV exports. Existing lifetime totals are retained; period and session records are available from the update that introduced them. Days use Dutch local time; independent queues add together and a shared MA queue counts once.

### Customize appearance

In **Settings → Appearance**, choose **Day**, **Night** or **Follow system** (the active Home Assistant light/dark mode, falling back to the device preference). Choose a background tint and two accent colors. The Control Center derives legible colors for the selected mode and applies them in fullscreen too. Preferences are saved per user and browser by default; optional account synchronization is available. **Reset default colors** restores the palette without changing the mode or layout. The separate **Layout** tab retains the existing controls; standalone dashboard cards continue to use the HA theme.

| Live & playback | Programmes & music |
|---|---|
| **Station picker** — search, groups and favorites | **Programme guide** — current/next show, presenter and available days |
| **Now playing** — artist, title and album cover | **History** — recently played tracks |
| **Playback controls** — select your player, play, pause or stop | **Favorite tracks** — save the songs you love |
| **Layout & fullscreen** — customize the view | **Statistics & source status** — listening time, sessions and availability |

### Multiroom

Open **Multiroom** between Radio and Spotify. Choose the source and speakers you want to use. Destinations are remembered separately for each source and used by its playback controls. Changing selections does not start playback.

- See current playback per speaker, change individual volumes and control speakers separately.
- Save speaker combinations or control multiple speakers together. Advanced grouping options are expandable.
- Automatic grouping for radio is optional and limited to known compatible groups. Separate streams are not guaranteed to synchronize; use a supported group for synchronized audio. The sleep timer and automatic following use the primary player.
- Change destinations or transfer a Music Assistant queue where supported. Group actions may affect existing playback.

### Spotify through Music Assistant

**Music Assistant is required for Spotify.** The Spotify page appears when Music Assistant search and playback actions and a suitable player are available. If playback fails, first check your Spotify connection in Music Assistant.

- My Library is the default view. Spotify playlists are filtered by default; showing all Music Assistant playlists is optional.
- Open playlists by clicking artwork, pin or reorder favorites, sort tracks and play them in the selected order or shuffle. The original playlist remains intact. Sorting by date added requires source-provided dates.
- Search for music, add tracks to supported editable playlists and create playlists where the provider allows it. Queue and playlist changes require appropriate Music Assistant support and administrator access.
- Use the dedicated player, fullscreen, repeat, shuffle and queue controls. Customize appearance independently of radio, including optional artwork accents. The last selected page, library view and sorting are remembered locally.

### Holiday themes

under **Settings → Appearance**, choose Automatic to follow the calendar, or choose a manual Christmas, New Year's Eve or New Year theme; animation has a separate toggle. Themes apply December 24–26, December 31 and January 1 (Amsterdam time), including fullscreen and mini player. They temporarily override colors without erasing preferences; day/night mode and reduced-motion preferences remain respected. Dashboard cards retain the HA theme.

### Quick selection and radio preferences

- Open **Quick selection** in the station list for recent recognized radio stations, suggestions from listened-to radio families and up to 30 one-click station/player presets. Save presets under **Settings → Radio**; unavailable or excluded targets are blocked.
- A live indicator distinguishes the selected player's recognized station. Optional **Follow playing radio station** changes the view without playback commands; manual browsing stays until the next playback change.
- Reorder favorites, optionally use station-inspired accent colors (your saved colors are retained), and independently adjust supported visible Sonos speakers in the Sonos tab.
- Export/import versioned personal-preferences JSON via **Settings → Radio**. The backup includes presets and their speaker entity IDs, favorites, colors and layout, but not credentials, stream URLs or listening history. Apply the validated import explicitly; current player/station and integration configuration remain intact. Presets and following are browser-local; favorite order and station colors may sync.

<details>
<summary><strong>More features: sleep timer, statistics, favorites and diagnostics</strong></summary>

- Layout settings let you hide, reorder and resize sections (compact/wide); restore defaults or enter fullscreen. Preferences and saved tracks (up to 200) are browser-local by default; optional account synchronization is available.
- The guide selects any available day for the chosen station (up to seven days; Qmusic/JOE request seven days, other sources may offer less). Unknown slots are not invented.
- Station-logo `image.*` entities use broadcaster icons or a generic NL Radio fallback. Failed native album artwork is temporarily rejected and a verified fallback is attempted.
- Local listening statistics count actual time for recognized direct streams and, Music Assistant radio URIs with a recognizable station name. It also recognizes current and historical names for Veronica 80s, including Radio Veronica De Beste 80s, and explicit Music Assistant radio URLs and channel names. A shared Music Assistant queue counts once; independent queues and players are added together. Identifiable mirrors on the same device or group playing the same station are deduplicated. Paused and unrecognized sources are excluded. Listening data begins at installation and is aggregate, not a measure of an individual listener. Existing Music Assistant history is not imported.
- Server-side sleep timer: 1–180 minutes, requires a playing media player with a media-content ID, cancels if the source changes or playback stops. Reloading/restarting the integration cancels timers; no persistent timer restoration.
- Source status in Control Center and HA integration diagnostics; no personal player IDs in diagnostics.

</details>

### Performance and source status

Use **Settings → Devices & services → NL Radio → Configure** to select a 30, 45 or 60-second metadata refresh interval (30 remains the default). A 60-second interval halves scheduled metadata rounds, not all other requests. At most 12 music metadata requests run concurrently; repeated brand outages trigger bounded retry backoff. Programme guides retain their own interval. Up to 1024 verified artwork links are retained for up to 24 hours, including across restart; no cover image files are stored on disk. Album and station images share a 16 MiB memory cache and four parallel downloads. **Source status** shows the cover source or search state for current tracks. For missing artwork without an ISRC (including NPO Blend), Deezer is searched first, followed by MusicBrainz/Cover Art Archive. Currently playing stations receive priority in the background queue. Temporary lookup failures become eligible for retry after 30 seconds; provider rate limits still apply.

## Stations (100)

100 national, digital and regional stations, covering all Dutch provinces. Expand one of the fourteen initially collapsed radio families labeled with their station brands and check the stations you want, or turn on **Add all radio stations** to select all at once; the five Veronica channels are selected by default. Change selection using **Settings > Devices & services > NL Radio > Reconfigure**.

See the [complete station selection](HANDLEIDING.md#zenders-100) in the Dutch guide.

<details>
<summary><strong>Radio families</strong></summary>

| Radio family | Stations |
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
| Regional (18) | Omroep Brabant Radio, Radio M Utrecht, Omroep Flevoland Radio, L1 Radio, Omroep Zeeland Radio, Omrop Fryslân Radio, Radio Drenthe, Radio Gelderland, Radio Noord, NH Radio, Radio Rijnmond, Radio West, Radio Oost, Joy Radio, Drechtstad FM, 1Achterhoek, Tukker FM, RADIONL |

</details>

<details>
<summary><strong>Regional data</strong></summary>

- Music: Omroep Brabant, Zeeland, Fryslân, Gelderland, Rijnmond and Joy Radio expose artist/title in their own ICY audio streams. Cover lookup and local history are available. `observed_at` records detection time, not broadcast start; duration and exact start remain unknown. Only selected ICY stations are sampled every 60 seconds, reading at most two bounded audio blocks; audio is not stored or relayed. This adds network traffic. Identical consecutive labels are conservatively deduplicated.
- Programme guide: those five plus Radio M Utrecht, L1, Drenthe, Noord, West and Oost (eleven in total). Official regional guides do not expose reliable structured presenter names, so they remain unknown. Brabant guide derives end from the next listed start and omits the final slot without a confirmed end.
- Tukker FM and RADIONL now expose live web-card track metadata (observation time rather than precise start/duration). Drechtstad FM, 1Achterhoek and RADIONL have programme sources; RADIONL only publishes a subset of daily slots. NH Radio and Omroep Flevoland remain stream-only without programme guides.

</details>

## Dashboard card

filter stations by brand, combine with search and favorites, and see the result count. When the selected player is recognized as playing a supported radio station, **Show playing station** opens its details without changing playback. Narrow layouts use horizontally scrolling detail tabs and a collapsible sleep timer showing the active end time.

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

The visual editor supports compact layout and optional artwork, programme and playback controls on the original card. Standalone cards have a visual editor for applicable station/player selections. Optional YAML `station` and `media_player` pin selections; otherwise cards follow the last browser selection. The original card stays compatible. If automatic loading fails, use `/nl_radio/nl-radio-panel-v120.js?v=1.2.0` as a JavaScript resource.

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

For multi-speaker automations, `nl_radio.play_station_group` and `nl_radio.stop_group` are also available.

Open **Media > NL Radio** and browse your configured stations by radio family. Players that support direct MP3 streams can play them without an additional server. In scripts and automations, the `nl_radio.play_station` action accepts a selected `station` (e.g. `joe`) and a `media_player` entity. Standard media-source IDs such as `media-source://nl_radio/station/joe` work with players that support that API. The action and Media Browser have synthetic tests; physical Sonos and Music Assistant playback still need verification.

## Blueprints

**[NL Radio – Multiroom radio alarm](../blueprints/automation/quevinsta/nl_radio_multiroom_alarm.yaml)** — start radio on selected speakers using group playback.

the AWTRIX Now Playing blueprint offers an opt-in Music Assistant track fallback when the broadcaster feed has no current track. Broadcaster data takes priority; the option defaults to off because player metadata may lag. All long TC002 headings now scroll only if they do not fit.

**New — [NL Radio – AWTRIX Radio / Time](../blueprints/automation/quevinsta/nl_radio_awtrix_switch.yaml):** choose the shared listening sensor, a player and your existing radio/time app switches. The blueprint switches the display to radio on recognized playback and back to the clock when it stops, pauses or becomes other media. Unknown sensor/switch state leaves the display unchanged. Optional annual Top 2000 priority leaves both switches untouched from December 24 at 20:00 to January 1 at 00:15 (HA local time); your separate Top 2000 automation remains responsible for that display. It never changes audio playback.

The `nl_radio_playback_changed` event exposes `media_player`, `previous_station`, `station` (station ID or null) and `action` (`started`, `changed`, `stopped`). Pausing counts as stopping and resuming as starting. No event for track or volume changes or initial integration load. Sleep timers now cancel on changes to the active queue or radio station label even if the content URI remains unchanged.

Copy the eight YAML files under `blueprints/automation/quevinsta` into the corresponding config folder. AWTRIX Now Playing requires MQTT/AWTRIX 3/NG; Favorite artist/song uses an action of your choice; Radio alarm requires a player that supports the HTTP stream. New blueprints cover DJ/programme notifications, a multiline favorite track list and NFC shortcuts. AWTRIX supports automatic station following: choose the shared NL Radio listening time sensor and the desired media player (prefer the Music Assistant entity). When playback stops, pauses or is not recognized as a selected radio station, the app is removed. A healthy source without a current song displays RADIOPROGRAMMA; explicit news, advertising or jingles have separate labels. A recognized station with an unavailable source displays BRON NIET BESCHIKBAAR; stream-only stations still show LIVE RADIO. For a fixed station, choose its Now Playing sensor and leave the player empty. AWTRIX adds optional case, station name and scrolling speed. On the AWTRIX NG TC002 (52×16), the station name is displayed in the upper 6 pixels and artist/title scroll in the lower 10 pixels, with automatic station-inspired heading colors (e.g. Veronica blue, 100% NL orange, NPO Radio 2 red) and an independent customizable track color (white by default). Disable automatic station colors to set a manual heading color. Themed stations generally inherit their parent brand color. The track font is selectable. An optional short station label prevents clipping; long names starting with Radio drop that prefix automatically except Radio Veronica, which is shown in full and scrolls only if necessary. Disable two rows for smaller NG displays. AWTRIX 3 remains single-row. Select the firmware explicitly: NG uses `<prefix>/cmd/apps/pushed/nl_radio`, while AWTRIX 3 uses `<prefix>/custom/nl_radio`. The real prefix is in the device’s MQTT settings. Re-import the blueprint, overwrite it, reload automations, select the firmware and run with a current track.

<a id="entities-and-blueprints"></a>

## Entities

Native album-cover and station-logo image entities, music metadata, programme information and listening statistics are available directly in Home Assistant.

<details>
<summary><strong>Entities, attributes, polling and playlist history</strong></summary>

Each music station has eleven entities including native images: now playing, artist, title, album art URL, start time, duration, stream URL, current metadata flag, recently played tracks, the native album-cover image and station-logo image. Polling is shared by Mediahuis brand and per selected NPO, Triton or DPG station every 30 seconds by default (configurable to 30, 45 or 60 seconds); provider/brand and individual station failures are isolated, with bounded commercial concurrency. Talk programmes may have no current music metadata; NPO Blend and the Triton metadata feed do not directly expose album art; a fallback lookup is available. 538 Ochtendshow returned an empty playlist during verification; its stream is available. Qmusic Thema is seasonal. The 90 metadata-capable stations have eleven base entities each, plus 66 programme/presenter entities for 33 supported stations, 10 stream-only stations with two base entities each, and a shared listening-time sensor. Additional playback overview sensors expose the active player count, source and confirmed Spotify playlist when known. BNR News has no current track metadata; BNR Business Beats reports titles but not duration, so only last-reported metadata is shown. A stream URL remains available when metadata is unavailable.

The recently played tracks sensor stores up to 25 observed tracks per selected station, newest first. Its state is the count; the `tracks` attribute contains `artist`, `title`, `started_at` (UTC), `duration` (seconds) and optional `album_art`. History starts when the feature is installed (no historical backfill), uses no extra network requests and retains data during source outages and restarts. Deselection stops collection but retains previous history; removing the integration entry deletes its history. The track list is excluded from Recorder.

</details>

<details>
<summary><strong>Programmes and presenters</strong></summary>

The main channels of Radio Veronica, 100% NL, SLAM!, Sublime, NPO Radio 1, Radio 2, 3FM, Klassiek, Radio 5, FunX, Radio 538, Radio 10, Radio Noordzee, Qmusic, JOE, KINK, BNR Nieuwsradio and NPO Blend expose scheduled programmes. The programme and DJ/presenter sensors provide start/end times and next programme attributes; the card displays them when available. This is published schedule data, not a guarantee of who's in the studio. The three Talpa schedules do not provide separate presenter fields; the integration matches verified scheduled presenters to programme titles where available. Sky Radio, BNR Business Beats and theme stations without a programme source hide the guide tab. BNR uses the independent Oorboekje guide, cached for 12 hours per broadcast day; Blend uses the official weekday guide. Other schedules are fetched independently every five minutes for selected supported channels; status is recalculated every minute. See [programme sources](PROGRAMMES.md).

</details>

<details>
<summary><strong>Album artwork</strong></summary>

Opaque cover URLs from all 25 Mediahuis stations (Radio Veronica, 100% NL, SLAM! and Sublime) are not trusted directly. An independent public Deezer catalog search requires the exact track title and primary artist, then verifies the album artist separately. Veronica additionally recognizes limited title transcription differences (a leading The, commas and typographic apostrophes), without relaxing artist or album credits. For collaborations the track details must confirm every credited artist. MusicBrainz and Cover Art Archive remain the fallback with an additional album-credit check. The cover may represent another release by the same artist containing that recording, not necessarily the original release. Old unverified Mediahuis covers are removed on history restoration without deleting track entries. Other providers still prefer native art; Talpa uses ISRC-based artwork when available. Only public musical metadata is sent, with no account or API key. Lookups are bounded and cached in memory; they may take one or more refreshes. If no reliable image is found or the catalogs are unavailable, the station logo is used instead of a potentially incorrect cover.

</details>

## Frequently asked questions

**Do I need Music Assistant?** Yes, Music Assistant is required for full functionality and Spotify. Radio entities and direct streams to compatible players also work without Music Assistant.

**Why is an album cover missing?** Some sources do not provide reliable artwork. When a verified cover is unavailable, the station logo is used rather than an incorrect image.

**Why is the programme guide or DJ missing?** The guide is shown only for stations with a supported programme source; a scheduled presenter is shown only when reliably known.

**How do I hide unwanted speakers?** In integration options, select Visible media players. Leave the field empty to show all compatible players.

**How do I update?** Back up Home Assistant, download the new stable release through Marketplace, restart HA and refresh your browser. Do not remove your existing integration or entities. Re-import changed blueprints separately.

**Why don't all stations show current tracks?** Metadata availability varies by station and programme; a compatible player can still play the direct stream.

## Roadmap and limitations

After v1.0.0, continue compatibility and device testing across Home Assistant installations, browsers, Sonos, Music Assistant and AWTRIX. Wrapped is deferred. Additional providers and programme sources remain possible after source validation. Source links and stream responses were verified on 2026-12-15. Actual playback, notifications and physical AWTRIX still need device tests. Public endpoints are not documented third-party APIs; observe the source providers’ terms. No official station logos, cover artwork or audio files are distributed. See [sources](SOURCES.md) and [testing](TESTING.md).

This independent community project is not affiliated with any radio station or broadcaster.

All-uppercase song titles and artist names from the Radio 538 family and Joy Radio are formatted for readability. Only artist names are normalized for JOE and Qmusic. Existing mixed case and recognized artist stylizations are preserved; formatting is best effort when the source provides uppercase only.

Questions or issues? Use [GitHub Issues](https://github.com/Quevinsta/home-assistant-nl-radio/issues).

## Documentation

- [Sources and metadata](SOURCES.md)
- [Programme guides](PROGRAMMES.md)
- [Station logos](LOGOS.md)
- [Migration and compatibility](MIGRATION.md)
- [Testing](TESTING.md)
- [Changelog](../CHANGELOG.md)

## Download statistics

The download badge counts GitHub release assets, including updates and repeated downloads, not unique installations. The [download statistics workflow](https://github.com/Quevinsta/home-assistant-nl-radio/actions/workflows/download-stats.yml) tracks `nl_radio.zip` downloads per version from v1.1.1 onward. NL Radio does not collect or transmit its own telemetry.
