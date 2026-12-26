from types import SimpleNamespace
from unittest import TestCase
from pathlib import Path
import importlib.util
spec = importlib.util.spec_from_file_location("playback_overview", Path(__file__).resolve().parents[1] / "custom_components/nl_radio/playback_overview.py")
mod = importlib.util.module_from_spec(spec)
spec.loader.exec_module(mod)

class PlaybackOverviewTest(TestCase):
    def test_confirmed_source_and_visibility(self):
        states = [SimpleNamespace(entity_id="media_player.a", state="playing", attributes={"media_content_id": "spotify://track/" + "a"*22}),
                  SimpleNamespace(entity_id="media_player.b", state="playing", attributes={}),
                  SimpleNamespace(entity_id="media_player.c", state="idle", attributes={})]
        self.assertEqual(mod.playback_overview(states, ["media_player.a"], {}), {"count": 1, "source": "spotify", "playlist": None})
        self.assertEqual(mod.playback_overview(states, [], {"media_player.b": "radio"})["source"], "mixed")
        self.assertEqual(mod.playback_overview(states, ["media_player.c"], {})["source"], "idle")
        states[0].attributes["media_content_id"] = "spotify://playlist/" + "a"*22
        self.assertEqual(mod.playback_overview(states, ["media_player.a"], {})["playlist"], states[0].attributes["media_content_id"])
