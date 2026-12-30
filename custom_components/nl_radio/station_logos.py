"""Public broadcaster icons, with local integration fallback."""
from .artwork import STATION_LOGOS
from urllib.parse import urlsplit

BRAND_LOGOS = {
    "veronica": "https://www.radioveronica.nl/veronica/favicon.ico",
    "100nl": "https://www.100p.nl/100p/favicon.ico",
    "slam": "https://www.slam.nl/slam/favicon.ico",
    "sublime": "https://www.sublime.nl/sublime/favicon.ico",
    "qmusic": "https://cdn-radio.dpgmedia.net/0/93/f6/5e/59/264x264__kleur_8.png",
    "joe": "https://cdn-radio.dpgmedia.net/store/c/16/a5/32/31/JOE-1-APP__NEW_-264x264.png",
    "bnr": "https://fdmg.nl/content/uploads/2021/05/BNR_transparant_nieuw-300x300.png",
    "kink": "https://kink.nl/static/apple-touch-icon.png",
}
CHANNEL_LOGOS = {
    # Official square channel artwork from the Mediahuis homepages.
    "veronica_veronica": "https://api.mediahuisradio.nl/media/cxebvppe/radio-veronica-1080x1080.jpg?format=webp",
    "veronica_dab02": "https://api.mediahuisradio.nl/media/atdh2igt/radio-veronica-non-stop-1080x1080.jpg?format=webp",
    "veronica_dab01": "https://api.mediahuisradio.nl/media/c20dqttt/radio-veronica-80s-1080x1080.jpg?format=webp",
    "veronica_web07": "https://api.mediahuisradio.nl/media/5d3nyvtl/radio-veronica-rock-radio-1080x1080.jpg?format=webp",
    "veronica_web06": "https://api.mediahuisradio.nl/media/nedbnzec/radio-veronica-t3000-1080x1080.jpg?format=webp",
    "slam_slam": "https://api.mediahuisradio.nl/media/stygioy0/slam-algemeen_2000x2000.jpg?format=webp",
    "slam_web10": "https://api.mediahuisradio.nl/media/f52ogrkf/slam-non-stop_2000x2000.jpg?format=webp",
    "slam_web16": "https://api.mediahuisradio.nl/media/cqnnq5j0/slam-hidp_2000x2000.jpg?format=webp",
    "slam_web13": "https://api.mediahuisradio.nl/media/bqwidfxt/slam-mixmarathon_2000x2000.jpg?format=webp",
    "slam_web08": "https://api.mediahuisradio.nl/media/pqtpjv4r/slam-90s_2000x2000.jpg?format=webp",
    "slam_web15": "https://api.mediahuisradio.nl/media/xvlhldgm/slam-00s_2000x2000.jpg?format=webp",
    "slam_web14": "https://api.mediahuisradio.nl/media/jrqau3kf/slam-10s_2000x2000.jpg?format=webp",
    "slam_web12": "https://api.mediahuisradio.nl/media/dwrni0iz/slam-tbr_2000x2000.jpg?format=webp",
    "slam_web11": "https://api.mediahuisradio.nl/media/j2ed0nhl/slam-wkndmx_2000x2000.jpg?format=webp",
    "slam_web09": "https://api.mediahuisradio.nl/media/micgeukd/slam-juize_2000x2000.jpg?format=webp",
    "sublime_sublime": "https://api.mediahuisradio.nl/media/iuapdvow/sublime-new-website-programmas_1-1_logo.png?format=webp",
    "sublime_web21": "https://api.mediahuisradio.nl/media/31cdrjn2/sublime-new-website-programmas_1-1_jazz.png?format=webp",
    "sublime_web20": "https://api.mediahuisradio.nl/media/rewhresw/sublime-new-website-programmas_1-1_rb_90s_00s.png?format=webp",
    "sublime_web22": "https://api.mediahuisradio.nl/media/lwtnrnzd/sublime-new-website-programmas_1-1_soulclassics.png?format=webp",
    "sublime_web23": "https://api.mediahuisradio.nl/media/50ydnorb/sublime-new-website-programmas_1-1_sundaychill.png?format=webp",
    # Official square station artwork from https://www.100p.nl/ (1200x1200).
    "100nl_100pnl": "https://api.mediahuisradio.nl/media/aj3hdfsn/100p-nl-1200x1200_algemeen.jpg?format=webp",
    "100nl_web02": "https://api.mediahuisradio.nl/media/b5cdek4d/100p-nl-1200x1200_non-stop.jpg?format=webp",
    "100nl_web01": "https://api.mediahuisradio.nl/media/pkzlwtma/100p-nl-1200x1200_feest.jpg?format=webp",
    "100nl_web03": "https://api.mediahuisradio.nl/media/dy1jv4tg/100p-nl-1200x1200_70s-80s.jpg?format=webp",
    "100nl_web04": "https://api.mediahuisradio.nl/media/xqzc2tzk/100p-nl-1200x1200_90s-00s.jpg?format=webp",
    "regional_nh": "https://www.nhnieuws.nl/nh/apple-touch-icon.png",
    "regional_drenthe": "https://s.regiogroei.cloud/img/favicons/drenthe/apple-touch-icon.png?v=20260309",
    "regional_rijnmond": "https://s.regiogroei.cloud/img/favicons/rijnmond/apple-touch-icon.png?v=20260309",
    "regional_l1": "https://s.regiogroei.cloud/img/favicons/l1/apple-touch-icon.png?v=20260309",
    "regional_west": "https://s.regiogroei.cloud/img/favicons/west/apple-touch-icon.png?v=20260309",
    "regional_gelderland": "https://s.regiogroei.cloud/img/favicons/gelderland/android-chrome-192x192.png?v=20260309",
    "regional_noord": "https://s.regiogroei.cloud/img/favicons/groningen/apple-touch-icon.png?v=20260309",
    "regional_fryslan": "https://s.regiogroei.cloud/img/favicons/friesland/apple-touch-icon.png?v=20260309",
    "regional_drechtstad": "https://cdn.tuningaradio.com/v1/512/20260212/channel_i28BDAOx_05f96287fbbb7eff082b589a9c8b7859.png.webp",
    "regional_1achterhoek": "https://1achterhoek.nl/wp-content/uploads/2024/07/1achterhoek-copy-2.png",
    "regional_tukker": "https://tukker.fm/assets/theme/tukker/apple-touch-icon.png",
    "regional_radionl": "https://radionl.fm/assets/theme/radionl-2026/apple-touch-icon.png",
    "npo_sterrennl": "https://www.nporadio5.nl/sterrennl/apple-touch-icon.png",
    "regional_joy": "https://joyradio.nl/wp-content/uploads/2025/08/JoyRadio-logo.jpg",
    "regional_oost": "https://s.regiogroei.cloud/img/favicons/oost/apple-touch-icon.png?v=20260309",
    "regional_zeeland": "https://s.regiogroei.cloud/img/favicons/zeeland/apple-touch-icon.png?v=20260309",
    "npo_radio1": "https://www.nporadio1.nl/apple-touch-icon.png",
    "npo_radio2": "https://www.nporadio2.nl/apple-touch-icon.png",
    "npo_3fm": "https://www.npo3fm.nl/apple-touch-icon.png",
    "npo_klassiek": "https://www.npoklassiek.nl/apple-touch-icon.png",
    "npo_radio5": "https://www.nporadio5.nl/apple-touch-icon.png",
    "npo_funx": "https://www.funx.nl/apple-touch-icon.png",
    "npo_blend": "https://www.npoblend.nl/assets/images/blend/favicon/apple-touch-icon.png",
    "regional_brabant": "https://is1-ssl.mzstatic.com/image/thumb/Purple221/v4/01/f7/39/01f73966-75e5-aefe-4bda-20265ec5b1e7/AppIcon-0-0-1x_U007epad-0-1-0-85-220.png/512x512bb.jpg",
    "regional_utrecht": "https://s.regiogroei.cloud/img/favicons/utrecht/android-chrome-192x192.png?v=20260309",
    "regional_flevoland": "https://www.omroepflevoland.nl/assets/assets/img/favicon/apple-touch-icon.png",
}


def station_logo(station):
    return STATION_LOGOS.get(station.key) or CHANNEL_LOGOS.get(station.id) or BRAND_LOGOS.get(station.brand) or "/nl_radio/brand-nl.png"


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
