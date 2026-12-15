"""Opt-in Home Assistant Core 2025.12.5 smoke test; synthetic metadata."""
import asyncio
from datetime import datetime, timezone
from pathlib import Path
import shutil
import tempfile
import sys
from unittest.mock import patch

from homeassistant import bootstrap, loader
from homeassistant.core import HomeAssistant
from homeassistant.data_entry_flow import FlowResultType
from homeassistant.helpers import entity_registry as er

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
            await bootstrap.async_from_config_dict({"homeassistant": {}}, hass)
            from custom_components.nl_radio.api import Track, MediahuisProvider, MetadataError
            from custom_components.nl_radio.npo import NPOProvider
            from custom_components.nl_radio.commercial import TalpaProvider, QmusicProvider
            from custom_components.nl_radio import config_flow
            from custom_components import nl_radio
            from custom_components.nl_radio.const import STATIONS, DEFAULT_STATIONS
            config_flow.async_get_clientsession = lambda _: None
            nl_radio.async_get_clientsession = lambda _: None
            failed = set()
            async def fake_fetch(self, brand, stations):
                if brand in failed:
                    raise MetadataError("test outage")
                return {s.id: Track("Test Artist", f"Test {s.id}",
                    datetime.now(timezone.utc), 240, None) for s in stations}

            def ids(entry):
                return [e.entity_id for e in er.async_get(hass).entities.get_entries_for_config_entry_id(entry.entry_id)]

            def check_form(form, expected):
                schema = form["data_schema"].schema
                selectors = {str(k.schema): v for k,v in schema.items()}
                defaults = {str(k.schema): k.default() for k in schema}
                assert selectors["stations"].serialize()["selector"]["select"]["mode"] == "list"
                assert selectors["stations"].serialize()["selector"]["select"]["multiple"] is True
                assert len(selectors["stations"].serialize()["selector"]["select"]["options"]) == len(STATIONS)
                assert selectors["all_stations"].serialize() == {"selector": {"boolean": {}}}
                assert defaults["stations"] == expected, defaults
                return defaults

            with patch.object(MediahuisProvider, "fetch", fake_fetch), patch.object(NPOProvider, "fetch", fake_fetch), patch.object(TalpaProvider, "fetch", fake_fetch), patch.object(QmusicProvider, "fetch", fake_fetch):
                failed.update(s.brand for s in STATIONS)
                flow = await hass.config_entries.flow.async_init("nl_radio", context={"source": "user"})
                assert flow["type"] == FlowResultType.FORM
                assert check_form(flow, list(DEFAULT_STATIONS))["all_stations"] is False
                empty = await hass.config_entries.flow.async_configure(flow["flow_id"], {"all_stations":False,"stations":[]})
                assert empty["errors"]["stations"] == "invalid_stations", empty
                check_form(empty, [])
                all_failed = await hass.config_entries.flow.async_configure(flow["flow_id"], {"all_stations":True,"stations":[]})
                assert all_failed["errors"]["base"] == "cannot_connect", all_failed
                assert check_form(all_failed, [])["all_stations"] is True
                result = await hass.config_entries.flow.async_configure(flow["flow_id"], {"all_stations":False,"stations":list(DEFAULT_STATIONS)})
                assert result["errors"]["base"] == "cannot_connect", result
                failed.clear()
                result = await hass.config_entries.flow.async_configure(flow["flow_id"], {"all_stations":False,"stations":list(DEFAULT_STATIONS)})
                assert result["type"] == FlowResultType.CREATE_ENTRY, result
                await hass.async_block_till_done()
                entry=result["result"]
                initial=ids(entry)
                assert len(initial)==40,initial
                assert sum(hass.states.get(i).state=="on" for i in initial)==5
                duplicate=await hass.config_entries.flow.async_init("nl_radio", context={"source":"user"})
                assert duplicate["type"]==FlowResultType.ABORT
                # Add all stations through the HA reconfigure flow.
                reconfig=await hass.config_entries.flow.async_init("nl_radio",context={"source":"reconfigure","entry_id":entry.entry_id})
                assert reconfig["type"]==FlowResultType.FORM,reconfig
                assert check_form(reconfig, list(DEFAULT_STATIONS))["all_stations"] is False
                result=await hass.config_entries.flow.async_configure(reconfig["flow_id"],{"all_stations":True,"stations":[]})
                assert result["type"]==FlowResultType.ABORT and result["reason"]=="reconfigure_successful",result
                await hass.async_block_till_done()
                assert entry.data == {"stations":[s.id for s in STATIONS]}
                all_ids=ids(entry)
                assert len(all_ids)==len(STATIONS)*8,len(all_ids)
                assert set(initial)<=set(all_ids)
                assert sum(hass.states.get(i).state=="on" for i in all_ids)==len(STATIONS)
                # One group outage (10 SLAM stations; stream URL sensors still available).
                failed.add("slam")
                await entry.runtime_data.async_refresh()
                await hass.async_block_till_done()
                assert entry.runtime_data.last_update_success
                assert sum(hass.states.get(i).state=="unavailable" for i in all_ids)==70
                failed.update(s.brand for s in STATIONS)
                await entry.runtime_data.async_refresh()
                await hass.async_block_till_done()
                assert not entry.runtime_data.last_update_success
                assert sum(hass.states.get(i).state=="unavailable" for i in all_ids)==len(STATIONS)*7
                failed.clear()
                await entry.runtime_data.async_refresh()
                await hass.async_block_till_done()
                assert sum(hass.states.get(i).state=="unavailable" for i in all_ids)==0
                assert await hass.config_entries.async_unload(entry.entry_id)
                await hass.async_block_till_done()
                assert all(hass.states.get(i) is None or hass.states.get(i).state=="unavailable" for i in all_ids)
            print("HA smoke passed: checkbox schema, all-stations shortcut, empty selection, 40 Veronica entities, reconfiguration to all stations, duplicate guard, partial/full outage and recovery, unload")
        finally:
            await hass.async_stop(force=True)

if __name__ == "__main__":
    asyncio.run(main())
