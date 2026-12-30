"""Station-inspired, high-contrast RGB colors for small LED displays."""

# Bright accents rather than exact corporate print colors; themed channels
# inherit their radio family's accent unless explicitly overridden.
BRAND_COLORS = {
    "veronica": (0, 155, 255),
    "100nl": (255, 140, 0),
    "538": (100, 255, 0),
    "radio10": (0, 230, 100),
    "sky": (0, 165, 255),
    "qmusic": (255, 35, 55),
    "joe": (100, 190, 255),
    "kink": (255, 115, 0),
    "slam": (255, 70, 120),
    "sublime": (100, 220, 160),
    "noordzee": (0, 180, 255),
    "bnr": (255, 220, 0),
}

STATION_COLORS = {
    "npo_radio1": (0, 155, 255),
    "npo_radio2": (255, 35, 35),
    "npo_3fm": (70, 255, 70),
    "npo_klassiek": (200, 125, 255),
    "npo_radio5": (255, 210, 0),
    "npo_funx": (195, 85, 255),
    "npo_blend": (200, 110, 255),
    "npo_sterrennl": (255, 140, 0),
    "regional_brabant": (255, 50, 50),
    "regional_utrecht": (255, 50, 50),
    "regional_flevoland": (255, 50, 50),
    "regional_l1": (0, 160, 255),
    "regional_zeeland": (0, 170, 255),
    "regional_fryslan": (0, 155, 255),
    "regional_drenthe": (255, 65, 55),
    "regional_gelderland": (255, 180, 0),
    "regional_noord": (255, 135, 0),
    "regional_nh": (0, 155, 255),
    "regional_rijnmond": (0, 175, 255),
    "regional_west": (255, 90, 180),
    "regional_joy": (220, 225, 75),
    "regional_drechtstad": (0, 155, 255),
    "regional_1achterhoek": (0, 155, 255),
    "regional_tukker": (255, 200, 0),
    "regional_radionl": (255, 140, 0),
    "regional_oost": (0, 180, 255),
}

DEFAULT_COLOR = (0, 155, 255)


def station_color(station):
    """Return a fresh JSON-compatible RGB list for the station."""
    return list(STATION_COLORS.get(station.id, BRAND_COLORS.get(station.brand, DEFAULT_COLOR)))
