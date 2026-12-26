"""Local copy of GW2 wiki data. Looks here first, asks the wiki only when it has to, and slowly.

    python wiki.py get "Mystic Clover"          # from the local copy; fetches the page if we don't have it
    python wiki.py get "Mystic Clover" --section "Sold by"
    python wiki.py get "Mystic Clover" --fresh  # look at the wiki again now
    python wiki.py search spirit shard
    python wiki.py sql "SELECT vendor, cost_text, notes FROM v_vendor_offers WHERE item='Mystic Clover'"
    python wiki.py status                       # what we have, how old it is, what is queued
    python wiki.py history "Mystic Clover"      # every version we hold, with dates
    python wiki.py diff "Mystic Clover"         # what changed between the last two versions

    python wiki.py add "Glob of Ectoplasm" ...  # queue pages
    python wiki.py step -n 3                    # fetch the next 3 queued pages (about 25 s apart)
    python wiki.py stale                        # queue pages past their refresh date
    python wiki.py suggest                      # pages our pages link to most that we don't have
    python wiki.py reparse                      # rebuild the structured tables from stored HTML, no network
    python wiki.py export                       # refresh the data files behind the web app in app/
    python wiki.py backup --to "D:\\Backups"     # copy the database there; the folder is remembered for next time

Manners: only plain /wiki/ pages, robots.txt obeyed, one request at a time with a gap shared by every session using this
database, a daily cap, and a full stop when the wiki says it is busy or refuses.
"""
import argparse
import difflib
import gzip
import json
import random
import re
import sqlite3
import sys
import time
import urllib.error
import urllib.request
from datetime import datetime, timedelta, timezone
from pathlib import Path
from urllib.parse import quote, unquote, urlparse

import parse as wp
import schema

BASE = 'https://wiki.guildwars2.com'
USER_AGENT = 'LocalWikiCache/0.1 (personal offline cache; low volume)'
GAP, JITTER = 20, 10          # seconds between requests
DAILY_CAP = 150               # requests per rolling 24 h
ROBOTS_DAYS = 7
MAX_ATTEMPTS = 5
KEEP_BACKUPS = 10


class Stop(Exception):
    """The wiki (or our own limits) say no. Not an error in the page."""


def now():
    return datetime.now(timezone.utc)


def iso(t=None):
    return (t or now()).strftime('%Y-%m-%dT%H:%M:%SZ')


def when(s):
    return datetime.strptime(s, '%Y-%m-%dT%H:%M:%SZ').replace(tzinfo=timezone.utc)


def meta(con, key, value=None):
    if value is not None:
        con.execute('INSERT OR REPLACE INTO meta VALUES(?,?)', (key, value))
        con.commit()
        return value
    row = con.execute('SELECT value FROM meta WHERE key=?', (key,)).fetchone()
    return row and row[0]


# ---------------------------------------------------------------- talking to the wiki

def hold(con, minutes, why):
    until = iso(now() + timedelta(minutes=minutes))
    meta(con, 'hold_until', until)
    meta(con, 'hold_reason', why)
    raise Stop(f'{why}. No more requests until {until}.')


def take_turn(con):
    """Wait for our turn. The gap lives in the database, so parallel sessions share it."""
    held = meta(con, 'hold_until')
    if held and when(held) > now():
        raise Stop(f'On hold until {held}: {meta(con, "hold_reason")}')
    used = con.execute('SELECT COUNT(*) FROM fetch_log WHERE requested_at > ?', (iso(now() - timedelta(days=1)),)).fetchone()[0]
    if used >= DAILY_CAP:
        raise Stop(f'Daily cap reached ({used} requests in 24 h)')
    while True:
        con.execute('BEGIN IMMEDIATE')
        row = con.execute("SELECT value FROM meta WHERE key='next_allowed_at'").fetchone()
        wait = (when(row[0]) - now()).total_seconds() if row else 0
        if wait <= 0:
            con.execute("INSERT OR REPLACE INTO meta VALUES('next_allowed_at', ?)", (iso(now() + timedelta(seconds=GAP + random.uniform(0, JITTER))),))
            con.commit()
            return
        con.rollback()
        time.sleep(min(wait + 0.5, 60))


