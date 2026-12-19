# GW2 Build Helper

A single-page tool that reads your characters from the official GW2 API and explains each build in plain English.
It also has a cheat sheet for stats, boons and conditions.

## Open it

- **Online:** https://psuche.github.io/gw2-helper/ (Build Helper) and
  https://psuche.github.io/gw2-helper/cheatsheet.html (cheat sheet only). Paste your own API key, which stays in your browser.
- **Locally:** double-click `index.html` (works in Edge or Chrome).
- **If the page stays blank:** run the small local server from this folder and open http://localhost:8765
  ```powershell
  python tools/serve.py
  ```
  It tells the browser not to cache, so edits show on a normal refresh. To keep it running all the time, start it
  hidden at logon with `pythonw tools/serve.py` (for example from a Windows scheduled task).

The key is read from `apikey.local.js` if that file exists. Otherwise, paste a key into the box at the top.
A pasted key is remembered in this browser only.

## What it shows

**My Builds tab**, per character, build template and equipment template:
- **What-if stats**: switch on Fury, slide Might from 0 to 25, and toggle situations such as "attuned to fire",
  "target is burning" or "hitting from behind". Each stat then shows gear + traits + boons, with every bonus named.
  Conditional trait bonuses (e.g. Vicious Quarry: +250 Ferocity while you have Fury) only count when their condition is on.
- **How your traits work**: each trait as WHEN (what triggers it, linked to the skills in your build that do that)
  → DOES (boons, conditions, numbers) → STATS (exact stat change in plain terms, and whether it's on right now).
- **Where your boons come from**: each boon, every skill and trait in the build that gives it,
  and which traits depend on it. Warns when a trait needs a boon that nothing in the build provides.
- **Stats in plain English**: every stat's points from your gear, plus what it does (crit %, crit damage %,
  health, armor, condition and boon duration). Includes the Fury on/off crit chance and an "average hit" multiplier.
- **What your gear is built for**: the share of your stat points that goes to Power, Condition, Defense and Support.
- **Build check**: flags gear below Exotic, empty slots, mixed or mismatched runes, empty sigil slots, wasted crit or
  duration over the cap, and traits that don't match your gear. In Fractals mode it adds Agony Resistance and
  infusion checks. PvP mode reminds you that sPvP ignores gear.
- **Traits, skills, rune bonuses and full gear list**, with the in-game descriptions.

**Story page** (`story.html`): Living World Season 1 retold chapter by chapter in plain words. Each chapter opens
with a "Why you're here" box for when you're lost mid-mission, and a built-in narrator reads it aloud using the
browser's own voices (best in Edge with a "Natural" voice). It highlights the sentence being read, keeps going
chapter after chapter and remembers where you stopped. The text lives in `data/story/lw1.js`; another season is one
more file that pushes onto `window.GW2STORY.seasons`, plus a `<script>` tag in `story.html` (pick it with `?season=<id>`).

**Spec overviews page** (`overviews.html`): PvP matchup write-ups, "how do I deal with X", for specs such as
bunker Dragonhunter, condi Thief, Luminary, Deadeye, Virtuoso and Soulbeast. Each one has a short game plan, a table
of what the spec does and how to answer it, its weak points, and advice for each of four builds (Galeshot, condi core
Thief, Condition Weaver, Power Reaper). Burst specs also get their burst combo step by step with what you see on
screen, and every stealth source with its duration and cooldown. The text lives in `data/overviews.js`; to add a spec,
add one more entry to `specs` there. Builds come from Guildjen guides; numbers come from the game data (PvE values).

**Cheat Sheet tab**: stat → plain meaning, the formulas, every boon and condition, a searchable decoder for
stat-combo names like "Berserker's" or "Viper's" (loaded live from the API), and build-guide jargon.

## Game-data database

All public game data (professions, specializations, traits, skills, weapon skills, stat combos) lives in
`data/gw2.sqlite`. The page loads a trimmed copy, `data/gw2data.js`, so only your characters come from the API.

```powershell
python tools/build_db.py            # rebuild gw2data.js from the DB and the notes
python tools/build_db.py --refresh  # re-download game data first (after a game patch)
python tools/db.py --spec Skirmishing
python tools/db.py --trait "Vicious Quarry"
python tools/db.py "SELECT name, description FROM traits WHERE description LIKE '%fury%'"
```

**Pet families** (`data/notes/pets.json`) list each ranger pet's family (what traits mean by "canine",
"feline", "avian"…), its Soulbeast archetype and where it can fight, checked against the wiki because the API
has none of these. They also list which traits name a family. The build view shows them under Skills, and as a
PETS row on those trait cards.

**Checked trait notes** (`data/notes/<profession>.json`) are hand-written interpretations of each trait,
checked against the wiki. Each trigger and effect has a direction flag:

| Flag | Meaning |
|---|---|
| `self` | you do it or get it (you gain Fury, you use a signet) |
| `foe` | you do it to an enemy (you inflict Burning) |
| `incoming` | an enemy does it to you (you're inflicted with Burning, you get hit) |
| `ally` | you give it to allies |
| `pet` | your pet does or gets it |

Checked traits show a green **checked** tag in the tool. Others are **auto-read** from the trait text and can be
wrong. **Ranger and Elementalist are fully checked (111 traits each).** Conditions can be combined
(e.g. "Fury **and** Evoker element: air") and can need a minimum number of Might stacks (e.g. "10+ Might").

Why checking matters: when a trait's value differs between PvE and PvP, the API lists both numbers without saying
which is which, and the order varies by trait. For example, Farsighted lists PvP first and Hidden Barbs lists PvE first.

## Limits

- Stats are gear, runes and infusions only. Traits, food, boons (Might etc.) and signet passives aren't added,
  so the in-game Hero panel will show higher numbers.
- The API can't see your sPvP amulet, rune or sigils.
- The trait-vs-gear check is a keyword heuristic, so read the trait text before acting on it.
- Auto-read (unchecked) traits can misread conditions or PvE/PvP values. Checked notes fix this one profession at a time.
- Damage modifiers (e.g. +15% strike damage) are only listed for checked traits.

## API key

The tool needs the `account`, `characters`, `builds` and `inventories` permissions. GW2 API keys are read-only,
so nobody can spend gold or move items with one. `apikey.local.js` is in `.gitignore`. Don't share or commit it.
