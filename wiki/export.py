"""Write the current data as small JSON files for the web app in app/.

    app/data/index.json         page list with dates, table list, versions of the files below
    app/data/pages/<slug>.json  everything we hold about one page; the app loads only the pages it shows
    app/data/find/<a>.json      search index: every word starting with that letter -> ids of the pages that use it
    app/data/log.json           requests sent to the wiki, and the queue

A file changes only when its content does, so git stores just the pages that changed. Dates live in index.json for the
same reason. No raw HTML is exported.
"""
import hashlib
import json
import re
import unicodedata
from datetime import datetime, timezone
from pathlib import Path

OUT = Path(__file__).resolve().parent / 'app' / 'data'
FORMAT = 2                    # raise together with FORMAT in app/app.js when the files change shape

TABLES = [  # id, name shown, what it holds
    ('offers', 'Vendor offers', 'Who sells what, where, the price and the limit'),
    ('recipes', 'Recipes', 'Crafting and Mystic Forge recipes with ingredients'),
    ('lists', 'Drops, contents and sources', 'Contained in, gathered from, salvaged from, box contents'),
    ('collection', 'Collection items', 'What each collection achievement asks for, with hints'),
    ('achievements', 'Achievements', 'Tiers, points, rewards and unlock items'),
    ('facts', 'Item and skill facts', 'Infobox and in-game tooltip lines, split by PvE and PvP'),
    ('patches', 'Patch history', 'What each game update changed'),
    ('other', 'Other tables', 'Wiki tables without a structure of their own yet'),
    ('sections', 'Page text', 'Notes and descriptions'),
]
NOT_SEARCHED = {'origin', 'box'}         # same list in app/app.js
RESERVED = {'con', 'prn', 'aux', 'nul'} | {f'{d}{n}' for d in ('com', 'lpt') for n in range(10)}      # Windows refuses these as file names


def words(s):
    """Lower case, no accents or apostrophes, everything else a space. words() in app/app.js must do the same."""
    s = re.sub('[\u0300-\u036f\'\u2019]', '', unicodedata.normalize('NFD', str(s).lower()))
    return re.sub('[^a-z0-9]+', ' ', s).strip()


def flat(x):
    if isinstance(x, dict):
        return ' '.join(flat(v) for k, v in x.items() if k not in NOT_SEARCHED)
    if isinstance(x, list):
        return ' '.join(map(flat, x))
    return '' if x is None else str(x)


def indexed(w):
    return len(w) > 1 and not (w.isdigit() and len(w) < 3)


def whole(x):
    return int(x) if isinstance(x, float) and x.is_integer() else x


def dump(x):
    return json.dumps(x, ensure_ascii=False, separators=(',', ':'))


def digest(s):
    return hashlib.sha256(s.encode()).hexdigest()[:10]


def collect(con):
    """{page id: {table: [rows]}}, current versions only."""
    pid = {r['version_id']: r['page_id'] for r in con.execute('SELECT version_id, page_id FROM v_pages')}

    def rows(q):
        return [{k: whole(v) for k, v in dict(r).items()} for r in con.execute(q) if r['v'] in pid]

    def group(q, key):
        out = {}
        for r in con.execute(q):
            d = dict(r)
            out.setdefault(d.pop(key), []).append([whole(v) for v in d.values()])
        return out

    ingr = group('SELECT recipe_id, item, qty FROM recipe_ingredients ORDER BY recipe_id, ord', 'recipe_id')
    tiers = group('SELECT achievement_id, objective, points FROM achievement_tiers ORDER BY achievement_id, ord', 'achievement_id')
    links = group('SELECT achievement_id, relation, coalesce(target, text) FROM achievement_links ORDER BY achievement_id, ord', 'achievement_id')
    cells = group('SELECT table_id, group_label, cells FROM other_table_rows ORDER BY table_id, ord', 'table_id')
    data = {
        'offers': rows('SELECT version_id v, item, item_qty qty, vendor, area, zone, cost_text cost, purchase_limit lim, limit_per per, notes, '
                       'is_historical old FROM vendor_offers ORDER BY id'),
        'recipes': [{**r, 'ing': ingr.get(r.pop('id'), [])} for r in rows(
            'SELECT id, version_id v, origin, output_item item, output_min qmin, output_max qmax, source, type, disciplines disc, rating, '
            'recipe_game_id gid, is_historical old FROM recipes ORDER BY id')],
        'lists': rows('SELECT version_id v, section sec, depth, target item, text, is_historical old FROM list_entries ORDER BY version_id, ord'),
        'collection': rows('SELECT version_id v, achievement_id ach, bit, item, name, type, subtype sub, zone, notes FROM collection_items ORDER BY version_id, ord'),
        'achievements': [{**r, 'tiers': tiers.get(r['id'], []), 'links': links.get(r.pop('id'), [])} for r in rows(
            'SELECT id, version_id v, game_id gid, name, category cat, points, description text FROM achievements ORDER BY id')],
        'facts': rows('SELECT version_id v, box, label, value, game_mode mode, as_of FROM facts ORDER BY version_id, ord'),
        'patches': rows('SELECT version_id v, patch_date date, change text FROM patch_notes ORDER BY version_id, ord'),
        'other': [{**r, 'headers': json.loads(r['headers']), 'rows': [[g, json.loads(c)] for g, c in cells.get(r.pop('id'), [])]} for r in rows(
            'SELECT id, version_id v, section sec, headers FROM other_tables ORDER BY id')],
        'sections': [],
    }
    covered = {(r['v'], r['sec']) for t in ('lists', 'other') for r in data[t]}
    for t in ('recipes', 'vendor_offers', 'collection_items'):
        covered |= {tuple(r) for r in con.execute(f'SELECT DISTINCT version_id, section FROM {t}')}
    covered |= {(v, 'Version history') for v in {r['v'] for r in data['patches']}}
    has_tip = {r['v'] for r in data['facts'] if r['box'] == 'tooltip'}
    # Text only where no structured rows cover the same section, so nothing is sent twice.
    data['sections'] = [r for r in rows("SELECT version_id v, path sec, text FROM sections WHERE text <> '' ORDER BY version_id, ord")
                        if (r['v'], r['sec']) not in covered and not (r['sec'] == '' and r['v'] in has_tip)
                        and not r['sec'].startswith('Achievements')]
    out = {p: {} for p in pid.values()}
    for name, _, _ in TABLES:
        for r in data[name]:
            p = pid[r.pop('v')]
            out[p].setdefault(name, []).append({k: x for k, x in r.items() if x not in (None, '', 0) or k == 'bit' and x is not None})
    return out


