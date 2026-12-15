# NL Radio for Home Assistant

[Nederlands](README.md) · v0.1.0-beta.1 — first public beta.

Independent integration by Quevinsta, intended as a successor to the Radio Veronica integration. No separate server, account or API key. Supports 20 verified stations from Radio Veronica (5), 100% NL (5) and SLAM! (10). Choose stations during the configuration flow; the five Veronica channels are selected by default. Change selection using **Settings > Devices & services > NL Radio > Reconfigure**.

## Installation

1. Back up Home Assistant.
2. Copy the complete `custom_components/nl_radio` folder to `/config/custom_components/nl_radio`.
3. Restart, add **NL Radio** under Devices & services, and choose stations.
4. Check metadata entities and logs.

Target HA Core 2025.12.5 or later; synthetic-data smoke test passed. HA OS hardware testing is pending. For HACS, add `https://github.com/Quevinsta/home-assistant-nl-radio` as a custom Integration repository, enable prereleases if necessary, download v0.1.0-beta.1 and restart Home Assistant.

## Migration

The old `radio_veronica` installation is not automatically removed. Test the new integration alongside it, manually update dashboards and automations, import the new blueprints, and only then remove the old integration. Home Assistant may assign suffixed entity IDs when both are installed. No automatic registry or history migration takes place. See [migration instructions](docs/MIGRATION.md).

## Entities and blueprints

Each station has eight entities: now playing, artist, title, album art URL, start time, duration, stream URL, current metadata flag. Polling is shared by provider/brand every 30 seconds; provider failures are isolated. A stream URL remains available when metadata is unavailable.

Copy the three YAML files under `blueprints/automation/quevinsta` into the corresponding config folder. AWTRIX Now Playing requires MQTT/AWTRIX 3/NG; Favorite artist/song uses an action of your choice; Radio alarm requires a player that supports the HTTP stream.

## Roadmap and limitations

More providers, playback, playlists, programme schedules, cards and a Control Center are planned but not yet implemented. Source links and stream redirects were verified on 2026-12-15. Actual playback, notifications and physical AWTRIX still need device tests. Public endpoints are not documented third-party APIs; observe the source providers’ terms. No logo, cover artwork or audio files are distributed. See [sources](docs/SOURCES.md) and [testing](docs/TESTING.md).

This independent community project is not affiliated with any radio station or broadcaster.
