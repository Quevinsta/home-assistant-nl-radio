# NL Radio for Home Assistant

![HA NL Radio](custom_components/nl_radio/brand/logo.png)

[Nederlands](README.md) · v0.1.0-beta.4 — public beta.

Independent integration by Quevinsta for Home Assistant. No separate server, account or API key. Supports 67 stations from Radio Veronica (5), 100% NL (5), SLAM! (10), NPO (7), Radio 538 (12), Radio 10 (8), Sky Radio (10) and Qmusic (10). See the [Dutch station table](README.md#zenders-67) for the full selection. Check stations directly in the configuration flow, or turn on **Add all radio stations** to select all at once; the five Veronica channels are selected by default. Change selection using **Settings > Devices & services > NL Radio > Reconfigure**.

## Installation

1. Back up Home Assistant.
2. Copy the complete `custom_components/nl_radio` folder to `/config/custom_components/nl_radio`.
3. Restart, add **NL Radio** under Devices & services, and choose stations.
4. Check metadata entities and logs.

Target HA Core 2025.12.5 or later; synthetic-data smoke test passed. HA OS hardware testing is pending. For HACS, add `https://github.com/Quevinsta/home-assistant-nl-radio` as a custom Integration repository, enable prereleases if necessary, download the latest published beta and restart Home Assistant.

## Entities and blueprints

Each station has eight entities: now playing, artist, title, album art URL, start time, duration, stream URL, current metadata flag. Polling is shared by Mediahuis brand and per selected NPO, Talpa or Qmusic station every 30 seconds; provider/brand and individual station failures are isolated, with bounded commercial concurrency. Talk programmes may have no current music metadata; NPO Blend and the Talpa metadata feed do not expose album art. 538 Ochtendshow returned an empty playlist during verification; its stream is available. Qmusic Thema is seasonal. All 67 stations provide 536 entities. A stream URL remains available when metadata is unavailable.

Copy the three YAML files under `blueprints/automation/quevinsta` into the corresponding config folder. AWTRIX Now Playing requires MQTT/AWTRIX 3/NG; Favorite artist/song uses an action of your choice; Radio alarm requires a player that supports the HTTP stream.

## Roadmap and limitations

More providers, playback, playlists, programme schedules, cards and a Control Center are planned but not yet implemented. Source links and stream responses were verified on 2026-12-15. Actual playback, notifications and physical AWTRIX still need device tests. Public endpoints are not documented third-party APIs; observe the source providers’ terms. No official station logos, cover artwork or audio files are distributed. See [sources](docs/SOURCES.md) and [testing](docs/TESTING.md).

This independent community project is not affiliated with any radio station or broadcaster.

Local branding requires Home Assistant 2026.3 or later; Marketplace visibility may depend on its version and catalog status.
