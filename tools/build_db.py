"""Build the local GW2 game-data database.

    python tools/build_db.py            # use cached API data if the DB exists, reload notes, re-export
    python tools/build_db.py --refresh  # re-download everything from the GW2 API first (after a game patch)

Outputs
    data/gw2.sqlite    all public game data + checked trait notes (query it with tools/db.py)
    data/gw2data.js    the same data trimmed for the web page (window.GW2DATA)

Checked trait notes are hand-written in data/notes/<profession>.json and are the source of truth
for how a trait triggers and what it changes. data/notes/pets.json holds each pet's family and
archetype (checked on the wiki; the API has neither). Only public API data is stored. No API key is used.
"""
import json, sqlite3, sys, time, urllib.request
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
DB = ROOT / 'data' / 'gw2.sqlite'
JS = ROOT / 'data' / 'gw2data.js'
NOTES = ROOT / 'data' / 'notes'
API = 'https://api.guildwars2.com/v2/'
PROF_SCHEMA = '2019-12-19T00:00:00.000Z'   # schema version that includes weapon skills per profession

SCHEMA = """
CREATE TABLE IF NOT EXISTS meta(key TEXT PRIMARY KEY, value TEXT);
CREATE TABLE IF NOT EXISTS professions(id TEXT PRIMARY KEY, name TEXT, icon TEXT, json TEXT);
CREATE TABLE IF NOT EXISTS specializations(id INTEGER PRIMARY KEY, name TEXT, profession TEXT, elite INTEGER, icon TEXT, json TEXT);
CREATE TABLE IF NOT EXISTS traits(id INTEGER PRIMARY KEY, name TEXT, specialization INTEGER, tier INTEGER, slot TEXT, ord INTEGER, icon TEXT, description TEXT, json TEXT);
CREATE TABLE IF NOT EXISTS skills(id INTEGER PRIMARY KEY, name TEXT, professions TEXT, type TEXT, slot TEXT, categories TEXT, icon TEXT, description TEXT, json TEXT);
CREATE TABLE IF NOT EXISTS weapon_skills(profession TEXT, weapon TEXT, skill_id INTEGER, slot TEXT, attunement TEXT, offhand TEXT, specialization INTEGER);
CREATE TABLE IF NOT EXISTS legends(id TEXT PRIMARY KEY, json TEXT);
CREATE TABLE IF NOT EXISTS pets(id INTEGER PRIMARY KEY, name TEXT, json TEXT);
CREATE TABLE IF NOT EXISTS itemstats(id INTEGER PRIMARY KEY, name TEXT, json TEXT);
CREATE TABLE IF NOT EXISTS trait_notes(trait_id INTEGER PRIMARY KEY, name TEXT, profession TEXT, summary TEXT,
  triggers TEXT, stats TEXT, effects TEXT, notes TEXT, checked TEXT);
CREATE TABLE IF NOT EXISTS pet_notes(pet_id INTEGER PRIMARY KEY, name TEXT, family TEXT, archetype TEXT, environment TEXT, expansion TEXT, checked TEXT);
CREATE TABLE IF NOT EXISTS pet_family_traits(trait_id INTEGER PRIMARY KEY, name TEXT, families TEXT);
"""


def get(path, **params):
    q = '&'.join(f'{k}={v}' for k, v in {'lang': 'en', **params}.items())
    for attempt in range(4):
        try:
            with urllib.request.urlopen(API + path + '?' + q, timeout=60) as r:
                return json.load(r)
        except Exception as e:  # rate limit / transient
            if attempt == 3:
                raise
            print('  retry', path, e)
            time.sleep(2 + attempt * 3)


def get_ids(path, ids, **params):
    ids, out = sorted(set(ids)), []
    for i in range(0, len(ids), 200):
        try:
            out += get(path, ids=','.join(map(str, ids[i:i + 200])), **params)
        except Exception as e:
            if 'no valid id' not in str(e).lower():
                print('  failed chunk', path, e)
    return out


