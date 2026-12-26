"""Turn one rendered GW2 wiki page into structured rows. Standard library only, no network.

parse(html) -> dict; store(con, version_id, title, parsed) writes it to the PARSED tables in schema.py.
Bump PARSER_VERSION whenever the output changes, then run `python wiki.py reparse`.
"""
import hashlib
import json
import re
from collections import Counter
from datetime import datetime
from html.parser import HTMLParser
from urllib.parse import unquote

PARSER_VERSION = 10

VOID = {'area', 'base', 'br', 'col', 'embed', 'hr', 'img', 'input', 'link', 'meta', 'source', 'track', 'wbr'}
BLOCK = {'p', 'div', 'li', 'dd', 'dt', 'tr', 'ul', 'ol', 'dl', 'table', 'blockquote', 'h1', 'h2', 'h3', 'h4', 'h5', 'h6'}
SKIP_CLASS = {'mw-editsection', 'toc', 'wikipopup', 'noexcerpt', 'navbox', 'nav', 'mw-empty-elt', 'widget-gamemodebuttons'}
SKIP_TAG = {'script', 'style', 'link', 'input', 'noscript'}
# Pages that keep their past: what a skill, trait, boon... used to do matters. For everything else only today's game is stored.
KEEPS_HISTORY = {'skill', 'trait', 'effect', 'boon', 'condition', 'specialization', 'profession', 'race', 'pet', 'legend'}
OLD = re.compile(r'\b(historical|discontinued|unimplemented|no longer (?:available|obtainable))\b', re.I)
HIDDEN = re.compile(r'display:\s*none')
NOT_CONTENT = re.compile(r'^(Special|File|User|User talk|Talk|Template|Template talk|Guild Wars 2 Wiki|Help|Widget|Property|MediaWiki|'
                         r'Category talk|Module|Feedback|Feedback talk|API)(:|$)')


# ---------------------------------------------------------------- small DOM

class Node:
    __slots__ = ('tag', 'attrs', 'children', 'parent')

    def __init__(self, tag, attrs=None, parent=None):
        self.tag, self.attrs, self.children, self.parent = tag, attrs or {}, [], parent

    @property
    def classes(self):
        return (self.attrs.get('class') or '').split()

    def iter(self):
        for c in self.children:
            if isinstance(c, Node):
                yield c
                yield from c.iter()

    def find_all(self, tag=None, cls=None):
        return [n for n in self.iter() if (tag is None or n.tag == tag) and (cls is None or cls in n.classes)]

    def find(self, tag=None, cls=None):
        return next((n for n in self.iter() if (tag is None or n.tag == tag) and (cls is None or cls in n.classes)), None)

    def kids(self, *tags):
        return [c for c in self.children if isinstance(c, Node) and (not tags or c.tag in tags)]


class Builder(HTMLParser):
    def __init__(self):
        super().__init__(convert_charrefs=True)
        self.root = self.cur = Node('root')

    def handle_starttag(self, tag, attrs):
        n = Node(tag, dict(attrs), self.cur)
        self.cur.children.append(n)
        if tag not in VOID:
            self.cur = n

    def handle_startendtag(self, tag, attrs):
        self.cur.children.append(Node(tag, dict(attrs), self.cur))

    def handle_endtag(self, tag):
        n = self.cur
        while n is not self.root and n.tag != tag:
            n = n.parent
        if n is not self.root:
            self.cur = n.parent

    def handle_data(self, data):
        self.cur.children.append(data)


def dom(html):
    b = Builder()
    b.feed(html)
    b.close()
    return b.root


# ---------------------------------------------------------------- text

def skipped(node):
    if re.fullmatch('h[1-6]', node.tag):
        return False
    cl = set(node.classes)
    return node.tag in SKIP_TAG or bool(SKIP_CLASS & cl and not {'infobox', 'template-main'} & cl) or bool(HIDDEN.search(node.attrs.get('style') or ''))


def link_target(node, with_anchor=False):
    href = node.attrs.get('href', '')
    if 'mw-selflink' in node.classes:
        return 'SELF'
    if not href.startswith('/wiki/'):
        return None
    page, _, anchor = href[6:].partition('#')
    page = unquote(page).replace('_', ' ')
    return f'{page}#{unquote(anchor)}' if with_anchor and anchor else page


def mode_of(node):
    return ' '.join(sorted({'pve', 'pvp', 'wvw'} & set(node.classes))) if 'gamemode' in node.classes else None


