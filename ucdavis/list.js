/* Search, filters, order and the random site. The filters are kept in the page's address, so a filtered list can be shared. */
const $ = id => document.getElementById(id), list = $('list');
const plain = s => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
const rows = [...list.children].map((li, i) => { const {status, level, field = '', year} = li.dataset; return {li, i, status, level, field: field.split('|'), year}; });
const on = {status: '', level: '', field: '', year: '', q: '', sort: ''};
let order = '', line = rows;

/* The cards lie a little off from each other, with the same gap everywhere: each column has a width and a start of its own, and
   the next card goes in the shortest one. Only the cards down to a few screens below the window are put on the page; the rest
   follow as the list is scrolled, which keeps the page quick on a phone. */
const GAP = 12, STEP = [0, 32, 12, 44, 20, 38, 6, 28], AHEAD = 2;
let seen = [], next = 0, ends = [], lefts = [], wide = [];
function lay() {
  const full = list.clientWidth, least = innerWidth > 620 ? 240 : 210, cols = Math.max(full < 250 ? 1 : 2, Math.floor((full + GAP) / (least + GAP))), room = full - GAP * (cols - 1);
  const size = Array.from({length: cols}, (_, c) => cols > 1 ? 1 + [.03, -.04, .05, -.03, .02, -.05][c % 6] : 1), sum = size.reduce((a, b) => a + b);
  ends = []; lefts = []; wide = [];
  for (let c = 0, x = 0; c < cols; c++) { wide[c] = Math.round(room * size[c] / sum); lefts[c] = x; x += wide[c] + GAP; ends[c] = cols > 1 ? STEP[c % 8] : 0; }
  for (const r of rows) if (r.put) { r.put = false; r.li.classList.remove('put'); }
  next = 0;
  grow();
}
function grow() {
  const top = list.getBoundingClientRect().top, until = innerHeight * (1 + AHEAD) - top;
  while (next < seen.length && Math.min(...ends) < until) {
    /* A few at a time: put on the page, measured together, then placed. */
    const some = seen.slice(next, next + 12), widths = [...new Set(wide)];
    for (const r of some) { r.put = true; r.li.classList.add('put'); for (const b of r.li.querySelectorAll('.tag')) b.setAttribute('aria-pressed', on[b.dataset.k] === b.dataset.v); }
    for (const w of widths) {
      const fresh = some.filter(r => !r.h?.[w]);
      for (const r of fresh) r.li.style.width = w + 'px';
      for (const r of fresh) (r.h ||= {})[w] = r.li.offsetHeight;
    }
    for (const r of some) {
      const c = next < ends.length ? next : ends.indexOf(Math.min(...ends)), {style} = r.li;
      style.width = wide[c] + 'px'; style.left = lefts[c] + 'px'; style.top = ends[c] + 'px';
      ends[c] += r.h[wide[c]] + GAP; next++;
    }
  }
  /* The height that the cards still to come will need, so the scrollbar is about right from the start. */
  const low = seen.length ? Math.max(...ends) : 0, each = next ? ends.reduce((a, b) => a + b) / next : 0;
  list.style.height = Math.round(next < seen.length ? low + each * (seen.length - next) / ends.length : low) + 'px';
}
const again = () => { for (const r of rows) r.h = null; lay(); };
let due = false;
addEventListener('scroll', () => { if (!due && next < seen.length) { due = true; requestAnimationFrame(() => { due = false; grow(); }); } }, {passive: true});

function show(save = true) {
  const words = plain(on.q).split(/\s+/).filter(Boolean);
  let n = 0;
  /* The words of each card are only needed once someone searches. */
  if (words.length) for (const r of rows) r.text ??= plain(r.li.textContent);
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
    list.append(...line.map(r => r.li));
  }
  seen = line.filter(r => r.yes);
  lay();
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
  const b = e.target.closest('button[data-k]');
  if (!b) return;
  const {k, v} = b.dataset, tag = b.classList.contains('tag');
  on[k] = tag && on[k] === v ? '' : v;
  show();
  toStart();
});
for (const k of ['field', 'year', 'sort']) $(k).onchange = e => { on[k] = e.target.value; show(); toStart(); };
$('find').oninput = e => { on.q = e.target.value; const s = on.sort; if (s === 'mix') { on.sort = order = 'keep'; show(); on.sort = order = s; } else show(); toStart(); };
$('tools').onsubmit = e => { e.preventDefault(); $('find').blur(); };
$('clear').onclick = () => { Object.assign(on, {status: '', level: '', field: '', year: '', q: ''}); show(); toStart(); };
$('any').onclick = () => { const from = seen.length ? seen : rows, pick = from[Math.floor(Math.random() * from.length)]; window.open(pick.li.querySelector('a').href, '_blank', 'noopener'); };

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

for (const [k, x] of new URLSearchParams(location.search)) if (k in on) on[k] = x;
for (const k of ['field', 'year', 'sort']) if (![...$(k).options].some(o => o.value === on[k])) on[k] = '';
fold(root.classList.contains('slim'));
show(false);
/* Text takes another height once the fonts are in, or when the window gets another width. */
if (document.fonts && document.fonts.status !== 'loaded') document.fonts.ready.then(again);
let screenWide = innerWidth;
addEventListener('resize', () => { if (innerWidth !== screenWide) { screenWide = innerWidth; lay(); } });
