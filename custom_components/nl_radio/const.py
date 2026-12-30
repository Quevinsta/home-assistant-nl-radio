"""Public station catalogue, verified 2026-12-15."""
from dataclasses import dataclass
from hashlib import sha256
from urllib.parse import urlsplit
import unicodedata
import re

DOMAIN = "nl_radio"
CONF_STATIONS = "stations"
CONF_CUSTOM_STATIONS = "custom_stations"
CONF_VISIBLE_MEDIA_PLAYERS = "visible_media_players"
API_URL = "https://api.mediahuisradio.nl/api/nowplaying/multiple"
POLL_SECONDS = 30
CONF_POLL_INTERVAL = "poll_interval"
POLL_INTERVALS = (30, 45, 60)


def visible_media_players(options):
    """Empty selection preserves the previous all-player display behavior."""
    values = options.get(CONF_VISIBLE_MEDIA_PLAYERS, [])
    if not isinstance(values, (list, tuple)):
        return []
    return list(dict.fromkeys(value for value in values if isinstance(value, str)
                              and re.fullmatch(r"media_player\.[a-z0-9_]+", value)))


def poll_interval(options):
    value = options.get(CONF_POLL_INTERVAL, str(POLL_SECONDS))
    return int(value) if str(value) in {str(n) for n in POLL_INTERVALS} else POLL_SECONDS

@dataclass(frozen=True)
class Station:
    id: str
    name: str
    provider: str
    brand: str
    key: str
    stream_url: str
    website: str | None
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

def talpa(brand, key, name, mount, website):
    return Station(key, name, "talpa", brand, mount,
                   f"https://playerservices.streamtheworld.com/api/livestream-redirect/{mount}.mp3",
                   website, "Talpa Radio")

def qmusic(key, name, source, stream):
    return Station(key, name, "qmusic", "qmusic", source, stream,
                   "https://qmusic.nl/", "Qmusic")

def triton(brand, key, name, mount, website, broadcaster):
    return Station(key, name, "triton", brand, mount,
                   f"https://playerservices.streamtheworld.com/api/livestream-redirect/{mount}.mp3",
                   website, broadcaster)