def tokens(node, mode=None, out=None):
    """Flatten to ('t', text) | ('nl',) | ('icon', name, target) | ('link', target). mode: keep only that game mode's blocks."""
    out = [] if out is None else out
    for c in node.children:
        if isinstance(c, str):
            out.append(('t', c))
            continue
        if skipped(c):
            continue
        if 'hide' in c.classes:      # sort key next to a tick or cross image
            t = ''.join(x for x in c.children if isinstance(x, str)).strip()
            if t in ('0', '1'):
                out.append(('flag', 'yes' if t == '1' else 'no'))
            continue
        gm = mode_of(c)
        if gm:
            if mode is not None and gm != mode:
                continue
            if mode is None:
                out.append(('t', f' [{gm}] '))
        if c.tag == 'br':
            out.append(('nl',))
        elif c.tag == 'img':
            name = c.attrs.get('alt') or ''
            if name and not name.lower().endswith(('.png', '.jpg', '.gif', '.svg')):
                out.append(('icon', name, None))
        elif c.tag == 'a' and c.find('img') and not ''.join(x for n in [c, *c.iter()] for x in n.children if isinstance(x, str)).strip():
            tgt = link_target(c)
            if tgt and not tgt.startswith('File:'):
                out.append(('icon', c.attrs.get('title') or tgt, tgt))
        elif c.tag == 'a':
            out.append(('link', link_target(c)))
            tokens(c, mode, out)
        else:
            if c.tag in BLOCK:
                out.append(('nl',))
            if c.tag == 'li' and node.tag == 'ol':
                out.append(('t', f'{node.kids("li").index(c) + 1}. '))
            tokens(c, mode, out)
            if c.tag in BLOCK:
                out.append(('nl',))
    return out


def text(node, mode=None, sep=' '):
    """Readable text. An icon is spelled out only when no text link to the same page follows it."""
    toks, out = tokens(node, mode), []
    for i, t in enumerate(toks):
        if t[0] == 't':
            out.append(t[1])
        elif t[0] == 'nl':
            out.append('\n')
        elif t[0] == 'icon':
            seen = False
            for nxt in [x for x in toks[i + 1:i + 9]][:8]:
                if nxt[0] == 'link':
                    after = toks[i + 1:i + 12]
                    after = after[after.index(nxt) + 1:]
                    label = next((x[1] for x in after if x[0] == 't' and x[1].strip()), '')
                    seen = nxt[1] == t[2] or label.strip().startswith(t[1])
                    break
                if nxt[0] in ('icon', 'nl'):
                    break
                if nxt[0] == 't' and nxt[1].strip().startswith(t[1]):
                    seen = True
                    break
            if not seen:
                out.append(f' {t[1]} ')
        elif t[0] == 'flag':
            out.append(t[1])
    s = re.sub(r'\b(?:yes +Yes|no +No)\b', lambda m: m.group(0)[:3].strip(), ''.join(out))
    s = re.sub(r'[ \t\xa0\u2009\u200a\r\f\v]+', ' ', s)
    lines = [ln.strip() for ln in s.split('\n')]
    s = sep.join(ln for ln in lines if ln)
    return re.sub(r' +([,.;:)])(?!\d)', r'\1', s).replace('( ', '(').strip()


def first_link(node):
    """First real page link with visible text, else first icon link."""
    icon = None
    for a in [node] * (node.tag == 'a') + node.find_all('a'):
        t = link_target(a)
        if not t or t.startswith('File:'):
            continue
        if a.find('img') and not text_only(a):
            icon = icon or t
        else:
            return t
    return icon


def text_only(node):
    return ''.join(x for n in [node, *node.iter()] for x in n.children if isinstance(x, str)).strip()


NUM = r'\d[\d,]*(?:\.\d+)?'


def number(s):
    m = re.search(NUM, s or '')
    return float(m.group(0).replace(',', '')) if m else None


def fraction(s):
    """'2½' -> 2.5"""
    part = sum(v for k, v in {'¼': .25, '½': .5, '¾': .75}.items() if k in s)
    return (number(s) or 0) + part if part or number(s) is not None else None


def num_range(s):
    m = re.search(rf'({NUM})\s*(?:–|—|-|to)\s*({NUM})', s or '')
    if m:
        return tuple(float(x.replace(',', '')) for x in m.groups())
    n = number(s)
    return n, n


# ---------------------------------------------------------------- pieces

def dl_pairs(node):
    """(label, dd node) for every dt/dd under node, in order."""
    label = None
    for n in node.iter():
        if n.tag == 'dt':
            label = text(n)
        elif n.tag == 'dd':
            yield label, n