def request(con, url, title):
    """One GET. Returns (status, body text, log row id)."""
    take_turn(con)
    asked, t0 = iso(), time.monotonic()
    req = urllib.request.Request(url, headers={'User-Agent': USER_AGENT, 'Accept-Encoding': 'gzip', 'Accept': 'text/html,text/plain'})
    status, body, retry, err = None, b'', None, None
    try:
        with urllib.request.urlopen(req, timeout=60) as resp:
            status, body = resp.status, resp.read()
            if urlparse(resp.url).netloc != urlparse(BASE).netloc:
                err = f'redirected off the wiki to {urlparse(resp.url).netloc}'
            enc = resp.headers.get('Content-Encoding')
    except urllib.error.HTTPError as e:
        status, retry, enc, body = e.code, e.headers.get('Retry-After'), e.headers.get('Content-Encoding'), e.read()
    except (urllib.error.URLError, TimeoutError, ConnectionError, OSError) as e:
        err, enc = f'{type(e).__name__}: {e}', None
    size = len(body)
    if enc == 'gzip':
        body = gzip.decompress(body)
    log = con.execute('INSERT INTO fetch_log(requested_at,title,url,http_status,ms,bytes,outcome,detail) VALUES(?,?,?,?,?,?,?,?)',
                      (asked, title, url, status, int((time.monotonic() - t0) * 1000), size, 'error' if err else 'ok', err)).lastrowid
    con.commit()
    if err:
        hold(con, 5, f'Wiki did not answer ({err})')
    if status in (429, 500, 502, 503, 504):
        con.execute("UPDATE fetch_log SET outcome='blocked' WHERE id=?", (log,))
        secs = int(retry) if retry and retry.isdigit() else 1800
        hold(con, max(secs / 60, 5), f'Wiki is busy (HTTP {status})')
    if status in (401, 403):
        con.execute("UPDATE fetch_log SET outcome='blocked' WHERE id=?", (log,))
        hold(con, 24 * 60, f'Wiki refused us (HTTP {status}). Check why before trying again')
    return status, body.decode('utf-8', 'replace'), log


def robots_rules(con):
    checked = meta(con, 'robots_checked_at')
    if not checked or now() - when(checked) > timedelta(days=ROBOTS_DAYS):
        status, body, log = request(con, BASE + '/robots.txt', None)
        con.execute("UPDATE fetch_log SET outcome=? WHERE id=?", ('new' if status == 200 else 'missing', log))
        meta(con, 'robots_txt', body if status == 200 else '')
        meta(con, 'robots_checked_at', iso())
    rules, applies, in_agents = [], False, False
    for line in (meta(con, 'robots_txt') or '').splitlines():
        key, _, val = line.split('#')[0].partition(':')
        key, val = key.strip().lower(), val.strip()
        if key == 'user-agent':
            applies = (applies and in_agents) or val == '*' or val.lower() in USER_AGENT.lower()
            in_agents = True
        elif key in ('allow', 'disallow'):
            in_agents = False
            if applies and val:
                rules.append((key == 'allow', val))
    return rules


def allowed(con, url):
    """Longest matching rule wins; allow wins a tie (RFC 9309)."""
    path = unquote(url[len(BASE):])
    best = (0, True)
    for allow, pat in robots_rules(con):
        rx = ''.join('.*' if c == '*' else re.escape(c) for c in unquote(pat).rstrip('$')) + ('$' if pat.endswith('$') else '')
        if re.match(rx, path):
            best = max(best, (len(pat), allow))
    return best[1]


def url_for(title):
    return BASE + '/wiki/' + quote(title.replace(' ', '_'), safe='/:()!,;*@-._~')


# ---------------------------------------------------------------- saving

def refresh_days(edited):
    """How long a copy is trusted. A page nobody has edited for a year rarely changes, so leave it alone for longer."""
    return 180 if edited and now() - when(edited) > timedelta(days=365) else 60


