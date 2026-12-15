# NL Radio for Home Assistant

[Nederlands](README.md) · v0.1.0-beta.3 — beta 3.

Independent integration by Quevinsta for Home Assistant. No separate server, account or API key. Supports 27 stations from Radio Veronica (5), 100% NL (5), SLAM! (10) and NPO (7): Radio 1, Radio 2, 3FM, Klassiek, Radio 5, FunX and Blend. Check stations directly in the configuration flow, or turn on **Add all radio stations** to select all at once; the five Veronica channels are selected by default. Change selection using **Settings > Devices & services > NL Radio > Reconfigure**.

## Installation

1. Back up Home Assistant.
2. Copy the complete `custom_components/nl_radio` folder to `/config/custom_components/nl_radio`.
3. Restart, add **NL Radio** under Devices & services, and choose stations.
4. Check metadata entities and logs.

Target HA Core 2025.12.5 or later; synthetic-data smoke test passed. HA OS hardware testing is pending. For HACS, add `https://github.com/Quevinsta/home-assistant-nl-radio` as a custom Integration repository, enable prereleases if necessary, download v0.1.0-beta.3 and restart Home Assistant.

## Entities and blueprints

Each station has eight entities: now playing, artist, title, album art URL, start time, duration, stream URL, current metadata flag. Polling is shared by Mediahuis brand and per selected NPO station every 30 seconds; provider and NPO station failures are isolated. Talk programmes may have no current music metadata; NPO Blend does not expose album art in this version. All 27 stations provide 216 entities. A stream URL remains available when metadata is unavailable.

Copy the three YAML files under `blueprints/automation/quevinsta` into the corresponding config folder. AWTRIX Now Playing requires MQTT/AWTRIX 3/NG; Favorite artist/song uses an action of your choice; Radio alarm requires a player that supports the HTTP stream.

## Roadmap and limitations

More providers, playback, playlists, programme schedules, cards and a Control Center are planned but not yet implemented. Source links and stream responses were verified on 2026-12-15. Actual playback, notifications and physical AWTRIX still need device tests. Public endpoints are not documented third-party APIs; observe the source providers’ terms. No logo, cover artwork or audio files are distributed. See [sources](docs/SOURCES.md) and [testing](docs/TESTING.md).

This independent community project is not affiliated with any radio station or broadcaster.
