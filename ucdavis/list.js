/* Search, filters, order and the random site. The filters are kept in the page's address, so a filtered list can be shared. */
const $ = id => document.getElementById(id), list = $('list');
const plain = s => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
/* The page holds the first cards. The others come in cards.json, and a card is only made when it is about to be seen. */
let rows = [...list.children].map((li, i) => ({li, i})), ready = false;
const el = (name, cls, text) => { const e = document.createElement(name); if (cls) e.className = cls; if (text) e.textContent = text; return e; };
function make(r) {
  const li = el('li'), pic = el('div', 'pic'), h2 = el('h2'), a = el('a', '', r.name);
  if (typeof r.pic === 'string') { const [f, day] = r.pic.split('.'), img = new Image(560, 350); img.alt = ''; img.loading = 'lazy'; img.decoding = 'async'; img.src = `shots/${f}.webp?v=${day}`; pic.append(img); }
  else { const none = el('span', 'none c' + r.pic, r.name.split(/\s+/).filter(Boolean).map(w => [...w][0]).slice(0, 2).join('').toUpperCase()); none.ariaHidden = 'true'; pic.append(none); }
  a.href = r.url; a.target = '_blank'; a.rel = 'noopener'; h2.dir = 'auto'; h2.append(a);
  li.append(pic, h2);
  const tags = [['status', r.status], ['level', !r.status && r.level], ...r.field.map(f => ['field', f]), ['year', r.year]].filter(x => x[1]);
  if (tags.length) { const box = el('div', 'tags'); tags.forEach(([k, v], i) => { const b = el('a', 'tag', k === 'year' ? '’' + v.slice(2) : v); b.href = `?${k}=${encodeURIComponent(v)}`; b.dataset.k = k; b.dataset.v = v; if (k === 'year') b.ariaLabel = 'Class of ' + v; box.append(i ? k === 'year' ? ',\u00a0' : ', ' : '', b); }); li.append(box); }
  li.append(el('p', 'at', r.at));
  if (r.about) { const say = el('p', 'say', r.about); say.dir = 'auto'; li.append(say); }
  return li;
}
const STATUS = {S: 'Student', A: 'Alumni'}, LEVEL = {U: 'Undergraduate', G: 'Graduate'};
async function read(tries = 3) {
  try {
    const d = await (await fetch(list.dataset.src)).json(), first = rows;
    rows = d.sites.map(([name, url, at, about, s, l, f, y, pic], i) => ({...first[i], i, name, url, at: at || url.replace(/^https?:\/\/(www\.)?/, '').replace(/\/(index\.html?)?$/, ''), about, status: STATUS[s] || '', level: LEVEL[l] || '', field: f.map(n => d.fields[n]), year: y ? String(y) : '', pic}));
    line = seen = rows; ready = true;
    /* The first cards are already in place, so the others only need to follow. */
    if (Object.values(on).some(Boolean)) show(); else grow();
  } catch { if (tries) setTimeout(read, 1500, tries - 1); }
}
const on = {status: '', level: '', field: '', year: '', q: '', sort: ''};
let order = '', line = rows, seen = rows, next = 0, ends = [], lefts = [], wide = [], part = [];

/* The cards lie a little off from each other, with the same gap everywhere: each column has a width and a start of its own, and
   the next card goes in the shortest one. Only the cards down to a few screens below the window are put on the page; the rest
   follow as the list is scrolled, which keeps the page quick on a phone.
   With two columns, on a phone, the wide side changes every few cards, so that neither side sticks out all the way down. */
const GAP = 12, STEP = [0, 32, 12, 44, 20, 38, 6, 28], AHEAD = 2;
function lay() {
  const full = list.clientWidth, least = innerWidth > 620 ? 240 : 210, cols = Math.max(full < 250 ? 1 : 2, Math.floor((full + GAP) / (least + GAP))), room = full - GAP * (cols - 1);
  const size = Array.from({length: cols}, (_, c) => cols > 1 ? 1 + (cols === 2 ? [.02, -.02] : [.03, -.04, .05, -.03, .02, -.05])[c % 6] : 1), sum = size.reduce((a, b) => a + b);
  ends = []; lefts = []; wide = [];
  for (let c = 0, x = 0; c < cols; c++) { wide[c] = Math.round(room * size[c] / sum); lefts[c] = x; x += wide[c] + GAP; ends[c] = cols > 1 ? STEP[c % 8] : 0; }
  /* Two columns have almost the same width, so there the pictures differ a little in height. */
  list.classList.toggle('two', cols === 2);
  list.replaceChildren();
  next = 0; part = [];
  grow();
}
/* The wide side can only change where both columns end at the same height. That is done when they nearly do: the pictures in the
   shorter column get a little taller, at most 12px each, and the gaps stay the same. */