def save(con, html, fetched_at, asked_title=None):
    """Store a fetched page. Returns (page title, 'new' | 'changed' | 'unchanged')."""
    p = wp.parse(html)
    if not p or not p['title']:
        raise ValueError('that does not look like a wiki article page')
    title, digest = p['title'], wp.content_hash(p)
    con.execute('INSERT OR IGNORE INTO pages(title, url, first_fetched_at) VALUES(?,?,?)', (title, url_for(title), fetched_at))
    page = con.execute('SELECT * FROM pages WHERE title=?', (title,)).fetchone()
    for alias in {asked_title, p['redirected_from']} - {None, title}:
        con.execute('INSERT OR REPLACE INTO aliases VALUES(?,?)', (alias, page['id']))
    cur = con.execute('SELECT id, content_hash FROM page_versions WHERE id=?', (page['current_version_id'],)).fetchone()
    if cur and cur['content_hash'] == digest:
        con.execute('UPDATE page_versions SET last_seen_at=?, rev_id=?, wiki_edited_at=? WHERE id=?', (fetched_at, p['rev_id'], p['edited_at'], cur['id']))
        con.execute("UPDATE pages SET last_checked_at=?, status='ok', refresh_days=? WHERE id=?", (fetched_at, refresh_days(p['edited_at']), page['id']))
        con.commit()
        return title, 'unchanged'
    vid = con.execute('INSERT INTO page_versions(page_id,rev_id,wiki_edited_at,fetched_at,last_seen_at,content_hash,html_gz,parser_version,'
                      'parsed_at) VALUES(?,?,?,?,?,?,?,?,?)',
                      (page['id'], p['rev_id'], p['edited_at'], fetched_at, fetched_at, digest, gzip.compress(html.encode()),
                       wp.PARSER_VERSION, iso())).lastrowid
    con.execute('DELETE FROM search_fts WHERE version_id IN (SELECT id FROM page_versions WHERE page_id=?)', (page['id'],))
    wp.store(con, vid, title, p)
    wp.index_search(con, vid, title, p)
    con.execute("UPDATE pages SET wiki_page_id=?, kind=?, status='ok', current_version_id=?, last_checked_at=?, last_changed_at=?, refresh_days=? "
                'WHERE id=?', (p['wiki_page_id'], p['kind'], vid, fetched_at, fetched_at, refresh_days(p['edited_at']), page['id']))
    con.commit()
    return title, 'changed' if cur else 'new'


def fetch(con, title):
    url = url_for(title)
    if not allowed(con, url):
        raise Stop(f"robots.txt asks automated clients not to fetch {url}")
    status, body, log = request(con, url, title)
    at = iso()
    if status == 404:
        con.execute('INSERT OR IGNORE INTO pages(title, url, first_fetched_at) VALUES(?,?,?)', (title, url, at))
        con.execute("UPDATE pages SET status='missing', last_checked_at=? WHERE title=?", (at, title))
        outcome, real = 'missing', title
    else:
        real, outcome = save(con, body, at, title)
    con.execute('UPDATE fetch_log SET outcome=? WHERE id=?', (outcome, log))
    con.execute('DELETE FROM queue WHERE title IN (?,?)', (title, real))
    con.commit()
    return real, outcome


def tidy(title):
    title = title.strip()
    if title.startswith(BASE + '/wiki/'):
        title = unquote(title[len(BASE) + 6:].split('#')[0].split('?')[0])
    title = re.sub(r'[\s_]+', ' ', title)
    return title[:1].upper() + title[1:]


def find_page(con, title):
    return (con.execute('SELECT * FROM pages WHERE title=?', (title,)).fetchone()
            or con.execute('SELECT p.* FROM aliases a JOIN pages p ON p.id=a.page_id WHERE a.alias=?', (title,)).fetchone()
            or con.execute('SELECT * FROM pages WHERE title=? COLLATE NOCASE', (title,)).fetchone())


def enqueue(con, title, priority=5, reason=None):
    return con.execute('INSERT OR IGNORE INTO queue(title,priority,reason,added_at) VALUES(?,?,?,?)', (title, priority, reason, iso())).rowcount


# ---------------------------------------------------------------- commands

def show_source(con, pid):
    v = con.execute('SELECT * FROM v_pages WHERE page_id=?', (pid,)).fetchone()
    print(f"# {v['title']}  [{v['kind']}]\nSource: {v['url']}\nWiki last edited {v['wiki_edited_at']} (revision {v['rev_id']}). "
          f"We last checked {v['last_checked_at']} ({v['days_since_check']} days ago), {v['versions']} version(s) kept.")
    if v['is_historical'] and v['kind'] != 'category':
        print('REMOVED FROM THE GAME: kept for its history only.')
    if v['is_stale']:
        enqueue(con, v['title'], 3, 'stale when read')
        con.commit()
        print('NOTE: past its refresh date. Queued for a re-check; use --fresh to look now.')
    return v


