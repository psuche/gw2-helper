# GW2 Build Helper

A single-page tool that reads your characters from the official GW2 API and explains each build in plain English.
It also has a cheat sheet for stats, boons and conditions.

## Open it

- **Online:** https://psuche.github.io/gw2-helper/ (Build Helper) and
  https://psuche.github.io/gw2-helper/cheatsheet.html (cheat sheet only). Paste your own API key, which stays in your browser.
- **Locally:** double-click `index.html` (works in Edge or Chrome).
- **If the page stays blank:** run a tiny local server from this folder and open http://localhost:8765
  ```powershell
  python -m http.server 8765 --bind 127.0.0.1
  ```

The key is read from `apikey.local.js` if that file exists. Otherwise, paste a key into the box at the top.
A pasted key is remembered in this browser only.

## What it shows

**My Builds tab**, per character, build template and equipment template:
- **Stats in plain English**: every stat's points from your gear, plus what it does (crit %, crit damage %,
  health, armor, condition and boon duration). Includes the Fury on/off crit chance and an "average hit" multiplier.
- **What your gear is built for**: the share of your stat points that goes to Power, Condition, Defense and Support.
- **Build check**: flags gear below Exotic, empty slots, mixed or mismatched runes, empty sigil slots, wasted crit or
  duration over the cap, and traits that don't match your gear. In Fractals mode it adds Agony Resistance and
  infusion checks. PvP mode reminds you that sPvP ignores gear.
- **Traits, skills, rune bonuses and full gear list**, with the in-game descriptions.

**Cheat Sheet tab**: stat → plain meaning, the formulas, every boon and condition, a searchable decoder for
stat-combo names like "Berserker's" or "Viper's" (loaded live from the API), and build-guide jargon.

## Limits

- Stats are gear, runes and infusions only. Traits, food, boons (Might etc.) and signet passives aren't added,
  so the in-game Hero panel will show higher numbers.
- The API can't see your sPvP amulet, rune or sigils.
- The trait-vs-gear check is a keyword heuristic, so read the trait text before acting on it.

## API key

The tool needs the `account`, `characters`, `builds` and `inventories` permissions. GW2 API keys are read-only,
so nobody can spend gold or move items with one. `apikey.local.js` is in `.gitignore`. Don't share or commit it.