def refresh(con):
    print('Downloading from the GW2 API…')
    build = get('build')['id']
    profs = get('professions', ids='all', v=PROF_SCHEMA)
    specs = get('specializations', ids='all')
    traits = get('traits', ids='all')
    legends = get('legends', ids='all')
    pets = get('pets', ids='all')
    itemstats = get('itemstats', ids='all')

    skill_ids = set()
    for p in profs:
        skill_ids |= {s['id'] for s in p.get('skills', [])}
        for w in p.get('weapons', {}).values():
            skill_ids |= {s['id'] for s in w.get('skills', [])}
    for lg in legends:
        skill_ids |= {lg['swap'], lg['heal'], lg['elite'], *lg['utilities']}
    for pet in pets:
        skill_ids |= {s['id'] for s in pet.get('skills', [])}
    skills = {s['id']: s for s in get_ids('skills', skill_ids)}
    # follow chains, flips, bundles and toolbelts two levels deep so linked skills are present too
    for _ in range(2):
        more = set()
        for s in skills.values():
            for k in ('flip_skill', 'next_chain', 'prev_chain', 'toolbelt_skill'):
                if s.get(k):
                    more.add(s[k])
            for k in ('transform_skills', 'bundle_skills'):
                more |= set(s.get(k, []))
        more -= set(skills)
        skills.update({s['id']: s for s in get_ids('skills', more)})

    cur = con.cursor()
    for t in ('professions', 'specializations', 'traits', 'skills', 'weapon_skills', 'legends', 'pets', 'itemstats'):
        cur.execute(f'DELETE FROM {t}')
    cur.executemany('INSERT INTO professions VALUES(?,?,?,?)', [(p['id'], p['name'], p.get('icon'), json.dumps(p)) for p in profs])
    cur.executemany('INSERT INTO specializations VALUES(?,?,?,?,?,?)',
                    [(s['id'], s['name'], s['profession'], int(s['elite']), s['icon'], json.dumps(s)) for s in specs])
    spec_order = {}
    for s in specs:
        for i, t in enumerate(s['major_traits']):
            spec_order[t] = i
        for i, t in enumerate(s['minor_traits']):
            spec_order[t] = i
    cur.executemany('INSERT INTO traits VALUES(?,?,?,?,?,?,?,?,?)',
                    [(t['id'], t['name'], t['specialization'], t['tier'], t['slot'], t.get('order', spec_order.get(t['id'])), t.get('icon'),
                      t.get('description', ''), json.dumps(t)) for t in traits])
    cur.executemany('INSERT INTO skills VALUES(?,?,?,?,?,?,?,?,?)',
                    [(s['id'], s['name'], ','.join(s.get('professions', [])), s.get('type'), s.get('slot'), ','.join(s.get('categories', [])),
                      s.get('icon'), s.get('description', ''), json.dumps(s)) for s in skills.values()])
    rows = []
    for p in profs:
        for wname, w in p.get('weapons', {}).items():
            for s in w.get('skills', []):
                rows.append((p['id'], wname, s['id'], s['slot'], s.get('attunement'), s.get('offhand'), w.get('specialization')))
    cur.executemany('INSERT INTO weapon_skills VALUES(?,?,?,?,?,?,?)', rows)
    cur.executemany('INSERT INTO legends VALUES(?,?)', [(l['id'], json.dumps(l)) for l in legends])
    cur.executemany('INSERT INTO pets VALUES(?,?,?)', [(p['id'], p['name'], json.dumps(p)) for p in pets])
    cur.executemany('INSERT INTO itemstats VALUES(?,?,?)', [(s['id'], s['name'], json.dumps(s)) for s in itemstats])
    cur.executemany('INSERT OR REPLACE INTO meta VALUES(?,?)', [('game_build', str(build)), ('fetched_at', time.strftime('%Y-%m-%d %H:%M'))])
    con.commit()
    print(f'  {len(profs)} professions, {len(specs)} specializations, {len(traits)} traits, {len(skills)} skills, '
          f'{len(rows)} weapon skills, {len(itemstats)} stat combos (game build {build})')


def load_notes(con):
    con.execute('DELETE FROM trait_notes')
    n = 0
    names = {r[0]: r[1] for r in con.execute('SELECT id, name FROM traits')}
    for f in sorted(NOTES.glob('*.json')):
        data = json.loads(f.read_text(encoding='utf-8'))
        if 'traits' not in data:
            continue
        for note in data['traits']:
            tid = note['id']
            if tid not in names:
                print(f'  WARNING {f.name}: trait {tid} ({note.get("name")}) not in the API data')
            elif note.get('name') and note['name'] != names[tid]:
                print(f'  WARNING {f.name}: trait {tid} is "{names[tid]}" in the API, note says "{note["name"]}"')
            con.execute('INSERT OR REPLACE INTO trait_notes VALUES(?,?,?,?,?,?,?,?,?)',
                        (tid, names.get(tid, note.get('name')), data['profession'], note.get('summary', ''),
                         json.dumps(note.get('triggers', [])), json.dumps(note.get('stats', [])),
                         json.dumps(note.get('effects', [])), note.get('notes', ''), data.get('checked', '')))
            n += 1
    con.commit()
    print(f'  {n} checked trait notes loaded')