def cmd_get(con, a):
    title = tidy(a.title)
    page = find_page(con, title)
    if a.fresh or not page:
        if a.offline:
            print(f'Not in the local copy: {title}')
            return 1
        real, outcome = fetch(con, page['title'] if page else title)
        print(f'(asked the wiki just now: {outcome})')
        page = find_page(con, real)
    if page['status'] == 'missing':
        print(f"The wiki had no page called \"{page['title']}\" when we checked on {page['last_checked_at']}.")
        if not page['current_version_id']:
            return 1
        print('Showing the last version we kept.')
    v = show_source(con, page['id'])
    vid = v['version_id']
    if not a.section:
        ids = con.execute('SELECT kind, game_id FROM game_ids WHERE version_id=? AND is_main=1', (vid,)).fetchall()
        if ids:
            print('Game ids: ' + ', '.join(f'{k} {i}' for k, i in ids))
        for box, name in (('infobox', 'Infobox'), ('tooltip', 'In-game tooltip')):
            rows = con.execute('SELECT label, value, game_mode FROM facts WHERE version_id=? AND box=? AND as_of IS NULL ORDER BY ord', (vid, box)).fetchall()
            if rows:
                print(f'\n## {name}')
            for lb, val, gm in rows:
                print(f"- {lb}: {val}" + (f'  [{gm} only]' if gm else ''))
        past = con.execute('SELECT as_of, label, value, game_mode FROM facts WHERE version_id=? AND as_of IS NOT NULL ORDER BY ord', (vid,)).fetchall()
        for day in dict.fromkeys(r['as_of'] for r in past):
            print(f'\n## As of {day}')
            for r in past:
                if r['as_of'] == day:
                    print(f"- {r['label']}: {r['value']}" + (f"  [{r['game_mode']} only]" if r['game_mode'] else ''))
    for s in con.execute('SELECT * FROM sections WHERE version_id=? ORDER BY ord', (vid,)):
        if a.section and a.section.lower() not in s['path'].lower():
            continue
        if not s['heading'] and not a.section:
            body = '' if con.execute("SELECT 1 FROM facts WHERE version_id=? AND box='tooltip'", (vid,)).fetchone() else s['text']
        else:
            body = s['text']
        if s['heading']:
            print(f"\n## {s['path']}")
        if body:
            print(body if a.full or a.section or len(body) < 1200 else body[:1200] + f'... [{len(body)} characters, use --section or --full]')


def cmd_search(con, a):
    q = ' '.join('"' + w.replace('"', '') + '"' for w in a.words)
    rows = con.execute("SELECT f.title, f.heading, snippet(search_fts, 2, '**', '**', '...', 18) s, p.last_checked_at c FROM search_fts f "
                       'JOIN v_pages p ON p.version_id=f.version_id WHERE search_fts MATCH ? ORDER BY bm25(search_fts, 8, 2, 1) LIMIT ?', (q, a.limit)).fetchall()
    for r in rows:
        print(f"{r['title']} > {r['heading'] or 'Intro'}  (checked {r['c'][:10]})\n    {' '.join(r['s'].split())}")
    if not rows:
        print('Nothing in the local copy. Try: python wiki.py get "<page title>"')


def cmd_add(con, a):
    for t in map(tidy, a.titles):
        have = find_page(con, t)
        if have and not a.again:
            print(f"have it already: {have['title']} (checked {have['last_checked_at']})")
        else:
            print(('queued: ' if enqueue(con, t, a.priority, a.reason) else 'already queued: ') + t)
    con.commit()


def cmd_step(con, a):
    held = lambda: con.execute('SELECT COUNT(*) FROM page_versions').fetchone()[0]
    before = held()
    try:
        run_queue(con, a.n)
    finally:
        if held() > before and meta(con, 'backup_dir'):
            cmd_backup(con)


def run_queue(con, count):
    for _ in range(count):
        q = con.execute('SELECT * FROM queue WHERE not_before IS NULL OR not_before <= ? ORDER BY priority, added_at, rowid LIMIT 1', (iso(),)).fetchone()
        if not q:
            print('Queue is empty.')
            return
        try:
            real, outcome = fetch(con, q['title'])
            print(f"{outcome:9} {real}" + (f"  (asked for {q['title']})" if real != q['title'] else ''), flush=True)
        except Stop:
            raise
        except Exception as e:      # a page we cannot read must not block the ones behind it
            n = q['attempts'] + 1
            if n >= MAX_ATTEMPTS:
                con.execute('DELETE FROM queue WHERE title=?', (q['title'],))
            else:
                con.execute('UPDATE queue SET attempts=?, last_error=?, not_before=? WHERE title=?', (n, repr(e)[:300], iso(now() + timedelta(hours=n)), q['title']))
            con.commit()
            print(f"error     {q['title']}: {e!r}", flush=True)


def cmd_stale(con, a):
    n = sum(enqueue(con, r['title'], 6, 'past refresh date') for r in con.execute('SELECT title FROM v_pages WHERE is_stale ORDER BY last_checked_at').fetchall())
    con.commit()
    print(f'{n} page(s) queued for a re-check')


