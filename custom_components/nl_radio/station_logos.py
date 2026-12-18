"""Public broadcaster icons, with local integration fallback."""
from .artwork import STATION_LOGOS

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