def load_pet_notes(con):
    """data/notes/pets.json: pet family / archetype / environment, hand-checked on the wiki (the API has none of these)."""
    con.execute('DELETE FROM pet_notes')
    con.execute('DELETE FROM pet_family_traits')
    f = NOTES / 'pets.json'
    if not f.exists():
        return
    data = json.loads(f.read_text(encoding='utf-8'))
    names = {r[0]: r[1] for r in con.execute('SELECT id, name FROM pets')}
    for p in data['pets']:
        if p['id'] not in names:
            print(f'  WARNING pets.json: pet {p["id"]} ({p["name"]}) not in the API data')
        elif names[p['id']].replace('Juvenile ', '') != p['name']:
            print(f'  WARNING pets.json: pet {p["id"]} is "{names[p["id"]]}" in the API, note says "{p["name"]}"')
        con.execute('INSERT OR REPLACE INTO pet_notes VALUES(?,?,?,?,?,?,?)',
                    (p['id'], p['name'], p['family'], p['archetype'], p['where'], p['expansion'], data.get('checked', '')))
    for pid in set(names) - {p['id'] for p in data['pets']}:
        print(f'  WARNING pets.json: API pet {pid} ({names[pid]}) has no family yet')
    traits = {r[0]: r[1] for r in con.execute('SELECT id, name FROM traits')}
    for tid, t in data.get('family_traits', {}).items():
        if traits.get(int(tid)) != t['name']:
            print(f'  WARNING pets.json: family trait {tid} is "{traits.get(int(tid))}" in the API, note says "{t["name"]}"')
        con.execute('INSERT OR REPLACE INTO pet_family_traits VALUES(?,?,?)', (int(tid), t['name'], json.dumps(t['families'])))
    con.commit()
    print(f'  {len(data["pets"])} pet families loaded')


SKILL_KEEP = ('id', 'name', 'icon', 'description', 'type', 'slot', 'categories', 'attunement', 'facts', 'traited_facts', 'specialization')
TRAIT_KEEP = ('id', 'name', 'icon', 'description', 'specialization', 'tier', 'slot', 'order', 'facts', 'traited_facts', 'skills')


def strip_facts(facts):
    return [{k: v for k, v in f.items() if k != 'icon' and not (k == 'prefix' and False)} for f in facts or []]


def export_js(con):
    out = {'meta': dict(con.execute('SELECT key, value FROM meta'))}
    out['professions'] = {}
    for pid, js in con.execute('SELECT id, json FROM professions'):
        p = json.loads(js)
        out['professions'][pid] = {'id': pid, 'name': p['name'], 'icon': p.get('icon'), 'specializations': p['specializations'],
                                   'weapons': {k: {'specialization': w.get('specialization'), 'flags': w.get('flags', []),
                                                   'skills': w.get('skills', [])} for k, w in p.get('weapons', {}).items()}}
    out['specializations'] = {r[0]: json.loads(r[1]) for r in con.execute('SELECT id, json FROM specializations')}
    out['traits'] = {}
    for tid, js in con.execute('SELECT id, json FROM traits'):
        t = json.loads(js)
        t = {k: t[k] for k in TRAIT_KEEP if k in t}
        for k in ('facts', 'traited_facts'):
            if k in t:
                t[k] = strip_facts(t[k])
        if 'skills' in t:
            t['skills'] = [{k: s[k] for k in ('id', 'name', 'icon', 'description', 'facts') if k in s} for s in t['skills']]
        out['traits'][tid] = t
    out['skills'] = {}
    for sid, js in con.execute('SELECT id, json FROM skills'):
        s = json.loads(js)
        s = {k: s[k] for k in SKILL_KEEP if k in s}
        for k in ('facts', 'traited_facts'):
            if k in s:
                s[k] = strip_facts(s[k])
        out['skills'][sid] = s
    out['legends'] = {r[0]: json.loads(r[1]) for r in con.execute('SELECT id, json FROM legends')}
    out['pets'] = {r[0]: {'id': r[0], 'name': r[1], 'family': r[2], 'archetype': r[3], 'where': r[4], 'expansion': r[5]}
                   for r in con.execute('SELECT p.id, p.name, n.family, n.archetype, n.environment, n.expansion '
                                        'FROM pets p LEFT JOIN pet_notes n ON n.pet_id = p.id')}
    out['pet_family_traits'] = {r[0]: json.loads(r[1]) for r in con.execute('SELECT trait_id, families FROM pet_family_traits')}
    out['itemstats'] = {r[0]: json.loads(r[1]) for r in con.execute('SELECT id, json FROM itemstats')}
    out['notes'] = {r[0]: {'summary': r[1], 'triggers': json.loads(r[2]), 'stats': json.loads(r[3]), 'effects': json.loads(r[4]),
                           'notes': r[5], 'checked': r[6]}
                    for r in con.execute('SELECT trait_id, summary, triggers, stats, effects, notes, checked FROM trait_notes')}
    text = 'window.GW2DATA = ' + json.dumps(out, separators=(',', ':'), ensure_ascii=False) + ';\n'
    JS.write_text(text, encoding='utf-8')
    print(f'  wrote {JS.relative_to(ROOT)} ({len(text) / 1e6:.1f} MB)')


def main():
    DB.parent.mkdir(exist_ok=True)
    NOTES.mkdir(parents=True, exist_ok=True)
    con = sqlite3.connect(DB)
    con.executescript(SCHEMA)
    have = con.execute('SELECT COUNT(*) FROM traits').fetchone()[0]
    if '--refresh' in sys.argv or not have:
        refresh(con)
    load_notes(con)
    load_pet_notes(con)
    export_js(con)
    con.execute('VACUUM')
    con.close()


if __name__ == '__main__':
    main()
