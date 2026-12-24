"""Offline regression for Spotify attribution without provider browse folders."""
from types import SimpleNamespace
from unittest import IsolatedAsyncioTestCase
from unittest.mock import AsyncMock, Mock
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
            limit=500, order_by="sort_name"
        )

    async def test_unfiltered_library_instance_mapping(self):
        async def library(**kwargs):
            # Reproduce servers that fail to match provider-domain filters.
            if kwargs.get("provider"):
                return []
            return [
                SimpleNamespace(uri="library://playlist/7", provider="library",
                    provider_mappings=[SimpleNamespace(provider_instance="spotify--TEhDkMvN")]),
                SimpleNamespace(uri="library://playlist/8", provider="library",
                    provider_mappings=[SimpleNamespace(provider_domain="builtin")]),
                SimpleNamespace(uri="library://playlist/9", provider="library",
                    provider_mappings=[SimpleNamespace(provider_domain="spotify", provider_instance="spotify--other")]),
                SimpleNamespace(uri="library://playlist/10", provider="library",
                    provider_mappings=[SimpleNamespace(provider_domain="notspotify")]),
            ]
        client = SimpleNamespace(music=SimpleNamespace(get_library_playlists=AsyncMock(side_effect=library)))
        self.assertEqual(await mod.confirmed_spotify_uris(client, [
            "library://playlist/9", "library://playlist/8", "library://playlist/7",
            "library://playlist/10",
        ]), ["library://playlist/9", "library://playlist/7"])
        client.music.get_library_playlists.assert_awaited_once_with(limit=500, order_by="sort_name")

    async def test_no_candidates_no_request(self):
        client = SimpleNamespace(music=SimpleNamespace(get_library_playlists=AsyncMock()))
        self.assertEqual(await mod.confirmed_spotify_uris(client, ["other://playlist/1"]), [])
        client.music.get_library_playlists.assert_not_awaited()


    async def test_playlist_pages_preserve_raw_offsets_and_duplicates(self):
        def track(n, available=True):
            return SimpleNamespace(media_type="track", uri=f"library://track/{n}", name=f"Track {n}",
                available=available, artists=[SimpleNamespace(name="Artist")])
        tracks = [track(n) for n in range(1500)]
        tracks[19] = track(18)  # duplicate playlist position, not a duplicate to remove
        tracks[500] = track(500, available=False)
        async def page(_id, _provider, *, limit, offset):
            return tracks[offset:offset+limit]
        client = SimpleNamespace(
            music=SimpleNamespace(
                get_item_by_uri=AsyncMock(return_value=SimpleNamespace(media_type="playlist", item_id="9", provider="library")),
                get_playlist_tracks=AsyncMock(side_effect=page),
            ),
            get_media_item_image_url=Mock(return_value=None),
        )
        result = []
        offset = 0
        while offset is not None:
            data = await mod.playlist_track_page(client, "library://playlist/9", offset)
            result += data["children"]
            offset = data["next_offset"]
        self.assertEqual(len(result), 1499)
        self.assertEqual(result[-1]["media_content_id"], "library://track/1499")
        self.assertEqual(result[18]["media_content_id"], result[19]["media_content_id"])
        self.assertEqual([x.kwargs["offset"] for x in client.music.get_playlist_tracks.await_args_list], [0,500,1000,1500])

    async def test_reject_non_playlist_uri_before_read(self):
        client = SimpleNamespace(music=SimpleNamespace(get_item_by_uri=AsyncMock()))
        with self.assertRaises(ValueError):
            await mod.playlist_track_page(client, "library://track/9", 0)
        client.music.get_item_by_uri.assert_not_awaited()
