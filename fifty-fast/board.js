// The leaderboard, the second half of the Stats page. account.js fetches it, and backend/leaderboard.sql decides what others can see.
// Without accounts (the iPhone app, for now) the page has only the player's own stats.
(() => {
const account = window.KnowMy50Account; if (!account) return;
const $ = id => document.getElementById(id), PAGE = 100;
const make = (tag, text, cls) => { const e = document.createElement(tag); if (text != null) e.textContent = text; if (cls) e.className = cls; return e; };
const press = (text, cls, f) => { const b = make('button', text, cls); b.type = 'button'; b.addEventListener('click', f); return b; };
const plain = n => n.toLocaleString('en-US');
let on = false, span = 'all', rows = new Map(), skip = 0, turn = 0;   // rows: players by their line; turn: the newest request, so a slow older one is ignored

function draw() {
  document.body.classList.toggle('board', on);
  for (const b of $('stats-tabs').children) b.setAttribute('aria-pressed', (b.dataset.show === 'board') === on);
  for (const b of $('board-span').children) b.setAttribute('aria-pressed', b.dataset.span === span);
}
function list() {
  const table = $('stats-board').querySelector('table'); table.hidden = !rows.size; table.classList.toggle('day', span === 'today');   // one day is one game, so that column goes
  $('board-rows').replaceChildren(...[...rows.values()].sort((a, b) => a.line - b.line).map(r => {
    const e = make('tr', null, r.you ? 'you' : ''), name = make('th', r.name); name.scope = 'row'; if (r.you) name.append(' (you)');
    e.append(make('td', plain(r.place)), name, make('td', plain(r.games)), make('td', plain(r.points))); return e;
  }));
}
async function load(more = false) {
  const mine = ++turn, day = span === 'today' ? START.today() : null, signed = account.active();
  if (!more) { skip = 0; $('board-more').hidden = true; if (!rows.size) $('board-say').textContent = 'Loading…'; }
  try {
    const [got, name] = await Promise.all([account.board(day, more ? skip + PAGE : 0), signed && !more ? account.name() : '']);
    if (mine !== turn) return;
    if (more) skip += PAGE; else { rows = new Map(); me(signed, name); }
    for (const r of got) rows.set(r.line, r);
    list();
    $('board-say').textContent = rows.size ? '' : day ? 'Nobody on the leaderboard has played today’s game yet.' : 'Nobody is on the leaderboard yet.';
    $('board-more').hidden = got.filter(r => r.line > skip && r.line <= skip + PAGE).length < PAGE;
  } catch {
    if (mine === turn) $('board-say').textContent = navigator.onLine ? 'The leaderboard didn’t load. Please try again later.' : 'You’re offline. The leaderboard needs a connection.';
  }
}
// How to get on it, above the list, or the name the player has there, below it.
function me(signed, name) {
  const join = $('board-join'), mine = $('board-me');
  if (join.contains(document.activeElement) || mine.querySelector('form')) return;   // the player is typing a name
  join.replaceChildren(); mine.replaceChildren();
  if (!signed) join.append(make('p', 'Make an account to get on the leaderboard.'), press('Create account', 'go', account.signUp));
  else if (!name) join.append(make('p', 'Choose a name to get on the leaderboard. Everyone can see it. Your email stays private.'), form('', 'Join'));
  else mine.append(press('Change name', 'bare', () => {
    const f = form(name, 'Save');
    mine.replaceChildren(f, press('Leave the leaderboard', 'bare', () => save('', f)), press('Cancel', 'bare', () => { mine.replaceChildren(); me(true, name); }));
    f.elements.nickname.focus();
  }));
}
function form(name, text) {
  const f = make('form'), box = make('input'), go = make('button', text, 'go'), say = make('p'); say.setAttribute('role', 'status');
  Object.assign(box, {name: 'nickname', autocomplete: 'nickname', maxLength: 20, ariaLabel: 'Your name on the leaderboard', placeholder: 'Your name', value: name});
  f.append(box, go, say);
  f.addEventListener('submit', e => { e.preventDefault(); if (box.value.trim()) save(box.value, f); else box.focus(); });
  return f;
}
async function save(name, f) {
  const go = f.querySelector('button'), say = f.querySelector('p'); if (go.disabled) return;
  go.disabled = true; say.textContent = '';
  try {
    say.textContent = await account.rename(name);
    if (!say.textContent) { f.remove(); document.activeElement?.blur(); load(); }
  } catch { say.textContent = navigator.onLine ? 'That didn’t work. Please try again.' : 'You’re offline. Try again when you’re connected.'; }
  go.disabled = false;
}

$('stats-tabs').hidden = false; draw();
$('stats-tabs').addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; const was = on; on = b.dataset.show === 'board'; draw(); if (on && !was) load(); });
$('board-span').addEventListener('click', e => { const b = e.target.closest('button'); if (!b || b.dataset.span === span) return; span = b.dataset.span; draw(); load(); });
$('board-more').addEventListener('click', () => load(true));
document.addEventListener('stats-open', () => { draw(); if (on) load(); });   // opening the page clears the body's classes
document.addEventListener('account-changed', () => { $('board-join').replaceChildren(); $('board-me').replaceChildren(); rows = new Map(); list(); if (on && !$('stats-top').hidden) load(); });
})();
