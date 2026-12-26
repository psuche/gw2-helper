// GW2 wiki copy. Reads the files in data/, written by `python wiki.py export`. No build step, no libraries.
const FORMAT = 2;                                   // shape of the data files; same number in export.py
const NOT_SEARCHED = new Set(['origin', 'box']);    // same list in export.py
const CACHE = 'gw2wiki-data-1';                     // same name in sw.js

const $ = id => document.getElementById(id);
const list = $('list'), view = $('view'), q = $('q');
const wide = () => innerWidth >= 900;

// ---------------------------------------------------------------- text

const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({'&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'}[c]));
const num = n => n == null ? '' : Number(n).toLocaleString('en');
const plural = (n, one, many = one + 's') => `${num(n)} ${n === 1 ? one : many}`;
const DAY = {day: 'numeric', month: 'short', year: 'numeric'};
const day = s => s ? new Date(s).toLocaleDateString(undefined, DAY) : 'unknown';
const time = s => s ? new Date(s).toLocaleString(undefined, {...DAY, hour: '2-digit', minute: '2-digit'}) : 'unknown';
const patch = d => d === 'original' ? 'At release' : d ? day(d + 'T12:00:00') : 'Undated';
const size = b => b < 1e6 ? `${Math.max(1, Math.round(b / 1e3))} KB` : `${(b / 1e6).toFixed(1)} MB`;
const coin = s => String(s ?? '').replace(/ Gold coin/g, 'g').replace(/ Silver coin/g, 's').replace(/ Copper coin/g, 'c');
const RARITY = {Junk: '#a8a8a8', Basic: '#ffffff', Fine: '#62a4da', Masterwork: '#1a9306', Rare: '#fcd00b', Exotic: '#ffa405', Ascended: '#fb3e8d', Legendary: '#6d2fc0'};
const KIND = {crafting: 'Material', npc: 'Vendor', achievements: 'Achievement', article: 'Guide page'};
const kind = k => KIND[k] || (k ? k[0].toUpperCase() + k.slice(1) : 'Page');

