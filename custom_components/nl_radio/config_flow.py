"""Configure a single entry with an explicit station selection."""
import voluptuous as vol

from homeassistant.config_entries import ConfigFlow
from homeassistant.helpers.aiohttp_client import async_get_clientsession
from homeassistant.helpers.selector import SelectSelector, SelectSelectorConfig, SelectSelectorMode

from .api import MetadataError, RadioClient
from .const import DOMAIN, CONF_STATIONS, STATIONS, DEFAULT_STATIONS, selected_stations

class NLRadioConfigFlow(ConfigFlow, domain=DOMAIN):
    VERSION = 1

    async def async_step_user(self, user_input=None):
        await self.async_set_unique_id(DOMAIN)
        self._abort_if_unique_id_configured()
        return await self._stations_step("user", user_input)

    async def async_step_reconfigure(self, user_input=None):
        return await self._stations_step("reconfigure", user_input)

    async def _stations_step(self, step_id, user_input):
        entry = self._get_reconfigure_entry() if step_id == "reconfigure" else None
        default = list(entry.data[CONF_STATIONS]) if entry else list(DEFAULT_STATIONS)
        errors = {}
        if user_input is not None:
            default = user_input.get(CONF_STATIONS, default)
            try:
                stations = selected_stations(default)
            except ValueError:
                errors[CONF_STATIONS] = "invalid_stations"
                default = [s.id for s in STATIONS if s.id in default] if isinstance(default, list) else []
            else:
                try:
                    await RadioClient(async_get_clientsession(self.hass), stations).fetch()
                except MetadataError:
                    errors["base"] = "cannot_connect"
                else:
                    data = {CONF_STATIONS: [s.id for s in stations]}
                    if entry:
                        return self.async_update_reload_and_abort(entry, data_updates=data)
                    return self.async_create_entry(title="NL Radio", data=data)
        selector = SelectSelector(SelectSelectorConfig(
            options=[{"value": s.id, "label": s.name} for s in STATIONS],
            multiple=True, mode=SelectSelectorMode.DROPDOWN,
        ))
        return self.async_show_form(step_id=step_id, data_schema=vol.Schema({
            vol.Required(CONF_STATIONS, default=default): selector,
        }), errors=errors)