def by_mode(dd):
    """[(game_mode or None, text)]: one entry per game mode when a value is split, else a single entry."""
    modes = []
    for n in dd.iter():
        gm = mode_of(n)
        if gm and gm not in modes:
            modes.append(gm)
    return [(m, text(dd, mode=m)) for m in modes] if modes else [(None, text(dd))]


def parse_infobox(box, facts, ids):
    for label, dd in dl_pairs(box):
        if dd.find('span', 'gw2-tpprice'):
            facts.append(('infobox', label, 'tradable', None, None))   # live prices come from the API, not the wiki
            continue
        if label in ('External links', 'API', 'Game link', 'Chat link') or not label:
            continue
        price = dd.find('span', 'price')
        for mode, val in by_mode(dd):
            if val:
                num = float(price.attrs['data-sort-value']) if price and price.attrs.get('data-sort-value', '').isdigit() else number(val)
                facts.append(('infobox', label, val, num, mode))
    for g in box.find_all(cls='gamelink'):
        for i in re.findall(r'\d+', g.attrs.get('data-id', '')):
            ids[(g.attrs.get('data-type', 'item'), int(i))] = 1


def parse_tooltip(quote, facts):
    bar = quote.find(cls='statistics')
    if bar:
        seen = {}
        for mode, _ in by_mode(bar):
            num = ''
            for t in tokens(bar, mode=mode):
                if t[0] == 't':
                    num = (num + t[1]).strip()
                elif t[0] == 'icon' and num:
                    seen.setdefault((t[1], num), []).append(mode)
                    num = ''
        n_modes = len(by_mode(bar))
        for (label, num), modes in seen.items():
            for m in [None] if len(modes) == n_modes else modes:
                facts.append(('tooltip', label, num, fraction(num), m))
    desc = ' '.join(filter(None, (text(p) for p in quote.find_all('p') if 'noexcerpt' not in p.classes)))
    if desc:
        facts.append(('tooltip', 'Description', desc, None, None))
    if not desc:
        desc = ' '.join(' '.join(c for c in d.children if isinstance(c, str)) for d in quote.kids('div')).replace('“', '')
        desc = ' '.join(desc.split())
        if desc:
            facts.append(('tooltip', 'Description', desc, None, None))
    for dd in quote.find_all('dd') + quote.find_all('tr'):
        gm = next((mode_of(n) for n in dd.iter() if mode_of(n)), None)
        val = (text(dd, mode=gm, sep=', ') if gm else text(dd, sep=', ')).replace('?', '').strip()
        if val:
            label, colon, rest = val.partition(':')
            label, rest = (re.sub(r'^\d+ ', '', label).strip(), rest.strip(' ,')) if colon else ('Effect', val)      # '+251 Power' has no label
            facts.append(('tooltip', label, rest, number(rest), gm))


def ingredients(node):
    out, qty = [], None
    for n in node.iter():
        if n.tag == 'dt':
            qty = number(text(n))
        elif n.tag == 'dd':
            name = first_link(n) or text(n)
            if name:
                out.append((name, qty))
    return out


def parse_recipe_box(box, section, old=False):
    f = {}
    wrap = box.find(cls='wrapper')
    if wrap:
        for label, dd in dl_pairs(wrap):
            f[label] = dd
    qty = num_range(text(f['Output qty.'])) if 'Output qty.' in f else (1.0, 1.0)
    gl = box.find(cls='gamelink')
    head = box.find(cls='heading')
    ing = box.find(cls='ingredients')

    def val(k, sep=' '):
        return text(f[k], sep=sep) if k in f else None
    return dict(section=section, origin='makes', name=text(head) if head else None, output_item='SELF', output_min=qty[0], output_max=qty[1],
                source=val('Source'), type=val('Type'), disciplines=val('Discipline', ', ') or val('Disciplines', ', '),
                rating=number(val('Req. rating')), rarity=val('Rarity'),
                is_historical=int(old or bool(OLD.search(section))),
                recipe_game_id=int(number(gl.attrs.get('data-id')) or 0) or None if gl else None,
                ingredients=ingredients(ing) if ing else [])


