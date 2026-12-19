"""Display formatting for fully capitalized titles supplied by Radio 538."""
import re

from .const import STATIONS

RADIO_538_MOUNTS = frozenset(s.key for s in STATIONS if s.brand == "538")
RADIO_538_IDS = frozenset(s.id for s in STATIONS if s.brand == "538")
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