# Radio-family display names shared by config flow and Media Browser.
BRAND_NAMES = {
    "100nl": "100% NL", "bnr": "BNR", "joe": "JOE", "kink": "KINK",
    "npo": "NPO", "qmusic": "Qmusic", "538": "Radio 538", "radio10": "Radio 10",
    "noordzee": "Radio Noordzee", "veronica": "Radio Veronica", "sky": "Sky Radio",
    "slam": "SLAM!", "sublime": "Sublime", "regional": "Regionaal", "custom": "Eigen zenders",
}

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
    Station("npo_sterrennl", "NPO Sterren NL", "stream_only", "npo", "sterrennl",
            "https://icecast.omroep.nl/radio2-sterrennl-mp3", "https://www.nporadio5.nl/sterrennl/", "NPO"),
    talpa('538', 'radio_538', 'Radio 538', 'RADIO538',
          'https://www.538.nl/zenders/radio-538'),
    talpa('538', 'radio_538_dance_department', '538 Dance Department', 'TLPSTR01',
          'https://www.538.nl/zenders/538-dance-department'),
    talpa('538', 'radio_538_ochtendshow', '538 Ochtendshow', 'TLPSTR29',
          'https://www.538.nl/zenders/538-ochtendshow'),
    talpa('538', 'radio_538_tomorrowland', '538 Tomorrowland', 'OWR_WORLD_RADIO_NL',
          'https://www.538.nl/zenders/538-tomorrowland-one-world-radio'),
    talpa('538', 'radio_538_90s_hits', "538 90's", 'TLPSTR21',
          'https://www.538.nl/zenders/90s-hits'),
    talpa('538', 'radio_538_greatest_hits', '538 Greatest Hits', 'TLPSTR08',
          'https://www.538.nl/zenders/greatest-hits'),
    talpa('538', 'radio_538_hitzone', '538 Hitzone', 'TLPSTR11',
          'https://www.538.nl/zenders/hitzone'),
    talpa('538', 'radio_538_ibiza', '538 Ibiza', 'TLPSTR19',
          'https://www.538.nl/zenders/ibiza'),
    talpa('538', 'radio_538_non_stop', '538 Non-Stop', 'TLPSTR09',
          'https://www.538.nl/zenders/non-stop'),
    talpa('538', 'radio_538_party', '538 Party', 'TLPSTR16',
          'https://www.538.nl/zenders/party'),
    talpa('538', 'radio_538_top_50', '538 Top 50', 'TLPSTR13',
          'https://www.538.nl/zenders/top-50'),
    talpa('538', 'radio_538_zomer', '538 Zomer', 'TLPSTR06',
          'https://www.538.nl/zenders/zomer'),
    talpa('radio10', 'radio_10', 'Radio 10', 'RADIO10',
          'https://www.radio10.nl/zenders/radio-10'),
    talpa('radio10', 'radio_10_60s_en_70s_hits', "Radio 10 60's & 70's Hits", 'TLPSTR18',
          'https://www.radio10.nl/zenders/60s-en-70s-hits'),
    talpa('radio10', 'radio_10_80s_hits', "Radio 10 80's Hits", 'TLPSTR20',
          'https://www.radio10.nl/zenders/80s-hits'),
    talpa('radio10', 'radio_10_90s_hits', "Radio 10 90's Hits", 'TLPSTR22',
          'https://www.radio10.nl/zenders/90s-hits'),
    talpa('radio10', 'radio_10_disco_classics', 'Radio 10 Disco Classics', 'TLPSTR23',
          'https://www.radio10.nl/zenders/disco-classics'),
    talpa('radio10', 'radio_10_non_stop', 'Radio 10 Non-Stop', 'TLPSTR15',
          'https://www.radio10.nl/zenders/non-stop'),
    talpa('radio10', 'radio_10_soul_jazz', 'Radio 10 Soul & Jazz', 'TLPSTR04',
          'https://www.radio10.nl/zenders/radio-10-soul-jazz'),
    talpa('radio10', 'radio_10_top_4000', 'Radio 10 Top 4000', 'TLPSTR24',
          'https://www.radio10.nl/zenders/top-4000'),
    talpa('sky', 'sky_radio', 'Sky Radio', 'SKYRADIO',
          'https://www.skyradio.nl/zenders/sky-radio'),
    talpa('sky', 'sky_radio_00s_and_10s_hits', "Sky Radio 00's & 10's", 'SRGSTR05',
          'https://www.skyradio.nl/zenders/00s-and-10s-hits'),
    talpa('sky', 'sky_radio_80s_hits', "Sky Radio 80's Hits", 'SRGSTR04',
          'https://www.skyradio.nl/zenders/80s-hits'),
    talpa('sky', 'sky_radio_hits', 'Sky Radio Hits', 'SRGSTR01',
          'https://www.skyradio.nl/zenders/hits'),
    talpa('sky', 'sky_radio_kerst', 'Sky Radio Christmas', 'SRGSTR08',
          'https://www.skyradio.nl/zenders/kerst'),
    talpa('sky', 'sky_radio_love_songs', 'Sky Radio Love Songs', 'SRGSTR03',
          'https://www.skyradio.nl/zenders/love-songs'),
    talpa('sky', 'sky_radio_non_stop', 'Sky Radio Non-Stop', 'SRGSTR24',
          'https://www.skyradio.nl/zenders/sky-radio-non-stop'),
    talpa('sky', 'sky_radio_smooth_hits', 'Sky Radio Smooth Hits', 'SRGSTR15',
          'https://www.skyradio.nl/zenders/smooth-hits'),
    talpa('sky', 'sky_radio_summer_hits', 'Sky Radio Summer Hits', 'SRGSTR28',
          'https://www.skyradio.nl/zenders/summer-hits'),
    talpa('sky', 'sky_radio_top_1000', 'Sky Radio Top 1000', 'SRGSTR07',
          'https://www.skyradio.nl/zenders/top-1000'),
    qmusic('qmusic', 'Qmusic', 'qmusic_nl',
           'https://audio-streaming.qmusic.nl/Qmusic_nl_live.mp3'),
    qmusic('qmusic_10s', 'Qmusic 10s', 'qnl_10s',
           'https://audio-streaming.qmusic.nl/Qmusic_nl_10s.mp3'),
    qmusic('qmusic_90s_00s', 'Qmusic 90s & 00s', 'qnl_90s_00s',
           'https://audio-streaming.qmusic.nl/Qmusic_nl_90s00s.mp3'),
    qmusic('qmusic_thema', 'Qmusic Thema (Christmas)', 'qnl_thema',
           'https://audio-streaming.qmusic.nl/Qmusic_nl_thema.mp3'),
    qmusic('qmusic_easy', 'Qmusic Easy', 'qnl_easy',
           'https://audio-streaming.qmusic.nl/Qmusic_nl_easy.mp3'),
    qmusic('qmusic_energy', 'Qmusic Energy', 'qnl_energy',
           'https://audio-streaming.qmusic.nl/Qmusic_nl_energy.mp3'),
    qmusic('qmusic_foute_uur', 'Qmusic Foute Uur', 'qnl_foute_uur',
           'https://audio-streaming.qmusic.nl/Qmusic_nl_fouteuur.mp3'),
    qmusic('qmusic_limburg', 'Qmusic Limburg', 'qmusic_limburg',
           'https://audio-streaming.qmusic.nl/Qmusic_qlmb.mp3'),
    qmusic('qmusic_non_stop', 'Qmusic Non-stop', 'qnl_nonstop',
           'https://audio-streaming.qmusic.nl/Qmusic_nl_nonstop.mp3'),
    qmusic('qmusic_top_40', 'Qmusic Top 40', 'qnl_top40',
           'https://audio-streaming.qmusic.nl/Qmusic_nl_top40.mp3'),
    Station("joe", "JOE", "joe", "joe", "joe_nl",
            "https://audio-streaming.joe.nl/Joe_nl.mp3", "https://joe.nl/", "JOE"),
    Station("joe_nonstop", "JOE Non-Stop", "joe", "joe", "joe_nl_nonstop",
            "https://audio-streaming.joe.nl/Joe_nl_nonstop.mp3", "https://joe.nl/", "JOE"),
    triton("kink", "kink", "KINK", "KINK", "https://kink.nl/", "KINK"),
    triton("kink", "kink_80s", "KINK 80s", "KINK_DNA", "https://kink.nl/", "KINK"),
    triton("kink", "kink_90s", "KINK 90s", "KINK_90S", "https://kink.nl/", "KINK"),
    triton("kink", "kink_distortion", "KINK Distortion", "KINK_DISTORTION", "https://kink.nl/", "KINK"),
    Station("sublime_sublime", "Sublime", "mediahuis", "sublime", "sublime",
            "https://playerservices.streamtheworld.com/api/livestream-redirect/SUBLIME.mp3",
            "https://sublime.nl/", "Mediahuis Radio"),
    *tuple(Station(f"sublime_{key}", name, "mediahuis", "sublime", key,
                   f"https://stream.sublime.nl/{key}_mp3", "https://sublime.nl/", "Mediahuis Radio")
           for key, name in (("web21", "Sublime Jazz"), ("web20", "Sublime R&B 90s & 00s"),
                             ("web22", "Sublime Soul Classics"), ("web23", "Sublime Sunday Chill"))),
    triton("noordzee", "radio_noordzee", "Radio Noordzee", "TLPSTR17",
           "https://www.radionoordzee.nl/", "Radio Noordzee"),
    triton("bnr", "bnr_nieuwsradio", "BNR Nieuwsradio", "BNR_NIEUWSRADIO",
           "https://www.bnr.nl/", "BNR"),
    triton("bnr", "bnr_business_beats", "BNR Business Beats", "BNR_BUSINESS_BEATS",
           "https://www.bnr.nl/", "BNR"),
    Station("regional_brabant", "Omroep Brabant Radio", "regional_icy", "regional", "brabant",
            "https://av.omroepbrabant.nl/icecast/omroepbrabant/mp3", "https://www.omroepbrabant.nl/", "Omroep Brabant"),
    Station("regional_utrecht", "Radio M Utrecht", "stream_only", "regional", "utrecht",
            "https://media.rtvutrecht.nl/radiomutrecht-bb-mp3", "https://www.rtvutrecht.nl/", "RTV Utrecht"),
    Station("regional_flevoland", "Omroep Flevoland Radio", "stream_only", "regional", "flevoland",
            "https://stream.omroepflevoland.nl/icecast/omroepflevoland/stream1", "https://www.omroepflevoland.nl/", "Omroep Flevoland"),
    Station("regional_l1", "L1 Radio", "stream_only", "regional", "l1",
            "https://d34pj260kw1xmk.cloudfront.net/icecast/l1/radio-bb-mp3", "https://www.l1.nl/", "L1 Radio"),
    Station("regional_zeeland", "Omroep Zeeland Radio", "regional_icy", "regional", "zeeland",
            "https://d3isaxd2t6q8zm.cloudfront.net/icecast/omroepzeeland/omroepzeeland_radio", "https://www.omroepzeeland.nl/", "Omroep Zeeland Radio"),
    Station("regional_fryslan", "Omrop Fryslân Radio", "regional_icy", "regional", "fryslan",
            "https://d3pvma9xb2775h.cloudfront.net/icecast/omropfryslan/radio.mp3", "https://www.omropfryslan.nl/", "Omrop Fryslân Radio"),
    Station("regional_drenthe", "Radio Drenthe", "stream_only", "regional", "drenthe",
            "https://cdn.rtvdrenthe.nl/icecast/rtvdrenthe/rtvradio", "https://www.rtvdrenthe.nl/", "Radio Drenthe"),
    Station("regional_gelderland", "Radio Gelderland", "regional_icy", "regional", "gelderland",
            "https://d2od87akyl46nm.cloudfront.net/icecast/omroepgelderland/radiogelderland", "https://www.omroepgelderland.nl/", "Radio Gelderland"),
    Station("regional_noord", "Radio Noord", "stream_only", "regional", "noord",
            "https://media.rtvnoord.nl/icecast/rtvnoord/radio", "https://www.rtvnoord.nl/", "Radio Noord"),
    Station("regional_nh", "NH Radio", "stream_only", "regional", "nh",
            "https://api.nh-at5.nl/feed/audio/radio", "https://www.nhnieuws.nl/", "NH Radio"),
    Station("regional_rijnmond", "Radio Rijnmond", "regional_icy", "regional", "rijnmond",
            "https://d2e9xgjjdd9cr5.cloudfront.net/icecast/rijnmond/radio-mp3", "https://www.rijnmond.nl/", "Radio Rijnmond"),
    Station("regional_west", "Radio West", "stream_only", "regional", "west",
            "https://d3jhv0ayn0z3fg.cloudfront.net/icecast/omroepwest/radio", "https://www.omroepwest.nl/", "Radio West"),
    Station("regional_joy", "Joy Radio", "regional_icy", "regional", "joy",
            "https://stream.joyradio.nl/joyradio", "https://joyradio.nl/", "Joy Radio"),
    Station("regional_drechtstad", "Drechtstad FM", "stream_only", "regional", "drechtstad",
            "https://ms3ic.mx-cd.net/107-660395/drechtstad_FM", "https://www.rtvdordrecht.nl/", "RTV Dordrecht"),
    Station("regional_1achterhoek", "1Achterhoek", "stream_only", "regional", "1achterhoek",
            "https://nlpo.stream.vip/achterhoek/mp3-192/nlpo.stream.vip/", "https://www.1achterhoek.nl/", "1Achterhoek"),
    Station("regional_tukker", "Tukker FM", "stream_only", "regional", "tukker",
            "https://stream.tukkerfm.nl/tukkerfm", "https://tukker.fm/", "Tukker FM"),
    Station("regional_radionl", "RADIONL", "stream_only", "regional", "radionl",
            "https://stream.radionl.fm/radionl", "https://radionl.fm/", "RADIONL"),
    Station("regional_oost", "Radio Oost", "stream_only", "regional", "oost",
            "https://streams.rtvoost.nl/audio/oost/mp3", "https://www.oost.nl/", "Radio Oost"),
)
STATION_BY_ID = {s.id: s for s in STATIONS}
DEFAULT_STATIONS = tuple(s.id for s in STATIONS if s.brand == "veronica")