def table_grid(table):
    """(headers, [(group_label, [cell node or None])]) with rowspans carried down."""
    trs = [r for part in [table, *table.kids('tbody', 'thead', 'tfoot')] for r in part.kids('tr')]
    head, rows, group, carry = [], [], None, {}
    for tr in trs:
        cells, col, src = [], 0, tr.kids('td', 'th')
        only_th = bool(src) and all(c.tag == 'th' for c in src)
        if only_th and len(src) == 1 and not carry:
            group = text(src[0])
            continue
        it = iter(src)
        while True:
            if col in carry:
                node, left = carry[col]
                cells.append(node)
                carry[col] = (node, left - 1)
                if left <= 1:
                    del carry[col]
                col += 1
                continue
            c = next(it, None)
            if c is None:
                break
            for _ in range(int(number(c.attrs.get('colspan')) or 1)):
                cells.append(c)
                rs = int(number(c.attrs.get('rowspan')) or 1)
                if rs > 1:
                    carry[col] = (c, rs - 1)
                col += 1
        if only_th and not rows:
            head.append(cells)
        elif cells:
            rows.append((group, cells))
    # two header rows read as one: 'Attributes' over 'Major' -> 'Attributes: Major'
    headers = [': '.join(dict.fromkeys(t for t in (text(h[i]) for h in head if i < len(h)) if t)) for i in range(max(map(len, head), default=0))]
    return headers, rows


def table_text(table):
    headers, rows = table_grid(table)
    if 'mech1' in table.classes and 'Collectible' not in headers:
        return text(table, sep='\n')
    out, last = [' | '.join(headers)] if headers else [], None
    for group, cells in rows:
        if group and group != last:
            out.append(f'[{group}]')
            last = group
        out.append(' | '.join(text(c) if c is not None else '' for c in cells))
    return '\n'.join(out)


def parse_costs(td):
    """[(currency, amount)]. Coins are summed into one 'Coin' row in copper."""
    out, copper = [], 0
    for p in td.find_all('span', 'price'):
        if (p.attrs.get('data-sort-value') or '').isdigit():
            copper += int(p.attrs['data-sort-value'])
    if copper:
        out.append(('Coin', float(copper)))
    amount = None
    for t in tokens(td):
        if t[0] == 't':
            nums = re.findall(NUM, t[1])
            if nums:
                amount = float(nums[-1].replace(',', ''))
        elif t[0] in ('icon', 'link') and amount is not None:
            name = t[2] if t[0] == 'icon' else t[1]
            if name and name != 'Coin':
                out.append((name, amount))
            amount = None
    return out


def parse_table(table, section, r, old=False):
    old = old or bool(OLD.search(section))
    cls = table.classes
    headers, rows = table_grid(table)
    if 'mech1' in cls and 'Collectible' not in headers:
        return parse_achievements(table, r)
    h = {x.lower().strip(): i for i, x in reversed(list(enumerate(headers)))}

    def cell(cells, *names):
        for n in names:
            if n in h and h[n] < len(cells):
                return cells[h[n]]
        return None

    def ctext(cells, *names, sep=' '):
        c = cell(cells, *names)
        return text(c, sep=sep) or None if c is not None else None

    if 'ingredients' in h and ('item' in h or 'recipe' in h or 'output' in h):
        for _, cells in rows:
            item, ing = cell(cells, 'item', 'recipe', 'output'), cell(cells, 'ingredients')
            if item is None or ing is None:
                continue
            m = re.search(r'\((?:x|×)?\s*([\d,.–\- ]+)\)\s*$', text(item))
            qty = num_range(m.group(1)) if m else (1.0, 1.0)
            learned = re.search(r'\(Learned from: (.+?)\)\s*$', text(item))
            r['recipes'].append(dict(
                section=section, origin='used_in' if 'used in' in section.lower() else 'listed', name=text(item),
                output_item=first_link(item) or text(item), output_min=qty[0], output_max=qty[1],
                source=ctext(cells, 'source') or (learned and learned.group(1)), type=ctext(cells, 'type'),
                disciplines=ctext(cells, 'discipline(s)', 'disciplines', 'discipline', 'crafting disciplines', sep=', '),
                rating=number(ctext(cells, 'rating', 'req. rating', 'crafting level')), rarity=ctext(cells, 'rarity'),
                is_historical=int(old or 'gray' in item.parent.classes), recipe_game_id=None, ingredients=ingredients(ing)))
        return
    if 'cost' in h and ('vendor' in h or 'item' in h):
        for _, cells in rows:
            item, cost, notes = cell(cells, 'item'), cell(cells, 'cost'), ctext(cells, 'notes')
            if cost is None:
                continue
            vendor = cell(cells, 'vendor')
            remark = vendor.find('small') if vendor else None
            if remark:
                notes = ' '.join(filter(None, [text(remark).strip('()') + '.', notes]))
            m = re.search(r'Limit ([\d,]+) per (\w+)', notes or '')
            q = re.search(r'\(?[x×]\s*([\d,]+)\)?|\(([\d,]+)\)\s*$|^([\d,]+) ', text(item)) if item else None
            r['offers'].append(dict(
                section=section, item=(first_link(item) or text(item)) if item else 'SELF',
                item_qty=number(next(filter(None, q.groups()))) if q else 1.0,
                vendor=re.sub('/historical$', '', first_link(vendor) or text(vendor), flags=re.I) if vendor else 'SELF',
                area=ctext(cells, 'area', sep=' | '), zone=ctext(cells, 'zone', sep=' | '), cost_text=text(cost),
                purchase_limit=int(number(m.group(1))) if m else None, limit_per=m.group(2) if m else None,
                notes=notes, costs=parse_costs(cost),
                is_historical=int(old or 'gray' in cost.parent.classes or any((first_link(c) or '').lower().endswith('/historical') for c in (vendor, item) if c))))
        return
    if headers[:2] == ['Patch', 'Changes']:
        for _, cells in rows:
            when = text(cells[0])
            day = patch_day(when)
            for li in cells[-1].find_all('li') or [cells[-1]]:
                r['patches'].append((day, when, text(li)))
        return
    if 'collectible' in h:
        for _, cells in rows:
            item = cell(cells, 'collectible')
            bit = re.fullmatch(r'achievement(\d+)-bit(\d+)', item.parent.attrs.get('data-id') or '')
            r['collectibles'].append(dict(
                section=section, achievement=int(bit.group(1)) if bit else None, bit=int(bit.group(2)) if bit else None,
                item=first_link(item) or text(item), name=text(item), type=ctext(cells, 'type'), subtype=ctext(cells, 'subtype'),
                zone=ctext(cells, 'zone', sep=' | '), notes=ctext(cells, 'notes')))
        return
    out = [(g, [text(c, sep=' | ') if c is not None else '' for c in cells]) for g, cells in rows]
    if out:
        r['tables'].append(dict(section=section, css_class=' '.join(cls), headers=headers, rows=out))


