"""Conservative source detection: never infer a playlist from a track or album."""
import re

_SPOTIFY = re.compile(r"^(?:spotify(?:--[A-Za-z0-9_-]+)?://(?:track|playlist|album)/|spotify:(?:track|playlist|album):|https://open\.spotify\.com/(?:track|playlist|album)/)[A-Za-z0-9]{22}$")
_PLAYLIST = re.compile(r"^(?:spotify(?:--[A-Za-z0-9_-]+)?://playlist/|spotify:playlist:|https://open\.spotify\.com/playlist/)[A-Za-z0-9]{22}$")


def playback_overview(states, visible, radio):
    """Return counts and confirmed source/playlist metadata only."""
    active = [s for s in states if s.state in ("playing", "buffering")
              and (not visible or s.entity_id in visible)]
    sources, playlists = set(), set()
    for state in active:
        a = state.attributes
        uri = a.get("media_content_id")
        if state.entity_id in radio:
            sources.add("radio")
        elif isinstance(uri, str) and _SPOTIFY.fullmatch(uri):
            sources.add("spotify")
            if _PLAYLIST.fullmatch(uri):
                playlists.add(uri)
        else:
            sources.add("unknown")
    return {"count": len(active), "source": next(iter(sources)) if len(sources) == 1 else "mixed" if sources else "idle",
            "playlist": next(iter(playlists)) if len(playlists) == 1 else None}
