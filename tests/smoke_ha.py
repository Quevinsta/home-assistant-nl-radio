"""Opt-in Home Assistant Core 2025.12.5 smoke test; synthetic metadata."""
import asyncio
import logging
from datetime import datetime, timezone
from pathlib import Path
import shutil
import tempfile
import sys
from unittest.mock import patch

from homeassistant import bootstrap, loader
from homeassistant.core import HomeAssistant
from homeassistant.data_entry_flow import FlowResultType
from homeassistant.helpers import device_registry as dr, entity_registry as er

ROOT = Path(__file__).resolve().parents[1]

async def main():
    with tempfile.TemporaryDirectory() as tmp:
        config = Path(tmp)
        shutil.copytree(ROOT / "custom_components", config / "custom_components",
                        ignore=shutil.ignore_patterns("__pycache__"))
        (config / "custom_components" / "__init__.py").touch()
        hass = HomeAssistant(tmp)
        loader.async_setup(hass)
        hass.config.skip_pip = True
        sys.path.insert(0,tmp)
        try:
            # Restricted test containers may forbid interface enumeration.
            # Stub only the host network enumeration, not HA's HTTP/media components.
            import ifaddr
            loopback = ifaddr.Adapter("lo", "lo", [ifaddr.IP("127.0.0.1", 8, "lo")])
            with patch("ifaddr.get_adapters", return_value=[loopback]):
                await bootstrap.async_from_config_dict({"homeassistant": {}, "http": {
                    "server_port": 18123, "server_host": "127.0.0.1"},
                    "media_source": {}, "media_player": {}, "frontend": {}}, hass)
            assert {"media_player", "media_source", "frontend"} <= set(hass.config.components)
            from custom_components.nl_radio.api import Track, MediahuisProvider, MetadataError
            from custom_components.nl_radio.npo import NPOProvider
            from custom_components.nl_radio.regional import RegionalProvider
            from custom_components.nl_radio.local_metadata import LocalMetadataProvider
            from custom_components.nl_radio.commercial import TalpaProvider, QmusicProvider
            from custom_components.nl_radio import config_flow
            from custom_components import nl_radio
            from custom_components.nl_radio.const import STATIONS, DEFAULT_STATIONS
            stream_only_count = sum(s.provider == "stream_only" for s in STATIONS)
            from custom_components.nl_radio.programmes import ProgrammeClient, Programme, SOURCES
            from datetime import timedelta
            programme_failed = set()
            async def fake_programmes(self, now=None):
                moment = datetime.now(timezone.utc)
                return {s.id: (() if s.id in programme_failed else (Programme("Test programme", ("Test DJ",), moment-timedelta(minutes=1), moment+timedelta(hours=1)),)) for s in self.stations}
            ProgrammeClient.fetch = fake_programmes
            config_flow.async_get_clientsession = lambda _: None
            nl_radio.async_get_clientsession = lambda _: None
            # This fixture never contacts external artwork endpoints. Avoid HA DNS multicast
            # in restricted containers; downloader behavior is tested with a local HTTP fixture.
            from custom_components.nl_radio import image as image_platform
            image_platform.async_get_clientsession = lambda _: None
            failed = set()
            start = datetime.now(timezone.utc)
            title_prefix = "Test"
            async def fake_fetch(self, brand, stations):
                if brand in failed:
                    raise MetadataError("test outage")
                if brand == "regional":
                    return {s.id: Track("Test Artist", f"{title_prefix} {s.id}", None, None,
                        "https://img.talparad.io/tracks/USAT22600009.jpg", observed_at=datetime.now(timezone.utc)) for s in stations}
                return {s.id: Track("Test Artist", f"{title_prefix} {s.id}",
                    start, 240, "https://img.talparad.io/tracks/USAT22600009.jpg") for s in stations}

            def ids(entry):
                return [e.entity_id for e in er.async_get(hass).entities.get_entries_for_config_entry_id(entry.entry_id)]

            def form_data(expected, all_stations=False):
                return {"all_stations": all_stations, **{
                    group: {"stations": [s.id for s in STATIONS if s.brand == brand and s.id in expected]}
                    for group, brand in config_flow.GROUPS.items()
                }}

            def check_form(form, expected):
                import voluptuous_serialize
                from homeassistant.helpers import config_validation as cv
                schema = form["data_schema"]
                fields = voluptuous_serialize.convert(schema, custom_serializer=cv.custom_serializer)
                by_name = {f["name"]: f for f in fields}
                assert len(by_name) == len(config_flow.GROUPS) + 1
                assert by_name["all_stations"]["selector"] == {"boolean": {}}
                defaults = []
                option_ids = []
                from custom_components.nl_radio.const import BRAND_NAMES, station_display_key
                for group, brand in config_flow.GROUPS.items():
                    assert group == BRAND_NAMES[brand]
                    field = by_name[group]
                    assert field["type"] == "expandable" and not field["expanded"], field
                    sub = field["schema"][0]
                    selector = sub["selector"]["select"]
                    assert selector["mode"] == "list" and selector["multiple"] is True
                    ids = [option["value"] for option in selector["options"]]
                    assert ids == [s.id for s in sorted((s for s in STATIONS if s.brand == brand), key=station_display_key)]
                    option_ids.extend(ids)
                    defaults.extend(sub["default"])
                assert set(option_ids) == {s.id for s in STATIONS}
                assert len(option_ids) == len(STATIONS)
                assert set(defaults) == set(expected), defaults
                assert schema(form_data(expected))
                return {"all_stations": by_name["all_stations"]["default"]}

            with patch.object(MediahuisProvider, "fetch", fake_fetch), patch.object(NPOProvider, "fetch", fake_fetch), patch.object(TalpaProvider, "fetch", fake_fetch), patch.object(QmusicProvider, "fetch", fake_fetch), patch.object(RegionalProvider, "fetch", fake_fetch), patch.object(LocalMetadataProvider, "fetch", fake_fetch):
                failed.update(s.brand for s in STATIONS)
                flow = await hass.config_entries.flow.async_init("nl_radio", context={"source": "user"})
                assert flow["type"] == FlowResultType.FORM
                assert check_form(flow, list(DEFAULT_STATIONS))["all_stations"] is False
                empty = await hass.config_entries.flow.async_configure(flow["flow_id"], form_data([]))
                assert empty["errors"]["base"] == "invalid_stations", empty
                check_form(empty, [])
                all_failed = await hass.config_entries.flow.async_configure(flow["flow_id"], form_data([], True))
                assert all_failed["errors"]["base"] == "cannot_connect", all_failed
                assert check_form(all_failed, [])["all_stations"] is True
                result = await hass.config_entries.flow.async_configure(flow["flow_id"], form_data(DEFAULT_STATIONS))
                assert result["errors"]["base"] == "cannot_connect", result
                subset = [DEFAULT_STATIONS[0], "qmusic", "radio_538", "npo_radio2"]
                mixed = await hass.config_entries.flow.async_configure(flow["flow_id"], form_data(subset))
                assert mixed["errors"]["base"] == "cannot_connect"
                check_form(mixed, subset)
                failed.clear()
                result = await hass.config_entries.flow.async_configure(flow["flow_id"], form_data(DEFAULT_STATIONS))
                assert result["type"] == FlowResultType.CREATE_ENTRY, result
                await hass.async_block_till_done()
                entry=result["result"]
                from homeassistant.components.frontend import DATA_EXTRA_MODULE_URL
                from custom_components.nl_radio.dashboard import CARD_URL, SIDEBAR_ICON_URL, SIDEBAR_ICON
                assert f"{CARD_URL}?v=1.1.1" in hass.data[DATA_EXTRA_MODULE_URL].urls
                assert f"{SIDEBAR_ICON_URL}?v=1.1.1" in hass.data[DATA_EXTRA_MODULE_URL].urls
                assert any(resource.canonical == SIDEBAR_ICON_URL for resource in hass.http.app.router.resources())
                assert any(resource.canonical == CARD_URL for resource in hass.http.app.router.resources())
                markers = [hass.states.get(i).attributes for i in ids(entry)
                           if hass.states.get(i).attributes.get("nl_radio_kind")]
                assert len([a for a in markers if a["nl_radio_kind"] in ("stream","now_playing","history")])==15
                assert {"stream", "now_playing", "history", "programme", "dj"} <= {a["nl_radio_kind"] for a in markers}
                assert all(a["brand_name"]=="Radio Veronica" for a in markers if a["nl_radio_kind"]=="stream")
                await entry.runtime_data.programmes.async_refresh()
                initial=ids(entry)
                assert len(initial)==58,initial
                image_entities=[i for i in initial if i.startswith("image.") and hass.states.get(i).attributes.get("nl_radio_kind")=="album_image"]
                logos=[i for i in initial if i.startswith("image.") and hass.states.get(i).attributes.get("nl_radio_kind")=="station_logo"]
                assert len(logos)==5 and all(hass.states.get(i).attributes.get("entity_picture", "").startswith("/api/image_proxy/") for i in logos)
                assert len(image_entities)==5
                assert all(hass.states.get(i).attributes.get("entity_picture", "").startswith("/api/image_proxy/") for i in image_entities)
                now_keys = {a["station_key"]: a.get("artwork_key") for a in markers if a["nl_radio_kind"]=="now_playing"}
                assert all(now_keys[hass.states.get(i).attributes["station_key"]] == hass.states.get(i).attributes.get("artwork_key") and hass.states.get(i).attributes.get("artwork_key") for i in image_entities)
                from homeassistant.components.frontend import DATA_PANELS
                def async_panel_exists(hass, panel):
                    return panel in hass.data.get(DATA_PANELS,{})
                from homeassistant.components.image.const import DATA_COMPONENT
                image_entity = hass.data[DATA_COMPONENT].get_entity(image_entities[0])
                from unittest.mock import AsyncMock
                with patch.object(image_entity._cover, "fetch", AsyncMock(return_value=(b"fixture image", "image/png"))):
                    assert await image_entity.async_image() == b"fixture image"
                    assert image_entity.content_type == "image/png"
                logo_entity=hass.data[DATA_COMPONENT].get_entity(logos[0])
                with patch.object(logo_entity._logo, "fetch", AsyncMock(return_value=None)):
                    assert (await logo_entity.async_image()).startswith(b"\x89PNG")
                    assert logo_entity.content_type == "image/png"
                import struct
                from homeassistant.components.image import async_get_image
                png=logo_entity._fallback
                ico=struct.pack("<HHHBBBBHHII",0,1,1,0,0,0,0,1,32,len(png),22)+png
                with patch.object(logo_entity._logo, "fetch", AsyncMock(return_value=(ico,"image/x-icon"))):
                    served=await async_get_image(hass,logos[0])
                    assert served.content_type=="image/x-icon" and served.content==ico
                assert async_panel_exists(hass,"nl-radio-control")
                assert hass.data[DATA_PANELS]["nl-radio-control"].sidebar_icon == SIDEBAR_ICON
                assert hass.data[DATA_PANELS]["nl-radio-control"].config["version"] == "1.1.1"
                hass.config_entries.async_update_entry(entry, options={"show_control_center":False, "poll_interval":"60"})
                await hass.async_block_till_done()
                assert entry.runtime_data.update_interval.total_seconds() == 60
                assert not async_panel_exists(hass,"nl-radio-control")
                hass.config_entries.async_update_entry(entry, options={"show_control_center":True, "poll_interval":"30"})
                await hass.async_block_till_done()
                assert entry.runtime_data.update_interval.total_seconds() == 30
                assert async_panel_exists(hass,"nl-radio-control")
                assert hass.data[DATA_PANELS]["nl-radio-control"].sidebar_icon == SIDEBAR_ICON
                assert hass.data[DATA_PANELS]["nl-radio-control"].config["version"] == "1.1.1"
                assert sum(hass.states.get(i).state=="Test programme" for i in initial)==1
                assert sum(hass.states.get(i).state=="Test DJ" for i in initial)==1
                assert sum(hass.states.get(i).state=="on" for i in initial)==5
                history_entities = [e for e in er.async_get(hass).entities.get_entries_for_config_entry_id(entry.entry_id) if e.unique_id.endswith("_recent_tracks")]
                assert len(history_entities) == 5
                example_history = history_entities[0].entity_id
                assert hass.states.get(example_history).state == "1"
                await entry.runtime_data.async_refresh()
                assert hass.states.get(example_history).state == "1"
                from homeassistant.components import media_source
                from homeassistant.exceptions import ServiceValidationError
                source = await media_source.async_browse_media(hass, "media-source://nl_radio")
                assert [x.title for x in source.children] == ["Radio Veronica"]
                try:
                    await media_source.async_resolve_media(hass, "media-source://nl_radio/station/joe", "media_player.test")
                except media_source.Unresolvable:
                    pass
                else:
                    raise AssertionError("Unselected station was still playable")
                try:
                    await hass.services.async_call("nl_radio", "play_station",
                        {"station": "joe", "media_player": "media_player.test"}, blocking=True)
                except ServiceValidationError:
                    pass
                else:
                    raise AssertionError("Unselected station was accepted by action")
                duplicate=await hass.config_entries.flow.async_init("nl_radio", context={"source":"user"})
                assert duplicate["type"]==FlowResultType.ABORT
                # Add all stations through the HA reconfigure flow.
                reconfig=await hass.config_entries.flow.async_init("nl_radio",context={"source":"reconfigure","entry_id":entry.entry_id})
                assert reconfig["type"]==FlowResultType.FORM,reconfig
                assert check_form(reconfig, list(DEFAULT_STATIONS))["all_stations"] is False
                result=await hass.config_entries.flow.async_configure(reconfig["flow_id"],form_data([], True))
                assert result["type"]==FlowResultType.ABORT and result["reason"]=="reconfigure_successful",result
                await hass.async_block_till_done()
                assert entry.data == {"stations":[s.id for s in STATIONS]}
                await entry.runtime_data.programmes.async_refresh()
                all_ids=ids(entry)
                assert len(all_ids)==(len(STATIONS)-stream_only_count)*11+stream_only_count*9+2*len(SOURCES)+4,len(all_ids)
                assert sum(hass.states.get(i).state=="Test programme" for i in all_ids)==len(SOURCES)
                assert set(initial)<=set(all_ids)
                regional_now = next(hass.states.get(i) for i in all_ids if hass.states.get(i).attributes.get("station_key")=="regional_brabant" and hass.states.get(i).attributes.get("nl_radio_kind")=="now_playing")
                assert regional_now.attributes["observed_at"] and regional_now.attributes["started_at"] is None and regional_now.attributes["duration"] is None
                assert regional_now.state.startswith("Test Artist")
                assert entry.runtime_data.history.rows("regional_brabant")[0]["observed_at"]
                assert hass.states.get(example_history).state == "1", hass.states.get(example_history)
                # Reconfiguration unload saved history and a duplicate is not inserted.
                import json
                history_path = config / ".storage" / f"nl_radio.{entry.entry_id}.history"
                stored = json.loads(history_path.read_text())
                assert stored["data"], stored
                assert len(entry.runtime_data.history.rows(DEFAULT_STATIONS[0])) == 1
                # A genuinely new track creates a second history item.
                from datetime import timedelta
                start = start + timedelta(seconds=1)
                title_prefix = "New"
                # Avoid recording future starts in the synthetic test.
                await asyncio.sleep(1.05)
                await entry.runtime_data.async_refresh()
                assert len(entry.runtime_data.history.rows(DEFAULT_STATIONS[0])) == 2
                assert hass.states.get(example_history).state == "2"
                assert sum(hass.states.get(i).state=="on" for i in all_ids)==len(STATIONS)-stream_only_count
                # Reconfigure with all stations selected: every subgroup remembers its state.
                reconfig = await hass.config_entries.flow.async_init("nl_radio", context={"source": "reconfigure", "entry_id": entry.entry_id})
                check_form(reconfig, [s.id for s in STATIONS])
                # Browse configured stations through HA's real media-source registration.
                source = await media_source.async_browse_media(hass, "media-source://nl_radio")
                assert len(source.children) == len(config_flow.GROUPS)
                family = await media_source.async_browse_media(hass, "media-source://nl_radio/brand/joe")
                assert [x.title for x in family.children] == ["JOE", "JOE Non-Stop"]
                family = await media_source.async_browse_media(hass, "media-source://nl_radio/brand/npo")
                assert [x.title for x in family.children] == ["NPO Radio 1", "NPO Radio 2", "NPO 3FM", "NPO Klassiek", "NPO Radio 5", "NPO FunX", "NPO Blend"]
                item = await media_source.async_resolve_media(hass, "media-source://nl_radio/station/joe", "media_player.test")
                assert item.url == "https://audio-streaming.joe.nl/Joe_nl.mp3"
                assert item.mime_type == "audio/mpeg"
                calls = []
                async def fake_play(call):
                    calls.append(dict(call.data))
                # Synthetic target: capture the real action without playing actual audio.
                hass.services.async_register("media_player", "play_media", fake_play)
                await hass.services.async_call("nl_radio", "play_station",
                    {"station": "joe", "media_player": "media_player.test"}, blocking=True)
                assert calls == [{"entity_id":"media_player.test", "media_content_type":"music",
                                  "media_content_id":item.url}], calls
                # Native Sonos platform detection, not a speaker name or brand guess.
                registry = er.async_get(hass)
                sonos = registry.async_get_or_create("media_player", "sonos", "test_sonos").entity_id
                ma = registry.async_get_or_create("media_player", "music_assistant", "test_ma").entity_id
                from custom_components.nl_radio.const import STATION_BY_ID
                stream = STATION_BY_ID["slam_slam"].stream_url
                for target, expected in ((sonos, "x-rincon-mp3radio://" + stream), (ma, stream)):
                    await hass.services.async_call("nl_radio", "play_station",
                        {"station": "slam_slam", "media_player": target}, blocking=True)
                    assert calls[-1] == {"entity_id": target, "media_content_type": "music",
                                        "media_content_id": expected}, calls[-1]
                for entity_id in (sonos, ma):
                    registry.async_remove(entity_id)
                try:
                    await hass.services.async_call("nl_radio", "play_station",
                        {"station": "joe", "media_player": "sensor.test"}, blocking=True)
                except ServiceValidationError:
                    pass
                else:
                    raise AssertionError("Invalid media player was accepted")
                # Actual HA services, synthetic media-player state and accelerated timer.
                from custom_components.nl_radio import listening_ha
                from custom_components.nl_radio.diagnostics import async_get_config_entry_diagnostics
                diagnostics = await async_get_config_entry_diagnostics(hass, entry)
                assert len(diagnostics["stations"]) == len(STATIONS)
                assert sum(r["metadata_supported"] for r in diagnostics["stations"]) == sum(s.provider != "stream_only" for s in STATIONS)
                player = "media_player.test"
                hass.states.async_set(player,"playing",{"media_content_id":item.url})
                await hass.async_block_till_done()
                tracker=entry.runtime_data.listening
                assert tracker.snapshot()["joe"]["sessions"]==1
                stopped=[]
                async def fake_stop(call):
                    stopped.append(dict(call.data))
                hass.services.async_register("media_player","media_stop",fake_stop)
                expiration=[]
                def fake_later(hass, seconds, callback):
                    expiration.append(callback)
                    return lambda: None
                with patch.object(listening_ha,"async_call_later",fake_later):
                    await hass.services.async_call("nl_radio","sleep_timer",{"media_player":player,"minutes":1},blocking=True)
                    assert player in tracker.timers
                    hass.states.async_set(player,"playing",{"media_content_id":"https://example.com/other"})
                    await hass.async_block_till_done()
                    assert player not in tracker.timers
                    await expiration[-1](None)
                    assert stopped==[]
                    hass.states.async_set(player,"playing",{"media_content_id":item.url})
                    await hass.async_block_till_done()
                    await hass.services.async_call("nl_radio","sleep_timer",{"media_player":player,"minutes":1},blocking=True)
                    await expiration[-1](None)
                    assert stopped==[{"entity_id":player}]
                    assert player not in tracker.timers
                    await hass.services.async_call("nl_radio","sleep_timer",{"media_player":player,"minutes":1},blocking=True)
                    await hass.services.async_call("nl_radio","cancel_sleep_timer",{"media_player":player},blocking=True)
                    assert player not in tracker.timers
                hass.states.async_remove(player)
                await hass.async_block_till_done()
                # Real HA state events with representative Music Assistant queue attributes.
                ma1, ma2 = "media_player.ma_test_one", "media_player.ma_test_two"
                ma_attrs = {"app_id": "music_assistant", "mass_player_type": "player",
                            "active_queue": "test_queue", "media_content_id": "library://radio/23",
                            "media_album_name": "Radio Veronica 80s",
                            "media_title": "Test song", "media_artist": "Test artist"}
                transitions = []
                async def collect_transition(event):
                    transitions.append(dict(event.data))
                unlisten = hass.bus.async_listen("nl_radio_playback_changed", collect_transition)
                hass.states.async_set(ma1, "playing", ma_attrs)
                hass.states.async_set(ma2, "playing", ma_attrs)
                await hass.async_block_till_done()
                assert len(tracker.meter.active) == 1
                assert tracker.snapshot()["veronica_dab01"]["sessions"] == 1
                listening = next(s for s in hass.states.async_all("sensor") if s.attributes.get("nl_radio_kind") == "listening")
                assert listening.attributes["active_players"][ma1]["station_key"] == "veronica_dab01"
                assert listening.attributes["active_players"][ma1]["station_color"] == [0, 155, 255]
                assert listening.attributes["active_players"][ma2]["station_key"] == "veronica_dab01"
                assert listening.attributes["active_players"][ma1]["player_title"] == "Test song"
                assert listening.attributes["active_players"][ma1]["title"] == "Test song"
                live_sensor = next(s for s in hass.states.async_all("sensor") if s.attributes.get("station_key") == "veronica_dab01" and s.attributes.get("nl_radio_kind") == "now_playing")
                assert live_sensor.attributes["title"] == "Test song"
                assert len([r for r in transitions if r["action"]=="started"]) == 2
                hass.states.async_set(ma1, "playing", {**ma_attrs, "media_title": "Next song"})
                await hass.async_block_till_done()
                assert tracker.snapshot()["veronica_dab01"]["sessions"] == 1
                assert len(transitions)==2
                assert hass.states.get(listening.entity_id).attributes["active_players"][ma1]["player_title"] == "Next song"
                with patch.object(listening_ha,"async_call_later",fake_later):
                    await hass.services.async_call("nl_radio","sleep_timer",{"media_player":ma1,"minutes":1},blocking=True)
                    hass.states.async_set(ma1,"playing",{**ma_attrs,"media_album_name":"JOE"})
                    await hass.async_block_till_done()
                    assert ma1 not in tracker.timers
                    await expiration[-1](None)
                    assert stopped==[{"entity_id":player}]
                    assert transitions[-1]["action"]=="changed"
                    hass.states.async_set(ma1,"playing",ma_attrs)
                    await hass.async_block_till_done()
                hass.states.async_set(ma1, "paused", ma_attrs)
                await hass.async_block_till_done()
                assert len(tracker.meter.active) == 1
                assert ma1 not in hass.states.get(listening.entity_id).attributes["active_players"]
                assert ma2 in hass.states.get(listening.entity_id).attributes["active_players"]
                hass.states.async_set(ma2, "paused", ma_attrs)
                await hass.async_block_till_done()
                assert not tracker.meter.active
                assert transitions[-1]["action"]=="stopped"
                unlisten()
                hass.states.async_remove(ma1)
                hass.states.async_remove(ma2)
                await hass.async_block_till_done()
                programme_failed.add("veronica_veronica")
                await entry.runtime_data.programmes.async_refresh()
                assert sum(hass.states.get(i).state=="unavailable" for i in all_ids)==2+stream_only_count
                programme_failed.clear()
                await entry.runtime_data.programmes.async_refresh()
                # One group outage (10 SLAM stations; stream URL sensors still available).
                failed.add("slam")
                await entry.runtime_data.async_refresh()
                await hass.async_block_till_done()
                assert entry.runtime_data.last_update_success
                assert sum(hass.states.get(i).state=="unavailable" for i in all_ids)==80+stream_only_count
                failed.update(s.brand for s in STATIONS)
                await entry.runtime_data.async_refresh()
                await hass.async_block_till_done()
                assert not entry.runtime_data.last_update_success
                assert sum(hass.states.get(i).state=="unavailable" for i in all_ids)==(len(STATIONS)-stream_only_count)*8+stream_only_count*7
                assert sum(hass.states.get(i).state=="Test programme" for i in all_ids)==len(SOURCES)
                assert hass.states.get(example_history).state == "2"
                failed.clear()
                await entry.runtime_data.async_refresh()
                await hass.async_block_till_done()
                assert sum(hass.states.get(i).state=="unavailable" for i in all_ids)==stream_only_count
                # Beta 25: native options flow, stable custom station, no metadata request,
                # real Media Browser resolution and removal without changing official IDs.
                from custom_components.nl_radio.const import custom_stations
                options = {"show_control_center": True, "poll_interval": "30",
                           "custom_stations": "Fixture Radio | https://example.org/radio.mp3"}
                options_flow = await hass.config_entries.options.async_init(entry.entry_id)
                rejected = await hass.config_entries.options.async_configure(options_flow["flow_id"],
                    {**options, "custom_stations": "Broken | file:///etc/passwd"})
                assert rejected["errors"]["base"] == "invalid_custom_stations"
                accepted = await hass.config_entries.options.async_configure(options_flow["flow_id"], options)
                assert accepted["type"] == "create_entry"
                await hass.async_block_till_done()
                custom = custom_stations(options)[0]
                assert custom in entry.runtime_data.client.stations
                device_registry = dr.async_get(hass)
                entity_registry = er.async_get(hass)
                custom_device = device_registry.async_get_device(identifiers={("nl_radio", custom.id)})
                assert custom_device is not None
                custom_entities = er.async_entries_for_device(entity_registry, custom_device.id,
                    include_disabled_entities=True)
                assert {e.unique_id for e in custom_entities} == {
                    f"{custom.id}_{key}" for key in ("stream_url", "station_logo", "album_image", "now_playing", "artist", "title", "album_art", "started_at", "duration")}
                # Simulate records left by beta 28, including a disabled entity.
                stale = custom_stations({"custom_stations":
                    "Previously removed | https://example.org/stale.mp3"})[0]
                stale_device = device_registry.async_get_or_create(
                    config_entry_id=entry.entry_id, identifiers={("nl_radio", stale.id)},
                    name=stale.name)
                stale_entity = entity_registry.async_get_or_create(
                    "sensor", "nl_radio", f"{stale.id}_stream_url",
                    config_entry=entry, device_id=stale_device.id,
                    disabled_by=er.RegistryEntryDisabler.USER)
                custom_item = await media_source.async_resolve_media(hass,
                    f"media-source://nl_radio/station/{custom.id}", "media_player.test")
                assert custom_item.url == custom.stream_url
                await hass.services.async_call("nl_radio", "play_station",
                    {"station": custom.id, "media_player": "media_player.test"}, blocking=True)
                # Beta 27: the frontend can omit an optional cleared text field.
                # Verify both the serialized form (no required marker) and the
                # actual options submission after a custom station was saved.
                import voluptuous_serialize
                from homeassistant.helpers import config_validation as cv
                clear_flow = await hass.config_entries.options.async_init(entry.entry_id)
                fields = {f["name"]: f for f in voluptuous_serialize.convert(
                    clear_flow["data_schema"], custom_serializer=cv.custom_serializer)}
                assert not fields["custom_stations"].get("required", False)
                assert not fields["visible_media_players"].get("required", False)
                assert "default" not in fields["custom_stations"]
                assert "default" not in fields["visible_media_players"]
                cleared = await hass.config_entries.options.async_configure(clear_flow["flow_id"], {
                    "show_control_center": True, "poll_interval": "30",
                    "visible_media_players": [ma1]})
                assert cleared["type"] == "create_entry"
                await hass.async_block_till_done()
                assert not custom_stations(entry.options)
                assert custom not in entry.runtime_data.client.stations
                assert device_registry.async_get(custom_device.id) is None
                assert device_registry.async_get(stale_device.id) is None
                assert all(entity_registry.async_get(e.entity_id) is None for e in custom_entities)
                assert entity_registry.async_get(stale_entity.entity_id) is None
                assert set(ids(entry)) == set(all_ids)
                try:
                    await media_source.async_resolve_media(hass,
                        f"media-source://nl_radio/station/{custom.id}", "media_player.test")
                except media_source.Unresolvable:
                    pass
                else:
                    raise AssertionError("Removed custom radio station is still playable")
                # Beta 26: check the real options schema and immediate state update
                # without reloading station data, timers or listening accounting.
                coordinator = entry.runtime_data
                tracker = coordinator.listening
                for selected in ([ma1], [], [ma1], None):
                    flow = await hass.config_entries.options.async_init(entry.entry_id)
                    submitted = {"show_control_center": True, "poll_interval": "30"}
                    if selected is not None:
                        submitted["visible_media_players"] = selected
                    # Omitted fields must be accepted, not repopulated.
                    response = await hass.config_entries.options.async_configure(flow["flow_id"], submitted)
                    assert response["type"] == "create_entry"
                    await hass.async_block_till_done()
                    assert entry.runtime_data is coordinator
                    assert entry.runtime_data.listening is tracker
                    listening_state = next(s for s in hass.states.async_all("sensor")
                        if s.attributes.get("nl_radio_kind") == "listening")
                    assert list(listening_state.attributes["visible_media_players"]) == (selected or [])
                assert await hass.config_entries.async_unload(entry.entry_id)
                try:
                    await media_source.async_resolve_media(hass, "media-source://nl_radio/station/joe", "media_player.test")
                except media_source.Unresolvable:
                    pass
                else:
                    raise AssertionError("Unloaded station was still playable")
                await hass.async_block_till_done()
                assert all(hass.states.get(i) is None or hass.states.get(i).state=="unavailable" for i in all_ids)
            print("HA smoke passed: fourteen collapsed radio-family sections, serialized checkbox schema, all-stations shortcut, empty selection, 58 Veronica entities, reconfiguration to all stations, duplicate guard, partial/full outage and recovery, media browser and play action, history persistence/dedup/outage, frontend module and route, card sensor markers, independent programme/DJ outage handling, unload")
        finally:
            await hass.async_stop(force=True)

if __name__ == "__main__":
    logging.basicConfig(level=logging.INFO)
    asyncio.run(main())