def parse_achievements(table, r):
    trs = [t for part in [table, *table.kids('tbody')] for t in part.kids('tr')]
    category, cur = None, None
    for tr in trs:
        cells = tr.kids('td', 'th')
        if not cells:
            continue
        aid = re.search(r'\d+', tr.attrs.get('id', '')) if tr.attrs.get('id', '').startswith('achievement') else None
        if aid:
            toks = tokens(cells[0])
            cur = dict(game_id=int(aid.group(0)), name=' '.join(''.join(t[1] for t in toks if t[0] == 't').split()),
                       flags=' '.join(t[1] for t in toks if t[0] == 'icon') or None, page=first_link(cells[0]), category=category,
                       points=number(text(cells[-1])), description='', tiers=[], links=[])
            r['achievements'].append(cur)
            r['ids'].setdefault(('achievement', cur['game_id']), 0)
            continue
        if cur is None:
            category = category or re.sub(r'\s*\([^)]*\)$', '', text(cells[0]))
            continue
        for dd in cells[0].find_all('dd'):
            b = dd.find('b')
            if b:
                rel, full = text(b).rstrip(':'), text(dd)
                val = full[len(text(b)):].strip(' :')
                targets = list(dict.fromkeys(t for t in (link_target(a) for a in dd.find_all('a')) if t and not t.startswith('File:')))
                cur['links'] += [(rel, t, val) for t in targets] or [(rel, None, val)]
        it = cells[0].find('i')
        if it and not cur['description']:
            cur['description'] = text(it)
        flat = [t for t in tr.find_all('tr')] or [tr]
        for t in flat:
            c = t.kids('td')
            if len(c) >= 2 and c[-1].find('img'):
                cur['tiers'].append((text(c[-2]), number(text(c[-1])) or 0))


