"""Database layout for the local GW2 wiki copy (wiki/wiki.sqlite).

Two layers:

SOURCE  what we fetched and when. Never rebuilt, never thrown away. Every page version keeps its raw HTML, so
        history survives and the layer below can be rebuilt without asking the wiki again.
PARSED  structured rows read out of that HTML. Every row belongs to one page_versions row, so any fact can be traced
        to a revision and a date. Safe to drop: `python wiki.py reparse` rebuilds all of it.

To store something new: add the table to PARSED, fill it in parse.py, bump PARSER_VERSION there, run `reparse`.
All times are UTC, 'YYYY-MM-DDTHH:MM:SSZ'.
"""
import sqlite3
from pathlib import Path

DB = Path(__file__).resolve().parent / 'wiki.sqlite'

SOURCE = """
CREATE TABLE IF NOT EXISTS meta(key TEXT PRIMARY KEY, value TEXT);

CREATE TABLE IF NOT EXISTS pages(
  id INTEGER PRIMARY KEY,
  title TEXT NOT NULL UNIQUE,          -- as the wiki spells it, with spaces
  url TEXT NOT NULL,
  wiki_page_id INTEGER,
  kind TEXT,                           -- crafting, weapon, npc, skill, achievements, article...
  status TEXT NOT NULL DEFAULT 'ok',   -- ok | missing
  current_version_id INTEGER REFERENCES page_versions(id),
  first_fetched_at TEXT,
  last_checked_at TEXT,                -- last time we looked, changed or not
  last_changed_at TEXT,                -- last time what we saw differed from the version before
  refresh_days INTEGER NOT NULL DEFAULT 60);

-- One row per distinct content of a page. Re-checking an unchanged page only moves last_seen_at.
CREATE TABLE IF NOT EXISTS page_versions(
  id INTEGER PRIMARY KEY,
  page_id INTEGER NOT NULL REFERENCES pages(id) ON DELETE CASCADE,
  rev_id INTEGER,                      -- the wiki's own revision number
  wiki_edited_at TEXT,                 -- when the wiki page was last edited
  fetched_at TEXT NOT NULL,            -- when we sourced this version
  last_seen_at TEXT NOT NULL,          -- latest check that still showed this version
  content_hash TEXT NOT NULL,
  html_gz BLOB NOT NULL,
  parser_version INTEGER,
  parsed_at TEXT);
CREATE INDEX IF NOT EXISTS ix_versions_page ON page_versions(page_id, fetched_at);

CREATE TABLE IF NOT EXISTS aliases(alias TEXT PRIMARY KEY, page_id INTEGER NOT NULL REFERENCES pages(id) ON DELETE CASCADE);

-- Every request ever sent to the wiki, including failures.
CREATE TABLE IF NOT EXISTS fetch_log(
  id INTEGER PRIMARY KEY, requested_at TEXT NOT NULL, title TEXT, url TEXT NOT NULL, http_status INTEGER,
  ms INTEGER, bytes INTEGER, outcome TEXT NOT NULL,  -- new | changed | unchanged | missing | blocked | error
  detail TEXT);
CREATE INDEX IF NOT EXISTS ix_log_time ON fetch_log(requested_at);

CREATE TABLE IF NOT EXISTS queue(
  title TEXT PRIMARY KEY, priority INTEGER NOT NULL DEFAULT 5,  -- 1 = first
  reason TEXT, added_at TEXT NOT NULL, attempts INTEGER NOT NULL DEFAULT 0, last_error TEXT, not_before TEXT);
"""