def write(path, text):
    """Leave the file alone when nothing changed. Returns its size."""
    raw = text.encode()
    if not path.exists() or path.read_bytes() != raw:
        path.parent.mkdir(parents=True, exist_ok=True)
        path.write_bytes(raw)
    return len(raw)


def export(con):
    data, pages, find, taken, keep, size = collect(con), [], {}, set(), set(), 0
    aliases = {}
    for r in con.execute('SELECT alias, page_id FROM aliases ORDER BY alias'):
        aliases.setdefault(r['page_id'], []).append(r['alias'])
    for r in con.execute('SELECT * FROM v_pages ORDER BY page_id').fetchall():
        p, title, rows = r['page_id'], r['title'], data[r['page_id']]
        slug = words(title).replace(' ', '-')
        if not slug or slug in taken or slug in RESERVED:
            slug = f'{slug}-{p}'.strip('-')
        taken.add(slug)
        ids = [list(x) for x in con.execute('SELECT kind, game_id FROM game_ids WHERE version_id=? AND is_main=1 ORDER BY 1, 2', (r['version_id'],))]
        body = ',\n'.join([f'"ids":{dump(ids)}'] + [f'"{t}":[\n' + ',\n'.join(map(dump, rs)) + '\n]' for t, rs in rows.items()])
        text = '{\n' + body + '\n}\n'
        size += write(OUT / 'pages' / f'{slug}.json', text)
        keep.add(f'{slug}.json')
        for w in set(words(f"{title} {' '.join(aliases.get(p, []))} {flat(ids)} {flat(rows)}").split()):
            if indexed(w):
                find.setdefault(w[0], {}).setdefault(w, []).append(p)
        fact = lambda label: next((f['value'] for f in rows.get('facts', []) if f['box'] == 'infobox' and f['label'] == label), None)
        e = dict(id=p, slug=slug, v=digest(text), title=title, also=aliases.get(p), kind=r['kind'], type=fact('Item type') or fact('Type'),
                 rarity=fact('Rarity'), rev=r['rev_id'], edited=r['wiki_edited_at'], checked=r['last_checked_at'], changed=r['last_changed_at'],
                 versions=r['versions'], gone=r['is_historical'], n={t: len(rs) for t, rs in rows.items()})
        pages.append({k: v for k, v in e.items() if v not in (None, 0)})
    pages.sort(key=lambda e: e['title'].lower())

    marks = {}
    for letter, ws in sorted(find.items()):
        text = '{\n' + ',\n'.join(f'"{w}":{dump(ids)}' for w, ids in sorted(ws.items())) + '\n}\n'
        size += write(OUT / 'find' / f'{letter}.json', text)
        marks[letter] = digest(text)
    # Files of pages that are no longer in the copy.
    for f in [f for f in (OUT / 'pages').glob('*.json') if f.name not in keep] + [f for f in (OUT / 'find').glob('*.json') if f.stem not in marks]:
        f.unlink()

    log = [dict(at=r[0], title=r[1], outcome=r[2]) for r in con.execute(
        'SELECT requested_at, title, outcome FROM fetch_log ORDER BY requested_at DESC, id DESC LIMIT 100')]
    queue = [r[0] for r in con.execute('SELECT title FROM queue ORDER BY priority, added_at LIMIT 50')]
    write(OUT / 'log.json', '{"queue":' + dump(queue) + ',"log":[\n' + ',\n'.join(map(dump, log)) + '\n]}\n')
    head = dict(format=FORMAT, exported=datetime.now(timezone.utc).strftime('%Y-%m-%dT%H:%M:%SZ'), bytes=size, find=marks,
                tables=[dict(id=t, name=n, about=a, rows=sum(p['n'].get(t, 0) for p in pages)) for t, n, a in TABLES])
    write(OUT / 'index.json', dump(head)[:-1] + ',"pages":[\n' + ',\n'.join(map(dump, pages)) + '\n]}\n')
    return len(pages), len(marks), size