def list_items(ul, section, r, depth=1, old=False):
    for li in ul.kids('li'):
        subs = li.kids('ul', 'ol', 'dl')
        kept, li.children = li.children, [c for c in li.children if c not in subs]
        t, target = text(li), first_link(li)
        small = li.find('small')
        note = text(small).strip('()') if small else None
        li.children = kept
        if t:
            plain = t.replace(text(small), '') if small else t
            m = re.search(rf'\((?:x|×)?\s*({NUM}(?:\s*[–-]\s*{NUM})?)\)', plain) or re.match(rf'({NUM}(?:\s*[–-]\s*{NUM})?)\s*[x×]?\s', plain)
            q = num_range(m.group(1)) if m else (None, None)
            many = re.search(r'\((\d+(?:, \d+)+)\)', plain)
            if many:
                amounts = [float(x) for x in many.group(1).split(', ')]
                q = min(amounts), max(amounts)
            r['lists'].append((section, depth, target, *q, note, t, int(old or bool(OLD.search(f"{section} {note or ''}")))))
        for s in subs:
            if s.tag != 'dl':
                list_items(s, section, r, depth + 1, old)


# ---------------------------------------------------------------- page

def prune(body):
    """Take out what the wiki marks as gone from the game: greyed vendor and recipe rows, '(historical)' drops, collapsed old recipes."""
    def drop(n):
        n.parent.children = [c for c in n.parent.children if c is not n]
    for table in body.find_all('table', 'npc') + body.find_all('table', 'recipe'):
        for tr in table.find_all('tr', 'gray'):
            drop(tr)
    for li in body.find_all('li'):
        if any(OLD.search(text(s)) for s in li.kids('small') + [x for k in li.kids('span') for x in k.find_all('small')]):
            drop(li)
    for div in body.find_all('div', 'mw-collapsible'):
        if OLD.match(next((text(k) for k in div.kids('dl', 'p', 'b') if text(k)), '')):
            drop(div)


def patch_day(s):
    try:
        return datetime.strptime(s.strip(), '%B %d, %Y').strftime('%Y-%m-%d')
    except ValueError:
        return 'original' if s.strip().lower().startswith('original') else None


def wg(html, key):
    m = re.search(rf'"{key}":("(?:[^"\\]|\\.)*"|\[.*?\]|\d+|true|false|null)', html)
    return json.loads(m.group(1)) if m else None


def edited_at(html):
    m = re.search(r'last edited on (\d{1,2} \w+ \d{4}), at (\d{2}:\d{2})', html)
    return datetime.strptime(' '.join(m.groups()), '%d %B %Y %H:%M').strftime('%Y-%m-%dT%H:%M:00Z') if m else None


def content(root):
    main = next((n for n in root.iter() if n.attrs.get('id') == 'mw-content-text'), root)      # page indicators have their own output blocks
    return main.find(cls='mw-parser-output')


