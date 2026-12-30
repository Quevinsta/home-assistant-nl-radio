"""Small bounded HTML parser for public station metadata and published guides.

Only explicit markup is read; no JavaScript execution or audio requests.
"""
from html.parser import HTMLParser
from dataclasses import dataclass, field
import re

VOID = frozenset("area base br col embed hr img input link meta param source track wbr".split())


@dataclass
class Node:
    tag: str
    attrs: dict = field(default_factory=dict)
    children: list = field(default_factory=list)

    def has(self, name):
        return name in self.attrs.get("class", "").split()

    def walk(self):
        stack = [self]
        while stack:
            node = stack.pop()
            yield node
            stack.extend(x for x in reversed(node.children) if isinstance(x, Node))

    def text(self):
        parts, stack = [], list(reversed(self.children))
        while stack:
            item = stack.pop()
            if isinstance(item, str):
                parts.append(item)
            elif item.tag == "br":
                parts.append("\n")
            elif item.tag not in ("script", "style"):
                stack.extend(reversed(item.children))
        return "".join(parts).strip()

    def by_class(self, name):
        return next((n for n in self.walk() if n.has(name)), None)


class Document(HTMLParser):
    def __init__(self, body):
        super().__init__(convert_charrefs=True)
        self.root = Node("")
        self.stack = [self.root]
        self.feed(body)

    def handle_starttag(self, tag, attrs):
        node = Node(tag, {k: v or "" for k, v in attrs})
        self.stack[-1].children.append(node)
        if tag not in VOID:
            self.stack.append(node)

    def handle_startendtag(self, tag, attrs):
        self.stack[-1].children.append(Node(tag, {k: v or "" for k, v in attrs}))

    def handle_endtag(self, tag):
        for i in range(len(self.stack)-1, 0, -1):
            if self.stack[i].tag == tag:
                del self.stack[i:]
                return

    def handle_data(self, data):
        self.stack[-1].children.append(data)


def node_text(node):
    return " ".join(node.text().split()) if node is not None else ""


CLOCK_RANGE = re.compile(r"^(\d{2}:\d{2})\s*[-–]\s*(\d{2}:\d{2})$")


def guide_rows(kind, body, day):
    """Return (start, end, title, presenters) using the source's actual day."""
    tree = Document(body).root
    if kind == "drechtstad":
        guide = next((node for node in tree.walk() if node.attrs.get("id") == "block803"), None)
        if not guide:
            return []
        active = [n for n in guide.walk() if n.has("mc-guide-dates-date") and n.has("active")]
        if len(active) != 1 or active[0].attrs.get("data-mcp-g-filter-startdate") != f"{day.isoformat()}T00:00:00":
            return []
        rows = []
        for n in guide.walk():
            if n.has("mc-guide-item"):
                match = CLOCK_RANGE.fullmatch(node_text(n.by_class("mc-guide-item-info-time")))
                if not match:
                    continue
                start, end = match.groups()
                # This source publishes inclusive end minutes (06:59, 09:59).
                if end.endswith(":59"):
                    end = f"{(int(end[:2])+1)%24:02d}:00"
                rows.append((start, end, node_text(n.by_class("mc-guide-item-info-name")), ()))
        return rows
    if kind == "achterhoek":
        days = {0:"maandag t/m donderdag",1:"maandag t/m donderdag",2:"maandag t/m donderdag",3:"maandag t/m donderdag",4:"vrijdag",5:"zaterdag",6:"zondag"}
        heading = days[day.weekday()]
        for n in tree.walk():
            if n.has("wp-block-column") and any(c.tag == "h3" and node_text(c).casefold() == heading for c in n.children if isinstance(c, Node)):
                rows = []
                for p in (c for c in n.children if isinstance(c, Node) and c.tag == "p"):
                    for line in p.text().splitlines():
                        match = re.fullmatch(r"\s*(\d{2}:\d{2})\s*[-–]\s*(\d{2}:\d{2})\s*>\s*(.+?)\s*", line)
                        if match:
                            start, end, title = match.groups()
                            # A name may be a show or a person; don't guess presenter.
                            rows.append((start, end, title, ()))
                return rows
        return []
    if kind == "radionl":
        guide = next((n for n in tree.walk() if n.attrs.get("aria-labelledby") == "onairTitle"), None)
        if not guide:
            return []
        rows = []
        for n in guide.walk():
            if n.has("onair__item"):
                match = CLOCK_RANGE.fullmatch(node_text(n.by_class("onair__time")))
                if match:
                    host = node_text(n.by_class("onair__host"))
                    rows.append((*match.groups(), node_text(n.by_class("onair__show")), (host,) if host else ()))
        return rows
    if kind == "sterrennl":
        rows = []
        for n in tree.walk():
            href = n.attrs.get("href", "")
            if n.tag != "a" or not href.startswith("/sterrennl/uitzendingen/") or f"/{day.isoformat()}-" not in href:
                continue
            title = next((node_text(c) for c in n.walk() if c.tag == "h3"), "")
            paragraphs = [node_text(c) for c in n.walk() if c.tag == "p"]
            if paragraphs and (match := CLOCK_RANGE.fullmatch(paragraphs[0])):
                names = (paragraphs[1],) if len(paragraphs) > 1 and paragraphs[1] else ()
                rows.append((*match.groups(), title, names))
        return rows
    return []
