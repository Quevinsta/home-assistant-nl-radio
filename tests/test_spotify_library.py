"""Offline regression for Spotify attribution without provider browse folders."""
from types import SimpleNamespace
from unittest import IsolatedAsyncioTestCase
from unittest.mock import AsyncMock
from pathlib import Path
import importlib.util

spec = importlib.util.spec_from_file_location(
    "spotify_library", Path(__file__).resolve().parents[1]
    / "custom_components/nl_radio/spotify_library.py"
)
mod = importlib.util.module_from_spec(spec)
spec.loader.exec_module(mod)


class SpotifyLibraryTest(IsolatedAsyncioTestCase):
    async def test_only_confirmed_existing_library_ids(self):
        def row(uri, domain):
            return SimpleNamespace(uri=uri, provider_mappings=[
                SimpleNamespace(provider_domain=domain)
            ])

        client = SimpleNamespace(music=SimpleNamespace(
            get_library_playlists=AsyncMock(return_value=[
                row("library://playlist/7", "spotify"),
                row("library://playlist/8", "builtin"),
                row("library://playlist/10", "spotify"),
            ])
        ))
        self.assertEqual(await mod.confirmed_spotify_uris(client, [
            "library://playlist/8", "library://playlist/7",
            "library://playlist/7", "library://track/10",
        ]), ["library://playlist/7"])
        client.music.get_library_playlists.assert_awaited_once_with(
            provider="spotify", limit=500, order_by="sort_name"
        )

    async def test_no_candidates_no_request(self):
        client = SimpleNamespace(music=SimpleNamespace(get_library_playlists=AsyncMock()))
        self.assertEqual(await mod.confirmed_spotify_uris(client, ["other://playlist/1"]), [])
        client.music.get_library_playlists.assert_not_awaited()
