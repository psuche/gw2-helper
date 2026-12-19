"""Query the local game-data DB (read-only).

    python tools/db.py "SELECT name, description FROM traits WHERE name LIKE '%Quarry%'"
    python tools/db.py --trait "Vicious Quarry"      # one trait: text, facts and checked note
    python tools/db.py --spec Skirmishing            # every trait of a specialization
"""
import json, sqlite3, sys
from pathlib import Path

DB = Path(__file__).resolve().parent.parent / 'data' / 'gw2.sqlite'


def facts_line(f):
    keep = {k: v for k, v in f.items() if k not in ('icon', 'description')}
    if 'prefix' in keep:
        keep['prefix'] = keep['prefix'].get('status')
    return json.dumps(keep, ensure_ascii=False)


def show_trait(con, row):
    tid, name, spec, tier, slot, desc, js = row
    t = json.loads(js)
    print(f'## {tid} {name} [{spec} {slot} tier {tier}]\n   {desc}')
    for f in t.get('facts', []):
        print('   F ', facts_line(f))
    for f in t.get('traited_facts', []):
        print('   TF', facts_line(f))
    note = con.execute('SELECT summary, triggers, stats, effects FROM trait_notes WHERE trait_id=?', (tid,)).fetchone()
    if note:
        print('   NOTE', note[0], '| triggers', note[1], '| stats', note[2], '| effects', note[3])


def main():
    con = sqlite3.connect(f'file:{DB}?mode=ro', uri=True)
    a = sys.argv[1:]
    q = ('SELECT t.id, t.name, s.name, t.tier, t.slot, t.description, t.json FROM traits t '
         'JOIN specializations s ON s.id = t.specialization ')
    if a[:1] == ['--trait']:
        for row in con.execute(q + 'WHERE t.name = ?', (a[1],)):
            show_trait(con, row)
    elif a[:1] == ['--spec']:
        for row in con.execute(q + 'WHERE s.name = ? ORDER BY t.slot DESC, t.tier, t.ord', (a[1],)):
            show_trait(con, row)
    else:
        cur = con.execute(' '.join(a))
        print('\t'.join(d[0] for d in cur.description))
        for r in cur:
            print('\t'.join('' if v is None else str(v) for v in r))


if __name__ == '__main__':
    main()
