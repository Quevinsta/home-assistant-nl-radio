"""Display formatting for fully capitalized music metadata from 538, Joy Radio, JOE and Qmusic."""
import re

from .const import STATIONS

RADIO_538_MOUNTS = frozenset(s.key for s in STATIONS if s.brand == "538")
RADIO_538_IDS = frozenset(s.id for s in STATIONS if s.brand == "538")
CAPS_TITLE_IDS = RADIO_538_IDS | {"regional_joy"}
CAPS_ARTIST_IDS = CAPS_TITLE_IDS | frozenset(s.id for s in STATIONS if s.brand in {"joe", "qmusic"})
# Preserve recognizable abbreviations and common roman numerals, not arbitrary
# short words (e.g. UP, ME and GO are ordinary words in song titles).
ACRONYMS = frozenset("DJ MC VIP EDM R&B RNB USA UK EU NYC LA TV FM AM DNA SOS OMG YMCA LGBTQ I II III IV V VI VII VIII IX X XI XII".split())
SMALL_WORDS = frozenset("a an and as at but by for in of on or the to van de het een en op uit voor met".split())
WORDS = re.compile(r"[^\W\d_]+(?:['’][^\W\d_]+)*", re.UNICODE)


def format_538_title(title: str | None) -> str | None:
    """Best-effort title case; preserve mixed-case metadata and punctuation."""
    if not title or not title.isupper():
        return title
    # Keep R&B and dotted initialisms, while handling contractions as one word.
    pattern = re.compile(r"R&B|(?:[A-Z]\.){2,}|" + WORDS.pattern)
    matches = list(pattern.finditer(title))
    if not matches:
        return title
    def format_word(match):
        word = match.group()
        if word in ACRONYMS or re.fullmatch(r"(?:[A-Z]\.){2,}", word):
            return word
        lower = word.lower()
        if (lower in SMALL_WORDS and match.start() != matches[0].start()
                and match.start() != matches[-1].start()
                and not title[:match.start()].rstrip().endswith((":", "(", "[", "–", "—"))):
            return lower
        return lower[:1].upper() + lower[1:]
    return pattern.sub(format_word, title)

# Only known exceptions, not every short word: BECK, SIA and SEAL should
# still become Beck, Sia and Seal when a station shouts all metadata.
_ARTIST_STYLES = {
    name.upper(): name for name in (
        "ABBA", "AC/DC", "INXS", "UB40", "TLC", "BTS", "SZA", "LMFAO",
        "MGMT", "R.E.M.", "N.W.A.", "NSYNC", "KRS-One", "Run-DMC", "DMX",
        "P!nk", "Ke$ha", "will.i.am", "deadmau5", "a-ha", "MØ",
        "2Pac", "3T", "2 Unlimited", "B.o.B", "D'Angelo", "O'Neal",
    )
}
_ARTIST_PATTERN = re.compile(
    r"(?<!\w)(?:" + "|".join(re.escape(k) for k in sorted(_ARTIST_STYLES, key=len, reverse=True)) + r")(?!\w)",
    re.IGNORECASE,
)


def format_artist_name(artist: str | None) -> str | None:
    """Best-effort artist casing for ALL-CAPS feeds; preserve supplied mixed case."""
    if not artist or not artist.isupper():
        return artist
    formatted = format_538_title(artist)
    # Normalize collaboration credits without changing the credited artists.
    formatted = re.sub(r"(?<=\s)(?:feat|ft)(?=\.?\s)", lambda m: m.group().lower(), formatted, flags=re.IGNORECASE)
    formatted = re.sub(r"\b[OD]['’][^\W\d_]", lambda m: m.group()[:-1] + m.group()[-1].upper(), formatted)
    return _ARTIST_PATTERN.sub(lambda m: _ARTIST_STYLES.get(m.group().upper(), m.group()), formatted)


def format_station_metadata(station_id, artist, title):
    """Apply the station's casing policy without changing other metadata."""
    if station_id in CAPS_ARTIST_IDS:
        artist = format_artist_name(artist)
    if station_id in CAPS_TITLE_IDS:
        title = format_538_title(title)
    return artist, title
