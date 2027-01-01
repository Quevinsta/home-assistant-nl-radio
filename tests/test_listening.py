import unittest
from test_api import STATIONS
from nl_radio_client_test.listening import ListeningMeter, stream_identity

class ListeningTest(unittest.TestCase):
    def test_exact_stream_and_two_players(self):
        station = STATIONS[0]
        meter = ListeningMeter([station])
        meter.observe("a", "playing", station.stream_url, 100)
        meter.observe("b", "playing", station.stream_url, 110)
        self.assertEqual(meter.snapshot(120)[station.id], {"seconds":30,"sessions":2})
        meter.observe("a", "paused", station.stream_url, 120)
        meter.observe("b", "playing", "https://example.com/not-radio", 130)
        self.assertEqual(meter.snapshot(200)[station.id], {"seconds":40,"sessions":2})
        meter.observe("a", "playing", station.stream_url, 200)
        self.assertEqual(meter.snapshot(210)[station.id], {"seconds":50,"sessions":3})
    def test_persistence_and_unknown_stream(self):
        station=STATIONS[0]
        m=ListeningMeter([station],{station.id:{"seconds":50,"sessions":2},"bad":{"seconds":-1,"sessions":0}})
        m.observe("p","playing",station.stream_url+"?other=1",100)
        self.assertEqual(m.snapshot(150),{station.id:{"seconds":50,"sessions":2}})
        self.assertIsNone(stream_identity("file:///etc/passwd"))
        self.assertIsNone(stream_identity("https://user@a.example/a"))