def parse(html):
    root = dom(html)
    body = content(root)
    r = dict(title=(wg(html, 'wgPageName') or '').replace('_', ' '), wiki_page_id=wg(html, 'wgArticleId'), rev_id=wg(html, 'wgCurRevisionId'),
             redirected_from=(wg(html, 'wgRedirectedFrom') or '').replace('_', ' ') or None, edited_at=edited_at(html),
             categories=wg(html, 'wgCategories') or [], kind='article', facts=[], ids={}, sections=[], recipes=[], offers=[],
             lists=[], achievements=[], collectibles=[], patches=[], tables=[], links=Counter())
    if body is None:
        return None

    box = body.find(cls='infobox')
    if box:
        r['kind'] = next((c for c in box.classes if c != 'infobox'), 'article')
    r['keeps_history'] = r['kind'] in KEEPS_HISTORY
    history = r['title'].endswith('/history')        # every past version of one skill or trait, in full
    if history:
        r['kind'] += ' history'
    if not r['keeps_history']:
        prune(body)
    path, chunk = [], dict(level=1, heading='', path='', parts=[])
    chunks = [chunk]

    def walk(node, old=False):
        nonlocal chunk
        for n in node.kids():
            cl = set(n.classes)
            if skipped(n):
                continue
            hd = n if re.fullmatch('h[1-6]', n.tag) else next((k for k in n.kids() if re.fullmatch('h[1-6]', k.tag)), None) \
                if 'mw-heading' in cl else None
            if hd is not None:
                lvl, name = int(hd.tag[1]), text(hd)
                while path and path[-1][0] >= lvl:
                    path.pop()
                path.append((lvl, name))
                chunk = dict(level=lvl, heading=name, path=' > '.join(p[1] for p in path), parts=[])
                chunks.append(chunk)
                continue
            sec = chunk['path']
            if 'infobox' in cl:
                parse_infobox(n, [] if history else r['facts'], r['ids'])
                continue
            if 'skill-history' in cl:
                r['patches'] += [(patch_day(sec), sec, text(li)) for li in n.find_all('li') or [n]]
                chunk['parts'].append(text(n, sep='\n'))
                continue
            if 'recipe-box' in cl:
                r['recipes'].append(parse_recipe_box(n, sec, old))
                chunk['parts'].append(text(n, sep=' | '))
                continue
            if 'notice' in cl or 'metadata' in cl:
                continue
            if n.tag == 'blockquote' and (history or not sec):
                mine = []
                parse_tooltip(n, mine)
                r['facts'] += [(*f, patch_day(sec) or sec if history else None) for f in mine]
                chunk['parts'].append(text(n, sep='\n'))
                continue
            if n.tag == 'table':
                parse_table(n, sec, r, old)
                chunk['parts'].append(table_text(n))
                continue
            if n.tag in ('ul', 'ol'):
                list_items(n, sec, r, 1, old)
                chunk['parts'].append(text(n, sep='\n'))
                continue
            if n.tag in ('div', 'section') and any(x.tag in ('table', 'ul', 'ol', 'h2', 'h3', 'h4', 'blockquote') or
                                                   {'recipe-box', 'infobox'} & set(x.classes) for x in n.iter()):
                label = next((text(k) for k in n.kids('dl', 'p', 'b') if text(k)), '')      # 'Historical recipes' heads a collapsed box
                walk(n, old or bool(OLD.match(label)))
                continue
            t = text(n, sep='\n')
            if t:
                chunk['parts'].append(t)

    walk(body)
    if r['achievements'] and r['kind'] == 'article':
        r['kind'] = 'achievements'
    if r['title'].startswith('Category:'):
        r['kind'] = 'category'
        for part, name in (('mw-subcategories', 'Subcategories'), ('mw-pages', 'Pages')):
            box = next((n for n in root.iter() if n.attrs.get('id') == part), None)
            for a in box.find_all('a') if box else []:
                if link_target(a):
                    r['lists'].append((name, 1, link_target(a), None, None, None, text(a), 0))
                    r['links'][link_target(a)] += 1
    for g in body.find_all(cls='gamelink'):
        for i in re.findall(r'\d+', g.attrs.get('data-id', '')):
            r['ids'].setdefault((g.attrs.get('data-type', 'item'), int(i)), 0)
    for a in body.find_all('a') if r['kind'] != 'category' else []:
        t = link_target(a)
        if t and t != 'SELF' and not NOT_CONTENT.match(t):
            r['links'][t] += 1
    # The whole page is about something removed from the game
    r['is_gone'] = any(re.match('(Historical|Discontinued) ', c) for c in r['categories'])
    if r['is_gone'] and not r['keeps_history'] and r['kind'] != 'category':
        r.update(facts=[('infobox', 'Status', 'No longer in the game, details not kept', None, None)], recipes=[], offers=[], lists=[],
                 achievements=[], collectibles=[], patches=[], tables=[], links=Counter())
        chunks = []
    r['facts'] = [f if len(f) == 6 else (*f, None) for f in r['facts']]
    if not r['keeps_history']:
        for k in ('recipes', 'offers'):
            r[k] = [x for x in r[k] if not x['is_historical']]
        r['lists'] = [x for x in r['lists'] if not x[-1]]
        r['tables'] = [t for t in r['tables'] if not OLD.search(t['section'])]
        chunks = [c for c in chunks if not OLD.search(c['path'])]
    r['sections'] = [dict(level=c['level'], heading=c['heading'], path=c['path'], text='\n'.join(p for p in c['parts'] if p))
                     for c in chunks if c['parts'] or c['heading']]
    return r


def content_hash(p):
    """Hash of what the page says, ignoring markup, widget ids and scripts."""
    basis = [p['facts'], [(s['path'], s['text']) for s in p['sections']], sorted(p['categories']), sorted(map(str, p['ids']))]
    return hashlib.sha256(json.dumps(basis, ensure_ascii=False).encode()).hexdigest()


