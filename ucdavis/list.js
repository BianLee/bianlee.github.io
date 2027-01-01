/* Search, filters, order and the random site. The filters are kept in the page's address, so a filtered list can be shared. */
const $ = id => document.getElementById(id), list = $('list');
const plain = s => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
const rows = [...list.children].map((li, i) => ({li, i, text: plain(li.textContent), ...li.dataset, field: (li.dataset.field || '').split('|')}));
const on = {status: '', level: '', field: '', year: '', q: '', sort: ''};
let order = '';

/* The cards lie loosely, like papers on a table. Each goes in the shortest column, a little narrower than it, and is nudged sideways
   and down. The nudges come from the card's number, so a card keeps its size and the page looks the same on each visit. */
const rnd = (i, k) => { const x = Math.sin(i * 127.1 + k * 311.7) * 43758.5453; return x - Math.floor(x); };
function lay() {
  const full = list.clientWidth, cols = Math.max(1, Math.floor(full / 325)), col = full / cols, ends = [];
  for (let c = 0; c < cols; c++) ends.push(c ? 18 + Math.round(rnd(c, 5) * 30) + (c % 2 ? 56 : 0) : 0);
  const byLi = new Map(rows.map(r => [r.li, r])), seen = [...list.children].filter(li => !li.hidden).map(li => byLi.get(li));
  const fresh = seen.filter(r => r.col !== col);
  for (const r of fresh) { r.col = col; r.w = Math.round(col * (cols > 1 ? .79 + .15 * rnd(r.i, 1) : .87 + .08 * rnd(r.i, 1))); r.li.style.width = r.w + 'px'; }
  for (const r of fresh) r.h = r.li.offsetHeight;
  seen.forEach((r, n) => {
    const c = n < cols ? n : ends.indexOf(Math.min(...ends)), spare = col - r.w - 10;
    const x = r.i || n ? c * col + 5 + spare * rnd(r.i, 2) : 0;
    r.li.style.left = Math.round(x) + 'px'; r.li.style.top = ends[c] + 'px';
    ends[c] += r.h + 18 + Math.round((cols > 1 ? 62 : 30) * rnd(r.i, 3));
  });
  list.style.height = Math.max(0, ...ends) + 'px';
}
const again = () => { for (const r of rows) r.col = 0; lay(); };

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

document.addEventListener('click', e => {
  const b = e.target.closest('button[data-k]');
  if (!b) return;
  const {k, v} = b.dataset, tag = b.classList.contains('tag');
  on[k] = tag && on[k] === v ? '' : v;
  show();
  if (tag) (root.classList.contains('slim') ? $('state') : $('tools')).scrollIntoView({block: 'start'});
});
for (const k of ['field', 'year', 'sort']) $(k).onchange = e => { on[k] = e.target.value; show(); };
$('find').oninput = e => { on.q = e.target.value; const s = on.sort; if (s === 'mix') { on.sort = order = 'keep'; show(); on.sort = order = s; } else show(); };
$('tools').onsubmit = e => { e.preventDefault(); $('find').blur(); };
$('clear').onclick = () => { Object.assign(on, {status: '', level: '', field: '', year: '', q: ''}); show(); };
$('any').onclick = () => { const r = rows.filter(r => !r.li.hidden), pick = (r.length ? r : rows)[Math.floor(Math.random() * (r.length || rows.length))]; window.open(pick.li.querySelector('a').href, '_blank', 'noopener'); };

/* The top folds into a thin bar that stays in view, with the filters behind a button. The device remembers it. */
const root = document.documentElement;
const panel = open => { $('tools').classList.toggle('open', open); $('filters').setAttribute('aria-expanded', open); };
const fold = slim => { root.classList.toggle('slim', slim); $('fold').setAttribute('aria-expanded', !slim); $('fold').firstChild.textContent = slim ? 'Show top' : 'Hide top'; panel(false); };
$('fold').onclick = () => { const slim = !root.classList.contains('slim'); fold(slim); scrollTo({top: 0, behavior: 'instant'}); try { localStorage.ucdTop = slim ? 'hidden' : ''; } catch {} };
$('filters').onclick = () => { const open = !$('tools').classList.contains('open'); panel(open); };
document.addEventListener('pointerdown', e => { if (!e.target.closest('#tools, #filters')) panel(false); });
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
