"""Configure a single entry using collapsible radio-family sections."""
import voluptuous as vol

from homeassistant.config_entries import ConfigFlow, OptionsFlow
from homeassistant.core import callback
from homeassistant.data_entry_flow import section
from homeassistant.helpers.aiohttp_client import async_get_clientsession
from homeassistant.helpers.selector import BooleanSelector, EntitySelector, EntitySelectorConfig, TextSelector, TextSelectorConfig, SelectSelector, SelectSelectorConfig, SelectSelectorMode

from .api import MetadataError, RadioClient
from .const import DOMAIN, CONF_STATIONS, CONF_CUSTOM_STATIONS, CONF_VISIBLE_MEDIA_PLAYERS, visible_media_players, custom_stations, STATIONS, DEFAULT_STATIONS, BRAND_NAMES, selected_stations, station_display_key, CONF_POLL_INTERVAL, POLL_INTERVALS, poll_interval

CONF_ALL_STATIONS = "all_stations"

# The group order is independent of the stored catalogue order and station IDs.
# Use official display names as transient section keys, so even if the
# frontend cannot translate expandable sections it shows "100% NL", not
# technical group IDs. The saved config entry still stores station IDs only.
GROUPS = {label: brand for brand, label in BRAND_NAMES.items() if brand != "custom"}


def group_stations(brand):
    return tuple(sorted((s for s in STATIONS if s.brand == brand), key=station_display_key))


def selection_schema(default, all_stations=False):
    """Render a compact form; every radio-family section starts collapsed."""
    selected = set(default)
    fields = {vol.Required(CONF_ALL_STATIONS, default=all_stations): BooleanSelector()}
    for group, brand in GROUPS.items():
        stations = group_stations(brand)
        checked = [s.id for s in stations if s.id in selected]
        fields[vol.Required(group)] = section(vol.Schema({
            vol.Required(CONF_STATIONS, default=checked): SelectSelector(SelectSelectorConfig(
                options=[{"value": s.id, "label": s.name} for s in stations],
                multiple=True, mode=SelectSelectorMode.LIST,
            )),
        }), {"collapsed": True})
    return vol.Schema(fields)


def read_selection(user_input):
    """Flatten the groups and reject IDs submitted for the wrong radio family."""
    result = []
    for group, brand in GROUPS.items():
        value = user_input.get(group)
        if not isinstance(value, dict):
            raise ValueError("Missing or invalid station group")
        ids = value.get(CONF_STATIONS)
        allowed = {s.id for s in group_stations(brand)}
        if not isinstance(ids, list) or any(not isinstance(i, str) or i not in allowed for i in ids):
            raise ValueError("Invalid group selection")
        result.extend(ids)
    return result


class NLRadioConfigFlow(ConfigFlow, domain=DOMAIN):
    VERSION = 1

    @staticmethod
    @callback
    def async_get_options_flow(config_entry):
        return NLRadioOptionsFlow()

    async def async_step_user(self, user_input=None):
        await self.async_set_unique_id(DOMAIN)
        self._abort_if_unique_id_configured()
        return await self._stations_step("user", user_input)

    async def async_step_reconfigure(self, user_input=None):
        return await self._stations_step("reconfigure", user_input)

    async def _stations_step(self, step_id, user_input=None):
        entry = self._get_reconfigure_entry() if step_id == "reconfigure" else None
        default = list(entry.data[CONF_STATIONS]) if entry else list(DEFAULT_STATIONS)
        errors = {}
        all_stations = False
        if user_input is not None:
            all_stations = user_input.get(CONF_ALL_STATIONS, False)
            try:
                default = read_selection(user_input)
                selection = [s.id for s in STATIONS] if all_stations else default
                stations = selected_stations(selection)
            except ValueError:
                errors["base"] = "invalid_stations"
            else:
                try:
                    await RadioClient(async_get_clientsession(self.hass), stations).fetch()
                except MetadataError:
                    errors["base"] = "cannot_connect"
                else:
                    # Store the same flat list as in every previous beta.
                    data = {CONF_STATIONS: [s.id for s in stations]}
                    if entry:
                        return self.async_update_reload_and_abort(entry, data_updates=data)
                    return self.async_create_entry(title="NL Radio", data=data)
        return self.async_show_form(
            step_id=step_id, data_schema=selection_schema(default, all_stations),
            errors=errors,
            description_placeholders={"selected_count": str(len(default)), "total_count": str(len(STATIONS))},
        )



class NLRadioOptionsFlow(OptionsFlow):
    async def async_step_init(self, user_input=None):
        errors = {}
        if user_input is not None:
            try:
                custom_stations(user_input)
            except ValueError:
                errors["base"] = "invalid_custom_stations"
            else:
                return self.async_create_entry(title="", data=user_input)
        values = user_input if user_input is not None else self.config_entry.options
        return self.async_show_form(step_id="init", errors=errors, data_schema=vol.Schema({
            # Suggested values retain existing selections in the form without
            # restoring them as defaults when the user explicitly clears them.
            vol.Optional(CONF_CUSTOM_STATIONS, description={
                "suggested_value": values.get(CONF_CUSTOM_STATIONS, "")}):
                TextSelector(TextSelectorConfig(multiline=True)),
            vol.Optional(CONF_VISIBLE_MEDIA_PLAYERS, description={
                "suggested_value": visible_media_players(values)}):
                EntitySelector(EntitySelectorConfig(domain="media_player", multiple=True)),
            vol.Required("show_control_center", default=values.get("show_control_center", True)): BooleanSelector(),
            vol.Required(CONF_POLL_INTERVAL, default=str(poll_interval(values))):
                SelectSelector(SelectSelectorConfig(options=[{"value": str(n), "label": f"{n} s"}
                    for n in POLL_INTERVALS], mode=SelectSelectorMode.DROPDOWN)),
        }))