PARSED = """
CREATE TABLE sections(
  version_id INTEGER NOT NULL REFERENCES page_versions(id) ON DELETE CASCADE,
  ord INTEGER, level INTEGER, heading TEXT, path TEXT,   -- path: 'Acquisition > Recipes'
  text TEXT, PRIMARY KEY(version_id, ord));

-- Infobox lines (box='infobox') and in-game tooltip lines (box='tooltip').
CREATE TABLE facts(
  version_id INTEGER NOT NULL REFERENCES page_versions(id) ON DELETE CASCADE,
  ord INTEGER, box TEXT, label TEXT, value TEXT, value_num REAL,
  game_mode TEXT,                      -- NULL = all modes, else 'pve', 'pvp wvw'...
  as_of TEXT,                          -- NULL = today's game; a patch date = what the skill did from that patch on ('original' = at release)
  PRIMARY KEY(version_id, ord));
CREATE INDEX ix_facts_label ON facts(label, value);

-- Ids used by the official API, so rows join to ../data/gw2.sqlite and api.guildwars2.com.
CREATE TABLE game_ids(
  version_id INTEGER NOT NULL REFERENCES page_versions(id) ON DELETE CASCADE,
  kind TEXT, game_id INTEGER, is_main INTEGER,           -- is_main: the page's own id (from its infobox)
  PRIMARY KEY(version_id, kind, game_id));
CREATE INDEX ix_game_ids ON game_ids(kind, game_id);

CREATE TABLE categories(
  version_id INTEGER NOT NULL REFERENCES page_versions(id) ON DELETE CASCADE, name TEXT, PRIMARY KEY(version_id, name));

CREATE TABLE recipes(
  id INTEGER PRIMARY KEY, version_id INTEGER NOT NULL REFERENCES page_versions(id) ON DELETE CASCADE,
  ord INTEGER, section TEXT,
  origin TEXT,                         -- makes = recipe box on the item's own page; used_in = row in a 'Used in' table
  name TEXT, output_item TEXT, output_min REAL, output_max REAL,
  source TEXT, type TEXT, disciplines TEXT, rating INTEGER, rarity TEXT, recipe_game_id INTEGER,
  is_historical INTEGER NOT NULL DEFAULT 0);      -- 1 = the wiki lists it as an old recipe that no longer works
CREATE INDEX ix_recipes_v ON recipes(version_id);
CREATE INDEX ix_recipes_out ON recipes(output_item);
CREATE TABLE recipe_ingredients(
  recipe_id INTEGER NOT NULL REFERENCES recipes(id) ON DELETE CASCADE, ord INTEGER, item TEXT, qty REAL,
  PRIMARY KEY(recipe_id, ord));
CREATE INDEX ix_ingr_item ON recipe_ingredients(item);

CREATE TABLE vendor_offers(
  id INTEGER PRIMARY KEY, version_id INTEGER NOT NULL REFERENCES page_versions(id) ON DELETE CASCADE,
  ord INTEGER, section TEXT, item TEXT, item_qty REAL, vendor TEXT, area TEXT, zone TEXT, cost_text TEXT,
  purchase_limit INTEGER, limit_per TEXT, notes TEXT,
  is_historical INTEGER NOT NULL DEFAULT 0);      -- 1 = the wiki greys it out: no longer sold there
CREATE INDEX ix_offers_v ON vendor_offers(version_id);
CREATE INDEX ix_offers_item ON vendor_offers(item);
CREATE TABLE offer_costs(
  offer_id INTEGER NOT NULL REFERENCES vendor_offers(id) ON DELETE CASCADE, ord INTEGER,
  currency TEXT, amount REAL,          -- money is one row: currency 'Coin', amount in copper
  PRIMARY KEY(offer_id, ord));
CREATE INDEX ix_costs_currency ON offer_costs(currency);

-- Bullet lists: contained in, contents, gathered from, dropped by, salvage results, notes...
CREATE TABLE list_entries(
  version_id INTEGER NOT NULL REFERENCES page_versions(id) ON DELETE CASCADE,
  ord INTEGER, section TEXT, depth INTEGER, target TEXT, qty_min REAL, qty_max REAL, note TEXT, text TEXT,
  is_historical INTEGER NOT NULL DEFAULT 0, PRIMARY KEY(version_id, ord));
CREATE INDEX ix_list_target ON list_entries(target);

CREATE TABLE achievements(
  id INTEGER PRIMARY KEY, version_id INTEGER NOT NULL REFERENCES page_versions(id) ON DELETE CASCADE,
  ord INTEGER, game_id INTEGER, name TEXT, flags TEXT, page TEXT, category TEXT, points INTEGER, description TEXT);
CREATE INDEX ix_ach_game ON achievements(game_id);
CREATE INDEX ix_ach_v ON achievements(version_id);
CREATE TABLE achievement_tiers(
  achievement_id INTEGER NOT NULL REFERENCES achievements(id) ON DELETE CASCADE, ord INTEGER, objective TEXT, points INTEGER,
  PRIMARY KEY(achievement_id, ord));
CREATE TABLE achievement_links(        -- Reward, Unlock Item, Prerequisite, Title...
  achievement_id INTEGER NOT NULL REFERENCES achievements(id) ON DELETE CASCADE, ord INTEGER, relation TEXT, target TEXT, text TEXT,
  PRIMARY KEY(achievement_id, ord));
CREATE INDEX ix_achlinks ON achievement_links(target);

-- What a collection achievement asks for. (achievement_id, bit) are the numbers /v2/account/achievements reports progress with.
CREATE TABLE collection_items(
  version_id INTEGER NOT NULL REFERENCES page_versions(id) ON DELETE CASCADE,
  ord INTEGER, section TEXT, achievement_id INTEGER, bit INTEGER, item TEXT, name TEXT, type TEXT, subtype TEXT, zone TEXT, notes TEXT,
  PRIMARY KEY(version_id, ord));
CREATE INDEX ix_collect_ach ON collection_items(achievement_id, bit);
CREATE INDEX ix_collect_item ON collection_items(item);

-- What game patches did to this item or skill, from the page's 'Version history'.
CREATE TABLE patch_notes(
  version_id INTEGER NOT NULL REFERENCES page_versions(id) ON DELETE CASCADE,
  ord INTEGER, patch_date TEXT, patch TEXT, change TEXT, PRIMARY KEY(version_id, ord));
CREATE INDEX ix_patch_date ON patch_notes(patch_date);

-- Any table no rule above understands, so nothing is lost while the structure grows.
CREATE TABLE other_tables(
  id INTEGER PRIMARY KEY, version_id INTEGER NOT NULL REFERENCES page_versions(id) ON DELETE CASCADE,
  ord INTEGER, section TEXT, css_class TEXT, headers TEXT);          -- headers: JSON list
CREATE INDEX ix_ot_v ON other_tables(version_id);
CREATE TABLE other_table_rows(
  table_id INTEGER NOT NULL REFERENCES other_tables(id) ON DELETE CASCADE, ord INTEGER, group_label TEXT, cells TEXT,  -- JSON list
  PRIMARY KEY(table_id, ord));

CREATE TABLE page_links(
  version_id INTEGER NOT NULL REFERENCES page_versions(id) ON DELETE CASCADE, target TEXT, uses INTEGER,
  PRIMARY KEY(version_id, target));
CREATE INDEX ix_links_target ON page_links(target);

CREATE VIRTUAL TABLE search_fts USING fts5(title, heading, text, version_id UNINDEXED, tokenize='porter unicode61');

-- Current version only, always with its dates. Use these for questions; use the tables for history.
CREATE VIEW v_pages AS
  SELECT p.title, p.kind, p.url,
         EXISTS(SELECT 1 FROM categories c WHERE c.version_id = v.id AND (c.name LIKE 'Historical %' OR c.name LIKE 'Discontinued %')) AS is_historical,   -- removed from the game
         v.rev_id, v.wiki_edited_at, v.fetched_at AS sourced_at, p.last_checked_at,
         p.last_changed_at, CAST(julianday('now') - julianday(p.last_checked_at) AS INTEGER) AS days_since_check,
         julianday('now') - julianday(p.last_checked_at) > p.refresh_days AS is_stale,
         (SELECT COUNT(*) FROM page_versions x WHERE x.page_id = p.id) AS versions, p.id AS page_id, v.id AS version_id
  FROM pages p JOIN page_versions v ON v.id = p.current_version_id;
CREATE VIEW v_facts AS
  SELECT p.title, f.box, f.label, f.value, f.value_num, f.game_mode, p.last_checked_at, p.wiki_edited_at
  FROM facts f JOIN v_pages p USING(version_id) WHERE f.as_of IS NULL;
CREATE VIEW v_skill_history AS        -- one line per tooltip value per patch, from the wiki's '<skill>/history' pages
  SELECT replace(p.title, '/history', '') AS skill, f.as_of, f.label, f.value, f.value_num, f.game_mode, p.last_checked_at, p.wiki_edited_at
  FROM facts f JOIN v_pages p USING(version_id) WHERE f.as_of IS NOT NULL;
CREATE VIEW v_recipes AS
  SELECT r.id AS recipe_id, r.output_item, r.output_min, r.output_max, r.source, r.type, r.disciplines, r.rating, r.origin, r.is_historical,
         (SELECT group_concat(printf('%g %s', i.qty, i.item), ' + ') FROM recipe_ingredients i WHERE i.recipe_id = r.id) AS ingredients,
         p.title AS from_page, p.last_checked_at, p.wiki_edited_at
  FROM recipes r JOIN v_pages p USING(version_id);
CREATE VIEW v_vendor_offers AS
  SELECT o.item, o.item_qty, o.vendor, o.area, o.zone, o.cost_text, o.purchase_limit, o.limit_per, o.notes, o.is_historical, o.id AS offer_id,
         p.title AS from_page, p.last_checked_at, p.wiki_edited_at
  FROM vendor_offers o JOIN v_pages p USING(version_id);
CREATE VIEW v_lists AS
  SELECT p.title, l.section, l.depth, l.target, l.qty_min, l.qty_max, l.note, l.text, l.is_historical, p.last_checked_at, p.wiki_edited_at
  FROM list_entries l JOIN v_pages p USING(version_id);
CREATE VIEW v_collection_items AS
  SELECT c.achievement_id, c.bit, c.item, c.name, c.type, c.subtype, c.zone, c.notes, p.title AS from_page, p.last_checked_at, p.wiki_edited_at
  FROM collection_items c JOIN v_pages p USING(version_id);
CREATE VIEW v_patch_notes AS
  SELECT p.title, n.patch_date, n.change, p.last_checked_at, p.wiki_edited_at FROM patch_notes n JOIN v_pages p USING(version_id);
CREATE VIEW v_achievements AS
  SELECT a.id AS achievement_id, a.game_id, a.name, a.category, a.points, a.description, p.title AS from_page, p.last_checked_at,
         p.wiki_edited_at
  FROM achievements a JOIN v_pages p USING(version_id);
"""


def connect(readonly=False):
    if readonly:
        con = sqlite3.connect(f'{DB.as_uri()}?mode=ro', uri=True, timeout=30)
    else:
        con = sqlite3.connect(DB, timeout=30)
        con.executescript(SOURCE)
        if not con.execute("SELECT 1 FROM sqlite_master WHERE name='sections'").fetchone():
            con.executescript(PARSED)
    con.execute('PRAGMA foreign_keys=ON')
    con.row_factory = sqlite3.Row
    return con


def rebuild_parsed(con):
    """Drop and recreate the PARSED layer. SOURCE is untouched."""
    con.execute('PRAGMA foreign_keys=OFF')
    keep = {'meta', 'pages', 'page_versions', 'aliases', 'fetch_log', 'queue'}
    rows = con.execute("SELECT type, name FROM sqlite_master WHERE type IN ('view','table') AND name NOT LIKE 'sqlite_%'").fetchall()
    for typ, name in sorted(rows, key=lambda r: r[0] != 'view'):
        if name not in keep and not name.startswith('search_fts_'):
            con.execute(f'DROP {typ} IF EXISTS "{name}"')
    con.commit()
    con.executescript(PARSED)
    con.execute('PRAGMA foreign_keys=ON')