function turn() {
  const d = ends[0] - ends[1], c = d > 0 ? 1 : 0, col = part.filter(x => x.c === c), miss = Math.abs(d);
  if (part.length < 5 || col.length < 2 || miss > 12 * col.length) return;
  const shift = i => Math.round(miss * i / col.length);
  col.forEach((x, i) => { x.style.top = x.top + shift(i) + 'px'; x.style.height = x.h + shift(i + 1) - shift(i) + 'px'; });
  ends = [Math.max(...ends), Math.max(...ends)]; wide.reverse(); lefts[1] = wide[0] + GAP; part = [];
}
function grow() {
  const top = list.getBoundingClientRect().top, until = innerHeight * (1 + AHEAD) - top;
  while (next < seen.length && Math.min(...ends) < until) {
    /* A few at a time: put on the page, measured together, then placed. */
    const some = seen.slice(next, next + 12), widths = [...new Set(wide)];
    for (const r of some) { r.li ||= make(r); r.li.classList.add('put', 's' + r.i % 7); for (const b of r.li.querySelectorAll('.tag')) if (on[b.dataset.k] === b.dataset.v) b.setAttribute('aria-current', 'true'); else b.removeAttribute('aria-current'); }
    list.append(...some.map(r => r.li));
    for (const w of widths) {
      const fresh = some.filter(r => !r.h?.[w]);
      for (const r of fresh) { r.li.style.width = w + 'px'; r.li.style.height = ''; }
      for (const r of fresh) (r.h ||= {})[w] = r.li.offsetHeight;
    }
    for (const r of some) {
      if (wide.length === 2) turn();
      const c = next < ends.length ? next : ends.indexOf(Math.min(...ends)), {style} = r.li;
      style.width = wide[c] + 'px'; style.left = lefts[c] + 'px'; style.top = ends[c] + 'px'; style.height = '';
      if (wide.length === 2) part.push({c, style, top: ends[c], h: r.h[wide[c]]});
      ends[c] += r.h[wide[c]] + GAP; next++;
    }
  }
  const all = ready ? seen.length : +list.dataset.n;
  /* The height that the cards still to come will need, so the scrollbar is about right from the start. */
  const low = seen.length ? Math.max(...ends) : 0, each = next ? ends.reduce((a, b) => a + b) / next : 0;
  list.style.height = Math.round(next < all ? low + each * (all - next) / ends.length : low) + 'px';
}
const again = () => { for (const r of rows) r.h = null; lay(); };
let due = false;
addEventListener('scroll', () => { if (!due && next < seen.length) { due = true; requestAnimationFrame(() => { due = false; grow(); }); } }, {passive: true});

function show(save = true) {
  if (!ready) return;
  const words = plain(on.q).split(/\s+/).filter(Boolean);
  let n = 0;
  /* The words of each card are only needed once someone searches. */
  if (words.length) for (const r of rows) r.text ??= plain([r.name, r.at, r.about || '', r.status, r.level, ...r.field, r.year && 'class of ' + r.year].join(' '));
  for (const r of rows) {
    const yes = (!on.status || r.status === on.status) && (!on.level || r.level === on.level) && (!on.field || r.field.includes(on.field)) && (!on.year || r.year === on.year) && words.every(w => r.text.includes(w));
    r.yes = yes; n += yes;
  }
  if (on.sort !== order || on.sort === 'mix') {
    order = on.sort;
    const y = r => +r.year || 0, by = {new: (a, b) => y(b) - y(a) || a.i - b.i, old: (a, b) => (y(a) || 9999) - (y(b) || 9999) || a.i - b.i, mix: (a, b) => a.r - b.r}[order] || ((a, b) => a.i - b.i);
    if (order === 'mix') for (const r of rows) r.r = Math.random();
    /* The maker's card stays first in every order. */
    line = [rows[0], ...rows.slice(1).sort(by)];
  }
  seen = line.filter(r => r.yes);
  const held = document.activeElement;
  lay();
  /* Someone on a keyboard keeps their place after pressing a tag. */
  if (held !== document.activeElement) (held.isConnected ? held : $('count')).focus({preventScroll: true});
  $('count').textContent = n.toLocaleString('en') + (n === 1 ? ' site' : ' sites');
  $('none').hidden = n > 0;
  $('clear').hidden = !(on.status || on.level || on.field || on.year || on.q);
  for (const b of document.querySelectorAll('.pick button')) b.setAttribute('aria-pressed', on[b.dataset.k] === b.dataset.v);
  for (const k of ['field', 'year', 'sort']) { $(k).value = on[k]; $(k).classList.toggle('on', k !== 'sort' && !!on[k]); }
  $('filters').classList.toggle('on', !$('clear').hidden);
  if ($('find').value !== on.q) $('find').value = on.q;
  if (save) { const p = new URLSearchParams(Object.entries(on).filter(x => x[1])); history.replaceState(null, '', p.size ? '?' + p : location.pathname); }
}