def store(con, vid, title, p):
    def me(x):
        return title if x == 'SELF' else x
    for t in ('sections', 'facts', 'game_ids', 'categories', 'recipes', 'vendor_offers', 'list_entries', 'achievements', 'collection_items', 'patch_notes', 'other_tables',
              'page_links', 'search_fts'):
        con.execute(f'DELETE FROM {t} WHERE version_id=?', (vid,))
    con.executemany('INSERT INTO sections VALUES(?,?,?,?,?,?)',
                    [(vid, i, s['level'], s['heading'], s['path'], s['text']) for i, s in enumerate(p['sections'])])
    con.executemany('INSERT INTO facts VALUES(?,?,?,?,?,?,?,?)', [(vid, i, *f) for i, f in enumerate(p['facts'])])
    con.executemany('INSERT INTO game_ids VALUES(?,?,?,?)', [(vid, k, i, m) for (k, i), m in p['ids'].items()])
    con.executemany('INSERT OR IGNORE INTO categories VALUES(?,?)', [(vid, c) for c in p['categories']])
    for i, x in enumerate(p['recipes']):
        rid = con.execute('INSERT INTO recipes(version_id,ord,section,origin,name,output_item,output_min,output_max,source,type,disciplines,'
                          'rating,rarity,recipe_game_id,is_historical) VALUES(?,?,?,?,?,?,?,?,?,?,?,?,?,?,?)',
                          (vid, i, x['section'], x['origin'], x['name'], me(x['output_item']), x['output_min'], x['output_max'], x['source'],
                           x['type'], x['disciplines'], x['rating'], x['rarity'], x['recipe_game_id'], x['is_historical'])).lastrowid
        con.executemany('INSERT INTO recipe_ingredients VALUES(?,?,?,?)', [(rid, j, me(n), q) for j, (n, q) in enumerate(x['ingredients'])])
    for i, x in enumerate(p['offers']):
        oid = con.execute('INSERT INTO vendor_offers(version_id,ord,section,item,item_qty,vendor,area,zone,cost_text,purchase_limit,limit_per,'
                          'notes,is_historical) VALUES(?,?,?,?,?,?,?,?,?,?,?,?,?)',
                          (vid, i, x['section'], me(x['item']), x['item_qty'], me(x['vendor']), x['area'], x['zone'], x['cost_text'],
                           x['purchase_limit'], x['limit_per'], x['notes'], x['is_historical'])).lastrowid
        con.executemany('INSERT INTO offer_costs VALUES(?,?,?,?)', [(oid, j, me(c), a) for j, (c, a) in enumerate(x['costs'])])
    con.executemany('INSERT INTO list_entries VALUES(?,?,?,?,?,?,?,?,?,?)',
                    [(vid, i, s, d, me(t), a, b, n, tx, o) for i, (s, d, t, a, b, n, tx, o) in enumerate(p['lists'])])
    for i, x in enumerate(p['achievements']):
        aid = con.execute('INSERT INTO achievements(version_id,ord,game_id,name,flags,page,category,points,description) VALUES(?,?,?,?,?,?,?,?,?)',
                          (vid, i, x['game_id'], x['name'], x['flags'], me(x['page']), x['category'], x['points'], x['description'])).lastrowid
        con.executemany('INSERT INTO achievement_tiers VALUES(?,?,?,?)', [(aid, j, o, pts) for j, (o, pts) in enumerate(x['tiers'])])
        con.executemany('INSERT INTO achievement_links VALUES(?,?,?,?,?)', [(aid, j, rel, me(t), v) for j, (rel, t, v) in enumerate(x['links'])])
    con.executemany('INSERT INTO patch_notes VALUES(?,?,?,?,?)', [(vid, i, *x) for i, x in enumerate(p['patches'])])
    con.executemany('INSERT INTO collection_items VALUES(?,?,?,?,?,?,?,?,?,?,?)',
                    [(vid, i, x['section'], x['achievement'], x['bit'], me(x['item']), x['name'], x['type'], x['subtype'], x['zone'], x['notes'])
                     for i, x in enumerate(p['collectibles'])])
    for i, x in enumerate(p['tables']):
        tid = con.execute('INSERT INTO other_tables(version_id,ord,section,css_class,headers) VALUES(?,?,?,?,?)',
                          (vid, i, x['section'], x['css_class'], json.dumps(x['headers'], ensure_ascii=False))).lastrowid
        con.executemany('INSERT INTO other_table_rows VALUES(?,?,?,?)',
                        [(tid, j, g, json.dumps(c, ensure_ascii=False)) for j, (g, c) in enumerate(x['rows'])])
    con.executemany('INSERT INTO page_links VALUES(?,?,?)', [(vid, t, n) for t, n in p['links'].items()])


def index_search(con, vid, title, p):
    """Full-text index holds current versions only."""
    head = ' '.join(f'{lb}: {v}' for _, lb, v, *_ in p['facts'])
    rows = [(title, 'Infobox', head, vid)] + [(title, s['path'], s['text'], vid) for s in p['sections'] if s['text']]
    con.executemany('INSERT INTO search_fts(title,heading,text,version_id) VALUES(?,?,?,?)', rows)