# Display order is independent of the stored IDs and catalogue iteration order.
# Regional stations have no common flagship; keep those alphabetically sorted.
MAIN_STATION_BY_BRAND = {
    "100nl": "100nl_100pnl", "bnr": "bnr_nieuwsradio", "joe": "joe",
    "kink": "kink", "qmusic": "qmusic", "538": "radio_538",
    "radio10": "radio_10", "noordzee": "radio_noordzee",
    "veronica": "veronica_veronica", "sky": "sky_radio",
    "slam": "slam_slam", "sublime": "sublime_sublime",
}
NPO_STATION_ORDER = (
    "npo_radio1", "npo_radio2", "npo_3fm", "npo_klassiek",
    "npo_radio5", "npo_funx", "npo_blend", "npo_sterrennl",
)


def station_order(station: Station) -> int:
    """Rank the main station first within its family; use NPO's channel order."""
    if station.brand == "npo":
        return NPO_STATION_ORDER.index(station.id) if station.id in NPO_STATION_ORDER else len(NPO_STATION_ORDER)
    return 0 if MAIN_STATION_BY_BRAND.get(station.brand) == station.id else 1


def station_display_key(station: Station):
    """Sort a single radio family by priority, then alphabetically."""
    return station_order(station), station.name.casefold(), station.id


