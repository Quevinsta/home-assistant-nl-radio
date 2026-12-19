"""Conservative presenter associations for Talpa's public schedule.

The published schedule has no presenter field. Use the actual scheduled title,
not thumbnail filenames, guessed names or time-of-day. The aliases below were
checked against the broadcasters' show and DJ pages on 2026-12-18.
"""
import re
import unicodedata


def _normal(value):
    if not isinstance(value, str):
        return ""
    return " ".join(re.sub(r"[^\w]+", " ", unicodedata.normalize("NFKC", value).casefold()).split())


# Shared titles must never leak between station brands. Exact title AND slug
# are required for named shows that do not explicitly give full names.
SHOWS = {
    "538": {
        ("de-538-ochtendshow", "DE 538 OCHTENDSHOW"): ("Tim Klijn", "Rick Romijn", "Niels van Baarlen"),
        ("de-538-werkdag-met-martijn", "DE 538 WERKDAG MET MARTIJN"): ("Martijn La Grouw",),
        ("de-538-werkdag-met-lindo", "DE 538 WERKDAG MET LINDO"): ("Lindo Duvall",),
        ("de-538-werkdag-met-dennis", "DE 538 WERKDAG MET DENNIS"): ("Dennis Ruyer",),
        ("de-538-werkdag-met-mark", "DE 538 WERKDAG MET MARK"): ("Mark Labrand",),
        ("evers-en-co", "EVERS & CO."): ("Edwin Evers", "Cobus Bosscha"),
        ("bas-en-dylan", "BAS EN DYLAN"): ("Bas Menting", "Dylan Boet"),
        ("martijn-en-julia", "MARTIJN EN JULIA"): ("Martijn La Grouw", "Julia van Reyendam"),
        ("jordi-en-lien", "JORDI & LIEN"): ("Jordi Warners", "Lien"),
        ("jordi-warners", "JORDI"): ("Jordi Warners",),
        ("julia-van-reyendam", "JULIA"): ("Julia van Reyendam",),
        ("538-kylian", "KYLIAN"): ("Kylian van Luijt",),
        ("538-top-50", "538 TOP 50"): ("Mark Labrand",),
        ("538-lindo-duvall", "LINDO"): ("Lindo Duvall",),
        ("538-weekendmix", "538 WEEKENDMIX"): ("Jordi Warners",),
        ("a-state-of-trance", "A STATE OF TRANCE"): ("Armin van Buuren",),
        ("club-life-tiesto", "PRISMATIC"): ("Tiësto",),
        ("global-dance-chart", "GLOBAL DANCE CHART"): ("Wessel van Diepen",),
        ("dance-department", "DANCE DEPARTMENT BY ARMIN"): ("Armin van Buuren",),
        ("the-martin-garrix-radio-show", "MARTIN GARRIX"): ("Martin Garrix",),
        ("lucas-and-steve-radio", "LUCAS & STEVE"): ("Lucas & Steve",),
        ("david-guetta-radio-show", "DAVID GUETTA"): ("David Guetta",),
        ("jacked-afrojack", "AFROJACK"): ("Afrojack",),
        ("sexy-by-nature-sunnery-james-en-ryan-marciano", "SUNNERY & RYAN"): ("Sunnery James", "Ryan Marciano"),
        ("de-538-middag-met-frank-en-airen", "DE 538 MIDDAGSHOW"): ("Frank Dane", "Airen Mylene"),
        ("de-538-middag-met-frank-en-airen", "DE 538 MIDDAG MET FRANK EN AIREN"): ("Frank Dane", "Airen Mylene"),
    },
    "radio10": {
        ("radio-10-staat-op", "Radio 10 Staat Op!"): ("Jan-Willem Roodbeen", "Jeroen Kijk in de Vegte"),
    },
    "noordzee": {
        ("radio-noordzee-ochtendshow", "De Noordzee Ochtendshow"): ("Silvan Stoet",),
        ("noordzee-cruijff-en-de-mol", "Cruijff & De Mol"): ("Estelle Cruijff", "Johnny de Mol"),
        # Only the main presenter: sidekicks vary by day.
        ("noordzee-wat-een-middag", "Wat Een Middag"): ("René Verkerk",),
        ("de-noordzee-top-30", "De Noordzee Top 30"): ("Luuk van den Braak",),
    },
}

# Full names published in the station's DJ directory or explicitly named
# in the live schedule. Require exact full-name titles, or the special Top
# 4000 prefix with its exact show slug. No substring matching.
NAMES = {
    "radio10": (
        "Jan-Willem Roodbeen", "Jeroen Kijk in de Vegte", "Jeroen Nieuwenhuize",
        "Gijs Staverman", "Edwin Ouwehand", "Edwin Diergaarde",
        "Jan-Paul Grootentraast", "Dennis Verheugd", "Lex Gaarthuis",
        "Martijn Kolkman", "Kimberly van de Berkt", "Robert Feller",
        "Silvan Stoet", "Erik de Zwart", "Albert-Jan Sluis", "Alfred van de Wege", "Wouter Kooiman",
    ),
    "noordzee": ("Estelle Cruijff", "Johnny de Mol", "Luuk van den Braak",
                 "Marlayne Sahupala", "René Verkerk", "Silvan Stoet", "Wouter Kooiman"),
    "538": ("Tim Klijn", "Niels van Baarlen", "Rick Romijn", "Frank Dane", "Airen Mylene",
            "Jelte van der Goot", "Edwin Evers", "Cobus Bosscha", "Dennis Ruyer",
            "Lindo Duvall", "Mark Labrand", "Martijn La Grouw", "Bas Menting",
            "Dylan Boet", "Julia van Reyendam", "Jordi Warners", "Floris Molenaar",
            "Marnix Westhuis", "Kylian van Luijt", "Niels van der Veen"),
}
ALIASES = {brand: {(slug, _normal(title)): names for (slug, title), names in rows.items()}
           for brand, rows in SHOWS.items()}


def presenters(brand, row):
    title = _normal(row.get("title"))
    slug = row.get("slug")
    if not isinstance(slug, str) or not title:
        return ()
    known = ALIASES.get(brand, {}).get((slug, title))
    if known:
        return known
    names = {_normal(name): name for name in NAMES.get(brand, ())}
    if title in names:
        return (names[title],)
    if brand == "radio10" and slug.startswith("top-4000-") and title.startswith("top 4000 "):
        published = title.removeprefix("top 4000 ")
        if published in names:
            return (names[published],)
        # Explicit duo announced in the dated schedule, not assumed from the
        # permanent breakfast show or an image.
        if published == "jan willem roodbeen en jeroen kijk in de vegte":
            return ("Jan-Willem Roodbeen", "Jeroen Kijk in de Vegte")
    return ()