class MusicAssistantListeningTest(unittest.TestCase):
    def setUp(self):
        from nl_radio_client_test.listening import PlayerObservation
        self.player = PlayerObservation
        self.veronica = next(s for s in STATIONS if s.id == "veronica_dab01")
        self.joe = next(s for s in STATIONS if s.id == "joe")
        self.m = ListeningMeter([self.veronica,self.joe])

    def ma(self, entity, *, state="playing", queue="q1", name="Radio Veronica 80s", uri="library://radio/23", device=None, config="ma1", **extra):
        attrs = {"app_id":"music_assistant", "mass_player_type":"player", "active_queue":queue,
                 "media_content_id":uri, "media_album_name":name, "media_title":"Song name", "media_artist":"Artist"}
        attrs.update(extra)
        return self.player(entity,state,attrs,"music_assistant",config,device)

    def test_radio_uri_station_album_and_no_track_false_positive(self):
        matcher=self.m.matcher
        self.assertEqual(matcher.match(self.ma("a")),self.veronica.id)
        self.assertEqual(matcher.match(self.ma("a",uri="radiobrowser--test://radio/123",name=None,media_artist=None,media_title="Veronica 80s")),self.veronica.id)
        self.assertIsNone(matcher.match(self.ma("a",uri="library://track/23")))
        self.assertIsNone(matcher.match(self.ma("a",name="Radio Veronica")))  # not selected
        self.assertIsNone(matcher.match(self.ma("a",name="Veronica 80s other station")))
        self.assertIsNone(matcher.match(self.ma("a",name=None,media_title="Veronica 80s")))  # track artist present
        self.assertIsNone(matcher.match(self.ma("a",state="paused")))
        self.assertIsNone(matcher.match(self.player("a","playing",{"media_content_id":"library://radio/23","media_album_name":"Veronica 80s"})))

    def test_veronica_80s_current_and_legacy_station_names(self):
        for name in ("Veronica 80's", "Radio Veronica 80's Hits", "Veronica De Beste 80s",
                     "Radio Veronica De Beste 80’s", "Veronica Goud van Oud",
                     "Radio Veronica Goud van Oud"):
            with self.subTest(name=name):
                player = self.ma("a", name=name)
                self.assertEqual(self.m.matcher.match(player), self.veronica.id)
                self.m.reconcile([player], 100)
                from datetime import datetime, timezone
                row = self.m.active_radio({}, datetime.now(timezone.utc))["a"]
                self.assertEqual(row["station"], "Veronica 80s")
                self.assertIsNone(row["title"])  # AWTRIX shows LIVE RADIO until track metadata arrives.
        self.assertIsNone(self.m.matcher.match(self.ma("a", name="Veronica De Beste 90s")))
        self.assertIsNone(self.m.matcher.match(self.ma("a", name="Veronica De Beste 80s extra")))

    def test_explicit_radio_url_and_channel(self):
        player = self.ma("a", uri="https://radio.example/stream", name="Track album",
                         media_content_type="radio", media_channel="Veronica De Beste 80s")
        self.assertEqual(self.m.matcher.match(player), self.veronica.id)
        self.assertEqual(self.m.matcher.match(self.ma("a", name="Track album", media_channel="Veronica Goud van Oud")), self.veronica.id)
        self.assertIsNone(self.m.matcher.match(self.ma("a", uri="https://radio.example/stream",
            media_content_type="music", media_channel="Veronica De Beste 80s")))
        self.assertIsNone(self.m.matcher.match(self.ma("a", uri="library://track/23", media_content_type="radio", media_channel="Veronica 80s")))
        self.assertIsNone(self.m.matcher.match(self.ma("a", media_channel="Unknown", name="Veronica 80s")))
        self.assertIsNone(self.m.matcher.match(self.ma("a", state="paused", media_channel="Veronica 80s")))

    def test_queue_dedup_independent_sessions_and_same_device(self):
        a=self.ma("a",device="speaker-a",group_members=["b"])
        b=self.ma("b",device="speaker-b")
        direct=self.player("sonos","playing",{"media_content_id":self.veronica.stream_url},"sonos",None,"speaker-a")
        solo=self.player("solo","playing",{"media_content_id":self.veronica.stream_url},"sonos",None,"speaker-c")
        independent=self.ma("c",queue="q2",device="speaker-d")
        self.m.reconcile([a,b,direct],100)
        self.assertEqual(self.m.snapshot(110)[self.veronica.id],{"seconds":10,"sessions":1})
        self.m.reconcile([a,b,direct,solo,independent],110)
        self.assertEqual(self.m.snapshot(120)[self.veronica.id],{"seconds":40,"sessions":3})
        self.m.reconcile([self.ma("a",state="paused"),self.ma("b",state="paused"),solo,independent],120)
        self.assertEqual(self.m.snapshot(130)[self.veronica.id],{"seconds":60,"sessions":3})
        self.m.reconcile([],130)
        self.assertEqual(self.m.snapshot(150)[self.veronica.id],{"seconds":60,"sessions":3})

    def test_queue_change_and_separate_servers(self):
        a=self.ma("a");b=self.ma("b");c=self.ma("c",config="ma2")
        self.m.reconcile([a,b,c],100)
        self.assertEqual(self.m.snapshot(120)[self.veronica.id],{"seconds":40,"sessions":2})
        new=self.ma("a",name="JOE",uri="library://radio/56")
        # Group members update asynchronously; hold the old station until coherent.
        self.m.reconcile([new,b,c],120)
        self.assertNotIn(self.joe.id,self.m.snapshot(121))
        self.m.reconcile([new,self.ma("b",name="JOE",uri="library://radio/56"),c],121)
        self.assertEqual(self.m.snapshot(131)[self.joe.id],{"seconds":10,"sessions":1})

    def test_unknown_alias_and_direct_url_on_ma(self):
        self.assertEqual(self.m.matcher.match(self.ma("a",uri=self.veronica.stream_url,name=None)),self.veronica.id)
        # Unknown library ID is not a station mapping; names are authoritative.
        self.assertIsNone(self.m.matcher.match(self.ma("a",uri="library://radio/23",name="Unknown")))
        self.assertEqual(self.m.matcher.match(self.ma("a",uri="library://radio/23",name="JOE")),self.joe.id)

    def test_every_catalogue_station_matches_direct_builtin_and_library_radio(self):
        # Exercise the actual catalogue, not a few manually chosen stations.
        # All 100 built-in URLs must identify the new station even with a
        # stale/different album or channel during a source switch.
        from datetime import datetime, timezone
        from nl_radio_client_test.listening import playback_changes
        now = datetime.now(timezone.utc)
        meter = ListeningMeter(STATIONS)
        self.assertEqual(len(meter.urls), len(STATIONS))
        for index, station in enumerate(STATIONS):
            with self.subTest(station=station.id):
                uri = "builtin://radio/" + station.stream_url
                p = self.ma("player", uri=uri, name="Old album",
                            media_channel="Old channel", media_content_type="music")
                previous = dict(meter.player_stations)
                meter.reconcile([p], 100 + index)
                self.assertEqual(meter.active_radio({}, now)["player"]["station_key"], station.id)
                self.assertEqual(list(playback_changes(previous, meter.player_stations))[0]["station"], station.id)
                self.assertEqual(meter.matcher.match(self.ma("player", uri=station.stream_url)), station.id)
                self.assertEqual(meter.matcher.match(self.ma("player", uri="library://radio/42", name=station.name)), station.id)
        meter.reconcile([self.ma("player", state="paused", uri=uri)], 200)
        self.assertEqual(meter.active_radio({}, now), {})

    def test_switch_veronica_to_100nl_real_builtin_uri(self):
        from datetime import datetime, timezone
        from nl_radio_client_test.api import Track
        veronica = next(s for s in STATIONS if s.id == "veronica_veronica")
        nl100 = next(s for s in STATIONS if s.id == "100nl_100pnl")
        now = datetime.now(timezone.utc)
        meter = ListeningMeter([veronica, nl100])
        meter.reconcile([self.ma("player", uri="library://radio/23", name=veronica.name)], 100)
        p = self.ma("player", uri="builtin://radio/https://stream.100p.nl/100pnl",
                    name="100%NL FM Stream", media_channel=None, media_content_type="music",
                    media_artist="Example artist", media_title="Example title")
        self.assertTrue(meter.reconcile([p], 110))
        rows = meter.active_radio({nl100.id: Track("Example artist", "Example title", now, 180, None)}, now)
        self.assertEqual(rows["player"]["station_key"], "100nl_100pnl")
        self.assertEqual(rows["player"]["station"], "100% NL")
        self.assertEqual(rows["player"]["title"], "Example title")
        self.assertEqual(meter.matcher.match(self.ma("player", uri="library://radio/56", name="100%NL FM Stream")), nl100.id)

    def test_builtin_url_does_not_inherit_stale_label_or_match_other_players(self):
        matcher = self.m.matcher
        for uri in (
            "builtin://radio/https://unrelated.example/radio",
            "builtin://radio/https://stream.100p.nl/100pnl",  # not configured in this matcher
            "builtin://radio/https://user@stream.radioveronica.nl/dab01",
            "builtin://radio/https://stream.radioveronica.nl/dab01?different=1",
            "builtin://track/" + self.veronica.stream_url,
        ):
            self.assertIsNone(matcher.match(self.ma("player", uri=uri)))
        wrapped = "builtin://radio/" + self.veronica.stream_url
        self.assertIsNone(matcher.match(self.player("direct", "playing", {"media_content_id": wrapped})))
        self.assertIsNone(matcher.match(self.ma("player", uri=wrapped, state="paused")))

    def test_active_player_mapping_tracks_switch_and_pause(self):
        from datetime import datetime, timedelta, timezone
        from nl_radio_client_test.api import Track
        now = datetime.now(timezone.utc)
        tracks = {self.veronica.id: Track("A", "One", now, 180, None),
                  self.joe.id: Track("B", "Two", now, 180, None)}
        a, b = self.ma("a"), self.ma("b", queue="q2", name="JOE")
        self.m.reconcile([a, b], 100)
        rows = self.m.active_radio(tracks, now)
        self.assertEqual(rows["a"]["station_key"], self.veronica.id)
        self.assertEqual(rows["a"]["title"], "One")
        self.assertEqual(rows["a"]["station_color"], [0, 155, 255])
        self.assertEqual(rows["b"]["station_key"], self.joe.id)
        self.assertEqual(rows["b"]["title"], "Two")
        self.m.reconcile([self.ma("a", name="JOE"), b], 110)
        self.assertEqual(self.m.active_radio(tracks, now)["a"]["title"], "Two")
        self.assertEqual(self.m.active_radio(tracks, now)["a"]["station_color"], rows["b"]["station_color"])
        self.m.reconcile([self.ma("a", state="paused"), b], 120)
        self.assertNotIn("a", self.m.active_radio(tracks, now))
        self.assertIsNone(self.m.active_radio(tracks, now, False)["b"]["title"])
        self.assertIsNone(self.m.active_radio(tracks, now + timedelta(hours=1))["b"]["title"])
        self.m.reconcile([self.ma("a", uri="library://track/23"), b], 130)
        self.assertNotIn("a", self.m.active_radio(tracks, now))

    def test_group_member_change_notifies_without_new_session(self):
        a,b = self.ma("a"), self.ma("b")
        self.m.reconcile([a,b], 100)
        self.assertTrue(self.m.reconcile([a,self.ma("b", state="paused")], 110))
        self.assertEqual(self.m.player_stations, {"a":self.veronica.id})
        self.assertEqual(self.m.snapshot(120)[self.veronica.id]["sessions"], 1)
        self.assertEqual(self.m.snapshot(120)[self.veronica.id]["seconds"], 20)

    def test_direct_stream_active_player(self):
        from datetime import datetime,timezone
        p = self.player("sonos", "playing", {"media_content_id": self.joe.stream_url})
        self.m.reconcile([p],100)
        self.assertEqual(self.m.active_radio({},datetime.now(timezone.utc))["sonos"]["station"], "JOE")


    def test_own_media_source_id_and_unselected_station(self):
        p = self.player("a", "playing", {"media_content_id": "media-source://nl_radio/station/joe"})
        self.assertEqual(self.m.matcher.match(p), "joe")
        for uri in ("media-source://nl_radio/station/npo_radio2", "media-source://nl_radio/station/joe/extra",
                    "media-source://other/station/joe", "media-source://nl_radio/station/joe?x=1"):
            self.assertIsNone(self.m.matcher.match(self.player("a", "playing", {"media_content_id": uri})))

    def test_ma_track_text_stays_separate_and_refreshes(self):
        from datetime import datetime, timezone
        now = datetime.now(timezone.utc)
        self.m.reconcile([self.ma("a")], 100)
        row = self.m.active_radio({}, now)["a"]
        self.assertIsNone(row["title"])
        self.assertEqual(row["player_title"], "Song name")
        self.assertTrue(self.m.reconcile([self.ma("a", media_title="Next track")], 110))
        self.assertEqual(self.m.active_radio({}, now)["a"]["player_title"], "Next track")
        self.assertEqual(self.m.snapshot(111)[self.veronica.id]["sessions"], 1)
        # A station switch that still reports the last number must not reuse it.
        switched = self.ma("a", name="JOE", uri="library://radio/56", media_title="Next track")
        self.m.reconcile([switched], 120)
        self.assertIsNone(self.m.active_radio({}, now)["a"]["player_title"])
        self.m.reconcile([switched], 121)
        self.assertIsNone(self.m.active_radio({}, now)["a"]["player_title"])
        self.m.reconcile([self.ma("a", name="JOE", uri="library://radio/56", media_title="New track")], 122)
        self.assertEqual(self.m.active_radio({}, now)["a"]["player_title"], "New track")
        self.m.reconcile([self.ma("a", uri="library://track/23")], 123)
        self.assertEqual(self.m.active_radio({}, now), {})

    def test_joe_qmusic_player_metadata_artist_casing_only(self):
        from datetime import datetime, timezone
        for station in (s for s in STATIONS if s.brand in {"joe", "qmusic"}):
            with self.subTest(station=station.id):
                meter = ListeningMeter([station])
                meter.reconcile([self.ma("a",name=station.name,uri=station.stream_url,
                    media_artist="TAYLOR SWIFT",media_title="ALL CAPS TITLE")],100)
                row = meter.active_radio({},datetime.now(timezone.utc))["a"]
                self.assertEqual(row["player_artist"], "Taylor Swift")
                self.assertEqual(row["player_title"], "ALL CAPS TITLE")

    def test_playback_transitions_only_when_station_changes(self):
        from nl_radio_client_test.listening import playback_changes
        self.assertEqual(list(playback_changes({}, {"a":"joe"})), [
            {"media_player":"a", "previous_station":None, "station":"joe", "action":"started"}])
        self.assertEqual(list(playback_changes({"a":"joe"}, {"a":"joe"})), [])
        self.assertEqual(list(playback_changes({"a":"joe"}, {"a":"veronica_dab01"}))[0]["action"], "changed")
        self.assertEqual(list(playback_changes({"a":"joe"}, {}))[0]["action"], "stopped")

    def test_sleep_timer_fingerprint_ignores_track_but_not_radio_or_queue(self):
        from nl_radio_client_test.listening import playback_fingerprint
        attrs = self.ma("a").attrs
        first = playback_fingerprint("playing", attrs)
        self.assertEqual(first, playback_fingerprint("paused", {**attrs, "media_title":"Another song"}))
        self.assertNotEqual(first, playback_fingerprint("playing", {**attrs, "media_album_name":"JOE"}))
        self.assertNotEqual(first, playback_fingerprint("playing", {**attrs, "active_queue":"q2"}))
        self.assertIsNone(playback_fingerprint("idle", attrs))
