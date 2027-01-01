/* Search, filters, order and the random site. The filters are kept in the page's address, so a filtered list can be shared. */
const $ = id => document.getElementById(id), list = $('list');
const plain = s => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
const rows = [...list.children].map((li, i) => ({li, i, text: plain(li.textContent), ...li.dataset, field: (li.dataset.field || '').split('|')}));
const on = {status: '', level: '', field: '', year: '', q: '', sort: ''};
let order = '';

/* The cards lie a little off from each other, with the same gap everywhere: each column has a width and a start of its own, and
   the next card goes in the shortest one. A card's height is measured once for each width it can have. */
const GAP = 16, STEP = [0, 44, 16, 60, 28, 52, 8, 38];
function lay() {
  const full = list.clientWidth, cols = Math.max(1, Math.floor((full + GAP) / 306)), room = full - GAP * (cols - 1);
  const size = Array.from({length: cols}, (_, c) => cols > 1 ? 1 + [.03, -.04, .05, -.03, .02, -.05][c % 6] : 1), sum = size.reduce((a, b) => a + b), ends = [], lefts = [], wide = [];
  for (let c = 0, x = 0; c < cols; c++) { wide[c] = Math.round(room * size[c] / sum); lefts[c] = x; x += wide[c] + GAP; ends[c] = cols > 1 ? STEP[c % 8] : 0; }
  const byLi = new Map(rows.map(r => [r.li, r])), seen = [...list.children].filter(li => !li.hidden).map(li => byLi.get(li));
  for (const w of new Set(wide)) {
    const fresh = seen.filter(r => !r.h?.[w]);
    for (const r of fresh) r.li.style.width = w + 'px';
    for (const r of fresh) (r.h ||= {})[w] = r.li.offsetHeight;
  }
  seen.forEach((r, n) => {
    const c = n < cols ? n : ends.indexOf(Math.min(...ends)), {style} = r.li;
    style.width = wide[c] + 'px'; style.left = lefts[c] + 'px'; style.top = ends[c] + 'px';
    ends[c] += r.h[wide[c]] + GAP;
  });
  list.style.height = (seen.length ? Math.max(...ends) : 0) + 'px';
}
const again = () => { for (const r of rows) r.h = null; lay(); };

function show(save = true) {
  const words = plain(on.q).split(/\s+/).filter(Boolean);
  let n = 0;
  for (const r of rows) {
    const yes = (!on.status || r.status === on.status) && (!on.level || r.level === on.level) && (!on.field || r.field.includes(on.field)) && (!on.year || r.year === on.year) && words.every(w => r.text.includes(w));
    r.li.hidden = !yes; n += yes;
  }
  if (on.sort !== order || on.sort === 'mix') {
    order = on.sort;
    const y = r => +r.year || 0, by = {new: (a, b) => y(b) - y(a) || a.i - b.i, old: (a, b) => (y(a) || 9999) - (y(b) || 9999) || a.i - b.i, mix: (a, b) => a.r - b.r}[order] || ((a, b) => a.i - b.i);
    if (order === 'mix') for (const r of rows) r.r = Math.random();
    /* The maker's card stays first in every order. */
    list.append(...[rows[0], ...rows.slice(1).sort(by)].map(r => r.li));
    rows.sort((a, b) => a.i - b.i);
  }
  lay();
  $('count').textContent = n.toLocaleString('en') + (n === 1 ? ' site' : ' sites');
  $('none').hidden = n > 0;
  $('clear').hidden = !(on.status || on.level || on.field || on.year || on.q);
  for (const b of document.querySelectorAll('.pick button')) b.setAttribute('aria-pressed', on[b.dataset.k] === b.dataset.v);
  for (const b of list.querySelectorAll('.tag')) b.setAttribute('aria-pressed', on[b.dataset.k] === b.dataset.v);
  for (const k of ['field', 'year', 'sort']) { $(k).value = on[k]; $(k).classList.toggle('on', k !== 'sort' && !!on[k]); }
  $('filters').classList.toggle('on', !$('clear').hidden);
  if ($('find').value !== on.q) $('find').value = on.q;
  if (save) { const p = new URLSearchParams(Object.entries(on).filter(x => x[1])); history.replaceState(null, '', p.size ? '?' + p : location.pathname); }
}

/* After a change made further down, the list starts again right under the filter bar. */
function toStart() {
  const y = $('state').getBoundingClientRect().top - $('tools').offsetHeight - 30;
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
$('any').onclick = () => { const r = rows.filter(r => !r.li.hidden), pick = (r.length ? r : rows)[Math.floor(Math.random() * (r.length || rows.length))]; window.open(pick.li.querySelector('a').href, '_blank', 'noopener'); };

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
$('tools').hidden = $('sort').hidden = $('fold').hidden = $('filters').hidden = false;
fold(root.classList.contains('slim'));
list.classList.add('loose');
show(false);
/* Text takes another height once the fonts are in, or when the window gets another width. */
document.fonts?.ready.then(again);
let wide = innerWidth;
addEventListener('resize', () => { if (innerWidth !== wide) { wide = innerWidth; lay(); } });
