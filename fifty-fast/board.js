// The leaderboard, the second half of the Stats page. account.js fetches it, and backend/leaderboard.sql decides what others can see.
// Without accounts the page has only the player's own stats.
//
// The trip to the server takes most of a second at worst, so nobody waits for it: opening Stats fetches the leaderboard before it is asked for,
// and the last one is kept in the browser as fifty-fast-board and shown until the new one arrives:
//   {who: the account that saw it, all: {at: when, rows}, today: {at, rows, day}}
(() => {
const account = window.KnowMy50Account; if (!account) return;
const $ = id => document.getElementById(id), PAGE = 100;
const make = (tag, text, cls) => { const e = document.createElement(tag); if (text != null) e.textContent = text; if (cls) e.className = cls; return e; };
const press = (text, cls, f) => { const b = make('button', text, cls); b.type = 'button'; b.addEventListener('click', f); return b; };
const plain = n => n.toLocaleString('en-US');
const KEY = 'fifty-fast-board', FRESH = 30e3;
let on = false, span = 'all', data = {}, turns = {all: 0, today: 0}, coming = {};
// data: what is kept, plus skip (how far down "Show more" has gone). turns: the newest request for each, so a slow older one is ignored.

/* ---------- fetching ---------- */
const now = k => k === 'today' ? START.today() : null;
// The leaderboard to show for now. One from another account, or from yesterday, is no use.
function known(k) {
  if (data.who !== account.who()) data = {who: account.who()};
  return data[k] && (data[k].day ?? null) === now(k) ? data[k] : null;
}
function keep() {
  const {who, all, today} = data, first = d => d && {...d, skip: undefined, rows: d.rows.filter(r => r.line <= PAGE || r.you)};
  try { localStorage.setItem(KEY, JSON.stringify({who, all: first(all), today: first(today)})); } catch {}   // no room: it loads a little later next time
}
async function get(k, skip = 0) {
  const turn = ++turns[k], who = account.who(), day = now(k), got = await account.board(day, skip);
  if (turn !== turns[k] || who !== account.who()) return;
  const old = skip ? known(k)?.rows.filter(r => !got.some(n => n.line === r.line)) || [] : (known(k), []);
  data[k] = {at: Date.now(), day: day ?? undefined, rows: [...old, ...got].sort((a, b) => a.line - b.line), skip};
  keep();
}
// Brings both lists up to date, unless that was done a moment ago or is on its way.
function refresh(force) {
  for (const k of ['all', 'today']) {
    if (!force && (coming[k] || Date.now() - known(k)?.at < FRESH)) continue;
    const job = coming[k] = get(k).then(() => show(), () => { if (k === span && coming[k] === job) show(true); }).finally(() => { if (coming[k] === job) coming[k] = null; });
  }
}
// Opening Stats: fetch now, and again if a game just played still had to be saved.
function open() {
  refresh();
  if (account.behind()) account.sync().then(() => { if (!account.behind()) refresh(true); });
}

/* ---------- on screen ---------- */
function draw() {
  document.body.classList.toggle('board', on);
  for (const b of $('stats-tabs').children) b.setAttribute('aria-pressed', (b.dataset.show === 'board') === on);
  for (const b of $('board-span').children) b.setAttribute('aria-pressed', b.dataset.span === span);
}
let drawn = '';   // what the list shows, so the same one isn't drawn again
function show(failed) {
  const d = known(span), rows = d?.rows || [], text = JSON.stringify([span, rows]);
  if (text !== drawn) {
    drawn = text;
    const table = $('stats-board').querySelector('table'); table.hidden = !rows.length; table.classList.toggle('day', span === 'today');   // one day is one game, so that column goes
    $('board-rows').replaceChildren(...rows.map(r => {
      const e = make('tr', null, r.you ? 'you' : ''), name = make('th', r.name); name.scope = 'row'; if (r.you) name.append(' (you)');
      e.append(make('td', plain(r.place)), name, make('td', plain(r.games)), make('td', plain(r.points))); return e;
    }));
  }
  $('board-say').textContent = failed ? !navigator.onLine ? `You’re offline. ${d ? 'This may be out of date.' : 'The leaderboard needs a connection.'}` : d ? 'The latest scores didn’t load. This may be out of date.' : 'The leaderboard didn’t load. Please try again later.'
    : !d ? 'Loading…' : rows.length ? '' : span === 'today' ? 'Nobody on the leaderboard has played today’s game yet.' : 'Nobody is on the leaderboard yet.';
  $('board-more').hidden = !d || rows.filter(r => r.line > (d.skip || 0)).filter(r => r.line <= (d.skip || 0) + PAGE).length < PAGE;
  // Everyone with a name is on the all time list, so it also says what the player's name is.
  const all = known('all'); if (all) me(!!account.who(), all.rows.find(r => r.you)?.name || '');
}
async function more() {
  const b = $('board-more'), k = span, d = known(k); if (!d || b.disabled) return;
  b.disabled = true;
  try { await get(k, (d.skip || 0) + PAGE); show(); } catch { show(true); }
  b.disabled = false;
}
// How to get on it, above the list, or the name the player has there, below it.
let said = '';   // who the lines below were written for
function me(signed, name) {
  const join = $('board-join'), mine = $('board-me');
  if (join.contains(document.activeElement) || mine.querySelector('form')) return;   // the player is typing a name
  if (said === (said = JSON.stringify([signed, name]))) return;
  join.replaceChildren(); mine.replaceChildren();
  if (!signed) join.append(make('p', 'Make an account to get on the leaderboard.'), press('Create account', 'go', account.signUp));
  else if (!name) join.append(make('p', 'Choose a name to get on the leaderboard. Everyone can see it. Your email stays private.'), form('', 'Join'));
  else mine.append(press('Change name', 'bare', () => {
    const f = form(name, 'Save');
    mine.replaceChildren(f, press('Leave the leaderboard', 'bare', () => save('', f)), press('Cancel', 'bare', () => { mine.replaceChildren(); said = ''; me(true, name); }));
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
    if (!say.textContent) {
      await Promise.allSettled([get('all'), get('today')]);
      f.remove(); document.activeElement?.blur(); said = ''; show();
    }
  } catch { say.textContent = navigator.onLine ? 'That didn’t work. Please try again.' : 'You’re offline. Try again when you’re connected.'; }
  go.disabled = false;
}

try { data = JSON.parse(localStorage.getItem(KEY)) || {}; } catch {}
$('stats-tabs').hidden = false; draw();
$('stats-tabs').addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; on = b.dataset.show === 'board'; draw(); if (on) { show(); refresh(); } });
$('board-span').addEventListener('click', e => { const b = e.target.closest('button'); if (!b || b.dataset.span === span) return; span = b.dataset.span; draw(); show(); refresh(); });
$('board-more').addEventListener('click', more);
document.addEventListener('stats-open', () => { draw(); show(); open(); });   // opening the page clears the body's classes
// Someone signed in or out: what is kept marks the last player's own line, so it goes.
document.addEventListener('account-changed', () => {
  data = {}; coming = {}; said = drawn = ''; turns.all++; turns.today++; localStorage.removeItem(KEY);
  $('board-join').replaceChildren(); $('board-me').replaceChildren(); show(); if (!$('stats-top').hidden) refresh(true);
});
// Players with an account have the most to load, so their first list comes once the game has settled.
if (account.who() && !known('all')) (window.requestIdleCallback || setTimeout)(() => refresh());
})();
