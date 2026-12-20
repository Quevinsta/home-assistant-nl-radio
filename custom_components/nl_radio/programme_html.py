"""Read narrowly scoped public HTML programme listings without executing scripts."""
from html.parser import HTMLParser
import re

WEEKDAYS = ("maandag", "dinsdag", "woensdag", "donderdag", "vrijdag", "zaterdag", "zondag")
WEEKDAY_SHORT = ("ma", "di", "wo", "do", "vr", "za", "zo")


class GuideParser(HTMLParser):
    """Extract BNR listings and the selected date, plus Blend programme blocks."""

    def __init__(self):
        super().__init__(convert_charrefs=True)
        self.selected_dates = set()
        self.blend_days = set()
        self.bnr_rows = []
        self.blend_rows = []
        self.bnr = None
        self.blend = None
        self.depth = 0
        self.capture = None
        self.parts = []

    def handle_starttag(self, tag, attrs):
        attr = dict(attrs)
        classes = (attr.get("class") or "").split()
        if tag == "a" and "dropdownItemDatum" in classes and "dropdownItemGeselecteerd" in classes:
            self.selected_dates.add(attr.get("href"))
        if tag == "h2" and attr.get("id") in WEEKDAYS:
            self.blend_days.add(attr["id"])
        if tag == "div":
            if "pgProgramma" in classes:
                identifier = attr.get("id") or ""
                self.bnr = {"id": identifier} if identifier.startswith("BNR-Nieuwsradio-") else None
                if self.bnr is not None:
                    self.bnr_rows.append(self.bnr)
            if "cluster:program" in classes:
                self.blend = {}
                self.blend_rows.append(self.blend)
                self.depth = 1
            elif self.depth:
                self.depth += 1
                if self.depth == 2 and "stack" not in classes:
                    self._capture("div", self.blend, "time")
        if self.bnr is not None:
            if tag == "h4" and "pgProgTijdEnTitel" in classes:
                self._capture(tag, self.bnr, "title")
            if tag == "p" and "pgProgPresentatie" in classes:
                self._capture(tag, self.bnr, "presenters")
        if self.depth and tag in ("h2", "p"):
            self._capture(tag, self.blend, "title" if tag == "h2" else "presenters")

    def _capture(self, tag, row, key):
        self.capture = (tag, row, key)
        self.parts = []

    def handle_data(self, data):
        if self.capture:
            self.parts.append(data)

    def handle_endtag(self, tag):
        if self.capture and tag == self.capture[0]:
            _, row, key = self.capture
            row[key] = " ".join("".join(self.parts).split())
            self.capture = None
        if tag == "div" and self.depth:
            self.depth -= 1
            if not self.depth:
                self.blend = None


BNR_HEADING = re.compile(r"^(\d{2}:\d{2})(?:\s*[-–]\s*(\d{2}:\d{2}))?\s+(.+)$")
