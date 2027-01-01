/* Search, filters, order and the random site. The filters are kept in the page's address, so a filtered list can be shared. */
const $ = id => document.getElementById(id), list = $('list');
const plain = s => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
const rows = [...list.children].map((li, i) => ({li, i, text: plain(li.textContent), ...li.dataset, field: (li.dataset.field || '').split('|')}));
const on = {status: '', level: '', field: '', year: '', q: '', sort: ''};
let order = '';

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
  $('count').textContent = n.toLocaleString('en') + (n === 1 ? ' site' : ' sites');
  $('none').hidden = n > 0;
  $('clear').hidden = !(on.status || on.level || on.field || on.year || on.q);
  for (const b of document.querySelectorAll('.pick button')) b.setAttribute('aria-pressed', on[b.dataset.k] === b.dataset.v);
  for (const b of list.querySelectorAll('.tag')) b.classList.toggle('on', on[b.dataset.k] === b.dataset.v);
  for (const k of ['field', 'year', 'sort']) { $(k).value = on[k]; $(k).classList.toggle('on', k !== 'sort' && !!on[k]); }
  if ($('find').value !== on.q) $('find').value = on.q;
  if (save) { const p = new URLSearchParams(Object.entries(on).filter(x => x[1])); history.replaceState(null, '', p.size ? '?' + p : location.pathname); }
}

document.addEventListener('click', e => {
  const b = e.target.closest('button[data-k]');
  if (!b) return;
  const {k, v} = b.dataset, tag = b.classList.contains('tag');
  on[k] = tag && on[k] === v ? '' : v;
  show();
  if (tag) $('tools').scrollIntoView({block: 'start'});
});
for (const k of ['field', 'year', 'sort']) $(k).onchange = e => { on[k] = e.target.value; show(); };
$('find').oninput = e => { on.q = e.target.value; const s = on.sort; if (s === 'mix') { on.sort = order = 'keep'; show(); on.sort = order = s; } else show(); };
$('tools').onsubmit = e => { e.preventDefault(); $('find').blur(); };
$('clear').onclick = () => { Object.assign(on, {status: '', level: '', field: '', year: '', q: ''}); show(); };
$('any').onclick = () => { const r = rows.filter(r => !r.li.hidden), pick = (r.length ? r : rows)[Math.floor(Math.random() * (r.length || rows.length))]; window.open(pick.li.querySelector('a').href, '_blank', 'noopener'); };

for (const [k, x] of new URLSearchParams(location.search)) if (k in on) on[k] = x;
for (const k of ['field', 'year', 'sort']) if (![...$(k).options].some(o => o.value === on[k])) on[k] = '';
$('tools').hidden = $('sort').hidden = false;
show(false);
