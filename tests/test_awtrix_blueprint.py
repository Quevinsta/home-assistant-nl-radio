"""Render the published MQTT templates with representative sensor attributes."""
import json
from pathlib import Path
import unittest
import yaml
try:
    from jinja2 import Environment, StrictUndefined
except ImportError:
    Environment = StrictUndefined = None


class InputLoader(yaml.SafeLoader):
    pass


InputLoader.add_constructor("!input", lambda loader, node: loader.construct_scalar(node))
PATH = Path(__file__).resolve().parents[1] / "blueprints/automation/quevinsta/nl_radio_awtrix.yaml"


@unittest.skipIf(Environment is None, "Install Jinja2 for blueprint rendering tests")
class AWTRIXBlueprintTests(unittest.TestCase):
    def setUp(self):
        self.doc = yaml.load(PATH.read_text(), Loader=InputLoader)
        self.action = next(a["data"] for a in self.doc["actions"] if a.get("action") == "mqtt.publish")
        self.env = Environment(undefined=StrictUndefined)
        self.env.filters["to_json"] = lambda value: json.dumps(value, ensure_ascii=False)

    def render(self, firmware, attrs=None, available=True, uppercase=True, show_station=True, two_rows=True, station_label="", player="", prefix=" awtrixng-77b9d7/ ",
               use_station_colors=True, text_color=None, use_player_metadata=False, source_state=None):
        if attrs is None:
            attrs = {"station": "Radio Veronica", "artist": "Bob Marley", "title": "One Love"}
        data = dict(source="sensor.veronica_now_playing", player=player, prefix=prefix,
                    firmware=firmware, two_rows=two_rows, station_color=[0, 155, 255],
                    use_station_colors=use_station_colors, use_player_metadata=use_player_metadata,
                    station_label=station_label, track_font="matrix-chunky8x",
                    text_color=text_color if text_color is not None else [255, 255, 255], lifetime=100,
                    uppercase=uppercase, show_station=show_station, scroll_speed=80,
                    states=lambda _: source_state or ("playing" if available else "unavailable"),
                    has_value=lambda _: available, state_attr=lambda _, key: attrs.get(key))
        topic = self.env.from_string(self.action["topic"]).render(**data).strip()
        raw = self.env.from_string(self.action["payload"]).render(**data).strip()
        return topic, json.loads(raw) if raw else ""

    def test_ng_protocol(self):
        topic, payload = self.render("awtrix_ng", show_station=False)
        self.assertEqual(topic, "awtrixng-77b9d7/cmd/apps/pushed/nl_radio")
        self.assertEqual(payload["lifetimeMs"], 100000)
        self.assertEqual(payload["lifetimeExpiry"], "remove")
        self.assertEqual(payload["layout"]["version"], 1)
        self.assertEqual(payload["layout"]["regions"], [
            {"id": "heading", "box": [0, 0, 52, 6], "text": "RADIO VERONICA",
             "font": "small", "color": [0, 155, 255], "textCase": "upper",
             "align": "center", "scroll": {"mode": "wrap", "speed": 80, "whenFits": "static"}},
            {"id": "track", "box": [0, 6, 52, 10], "text": "BOB MARLEY - ONE LOVE",
             "font": "matrix-chunky8x", "color": [255, 255, 255], "textCase": "upper",
             "scroll": {"mode": "wrap", "speed": 80, "whenFits": "static"}},
        ])

    def test_full_veronica_name_respects_case_and_fits(self):
        _, payload = self.render("awtrix_ng", uppercase=False)
        heading = payload["layout"]["regions"][0]
        self.assertEqual(heading["text"], "Radio Veronica")
        self.assertEqual(heading["scroll"]["whenFits"], "static")
        _, payload = self.render("awtrix_ng", attrs={"station": "Radio Noordzee", "artist": "Artist", "title": "Song"})
        self.assertEqual(payload["layout"]["regions"][0]["text"], "NOORDZEE")

    def test_legacy_protocol_and_default(self):
        self.assertEqual(self.doc["blueprint"]["input"]["firmware"]["default"], "awtrix3")
        topic, payload = self.render("awtrix3", uppercase=False, show_station=False)
        self.assertEqual(topic, "awtrixng-77b9d7/custom/nl_radio")
        self.assertEqual(payload, {"text": "Bob Marley - One Love", "color": [255, 255, 255],
                                  "lifetime": 100, "scrollSpeed": 80})

    def test_ng_single_row(self):
        _, payload = self.render("awtrix_ng", two_rows=False)
        self.assertEqual(payload, {"text": "RADIO VERONICA - BOB MARLEY - ONE LOVE",
                                  "textColor": [255, 255, 255], "textCase": "upper",
                                  "lifetimeMs": 100000, "scroll": {"speed": 80}})

    def test_label_override_and_mixed_case(self):
        _, payload = self.render("awtrix_ng", uppercase=False, station_label="Veronica 80s")
        heading, track = payload["layout"]["regions"]
        self.assertEqual(heading["text"], "Veronica 80s")
        self.assertEqual(track["text"], "Bob Marley - One Love")
        self.assertEqual(heading["textCase"], "asTyped")
        self.assertEqual(track["textCase"], "asTyped")

    def test_ng_no_station(self):
        _, payload = self.render("awtrix_ng", {"artist": "Example", "title": "Song"},
                                 uppercase=False)
        heading, track = payload["layout"]["regions"]
        self.assertEqual(heading["text"], "NL Radio")
        self.assertEqual(track["text"], "Example - Song")

    def test_invalid_prefix_condition(self):
        template = self.env.from_string(self.doc["actions"][0]["value_template"])
        for prefix in ("", " / ", "awtrix/#", "awtrix/+"):
            self.assertEqual(template.render(prefix=prefix).strip(), "False")
        self.assertEqual(template.render(prefix=" awtrix/ ").strip(), "True")

    def test_delete_on_missing_metadata(self):
        for firmware in ("awtrix3", "awtrix_ng"):
            for attrs, available in (({}, True), ({"artist": "Test"}, True), (None, False)):
                with self.subTest(firmware=firmware, attrs=attrs, available=available):
                    self.assertEqual(self.render(firmware, attrs, available)[1], "")
        self.assertFalse(self.action["retain"])


    def test_auto_follows_selected_player_and_ignores_fixed_label(self):
        player = "media_player.platenkast"
        rows = {player: {"station": "Radio Veronica", "artist": "Artist A", "title": "Song A"},
                "media_player.kitchen": {"station": "JOE", "artist": "Artist B", "title": "Song B"}}
        attrs = {"nl_radio_kind": "listening", "active_players": rows}
        _, payload = self.render("awtrix_ng", attrs, player=player, station_label="Old label")
        self.assertEqual(payload["layout"]["regions"][0]["text"], "RADIO VERONICA")
        self.assertEqual(payload["layout"]["regions"][1]["text"], "ARTIST A - SONG A")
        rows[player] = {"station": "NPO Radio 2", "artist": "Artist C", "title": "Song C"}
        _, payload = self.render("awtrix_ng", attrs, player=player)
        self.assertEqual(payload["layout"]["regions"][0]["text"], "NPO RADIO 2")
        self.assertEqual(payload["layout"]["regions"][1]["text"], "ARTIST C - SONG C")
        del rows[player]
        for firmware in ("awtrix_ng", "awtrix3"):
            self.assertEqual(self.render(firmware, attrs, player=player)[1], "")

    def test_actual_veronica_80s_music_assistant_metadata(self):
        # Sanitized real MA attribute shape reported for this radio channel.
        from datetime import datetime, timezone
        from test_api import STATIONS, api
        from nl_radio_client_test.listening import ListeningMeter, PlayerObservation
        station = next(s for s in STATIONS if s.id == "veronica_dab01")
        meter = ListeningMeter([station])
        player = "media_player.test"
        observation = PlayerObservation(player, "playing", {
            "media_content_id": "library://radio/23", "media_content_type": "music",
            "media_album_name": "Radio Veronica De Beste 80s",
            "media_title": "Poison", "media_artist": "Alice Cooper",
            "app_id": "music_assistant", "mass_player_type": "unknown",
            "active_queue": "test-queue",
        }, "music_assistant")
        meter.reconcile([observation], 100)
        now = datetime.now(timezone.utc)
        attrs = {"nl_radio_kind": "listening", "active_players": meter.active_radio({
            station.id: api.Track("Alice Cooper", "Poison", now, 240, None)
        }, now)}
        _, payload = self.render("awtrix_ng", attrs, player=player)
        heading, track = payload["layout"]["regions"]
        self.assertEqual(heading["text"], "VERONICA 80S")
        self.assertEqual(heading["color"], [0, 155, 255])
        self.assertEqual(track["text"], "ALICE COOPER - POISON")
        self.assertEqual(track["color"], [255, 255, 255])
        # Without track metadata, still display the station rather than removing the app.
        attrs["active_players"] = meter.active_radio({}, now)
        _, payload = self.render("awtrix_ng", attrs, player=player)
        self.assertEqual(payload["layout"]["regions"][1]["text"], "BRON NIET BESCHIKBAAR")

    def test_switch_veronica_to_100nl_builtin_radio(self):
        from datetime import datetime, timezone
        from test_api import STATIONS, api
        from nl_radio_client_test.listening import ListeningMeter, PlayerObservation
        meter = ListeningMeter(STATIONS)
        player = "media_player.test"
        now = datetime.now(timezone.utc)
        for key, uri, album, heading in (
            ("veronica_veronica", "library://radio/23", "Radio Veronica", "RADIO VERONICA"),
            ("100nl_100pnl", "builtin://radio/https://stream.100p.nl/100pnl",
             "100%NL FM Stream", "100% NL"),
        ):
            meter.reconcile([PlayerObservation(player, "playing", {
                "media_content_id": uri, "media_content_type": "music",
                "media_album_name": album, "media_channel": None,
                "media_artist": "Example Artist", "media_title": "Example Title",
            }, "music_assistant")], 100)
            attrs = {"nl_radio_kind": "listening", "active_players": meter.active_radio({
                key: api.Track("Example Artist", "Example Title", now, 180, None)
            }, now)}
            _, payload = self.render("awtrix_ng", attrs, player=player)
            self.assertEqual(payload["layout"]["regions"][0]["text"], heading)
            self.assertEqual(payload["layout"]["regions"][1]["text"], "EXAMPLE ARTIST - EXAMPLE TITLE")
            _, payload = self.render("awtrix3", attrs, player=player)
            self.assertEqual(payload["text"], heading + " - EXAMPLE ARTIST - EXAMPLE TITLE")

    def test_auto_without_current_track_and_legacy(self):
        player = "media_player.platenkast"
        attrs = {"nl_radio_kind": "listening", "active_players": {
            player: {"station": "JOE", "artist": None, "title": None}}}
        _, payload = self.render("awtrix_ng", attrs, player=player)
        self.assertEqual(payload["layout"]["regions"][1]["text"], "PROGRAMMA")
        _, payload = self.render("awtrix3", attrs, player=player, show_station=False)
        self.assertEqual(payload["text"], "JOE - PROGRAMMA")
        self.assertEqual(self.render("awtrix_ng", attrs)[1], "")
        self.assertEqual(self.render("awtrix_ng", attrs, player=player, available=False)[1], "")

    def test_station_color_switch_and_independent_track_color(self):
        player = "media_player.example"
        for station, rgb in (("Radio Veronica", [0, 155, 255]),
                             ("100% NL", [255, 140, 0]),
                             ("NPO Radio 2", [255, 35, 35])):
            attrs = {"nl_radio_kind": "listening", "active_players": {
                player: {"station": station, "station_color": rgb,
                         "artist": "Artist", "title": "Title"}}}
            for track_color in ([255, 255, 255], [10, 20, 30]):
                _, payload = self.render("awtrix_ng", attrs, player=player, text_color=track_color)
                heading, track = payload["layout"]["regions"]
                self.assertEqual(heading["color"], rgb)
                self.assertEqual(track["color"], track_color)
            _, payload = self.render("awtrix_ng", attrs, player=player, use_station_colors=False)
            self.assertEqual(payload["layout"]["regions"][0]["color"], [0, 155, 255])

    def test_fixed_station_color_and_legacy_fallback(self):
        self.assertTrue(self.doc["blueprint"]["input"]["use_station_colors"]["default"])
        self.assertEqual(self.doc["blueprint"]["input"]["color"]["default"], [255, 255, 255])
        attrs = {"station": "100% NL", "station_color": [255, 140, 0],
                 "artist": "Artist", "title": "Title"}
        _, payload = self.render("awtrix_ng", attrs)
        self.assertEqual(payload["layout"]["regions"][0]["color"], [255, 140, 0])
        for invalid in (None, "red", [10, 20]):
            attrs["station_color"] = invalid
            _, payload = self.render("awtrix_ng", attrs)
            self.assertEqual(payload["layout"]["regions"][0]["color"], [0, 155, 255])

    def test_player_track_fallback_is_opt_in_and_feed_has_priority(self):
        player = "media_player.test"
        row = {"station": "Radio Veronica", "artist": None, "title": None,
               "player_artist": "Alice Cooper", "player_title": "Poison"}
        attrs = {"nl_radio_kind": "listening", "active_players": {player: row}}
        _, payload = self.render("awtrix_ng", attrs, player=player)
        self.assertEqual(payload["layout"]["regions"][1]["text"], "PROGRAMMA")
        _, payload = self.render("awtrix_ng", attrs, player=player, use_player_metadata=True)
        self.assertEqual(payload["layout"]["regions"][1]["text"], "ALICE COOPER - POISON")
        row.update(artist="Feed artist", title="Feed track")
        _, payload = self.render("awtrix_ng", attrs, player=player, use_player_metadata=True)
        self.assertEqual(payload["layout"]["regions"][1]["text"], "FEED ARTIST - FEED TRACK")
        _, payload = self.render("awtrix_ng", attrs, player=player, use_player_metadata=True, available=False)
        self.assertEqual(payload, "")

    def test_broadcast_labels_in_fixed_and_automatic_modes(self):
        player = "media_player.test"
        for kind, label in (("news", "Nieuws"), ("advertising", "Reclame"), ("jingle", "Jingle"), (None, "Programma")):
            fixed = {"nl_radio_kind": "now_playing", "station": "JOE", "broadcast_kind": kind}
            row = {"station": "JOE", "artist": None, "title": None, "broadcast_kind": kind,
                   "metadata_status": "online", "player_artist": "Previous", "player_title": "Song"}
            automatic = {"nl_radio_kind": "listening", "active_players": {player: row}}
            for firmware in ("awtrix_ng", "awtrix3"):
                with self.subTest(kind=kind, firmware=firmware):
                    _, payload = self.render(firmware, fixed, available=False, source_state="unknown", uppercase=False)
                    actual = payload["layout"]["regions"][1]["text"] if firmware == "awtrix_ng" else payload["text"]
                    self.assertEqual(actual, label if firmware == "awtrix_ng" else "JOE - " + label)
                    _, payload = self.render(firmware, automatic, player=player, uppercase=False, use_player_metadata=bool(kind))
                    actual = payload["layout"]["regions"][1]["text"] if firmware == "awtrix_ng" else payload["text"]
                    self.assertEqual(actual, label if firmware == "awtrix_ng" else "JOE - " + label)
        _, payload = self.render("awtrix_ng", {"nl_radio_kind": "now_playing", "station": "JOE",
                                 "broadcast_kind": "news"}, available=False, source_state="unavailable")
        self.assertEqual(payload["layout"]["regions"][1]["text"], "BRON NIET BESCHIKBAAR")
        row.update(metadata_status="stream_only")
        _, payload = self.render("awtrix_ng", automatic, player=player)
        self.assertEqual(payload["layout"]["regions"][1]["text"], "LIVE RADIO")

    def test_programme_label_in_ng_single_row(self):
        attrs = {"nl_radio_kind": "now_playing", "station": "JOE"}
        for uppercase, expected in ((True, "PROGRAMMA"), (False, "Programma")):
            _, payload = self.render("awtrix_ng", attrs, two_rows=False,
                                     uppercase=uppercase, show_station=False)
            self.assertEqual(payload["text"], expected)

    def test_all_long_headings_can_scroll_when_needed(self):
        _, payload = self.render("awtrix_ng", {"station": "538 Dance Department", "artist": "Artist", "title": "Title"})
        self.assertEqual(payload["layout"]["regions"][0]["scroll"]["whenFits"], "static")