def cmd_suggest(con, a):
    for t, pages, uses in con.execute(
            'SELECT l.target, COUNT(*) n, SUM(l.uses) FROM page_links l JOIN v_pages p USING(version_id) WHERE l.target NOT IN (SELECT title FROM pages) '
            "AND l.target NOT LIKE '%/historical' "
            'AND l.target NOT IN (SELECT alias FROM aliases) AND l.target NOT IN (SELECT title FROM queue) GROUP BY 1 ORDER BY 2 DESC, 3 DESC LIMIT ?', (a.limit,)):
        print(f'{t}  (linked from {pages} of our pages, {uses} times)')


def cmd_status(con, a):
    one = lambda q, *p: con.execute(q, p).fetchone()[0]
    print(f"{one('SELECT COUNT(*) FROM v_pages')} pages, {one('SELECT COUNT(*) FROM page_versions')} versions, "
          f"{one('SELECT COUNT(*) FROM v_pages WHERE is_stale')} past refresh date, {one('SELECT COUNT(*) FROM queue')} queued, "
          f"{schema.DB.stat().st_size / 1e6:.1f} MB")
    for t in ('facts', 'recipes', 'recipe_ingredients', 'vendor_offers', 'offer_costs', 'list_entries', 'achievements', 'collection_items', 'patch_notes', 'other_tables', 'game_ids'):
        print(f'  {t}: {one(f"SELECT COUNT(*) FROM {t}")}')
    print(f"Requests in the last 24 h: {one('SELECT COUNT(*) FROM fetch_log WHERE requested_at > ?', iso(now() - timedelta(days=1)))} of {DAILY_CAP}")
    held = meta(con, 'hold_until')
    if held and when(held) > now():
        print(f"ON HOLD until {held}: {meta(con, 'hold_reason')}")
    old = one('SELECT COUNT(*) FROM page_versions WHERE parser_version < ?', wp.PARSER_VERSION)
    if old:
        print(f'{old} version(s) were read by an older parser: run `python wiki.py reparse`')
    print('\nPages, oldest check first:')
    for r in con.execute('SELECT * FROM v_pages ORDER BY last_checked_at LIMIT ?', (a.limit,)):
        print(f"  {r['last_checked_at'][:16]}  wiki edit {(r['wiki_edited_at'] or '?')[:10]}  v{r['versions']}  {r['title']} [{r['kind']}]")
    for r in con.execute('SELECT * FROM queue ORDER BY priority, added_at LIMIT ?', (a.limit,)):
        print(f"  queued p{r['priority']}: {r['title']}" + (f"  ({r['last_error']})" if r['last_error'] else ''))


def versions(con, title):
    page = find_page(con, tidy(title))
    if not page:
        raise Stop(f'Not in the local copy: {title}')
    return page, con.execute('SELECT * FROM page_versions WHERE page_id=? ORDER BY fetched_at, id', (page['id'],)).fetchall()


def cmd_history(con, a):
    page, vs = versions(con, a.title)
    print(f"{page['title']}: first fetched {page['first_fetched_at']}, last checked {page['last_checked_at']}")
    for i, v in enumerate(vs, 1):
        print(f"  {i}. sourced {v['fetched_at']}, still the same on {v['last_seen_at']}, wiki revision {v['rev_id']} edited {v['wiki_edited_at']}")
    for r in con.execute('SELECT requested_at, http_status, outcome FROM fetch_log WHERE title=? ORDER BY id DESC LIMIT 10', (page['title'],)):
        print(f"     request {r['requested_at']} HTTP {r['http_status']} {r['outcome']}")


def as_lines(v):
    p = wp.parse(gzip.decompress(v['html_gz']).decode())
    return [f'{lb}: {val}' + (f' [{gm}]' if gm else '') for _, lb, val, _, gm, _ in p['facts']] + \
           [ln for s in p['sections'] for ln in [f"## {s['path']}", *s['text'].split('\n')]]


def cmd_diff(con, a):
    _, vs = versions(con, a.title)
    if len(vs) < 2:
        print('Only one version kept so far.')
        return
    old, new = vs[-2], vs[-1]
    for ln in difflib.unified_diff(as_lines(old), as_lines(new), f"sourced {old['fetched_at']}", f"sourced {new['fetched_at']}", lineterm='', n=0):
        print(ln[:400])


