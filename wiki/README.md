# Local GW2 wiki copy

A local database of the wiki pages we actually use, so we stop asking the wiki for the same thing twice.
Separate from `../data/gw2.sqlite` (official API data). Rows join to it by game id.

Focus: items, materials, crafting, vendors, collections and achievements for items, and all skills and traits.
Not story.

## Use it

```powershell
python wiki.py get "Mystic Clover"                       # local first; fetches the page only if we don't have it
python wiki.py get "Mystic Clover" --section "Sold by"
python wiki.py search spirit shard
python wiki.py sql "SELECT vendor, cost_text FROM v_vendor_offers WHERE item='Mystic Clover'"
python wiki.py status
```

Every answer starts with its source: page link, when the wiki was last edited, and when we last checked.

## Add pages, slowly

```powershell
python wiki.py add "Glob of Ectoplasm" "Rapid Fire/history"   # queue
python wiki.py step -n 3                                      # fetch the next 3, one at a time
python wiki.py suggest                                        # what our pages link to most
```

Nothing is fetched on its own. Limits, enforced in the database so parallel sessions share them:
one request every 20 to 30 seconds, 150 a day, a 30-minute stop when the wiki is busy (or as long as it asks),
and 24 hours if it refuses us. A page is due for a re-check after 60 days, or 180 if nobody has edited it for a year.
Reading an overdue page queues it; it still waits for `step`.

**Only plain `/wiki/<Page>` addresses are used.** The wiki's robots.txt asks automated clients to stay off `/api.php`,
`/index.php` and `?action=raw`. The tool checks it weekly and refuses anything it disallows.

## Dates and history

| Column | Meaning |
|---|---|
| `wiki_edited_at` | when somebody last edited the wiki page |
| `sourced_at` | when we fetched the version we hold |
| `last_checked_at` | when we last looked, changed or not |
| `last_changed_at` | when what we saw last differed |

A page that changed gets a new row in `page_versions`; the old one stays. See `history` and `diff`.
`fetch_log` lists every request. All times are UTC.

## What is stored

Query the `v_` views: current version only, dates included.

| View | Holds |
|---|---|
| `v_pages` | pages, kind, dates, `is_stale`, `is_historical` |
| `v_facts` | infobox and tooltip values, with `game_mode` when PvE, WvW and PvP differ |
| `v_skill_history` | every past version of a skill or trait: value, mode, `as_of` patch date |
| `v_patch_notes` | what each patch changed |
| `v_recipes` | recipes with ingredients (`recipe_ingredients` for one row each) |
| `v_vendor_offers` | who sells what, where, price, limit (`offer_costs` splits the price; coins are in copper) |
| `v_lists` | contained in, contents, gathered from, salvaged from, category members |
| `v_collection_items` | what a collection asks for; `achievement_id` + `bit` match the account API |
| `v_achievements` | tiers, points, rewards |
| `other_tables` | any table without its own structure yet |

**Things removed from the game are not stored**, except for skills, traits, boons and the like (`KEEPS_HISTORY` in
`parse.py`), where the past matters. `<Skill>/history` pages hold every past version of that skill in full.

## Changing the structure

The raw page is kept (compressed), so new structure never needs a new download: add a table to `PARSED` in `schema.py`,
fill it in `parse.py`, raise `PARSER_VERSION`, run `python wiki.py reparse`.

## Web app

`app/` is a read-only site for phone and laptop, made of plain files: no server, no build step, no libraries.
On GitHub Pages it is https://psuche.github.io/gw2-helper/wiki/app/, locally http://localhost:8765/wiki/app/.
It can be installed from the browser menu, and Status > Save everything keeps it working without internet.

```
wiki.sqlite (this PC)  ->  python wiki.py export  ->  app/data/*.json  ->  git push  ->  GitHub Pages  ->  phone
```

The app never talks to this PC or to the wiki. It shows what was last exported and pushed, with the dates.

| File in `app/data/` | Holds |
|---|---|
| `index.json` | page list with dates, and the version of every file below |
| `pages/<name>.json` | everything about one page; loaded when it is opened |
| `find/<letter>.json` | search index: each word and the pages that use it |
| `log.json` | requests sent to the wiki, and the queue |

An export rewrites only files whose content changed. If you change their shape, raise `FORMAT` in both `export.py` and
`app/app.js`. `words()`, `flat()` and `indexed()` exist in both files and must stay the same, or search misses things.

## Backup

`wiki.sqlite` is in `.gitignore`, so git does not protect it. Set a folder once:

```powershell
python wiki.py backup --to "D:\Backups\wiki"
```

After that, `step` makes a checked copy whenever it fetched something new: one file per day, the newest 10 kept.

## Licence of the text

Wiki contributors' text is under the [GNU Free Documentation License 1.3](https://www.gnu.org/licenses/fdl-1.3.html), and the
files in `app/data/` stay under it. They are shortened and rearranged from the [Guild Wars 2 Wiki](https://wiki.guildwars2.com);
each page in the app links to its original. Text from the game itself belongs to ArenaNet and NCSOFT and is not covered by that
licence. See the wiki's [copyright page](https://wiki.guildwars2.com/wiki/Guild_Wars_2_Wiki:Copyrights). No images are copied.
