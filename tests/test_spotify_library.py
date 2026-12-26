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

    @staticmethod
    def playlist(item_id, *, editable=True, domain="spotify"):
        return SimpleNamespace(
            uri=f"library://playlist/{item_id}", item_id=str(item_id),
            provider="library", name=f"Playlist {item_id}", media_type="playlist",
            is_editable=editable, available=True,
            provider_mappings=[SimpleNamespace(provider_domain=domain)],
        )

    async def test_editable_playlist_list_filters_and_paginates(self):
        rows = [self.playlist(i, editable=False) for i in range(500)]
        rows += [self.playlist(500), self.playlist(501, domain="builtin"),
                 self.playlist(502, editable=False)]
        async def page(*, limit, offset, order_by):
            return rows[offset:offset+limit]
        client = SimpleNamespace(music=SimpleNamespace(
            get_library_playlists=AsyncMock(side_effect=page), add_playlist_tracks=AsyncMock()))
        self.assertEqual(await mod.editable_spotify_playlists(client),
                         [{"uri": "library://playlist/500", "name": "Playlist 500"}])
        self.assertEqual([x.kwargs["offset"] for x in client.music.get_library_playlists.await_args_list],
                         [0, 500])
        client.music.add_playlist_tracks.assert_not_awaited()

    async def test_add_exact_track_to_verified_library_id(self):
        client = SimpleNamespace(music=SimpleNamespace(
            get_item_by_uri=AsyncMock(return_value=self.playlist(42)),
            add_playlist_tracks=AsyncMock()))
        uri = "spotify--abc123://track/1234567890123456789012"
        await mod.add_spotify_playlist_track(client, "library://playlist/42", uri)
        client.music.add_playlist_tracks.assert_awaited_once_with("42", [uri])

    async def test_reject_playlist_id_mismatch_or_noneditable(self):
        client = SimpleNamespace(music=SimpleNamespace(
            get_item_by_uri=AsyncMock(),
            add_playlist_tracks=AsyncMock()))
        uri = "spotify://track/1234567890123456789012"
        for item in [self.playlist(43), self.playlist(42, editable=False),
                     self.playlist(42, domain="builtin")]:
            client.music.get_item_by_uri.return_value = item
            with self.assertRaises(ValueError):
                await mod.add_spotify_playlist_track(client, "library://playlist/42", uri)
        for playlist_uri, track_uri in [
            ("spotify://playlist/1234567890123456789012", uri),
            ("library://playlist/42", "https://example.com/track"),
            ("library://playlist/42", "spotify://album/1234567890123456789012"),
        ]:
            with self.assertRaises(ValueError):
                await mod.add_spotify_playlist_track(client, playlist_uri, track_uri)
        client.music.add_playlist_tracks.assert_not_awaited()

    async def test_queue_read_and_edit_checks_identity(self):
        item = SimpleNamespace(queue_item_id="song2", name="Upcoming")
        queue = SimpleNamespace(queue_id="speaker", current_index=0, items=5,
                                current_item=None, next_item=item)
        api = SimpleNamespace(get_active_queue=AsyncMock(return_value=queue),
                              get_queue_items=AsyncMock(return_value=[item]),
                              move_item=AsyncMock(), delete_item=AsyncMock())
        mass = SimpleNamespace(player_queues=api)
        result = await mod.own_queue_snapshot(mass, "speaker", 2)
        self.assertEqual(result["items"], [{"id": "song2", "name": "Upcoming", "index": 2}])
        self.assertTrue(result["editable"])
        await mod.edit_own_queue(mass, "speaker", "song2", 2, "up")
        api.move_item.assert_awaited_once_with("speaker", "song2", -1)
        await mod.edit_own_queue(mass, "speaker", "song2", 2, "remove")
        api.delete_item.assert_awaited_once_with("speaker", "song2")
        with self.assertRaises(ValueError):
            await mod.edit_own_queue(mass, "speaker", "stale", 2, "remove")
        with self.assertRaises(ValueError):
            await mod.edit_own_queue(mass, "speaker", "song2", 0, "remove")
        with self.assertRaises(ValueError):
            await mod.own_queue_snapshot(mass, "follower")
        self.assertEqual(api.delete_item.await_count, 1)

    async def test_create_playlist_disallows_fallback(self):
        item = self.playlist(10)
        api = SimpleNamespace(create_playlist=AsyncMock(return_value=item))
        self.assertEqual(await mod.create_spotify_playlist(SimpleNamespace(music=api), " Mix "), {"name": item.name})
        api.create_playlist.assert_awaited_once_with("Mix", provider_instance_or_domain="spotify", strict_provider_instance=True)
        api.create_playlist.return_value = self.playlist(11, domain="builtin")
        with self.assertRaises(ValueError):
            await mod.create_spotify_playlist(SimpleNamespace(music=api), "Mix")
