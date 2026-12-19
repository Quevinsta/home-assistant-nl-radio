"""Public broadcaster icons, with local integration fallback."""
from .artwork import STATION_LOGOS
from urllib.parse import urlsplit

BRAND_LOGOS = {
    "veronica": "https://www.radioveronica.nl/veronica/favicon.ico",
    "100nl": "https://www.100p.nl/100p/favicon.ico",
    "slam": "https://www.slam.nl/slam/favicon.ico",
    "sublime": "https://www.sublime.nl/sublime/favicon.ico",
    "qmusic": "https://assets.radio.dpgmedia.net/assets/favicon/default-67977c4f518d45d3a639958e1c6c072532dd2e05cbef9e42cb9f8ecde1964c97.ico",
    "joe": "https://assets.radio.dpgmedia.net/assets/favicon/joe-fe85a64fa7275afb8e42ebf1c1efb3550120977fddc1116166821c4d1ce5f370.ico",
    "bnr": "https://fdmg.nl/content/uploads/2021/05/BNR_transparant_nieuw-300x300.png",
    "kink": "https://kink.nl/static/apple-touch-icon.png",
}
CHANNEL_LOGOS = {
    "regional_nh": "https://www.nhnieuws.nl/nh/apple-touch-icon.png",
    "regional_drenthe": "https://s.regiogroei.cloud/img/favicons/drenthe/apple-touch-icon.png?v=20260309",
    "regional_rijnmond": "https://s.regiogroei.cloud/img/favicons/rijnmond/apple-touch-icon.png?v=20260309",
    "regional_l1": "https://s.regiogroei.cloud/img/favicons/l1/apple-touch-icon.png?v=20260309",
    "regional_west": "https://s.regiogroei.cloud/img/favicons/west/apple-touch-icon.png?v=20260309",
    "regional_noord": "https://s.regiogroei.cloud/img/favicons/groningen/apple-touch-icon.png?v=20260309",
    "regional_fryslan": "https://s.regiogroei.cloud/img/favicons/friesland/apple-touch-icon.png?v=20260309",
    "regional_oost": "https://s.regiogroei.cloud/img/favicons/oost/apple-touch-icon.png?v=20260309",
    "regional_zeeland": "https://s.regiogroei.cloud/img/favicons/zeeland/apple-touch-icon.png?v=20260309",
    "npo_radio1": "https://www.nporadio1.nl/apple-touch-icon.png",
    "npo_radio2": "https://www.nporadio2.nl/apple-touch-icon.png",
    "npo_3fm": "https://www.npo3fm.nl/apple-touch-icon.png",
    "npo_klassiek": "https://www.npoklassiek.nl/apple-touch-icon.png",
    "npo_radio5": "https://www.nporadio5.nl/apple-touch-icon.png",
    "npo_funx": "https://www.funx.nl/apple-touch-icon.png",
    "npo_blend": "https://www.npoblend.nl/assets/images/blend/favicon/apple-touch-icon.png",
    "regional_brabant": "https://www.omroepbrabant.nl/favicon.ico",
    "regional_utrecht": "https://s.regiogroei.cloud/img/favicons/utrecht/android-chrome-192x192.png?v=20260309",
    "regional_flevoland": "https://www.omroepflevoland.nl/assets/assets/img/favicon/apple-touch-icon.png",
}


def station_logo(station):
    return STATION_LOGOS.get(station.key) or CHANNEL_LOGOS.get(station.id) or BRAND_LOGOS.get(station.brand) or "/nl_radio/brand.png"


def safe_logo_url(url):
    """Allow only public HTTPS hosts enumerated by our static logo catalogue."""
    if not isinstance(url, str) or not url or len(url) > 2048 or any(ord(c) < 33 for c in url) or "\\" in url:
        return None
    hosts = {urlsplit(v).hostname for v in (*STATION_LOGOS.values(), *BRAND_LOGOS.values(), *CHANNEL_LOGOS.values())}
    try:
        p = urlsplit(url)
        if p.scheme == "https" and p.hostname in hosts and not p.username and not p.password and p.port in (None, 443):
            return url
    except ValueError:
        pass
    return None