def cmd_sql(con, a):
    cur = schema.connect(readonly=True).execute(a.query)
    print('\t'.join(d[0] for d in cur.description))
    for r in cur:
        print('\t'.join('' if v is None else str(v) for v in r))


def cmd_reparse(con, a):
    schema.rebuild_parsed(con)
    n = 0
    for v in con.execute('SELECT v.*, p.title, p.current_version_id cur FROM page_versions v JOIN pages p ON p.id=v.page_id').fetchall():
        p = wp.parse(gzip.decompress(v['html_gz']).decode())
        wp.store(con, v['id'], v['title'], p)
        if v['id'] == v['cur']:
            wp.index_search(con, v['id'], v['title'], p)
            con.execute('UPDATE pages SET kind=?, refresh_days=? WHERE id=?', (p['kind'], refresh_days(p['edited_at']), v['page_id']))
        con.execute('UPDATE page_versions SET parser_version=?, parsed_at=?, content_hash=? WHERE id=?', (wp.PARSER_VERSION, iso(), wp.content_hash(p), v['id']))
        n += 1
    con.commit()
    print(f'{n} version(s) rebuilt with parser {wp.PARSER_VERSION}')


def cmd_import(con, a):
    for f in map(Path, a.files):
        at = iso(datetime.fromtimestamp(f.stat().st_mtime, timezone.utc))
        print(f.name, '->', *save(con, f.read_text(encoding='utf-8'), at))


def cmd_export(con, a):
    import export
    pages, letters, size = export.export(con)
    print(f'{pages} pages and {letters} search files, {size / 1000:.0f} KB, in app/data')


def cmd_backup(con, a=None):
    """One dated copy per day, checked before it replaces anything. The newest few are kept."""
    if a and a.to:
        meta(con, 'backup_dir', str(Path(a.to).resolve()))
    folder = meta(con, 'backup_dir')
    if not folder:
        raise Stop('No backup folder set yet. Run: python wiki.py backup --to "<folder>"')
    try:
        Path(folder).mkdir(parents=True, exist_ok=True)
        out = Path(folder) / f'wiki-{datetime.now():%Y-%m-%d}.sqlite'
        part = out.with_suffix('.part')
        part.unlink(missing_ok=True)
        copy = sqlite3.connect(part)
        try:
            con.backup(copy)
            verdict = copy.execute('PRAGMA integrity_check').fetchone()[0]
        finally:
            copy.close()
        if verdict != 'ok':
            raise OSError(f'the copy failed its check: {verdict}')
        part.replace(out)
    except (OSError, sqlite3.Error) as e:
        print(f'BACKUP FAILED: {e}')
        return 1
    for old in sorted(Path(folder).glob('wiki-????-??-??.sqlite'))[:-KEEP_BACKUPS]:
        old.unlink()
    print(f'Backed up to {out} ({out.stat().st_size / 1e6:.1f} MB)')


def main():
    sys.stdout.reconfigure(encoding='utf-8')
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    sub = ap.add_subparsers(dest='cmd', required=True)

    def cmd(name, fn, *args, **opts):
        s = sub.add_parser(name)
        s.set_defaults(fn=fn)
        for x in args:
            s.add_argument(x, **({'nargs': '+'} if x in ('words', 'titles', 'files') else {}))
        for k, v in opts.items():
            s.add_argument(('-' if len(k) == 1 else '--') + k, **v)
    flag = {'action': 'store_true'}
    cmd('get', cmd_get, 'title', section={}, full=flag, fresh=flag, offline=flag)
    cmd('search', cmd_search, 'words', limit={'type': int, 'default': 10})
    cmd('add', cmd_add, 'titles', priority={'type': int, 'default': 5}, reason={}, again=flag)
    cmd('step', cmd_step, n={'type': int, 'default': 1})
    cmd('stale', cmd_stale)
    cmd('suggest', cmd_suggest, limit={'type': int, 'default': 20})
    cmd('status', cmd_status, limit={'type': int, 'default': 40})
    cmd('history', cmd_history, 'title')
    cmd('diff', cmd_diff, 'title')
    cmd('sql', cmd_sql, 'query')
    cmd('reparse', cmd_reparse)
    cmd('export', cmd_export)
    cmd('backup', cmd_backup, to={})
    cmd('import', cmd_import, 'files')     # pages saved to disk earlier; the file time counts as the fetch time
    a = ap.parse_args()
    con = schema.connect()
    try:
        return a.fn(con, a)
    except Stop as e:
        print(f'STOPPED: {e}')
        return 2


if __name__ == '__main__':
    sys.exit(main())