// words(), flat() and indexed() must match export.py, or the search index misses things
const words = s => String(s).toLowerCase().normalize('NFD').replace(/[\u0300-\u036f'\u2019]/g, '').replace(/[^a-z0-9]+/g, ' ').trim();
const flat = x => x == null ? '' : typeof x !== 'object' ? String(x)
  : Array.isArray(x) ? x.map(flat).join(' ') : Object.entries(x).filter(([k]) => !NOT_SEARCHED.has(k)).map(([, v]) => flat(v)).join(' ');
const indexed = w => w.length > 1 && !/^\d{1,2}$/.test(w);
const has = (terms, text) => { const s = ' ' + words(text); return terms.every(t => s.includes(' ' + t)) };

// ---------------------------------------------------------------- data

let ix = null, only = 'All', seq = 0, here = null, listTop = 0;
const byId = new Map(), byTitle = new Map(), files = new Map();

const get = url => {
  if (!files.has(url)) files.set(url, fetch(url).then(r => { if (!r.ok) throw Error(r.status); return r.json() }).catch(x => { files.delete(url); throw x }));
  return files.get(url);
};
const pageFile = p => `data/pages/${p.slug}.json?v=${p.v}`;
const findFile = c => `data/find/${c}.json?v=${ix.find[c]}`;
const load = p => get(pageFile(p));

// Pages that use every word of the text; a word matches from its start. null = nothing in it to search for.
async function find(text) {
  const terms = words(text).split(' ').filter(indexed);
  if (!terms.length) return null;
  const sets = await Promise.all(terms.map(async t => {
    const out = new Set();
    if (ix.find[t[0]]) for (const [w, ids] of Object.entries(await get(findFile(t[0])))) if (w.startsWith(t)) ids.forEach(i => out.add(i));
    return out;
  }));
  return sets.reduce((a, b) => new Set([...a].filter(i => b.has(i))));
}

// ---------------------------------------------------------------- drawing one record

const link = (name, text = name) => {
  const p = byTitle.get(name);
  return p && p !== here ? `<a href="#p-${p.slug}">${esc(text)}</a>` : esc(text);
};
// "2 Mystic Coin + 5 Gold coin": each name we hold becomes a link
const cost = s => String(s ?? '').split(' + ').map(x => {
  const m = x.match(/^([\d,.]+) (.+)$/);
  return m && byTitle.has(m[2]) ? `${esc(m[1])} ${link(m[2])}` : esc(coin(x));
}).join(' + ');
const linked = (text, name) => {
  const t = esc(coin(text)), k = esc(name || ''), i = k && byTitle.has(name) ? t.indexOf(k) : -1;
  return i < 0 ? t : t.slice(0, i) + link(name) + t.slice(i + k.length);
};
const MODE = {pve: 'PvE', pvp: 'PvP', wvw: 'WvW'};
const mode = m => m ? ` <span class="tag ${m === 'pve' ? 'pve' : 'pvp'}">${esc(m.split(' ').map(x => MODE[x] || x).join(' and '))}</span>` : '';
const gone = r => r.old ? ' <span class="tag">No longer available</span>' : '';
const amount = r => r.qmax > 1 ? (r.qmin !== r.qmax ? `${num(r.qmin)} to ${num(r.qmax)} × ` : `${num(r.qmax)} × `) : '';
const dim = parts => { const s = parts.filter(Boolean).join(', '); return s ? `<p class="dim">${esc(s)}</p>` : '' };
const places = z => z ? [...new Set(z.split(' | '))].join(', ') : '';

const ROW = {
  offers: r => {
    const on = here?.title, who = on === r.vendor ? link(r.item) : on === r.item ? link(r.vendor) : `${link(r.item)} from ${link(r.vendor)}`;
    return `<b>${who}${r.qty > 1 ? ` (${num(r.qty)})` : ''}${gone(r)}</b><p>${cost(r.cost)}${r.lim ? `, limit ${num(r.lim)} per ${esc(r.per)}` : ''}</p>${dim([places(r.zone)])}${/^Limit [\d,]+ per \w+\.?$/.test(r.notes || '') ? '' : dim([r.notes])}`;
  },
  recipes: r => `<b>${amount(r)}${link(r.item)}${gone(r)}</b><p>${r.ing.map(([i, n]) => `${n ? num(n) + ' ' : ''}${link(i)}`).join(' + ')}</p>${dim([r.source, r.disc && r.disc + (r.rating ? ` ${r.rating}` : '')])}`,
  lists: r => `<p${r.depth > 1 ? ' class="in"' : ''}>${linked(r.text, r.item)}${gone(r)}</p>`,
  collection: r => `<b>${r.bit != null ? r.bit + 1 + '. ' : ''}${link(r.item, r.name)}</b>${r.notes ? `<p>${esc(r.notes.replace(/^Hint: /, ''))}</p>` : ''}${dim([r.sub || r.type, places(r.zone)])}`,
  achievements: r => `<b>${esc(r.name)}</b><p>${(r.tiers || []).map(([o, p]) => `${esc(o)}${p ? ` (${plural(p, 'point')})` : ''}`).join(', ')}</p>${(r.links || []).map(([k, v]) => `<p class="dim">${esc(k)}: ${link(v)}</p>`).join('')}`,
  facts: r => `<b>${esc(r.label)}${mode(r.mode)}</b><p>${esc(coin(r.value))}</p>${r.as_of ? dim([(r.as_of === 'original' ? '' : 'From ') + patch(r.as_of)]) : ''}`,
  patches: r => `<b>${patch(r.date)}</b><p>${esc(r.text)}</p>`,
  sections: r => `<b>${esc(r.sec || 'Introduction')}</b><p class="text">${esc(r.text)}</p>`,
  other: r => `<b>${esc(r.sec || 'Table')}</b>${grid(r)}`,
};
function grid(r) {
  let group = null;
  const cols = Math.max(r.headers.length, ...r.rows.map(x => x[1].length));
  const head = r.headers.length ? `<thead><tr>${r.headers.map(h => `<th>${esc(h)}</th>`).join('')}</tr></thead>` : '';
  return `<div class="scroll"><table class="stack">${head}<tbody>${r.rows.map(([g, cells]) => {
    const top = g && g !== group ? `<tr><th colspan="${cols}">${esc(group = g)}</th></tr>` : '';
    return `${top}<tr>${cells.map((x, i) => `<td data-l="${esc(r.headers[i])}">${byTitle.has(x) ? link(x) : esc(coin(x).replace(/ \| /g, ', '))}</td>`).join('')}</tr>`;
  }).join('')}</tbody></table></div>`;
}
const rows = (t, rs) => `<ul class="rows">${rs.map(r => `<li${r.old ? ' class="old"' : ''}>${ROW[t](r)}</li>`).join('')}</ul>`;
const facts = fs => `<dl class="kv">${fs.map(f => `<dt>${esc(f.label)}</dt><dd>${esc(f.label.startsWith('Disciplines') ? f.value.replace(/(\d) (?=[A-Z])/g, '$1, ') : coin(f.value))}${mode(f.mode)}</dd>`).join('')}</dl>`;

// ---------------------------------------------------------------- long lists

const STEP = 40;
function block(html, into = view) { const s = document.createElement('section'); s.innerHTML = html; into.append(s); return s }

// Rows we already have, a screenful at a time.
function paged(box, rs, draw) {
  let n = 0;
  const more = document.createElement('button');
  const step = () => {
    const d = document.createElement('div');
    d.innerHTML = draw(rs.slice(n, n + STEP));
    box.insertBefore(d, more);
    n += STEP;
    more.hidden = n >= rs.length;
    more.textContent = `Show more (${num(rs.length - n)} left)`;
  };
  more.onclick = step;
  box.append(more);
  step();
}

// Rows spread over many pages. Page files are fetched only until there is enough to show.
// pick(page, data) -> [[table, row], ...]; count(shown or found, is that all of them)
async function feed(box, pages, pick, count, labels) {
  const me = seq, more = document.createElement('button'), queue = [];
  let i = 0, shown = 0, page = null, table = null;
  more.textContent = 'Show more';
  box.append(more);
  const step = async () => {
    more.disabled = true;
    while (queue.length <= STEP && i < pages.length) {
      const some = pages.slice(i, i += 8), data = await Promise.all(some.map(load));
      if (me !== seq) return;
      some.forEach((p, k) => pick(p, data[k]).forEach(([t, r]) => queue.push([p, t, r])));
    }
    const d = document.createElement('div');
    let html = '', open = false;
    for (const [p, t, r] of queue.splice(0, STEP)) {
      if (p !== page || t !== table) {
        if (open) html += '</ul>';
        if (p !== page) html += `<h4 class="group"><a href="#p-${p.slug}">${esc(p.title)}</a><span>Checked ${day(p.checked)}</span></h4>`;
        if (labels) html += `<p class="sort">${esc(ix.tables.find(x => x.id === t).name)}</p>`;
        open = false;
      }
      if (!open) { html += '<ul class="rows">'; open = true }
      [page, table] = [p, t];
      html += `<li${r.old ? ' class="old"' : ''}>${ROW[t](r)}</li>`;
      shown++;
    }
    d.innerHTML = html + (open ? '</ul>' : '');
    box.insertBefore(d, more);
    const all = i >= pages.length;
    more.hidden = all && !queue.length;
    more.disabled = false;
    count(all ? shown + queue.length : shown, all);
  };
  more.onclick = () => step().catch(() => { more.disabled = false; more.textContent = 'That did not load. Try again' });
  await step();
}

const failed = () => {
  const w = $('wait') || view;
  w.hidden = false;
  w.innerHTML = `${navigator.onLine ? 'That did not load.' : 'You are offline, and this part is not saved on this device.'} <button data-do="again">Try again</button>`;
};

// ---------------------------------------------------------------- left side: pages, tables

const item = (p, note) => `<li><a href="#p-${p.slug}"><span class="gem" style="--g:${RARITY[p.rarity] || 'transparent'}"></span><b>${esc(p.title)}</b><i>${day(p.checked)}</i><small>${esc(note || [p.rarity, p.type && p.type !== p.rarity ? p.type : kind(p.kind)].filter(Boolean).join(' '))}</small></a></li>`;

let typing = 0;
function pageList() {
  const me = ++typing, text = q.value.trim(), terms = words(text).split(' ').filter(Boolean);
  const kinds = ['All', ...new Set(ix.pages.map(p => kind(p.kind)))];
  const fits = p => only === 'All' || kind(p.kind) === only;
  const hits = ix.pages.filter(p => fits(p) && (!terms.length || has(terms, [p.title, ...(p.also || [])].join(' '))));
  list.innerHTML = `<div class="chips">${kinds.map(k => `<button aria-pressed="${k === only}" data-kind="${esc(k)}">${esc(k)}</button>`).join('')}</div>
    ${terms.some(indexed) ? `<a class="go" href="#s-${terms.join('-')}">Show every line with “${esc(text)}”</a>` : ''}<div id="hits"></div><div id="inside"></div>`;
  if (hits.length) paged($('hits'), hits, ps => `<ul>${ps.map(p => item(p)).join('')}</ul>`);
  else $('hits').innerHTML = '<p class="none">No page has that in its title.</p>';
  mark();
  if (terms.length) setTimeout(async () => {
    if (me !== typing) return;
    const ids = await find(text).catch(() => null);
    if (me !== typing || !ids || !$('inside')) return;
    const more = ix.pages.filter(p => ids.has(p.id) && fits(p) && !hits.includes(p));
    if (more.length) { $('inside').innerHTML = '<h3>Mentioned on</h3>'; paged($('inside'), more, ps => `<ul>${ps.map(p => item(p)).join('')}</ul>`); mark() }
  }, 180);
}
function tableList() {
  list.innerHTML = `<ul style="padding-top:6px">${ix.tables.map(t => `<li><a href="#t-${t.id}"><span></span><b>${esc(t.name)}</b><i>${num(t.rows)}</i><small>${esc(t.about)}</small></a></li>`).join('')}</ul>`;
  mark();
}
const hash = () => location.hash.slice(1) || 'pages';
function mark() {
  const h = hash(), tab = /^t-|^tables$/.test(h) ? 'tables' : h === 'status' ? h : 'pages';
  document.querySelectorAll('nav a').forEach(a => a.hash === '#' + tab ? a.setAttribute('aria-current', 'page') : a.removeAttribute('aria-current'));
  list.querySelectorAll('li a').forEach(a => a.hash === '#' + h ? a.setAttribute('aria-current', 'true') : a.removeAttribute('aria-current'));
}

// ---------------------------------------------------------------- right side: one page

const wikiUrl = t => 'https://wiki.guildwars2.com/wiki/' + encodeURI(t.replace(/ /g, '_')).replace(/\?/g, '%3F').replace(/#/g, '%23');

async function showPage(p) {
  const me = seq, age = Math.floor((Date.now() - new Date(p.checked)) / 864e5);
  here = p;
  const past = byTitle.get(p.title + '/history'), now = p.title.endsWith('/history') && byTitle.get(p.title.slice(0, -8));
  view.innerHTML = `<div><a class="back" href="#pages" data-do="back">Back</a><h2>${esc(p.title)}</h2></div>
    <div class="src"><div><span>We last checked</span><b>${time(p.checked)}</b></div><div><span>Wiki last edited</span><b>${time(p.edited)}</b></div>
    <div><span>Our copy last changed</span><b>${day(p.changed)}</b></div><div><span>Versions kept</span><b>${p.versions}</b></div>
    <p>${age > 60 ? `<span class="late">Checked ${age} days ago.</span> ` : ''}Wiki revision ${p.rev}${p.gone ? ', <b>no longer in the game</b>' : ''}<span id="ids" class="late" style="color:inherit;font-weight:400"></span>. <a href="${esc(wikiUrl(p.title))}">Open on the wiki</a></p></div>
    ${past ? `<p><a href="#p-${past.slug}">See every past version of this skill</a></p>` : now ? `<p><a href="#p-${now.slug}">See how it works today</a></p>` : ''}
    <p id="wait">Loading details…</p>`;
  let d;
  try { d = await load(p) } catch { if (me === seq) failed(); return }
  if (me !== seq) return;
  $('wait').remove();
  if (d.ids.length) $('ids').textContent = ', game ' + d.ids.map(i => i.join(' ')).join(', ');
  const of = t => d[t] || [];
  const section = (title, t, rs) => { if (rs.length) paged(block(`<h3>${esc(title)}<span>${num(rs.length)}</span></h3>`), rs, x => rows(t, x)) };

  const today = of('facts').filter(f => !f.as_of), before = of('facts').filter(f => f.as_of);
  if (today.length) block(`<h3>Facts</h3>${facts(today)}`);
  for (const v of new Set(before.map(f => f.as_of))) block(`<h3>${v === 'original' ? '' : 'From '}${patch(v)}</h3>${facts(before.filter(f => f.as_of === v))}`);
  const intro = of('sections').filter(r => !r.sec);
  if (intro.length) block(intro.map(r => `<p class="text">${esc(r.text)}</p>`).join(''));
  section('Collection items', 'collection', of('collection'));
  section('How to make it', 'recipes', of('recipes').filter(r => r.origin === 'makes'));
  const mine = r => r.item === p.title || r.vendor === p.title;
  section(p.kind === 'npc' ? 'Sells' : 'Vendors', 'offers', of('offers').filter(mine));
  const lists = new Map();
  of('lists').forEach(r => lists.set(r.sec || 'Notes', [...(lists.get(r.sec || 'Notes') || []), r]));
  lists.forEach((rs, title) => section(title, 'lists', rs));
  section('Used in recipes', 'recipes', of('recipes').filter(r => r.origin !== 'makes'));
  section('Spent on', 'offers', of('offers').filter(r => !mine(r)));
  section('Achievements', 'achievements', of('achievements'));
  of('sections').filter(r => r.sec).forEach(r => block(`<h3>${esc(r.sec)}</h3><p class="text">${esc(r.text)}</p>`));
  of('other').forEach(r => paged(block(`<h3>${esc(r.sec || 'Table')}<span>${num(r.rows.length)}</span></h3>`), r.rows, x => grid({...r, rows: x})));
  section('Patch history', 'patches', of('patches'));
}

// ---------------------------------------------------------------- right side: tables and search results

async function showTable(t) {
  const pages = ix.pages.filter(p => p.n[t.id]);
  view.innerHTML = `<div><a class="back" href="#tables">Back to tables</a><h2>${esc(t.name)}</h2></div><p>${esc(t.about)}.</p>
    <input id="filter" type="search" placeholder="Filter these ${num(t.rows)} rows" aria-label="Filter rows" autocomplete="off"><section id="out"></section>`;
  const input = $('filter'), out = $('out');
  let last = 0;
  const draw = async () => {
    const me = ++last, my = ++seq, terms = words(input.value).split(' ').filter(Boolean);
    try {
      const ids = await find(input.value);
      if (me !== last || my !== seq) return;
      out.innerHTML = '<h3 id="count">Loading…</h3><p id="wait" hidden></p>';
      await feed(out, ids ? pages.filter(p => ids.has(p.id)) : pages,
        (p, d) => (d[t.id] || []).filter(r => !terms.length || has(terms, p.title + ' ' + flat(r))).map(r => [t.id, r]),
        (n, all) => { $('count').textContent = !terms.length ? plural(t.rows, 'row') : all ? plural(n, 'row') : `First ${num(n)} rows` });
    } catch { if (my === seq) { $('count')?.remove(); failed() } }
  };
  let wait;
  input.oninput = () => { clearTimeout(wait); wait = setTimeout(draw, 150) };
  await draw();
}

async function showSearch(terms) {
  const me = seq, text = terms.join(' ');
  view.innerHTML = `<div><a class="back" href="#pages" data-do="back">Back</a><h2>${esc(text)}</h2></div><p id="count">Searching…</p><p id="wait" hidden></p>`;
  try {
    const ids = await find(text);
    if (me !== seq) return;
    if (!ids) { $('count').textContent = 'Type at least two letters to search.'; return }
    const titled = ix.pages.filter(p => has(terms, [p.title, ...(p.also || [])].join(' ')));
    if (titled.length) block(`<h3>Pages with that name<span>${titled.length}</span></h3><ul class="rows">${titled.map(p => `<li><a href="#p-${p.slug}"><b>${esc(p.title)}</b></a></li>`).join('')}</ul>`);
    const out = block('<h3>Lines that mention it</h3>');
    const seen = new Set();                                 // the wiki repeats an offer or recipe on every page it concerns
    const same = {offers: r => [r.item, r.qty, r.vendor, r.cost, r.lim, r.per], recipes: r => [r.item, r.qmin, r.qmax, r.source, r.disc, r.ing]};
    const fresh = (t, r) => { if (!same[t]) return true; const k = JSON.stringify([t, same[t](r)]); return !seen.has(k) && !!seen.add(k) };
    await feed(out, ix.pages.filter(p => ids.has(p.id)),
      (p, d) => ix.tables.flatMap(t => (d[t.id] || []).filter(r => has(terms, flat(r)) && fresh(t.id, r)).map(r => [t.id, r])),
      (n, all) => {
        $('count').textContent = !n ? (titled.length ? 'No line mentions it beyond the page itself.' : 'Nothing in the copy mentions that yet.')
          : all ? `${plural(n, 'line')} across the copy.` : `Showing the first ${num(n)} lines.`;
        out.hidden = !n;
      }, true);
  } catch { if (me === seq) { $('count').textContent = ''; failed() } }
}

// ---------------------------------------------------------------- status: this device, fetches, credits

const OUTCOME = {new: 'New page', changed: 'Changed, new version kept', unchanged: 'Checked, no change', missing: 'No such page', blocked: 'Wiki said no', error: 'Failed', ok: 'Read, not stored'};
const everything = () => [...ix.pages.map(pageFile), ...Object.keys(ix.find).map(findFile)];
let install = null, worker = false;

async function missing() {
  const kept = new Set((await (await caches.open(CACHE)).keys()).map(r => r.url));
  return everything().filter(u => !kept.has(new URL(u, location.href).href));
}
async function device() {
  const box = $('device');
  if (!box || !worker) return;
  const left = await missing(), all = everything().length, standalone = matchMedia('(display-mode: standalone)').matches;
  if (!$('device')) return;
  box.hidden = false;
  box.innerHTML = `<h3>On this device</h3><div class="wide"><p>${left.length ? `${num(all - left.length)} of ${num(all)} files are saved for use without internet.` : 'Everything is saved. The app works without internet.'}</p>
    ${left.length ? `<p><button class="go" data-do="save">Save everything (${size(ix.bytes)})</button></p>` : ''}
    ${standalone ? '' : install ? '<p><button class="go" data-do="install">Install as an app</button></p>' : '<p class="dim">To install it: on a phone, open the browser menu and choose Add to Home screen. On a Mac in Safari, choose File, then Add to Dock.</p>'}</div>`;
}
async function save(button) {
  const left = await missing(), total = left.length, bar = document.createElement('progress');
  let done = 0, bad = 0;
  bar.max = total;
  button.replaceWith(bar);
  await Promise.all(Array.from({length: 6}, async () => {
    for (let u; (u = left.pop());) { await fetch(u).then(r => r.ok ? r.arrayBuffer() : bad++).catch(() => bad++); bar.value = ++done }
  }));
  await device();
  if (bad && $('device')) $('device').insertAdjacentHTML('beforeend', `<p>${plural(bad, 'file')} did not load. Try again on a better connection.</p>`);
}

async function showStatus() {
  const me = seq;
  view.innerHTML = `<h2>Status</h2><section id="device" hidden></section><div id="log"><p id="wait">Loading…</p></div>
    <section><h3>Credits and licence</h3><div class="wide">
    <p>Text written by <a href="https://wiki.guildwars2.com/wiki/Main_Page">Guild Wars 2 Wiki</a> contributors is used under the <a href="https://www.gnu.org/licenses/fdl-1.3.html">GNU Free Documentation License 1.3</a>, and stays under it here. It has been shortened and rearranged into tables. Every page here links to its original, where the authors are listed. See the wiki’s <a href="https://wiki.guildwars2.com/wiki/Guild_Wars_2_Wiki:Copyrights">copyright page</a>.</p>
    <p>Text that comes from the game itself, such as names and descriptions of skills, items and achievements, belongs to ArenaNet and NCSOFT and is not covered by that licence.</p>
    <p>This is an unofficial fan project. It is not made or endorsed by ArenaNet, NCSOFT or the wiki.</p></div></section>`;
  device().catch(() => {});
  try {
    const d = await get('data/log.json');
    if (me !== seq) return;
    $('log').style.cssText = 'display:grid;gap:26px';
    $('log').innerHTML = '';
    if (d.queue.length) block(`<h3>Waiting to be fetched<span>${d.queue.length}</span></h3><p>${d.queue.map(esc).join(', ')}</p>`, $('log'));
    paged(block(`<h3>Requests to the wiki<span>${d.log.length}</span></h3><p class="dim">Newest first. Pages are fetched one at a time, at least 20 seconds apart.</p>`, $('log')), d.log,
      rs => `<ul class="rows">${rs.map(r => `<li><b>${esc(r.title || 'robots.txt (the wiki’s rules for automated clients)')}</b><p class="dim">${time(r.at)}. ${esc(OUTCOME[r.outcome] || r.outcome)}</p></li>`).join('')}</ul>`);
  } catch { if (me === seq) failed() }
}

// ---------------------------------------------------------------- moving around

let cameFrom = null;
function route() {
  if (!ix) return;
  const h = hash(), main = view.parentElement, open = b => document.body.classList.toggle('open', b);
  seq++;
  here = null;
  list.hidden = h === 'status';
  main.classList.toggle('one', h === 'status');
  if (h === 'status') { open(true); mark(); showStatus() }
  else if (h === 'tables' || h.startsWith('t-')) {
    const t = ix.tables.find(x => 't-' + x.id === h) || (wide() && ix.tables[0]);
    open(h !== 'tables'); tableList();
    t ? showTable(t) : view.innerHTML = '';
  } else if (h.startsWith('s-')) {
    const terms = h.slice(2).split('-').filter(Boolean);
    if (words(q.value) !== terms.join(' ')) q.value = terms.join(' ');
    open(true); pageList(); showSearch(terms);
  } else {
    const p = ix.pages.find(x => 'p-' + x.slug === h), first = !p && wide() && (byTitle.get('Mystic Clover') || ix.pages[0]);
    open(!!p); pageList();
    if (p || first) showPage(p || first);
    else view.innerHTML = h.startsWith('p-') ? '<p>That page is not in the copy.</p>' : '';
  }
  if (!wide()) scrollTo(0, document.body.classList.contains('open') ? view.offsetTop - 8 : h === 'pages' ? listTop : 0);
}
addEventListener('hashchange', e => { cameFrom = new URL(e.oldURL).hash; route() });

q.oninput = () => {
  if (!ix) return;
  listTop = 0;
  if (!/^(pages$|p-)/.test(hash()) || !wide()) {           // typing always brings the page list back
    history.replaceState(null, '', '#pages');
    list.hidden = false;
    view.parentElement.classList.remove('one');
    if (!wide()) { document.body.classList.remove('open'); seq++ }
  }
  pageList();
};
q.onkeydown = e => { const t = words(q.value); if (e.key === 'Enter' && t) { q.blur(); location.hash = 's-' + t.replace(/ /g, '-') } };
list.addEventListener('click', e => {
  if (e.target.closest('a')) listTop = scrollY;
  const b = e.target.closest('[data-kind]');
  if (b) { only = b.dataset.kind; pageList() }
});
document.addEventListener('click', e => {
  const b = e.target.closest('[data-do]');
  if (!b) return;
  if (b.dataset.do === 'back' && cameFrom !== null) { e.preventDefault(); history.back() }
  if (b.dataset.do === 'again') ix ? route() : start();
  if (b.dataset.do === 'reload') location.reload();
  if (b.dataset.do === 'save') save(b);
  if (b.dataset.do === 'install') install.prompt().then(() => { install = null; device() });
});

// ---------------------------------------------------------------- start

async function start() {
  try {
    const r = await fetch('data/index.json');
    if (!r.ok) throw Error(r.status);
    const d = await r.json();
    if (d.format !== FORMAT) { $('stat').innerHTML = 'The app was updated. <button data-do="reload">Reload</button>'; return }
    ix = d;
    byId.clear(); byTitle.clear();
    d.pages.forEach(p => { byId.set(p.id, p); p.also?.forEach(a => byTitle.set(a, p)) });
    d.pages.forEach(p => byTitle.set(p.title, p));
    $('stat').textContent = `${plural(d.pages.length, 'page')} and ${num(d.tables.reduce((a, t) => a + t.rows, 0))} rows, as of ${time(d.exported)}`;
    route();
  } catch { $('stat').innerHTML = `${navigator.onLine ? 'The page list did not load.' : 'You are offline.'} <button data-do="again">Try again</button>` }
}
addEventListener('beforeinstallprompt', e => { e.preventDefault(); install = e; device().catch(() => {}) });
start();
try {                                               // offline use; some places that can show this page do not allow it
  navigator.serviceWorker.register('sw.js').then(() => navigator.serviceWorker.ready).then(() => { worker = true; return device() }).catch(() => {});
} catch { /* the app works without it */ }
