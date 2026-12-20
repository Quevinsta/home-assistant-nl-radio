"""Read published regional radio guides without executing embedded scripts."""
import json
import re
from html.parser import HTMLParser

# Nuxt 2 serializes data using a function of primitive constants. We only decode
# the EPG array and its literal arguments, not the function body or assignments.
_TOKEN = re.compile(r'"(?:\\.|[^"\\])*"|void 0|[A-Za-z_$][\w$]*|-?\d+(?:\.\d+)?|[{}\[\]:,]|\s+')


class _Nuxt(HTMLParser):
    def __init__(self):
        super().__init__(convert_charrefs=False)
        self.script = False
        self.data = None

    def handle_starttag(self, tag, attrs):
        if tag == 'script':
            self.script = True

    def handle_endtag(self, tag):
        if tag == 'script':
            self.script = False

    def handle_data(self, data):
        if self.script and data.startswith('window.__NUXT__=(function('):
            self.data = data


def regiogroei_rows(body, channel, day):
    parser = _Nuxt()
    parser.feed(body)
    script = parser.data or ''
    header = re.match(r'window\.__NUXT__=\(function\(([\w$,]+)\)\{', script)
    if not header or not script.endswith('));'):
        raise ValueError('Missing Nuxt guide')
    end = script.rfind('}(')
    args = script[end+2:-3]
    # Arguments are JSON primitives or empty containers, plus JS undefined.
    args = re.sub(r'"(?:\\.|[^"\\])*"|void 0', lambda m: 'null' if m[0]=='void 0' else m[0], args)
    values = json.loads('['+args+']')
    names = header[1].split(',')
    if len(values) != len(names):
        raise ValueError('Unexpected Nuxt arguments')
    mapping = dict(zip(names, values))
    start = script.find('epg:{channels:[')
    if start < 0:
        raise ValueError('Missing EPG')
    start += len('epg:{channels:')
    # Extract the array using a lexical scan that ignores brackets inside strings.
    tokens = []
    depth = 0
    pos = start
    while pos < end:
        token = _TOKEN.match(script, pos)
        if not token:
            raise ValueError('Unsupported EPG token')
        pos = token.end()
        t = token[0]
        if t.isspace():
            continue
        tokens.append(t)
        if t in ('[','{'):
            depth += 1
        elif t in (']','}'):
            depth -= 1
            if depth == 0:
                break
        if len(tokens) > 50000 or depth > 40:
            raise ValueError('EPG too complex')
    if depth or not tokens:
        raise ValueError('Incomplete EPG')
    # Bare object keys are quoted; all identifiers in value position must be
    # literal constants from the argument table. No expressions are evaluated.
    raw = []
    for i, t in enumerate(tokens):
        if t in ('[',']','{','}',':',',') or t.startswith('"'):
            raw.append(t)
        elif i+1 < len(tokens) and tokens[i+1]==':':
            raw.append(json.dumps(t))
        elif t in ('true','false','null') or re.fullmatch(r'-?\d+(?:\.\d+)?',t):
            raw.append(t)
        elif t == 'void 0':
            raw.append('null')
        elif t in mapping:
            raw.append(json.dumps(mapping[t]))
        else:
            raise ValueError('Unexpected EPG identifier')
    groups = json.loads(''.join(raw))
    matches = [g for g in groups if g.get('id')==channel and g.get('startDate')==day.isoformat()]
    if len(matches)!=1:
        raise ValueError('Unexpected EPG date or channel')
    return [r for r in matches[0].get('data',[]) if isinstance(r,dict) and (r.get('channel') or {}).get('id')==channel and (r.get('channel') or {}).get('type')=='radio']
