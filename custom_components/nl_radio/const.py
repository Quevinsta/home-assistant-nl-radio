"""Public station catalogue, verified 2026-12-15."""
from dataclasses import dataclass

DOMAIN = "nl_radio"
CONF_STATIONS = "stations"
API_URL = "https://api.mediahuisradio.nl/api/nowplaying/multiple"
POLL_SECONDS = 30

@dataclass(frozen=True)
class Station:
    id: str
    name: str
    provider: str
    brand: str
    key: str
    stream_url: str
    website: str
    broadcaster: str

def mediahuis(brand: str, host: str, website: str, entries: tuple[tuple[str, str], ...]):
    return tuple(
        Station(f"{brand}_{key}", name, "mediahuis", brand, key,
                f"https://{host}/{key}", website, "Mediahuis Radio")
        for key, name in entries
    )

def npo(key, name, website, stream):
    return Station(f"npo_{key}", name, "npo", "npo", key,
                   f"https://icecast.omroep.nl/{stream}-bb-mp3",
                   website, "NPO")

STATIONS = (
    *mediahuis("veronica", "stream.radioveronica.nl", "https://www.radioveronica.nl/", (
        ("veronica", "Radio Veronica"), ("dab02", "Veronica Non-Stop"),
        ("dab01", "Veronica 80s"), ("web07", "Veronica Rock Radio"),
        ("web06", "Veronica Top 3000"),
    )),
    *mediahuis("100nl", "stream.100p.nl", "https://www.100p.nl/", (
        ("100pnl", "100% NL"), ("web02", "100% NL Non-stop"), ("web01", "100% NL Feest"),
        ("web03", "100% NL 70s & 80s"), ("web04", "100% NL 90s & 00s"),
    )),
    *mediahuis("slam", "stream.slam.nl", "https://www.slam.nl/", (
        ("slam", "SLAM!"), ("web10", "SLAM! Non-stop"),
        ("web16", "SLAM! Housuh in de Pauzuh"), ("web13", "SLAM! MixMarathon"),
        ("web08", "SLAM! 90s"), ("web15", "SLAM! 00s"), ("web14", "SLAM! 10s"),
        ("web12", "SLAM! The Boom Room"), ("web11", "SLAM! WKNDMX"), ("web09", "SLAM! Juize"),
    )),
    npo("radio1", "NPO Radio 1", "https://www.nporadio1.nl/", "radio1"),
    npo("radio2", "NPO Radio 2", "https://www.nporadio2.nl/", "radio2"),
    npo("3fm", "NPO 3FM", "https://www.npo3fm.nl/", "3fm"),
    npo("klassiek", "NPO Klassiek", "https://www.npoklassiek.nl/", "radio4"),
    npo("radio5", "NPO Radio 5", "https://www.nporadio5.nl/", "radio5"),
    npo("funx", "NPO FunX", "https://www.funx.nl/", "funx"),
    npo("blend", "NPO Blend", "https://www.npoblend.nl/", "npoblend"),
)
STATION_BY_ID = {s.id: s for s in STATIONS}
DEFAULT_STATIONS = tuple(s.id for s in STATIONS if s.brand == "veronica")

def selected_stations(ids):
    """Validate selection without accepting unknown or duplicate identifiers."""
    if not isinstance(ids, (list, tuple)) or not ids or any(
        not isinstance(i, str) or i not in STATION_BY_ID for i in ids
    ) or len(ids) != len(set(ids)):
        raise ValueError("Invalid station selection")
    selected = set(ids)
    return tuple(s for s in STATIONS if s.id in selected)