/* After a change made further down, the list starts again right under the filter bar. */
function toStart() {
  const y = $('state').getBoundingClientRect().top - $('tools').offsetHeight - 20;
  if (y < 0) scrollTo({top: scrollY + y, behavior: 'instant'});
}
document.addEventListener('click', e => {
  const b = e.target.closest('[data-k]');
  if (!b || e.ctrlKey || e.metaKey || e.shiftKey) return;
  e.preventDefault();
  const {k, v} = b.dataset, tag = b.classList.contains('tag');
  on[k] = tag && on[k] === v ? '' : v;
  show();
  toStart();
});
for (const k of ['field', 'year', 'sort']) $(k).onchange = e => { on[k] = e.target.value; show(); toStart(); };
$('find').oninput = e => { on.q = e.target.value; const s = on.sort; if (s === 'mix') { on.sort = order = 'keep'; show(); on.sort = order = s; } else show(); toStart(); };
$('tools').onsubmit = e => { e.preventDefault(); $('find').blur(); };
$('clear').onclick = () => { Object.assign(on, {status: '', level: '', field: '', year: '', q: ''}); show(); toStart(); };
$('any').onclick = () => { const from = seen.length ? seen : rows, pick = from[Math.floor(Math.random() * from.length)]; const url = pick.url || pick.li.querySelector('a').href; window.open(url, '_blank', 'noopener'); tally(url, pick.name || pick.li.querySelector('a').textContent); };

/* Counts which sites are opened, and the Discord and "Add yours" links. Nothing happens when the counter is blocked. */
const tally = (url, name) => { const discord = /discord/.test(url), add = /github\.com\/BianLee\//.test(url); window.goatcounter?.count?.({event: true, path: discord ? 'discord' : add ? 'add-or-fix' : 'open ' + url.replace(/^https?:\/\/(www\.)?/, '').replace(/\/$/, ''), title: discord ? 'Discord link' : add ? 'Add yours, correct or take off' : name}); };
for (const type of ['click', 'auxclick']) document.addEventListener(type, e => { const a = e.target.closest?.('a[target=_blank]'); if (a && e.button < 2) tally(a.href, a.textContent); });

/* The filter bar reaches from edge to edge while it is held at the top of the screen. */
new IntersectionObserver(([e]) => $('tools').classList.toggle('stuck', e.boundingClientRect.top < 1), {rootMargin: '-1px 0px 0px', threshold: 1}).observe($('tools'));

/* The top folds into a thin bar. The device remembers it. */
const root = document.documentElement;
const panel = open => { $('tools').classList.toggle('open', open); $('filters').setAttribute('aria-expanded', open); };
const fold = slim => { root.classList.toggle('slim', slim); $('fold').setAttribute('aria-expanded', !slim); $('fold').firstChild.textContent = slim ? 'Show top' : 'Hide top'; panel(false); };
$('fold').onclick = () => { const slim = !root.classList.contains('slim'); fold(slim); scrollTo({top: 0, behavior: 'instant'}); try { localStorage.ucdTop = slim ? 'hidden' : ''; } catch {} };
$('filters').onclick = () => { const open = !$('tools').classList.contains('open'); panel(open); };
document.addEventListener('pointerdown', e => { if (!e.target.closest('#tools')) panel(false); });
document.addEventListener('keydown', e => { if (e.key === 'Escape' && $('tools').classList.contains('open')) { panel(false); $('filters').focus(); } });

/* Dark mode is off until someone turns it on. */
const dark = yes => { root.classList.toggle('dark', yes); $('theme').setAttribute('aria-pressed', yes); };
$('theme').onclick = () => { const yes = !root.classList.contains('dark'); dark(yes); try { localStorage.ucdTheme = yes ? 'dark' : 'light'; } catch {} };
dark(root.classList.contains('dark'));

for (const [k, x] of new URLSearchParams(location.search)) if (k in on) on[k] = x;
for (const k of ['field', 'year', 'sort']) if (![...$(k).options].some(o => o.value === on[k])) on[k] = '';
fold(root.classList.contains('slim'));
/* A shared link with filters waits for the full list, so that the wrong cards never flash. */
if (!Object.values(on).some(Boolean)) lay();
read();
/* Text takes another height once the fonts are in, or when the window gets another width. */
if (document.fonts && document.fonts.status !== 'loaded') document.fonts.ready.then(again);
let screenWide = innerWidth;
addEventListener('resize', () => { if (innerWidth !== screenWide) { screenWide = innerWidth; lay(); } });
