# NL Radio for Home Assistant

![HA NL Radio](custom_components/nl_radio/brand/logo.png)

[Nederlands](README.md) · v0.1.0-beta.12 — beta.

Since beta 10, all-uppercase song titles from the Radio 538 family are formatted for readability; mixed-case titles and artist names remain unchanged.

Independent integration by Quevinsta for Home Assistant. No separate server, account or API key. Supports 94 stations from Radio Veronica (5), 100% NL (5), SLAM! (10), NPO (7), Radio 538 (12), Radio 10 (8), Sky Radio (10) Qmusic (10), JOE (2), KINK (4), Sublime (5), Radio Noordzee (1) BNR (2) and thirteen regional stations covering all provinces. See the [Dutch station table](README.md#zenders-94) for the full selection. Expand one of the fourteen initially collapsed radio families labeled with their station brands and check the stations you want, or turn on **Add all radio stations** to select all at once; the five Veronica channels are selected by default. Change selection using **Settings > Devices & services > NL Radio > Reconfigure**.

## Installation

1. Back up Home Assistant.
2. Copy the complete `custom_components/nl_radio` folder to `/config/custom_components/nl_radio`.
3. Restart, add **NL Radio** under Devices & services, and choose stations.
4. Check metadata entities and logs.

Target HA Core 2025.12.5 or later; synthetic-data smoke test passed. HA OS hardware testing is pending. For HACS, add `https://github.com/Quevinsta/home-assistant-nl-radio` as a custom Integration repository, enable prereleases if necessary, download the latest published beta and restart Home Assistant.

## Playback and Media Browser

Open **Media > NL Radio** and browse your configured stations by radio family. Players that support direct MP3 streams can play them without an additional server. In scripts and automations, the `nl_radio.play_station` action accepts a selected `station` (e.g. `joe`) and a `media_player` entity. Standard media-source IDs such as `media-source://nl_radio/station/joe` work with players that support that API. The action and Media Browser have synthetic tests; physical Sonos and Music Assistant playback still need verification.

## Dashboard card

After updating and restarting Home Assistant, refresh the browser, edit a dashboard and add the **NL Radio** custom card. It shows active stations grouped by brand, current artist/title and available artwork, a media player selector, play/stop and a recent playlist. Its visual editor supports a title, default station, default player and 0–25 recent tracks. Runtime selections do not change saved defaults. Stop stops the selected player regardless of its current source.

```yaml
type: custom:nl-radio-card
title: NL Radio
station: joe
media_player: media_player.living_room
history_limit: 5
```

Station and player are optional; the station ID comes from the `station_key` attribute. With no default station, the first available station is selected; with no default player, choose one on the card. Set `history_limit: 0` to hide the history. No extra entities or polling are introduced. If automatic loading does not work after refreshing, add `/nl_radio/nl-radio-card.js?v=0.1.0-beta.12` as a JavaScript module in Dashboard Resources.

## Entities and blueprints

Each music station has eleven entities including native images: now playing, artist, title, album art URL, start time, duration, stream URL, current metadata flag, recently played tracks the native album-cover image and station-logo image. Polling is shared by Mediahuis brand and per selected NPO, Triton or DPG station every 30 seconds; provider/brand and individual station failures are isolated, with bounded commercial concurrency. Talk programmes may have no current music metadata; NPO Blend and the Triton metadata feed do not directly expose album art; beta 8 introduces a fallback lookup. 538 Ochtendshow returned an empty playlist during verification; its stream is available. Qmusic Thema is seasonal. The 86 music-metadata stations have eleven base entities each, plus 54 programme/presenter entities for 27 supported stations, eight stations without music metadata with two base entities each, and a shared listening-time sensor (1017 maximum). BNR News has no current track metadata; BNR Business Beats reports titles but not duration, so only last-reported metadata is shown. A stream URL remains available when metadata is unavailable.

The recently played tracks sensor stores up to 25 observed tracks per selected station, newest first. Its state is the count; the `tracks` attribute contains `artist`, `title`, `started_at` (UTC), `duration` (seconds) and optional `album_art`. History starts with beta 6 (no historical backfill), uses no extra network requests and retains data during source outages and restarts. Deselection stops collection but retains previous history; removing the integration entry deletes its history. The track list is excluded from Recorder.

Copy the six YAML files under `blueprints/automation/quevinsta` into the corresponding config folder. AWTRIX Now Playing requires MQTT/AWTRIX 3/NG; Favorite artist/song uses an action of your choice; Radio alarm requires a player that supports the HTTP stream. New blueprints cover DJ/programme notifications, a multiline favorite track list and NFC shortcuts. AWTRIX adds optional case, station name and scrolling speed.

## Programmes and presenters

The main channels of Radio Veronica, 100% NL, SLAM!, Sublime, NPO Radio 1, Radio 2, 3FM, Klassiek, Radio 5, FunX, Radio 538, Radio 10, Radio Noordzee, Qmusic, JOE and KINK expose current scheduled programmes. The programme and DJ/presenter sensors provide start/end times and next programme attributes; the card displays them when available. This is published schedule data, not a guarantee of who's in the studio. The three Talpa schedules do not provide separate presenter fields; beta 9 matches verified scheduled presenters to programme titles where available. Sky Radio, BNR, NPO Blend and other theme stations do not have a supported programme source yet. Schedules are fetched independently every five minutes for selected supported channels; status is recalculated every minute. See [programme sources](docs/PROGRAMMES.md).

## Roadmap and limitations

More providers, additional programme sources and additional cards are planned. Source links and stream responses were verified on 2026-12-15. Actual playback, notifications and physical AWTRIX still need device tests. Public endpoints are not documented third-party APIs; observe the source providers’ terms. No official station logos, cover artwork or audio files are distributed. See [sources](docs/SOURCES.md) and [testing](docs/TESTING.md).

This independent community project is not affiliated with any radio station or broadcaster.

Local branding requires Home Assistant 2026.3 or later; Marketplace visibility may depend on its version and catalog status.


## Album artwork

Beta 8 prioritizes native artwork and uses recording IDs (ISRC) for the official Talpa image server where available. Missing covers are looked up in MusicBrainz and Cover Art Archive using public recording IDs or artist/title only. Results are cached in memory; background lookups may take more than one refresh. The card falls back to a station logo where available, or a radio icon. Missing art is never fabricated.

## Talpa presenters

Beta 9 matches dated schedule titles to verified presenter names for Radio 538, Radio 10 and Radio Noordzee. These are scheduled presenters, not live confirmation. Unknown shows and non-stop broadcasts may return no presenter; substitutions not reflected in the schedule may differ. Sky Radio and non-stop theme channels have no verified presenter schedule.

## Radio Control Center

Open NL Radio in the sidebar after restarting Home Assistant. Search grouped stations, save favorites, show native album-cover image entities, today's available programme schedule and track history; control playback, pause/resume, stop, mute and volume on existing compatible media players. Favorites and last selection are stored per user in the browser. Hide/show the sidebar panel through integration options. Legacy album-art URL sensors remain compatible. Website icons and broadcaster logos are used for station tiles; several theme channels share their family logo. Thirteen regional stations support direct playback; beta 11 adds verified metadata and programme guides where available.

### Beta 10

- Layout settings let you hide, reorder and resize sections (compact/wide); restore defaults or enter fullscreen. Preferences and saved tracks (up to 200) are browser-local per user, not cross-device synchronized.
- The guide selects any available day for the chosen station (up to seven days; Qmusic/JOE request seven days, other sources may offer less). Unknown slots are not invented.
- Station-logo `image.*` entities use broadcaster icons or a generic NL Radio fallback. Failed native album artwork is temporarily rejected and a verified fallback is attempted.
- Local listening statistics count actual time for recognized direct streams and, from beta 11, Music Assistant radio URIs with a recognizable station name. A shared Music Assistant queue counts once; independent queues and players are added together. Identifiable mirrors on the same device or group playing the same station are deduplicated. Paused and unrecognized sources are excluded. Listening data begins at installation and is aggregate, not a measure of an individual listener. Existing Music Assistant history is not imported.
- Server-side sleep timer: 1–180 minutes, requires a playing media player with a media-content ID, cancels if the source changes or playback stops. Reloading/restarting the integration cancels timers; no persistent timer restoration.
- Source status in Control Center and HA integration diagnostics; no personal player IDs in diagnostics.
- Eight separately registered dashboard cards: `custom:nl-radio-now-card`, `custom:nl-radio-cover-card`, `custom:nl-radio-programme-card`, `custom:nl-radio-stations-card`, `custom:nl-radio-schedule-card`, `custom:nl-radio-history-card`, `custom:nl-radio-favorites-card`, `custom:nl-radio-playback-card`. Optional YAML `station` and `media_player` pin selections; otherwise cards follow the last browser selection. The original card stays compatible. If automatic loading fails, use `/nl_radio/nl-radio-panel.js?v=0.1.0-beta.12` as a JavaScript resource.

## New in beta 12 — visual redesign

- Original Dutch-flag NL monogram with a radio signal for HACS and the Control Center; refresh the browser after updating if the previous logo is cached.
- Compact player and now-playing tiles, side by side on wider screens; independently scrollable station list and one secondary information tab at a time (programme guide, history, favorite tracks, statistics and source status).
- The mobile station picker opens from the header and closes after selection. Fullscreen and all existing standalone cards remain available.
- Listening totals, recognized stations and session counts with per-station relative bars. Existing statistics, favorites and chosen station/player are retained. The old default layout migrates to the compact layout; custom primary-card widths remain available in Layout settings.

## Regional data (beta 11)

- Music: Omroep Brabant, Zeeland, Fryslân, Gelderland and Rijnmond expose artist/title in their own ICY audio streams. Cover lookup and local history are available. `observed_at` records detection time, not broadcast start; duration and exact start remain unknown. Only selected ICY stations are sampled every 60 seconds, reading at most two bounded audio blocks; audio is not stored or relayed. This adds network traffic. Identical consecutive labels are conservatively deduplicated.
- Programme guide: those five plus Radio M Utrecht, L1, Drenthe, Noord, West and Oost (eleven in total). Official regional guides do not expose reliable structured presenter names, so they remain unknown. Brabant guide derives end from the next listed start and omits the final slot without a confirmed end.
- NH Radio and Omroep Flevoland remain stream-only; six other regional stations have programme but no verified music metadata.