def selected_stations(ids):
    """Validate selection without accepting unknown or duplicate identifiers."""
    if not isinstance(ids, (list, tuple)) or not ids or any(
        not isinstance(i, str) or i not in STATION_BY_ID for i in ids
    ) or len(ids) != len(set(ids)):
        raise ValueError("Invalid station selection")
    selected = set(ids)
    return tuple(s for s in STATIONS if s.id in selected)


def custom_stations(options):
    """Admin-defined audio-only stations. Never probe arbitrary URLs from HA."""
    raw = options.get(CONF_CUSTOM_STATIONS, "")
    if not isinstance(raw, str) or len(raw) > 16000:
        raise ValueError("Invalid custom stations")
    def name_key(name):
        return "".join(c for c in unicodedata.normalize("NFKC", name).casefold() if c.isalnum())
    names = {name_key(s.name) for s in STATIONS}
    def identity(url):
        u = urlsplit(url)
        return u.hostname, u.path, u.query, u.port
    urls = {identity(s.stream_url) for s in STATIONS}
    result = []
    for line in raw.splitlines():
        if not line.strip():
            continue
        name, sep, url = line.partition("|")
        name, url = name.strip(), url.strip()
        if not sep or not name_key(name) or len(name) > 80 or len(url) > 255 or any(ord(c) < 33 for c in url) or "\\" in url:
            raise ValueError("Invalid custom station")
        parsed = urlsplit(url)
        if parsed.scheme not in ("http", "https") or not parsed.hostname or parsed.username or parsed.password or parsed.fragment:
            raise ValueError("Invalid stream URL")
        key = identity(url)
        if name_key(name) in names or key in urls or len(result) >= 30:
            raise ValueError("Duplicate or too many custom stations")
        names.add(name_key(name))
        urls.add(key)
        station_id = "custom_" + sha256(repr(key).encode()).hexdigest()[:20]
        result.append(Station(station_id, name, "stream_only", "custom", station_id,
                              url, None, "NL Radio"))
    return tuple(result)


def configured_stations(data, options):
    return (*selected_stations(data[CONF_STATIONS]), *custom_stations(options))
