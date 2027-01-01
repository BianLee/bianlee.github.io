// The leaderboard, the second half of the Stats page. account.js fetches it, and backend/leaderboard.sql decides what others can see.
// Without accounts the page has only the player's own stats.
//
// The trip to the server takes most of a second at worst, so nobody waits for it: the last leaderboard is kept in the browser as
// fifty-fast-board and shown until a new one arrives, and opening Stats fetches one before it is asked for if that is old. Most players
// open Stats for their own numbers, so it asks no more than that:
//   {who: the account that saw it, all: {at: when, rows}, today: {at, rows, day}}
(() => {
const account = window.KnowMy50Account; if (!account) return;
const $ = id => document.getElementById(id), PAGE = 100;
const make = (tag, text, cls) => { const e = document.createElement(tag); if (text != null) e.textContent = text; if (cls) e.className = cls; return e; };
const press = (text, cls, f) => { const b = make('button', text, cls); b.type = 'button'; b.addEventListener('click', f); return b; };
const plain = n => n.toLocaleString('en-US');
const KEY = 'fifty-fast-board', FRESH = 5 * 60e3, HOUR = 60 * 60e3;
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
// Brings both lists up to date, unless that was done lately (age: how lately is good enough) or is on its way.
function refresh(age = FRESH, lists = ['all', 'today']) {
  for (const k of lists) {
    if (age && (coming[k] || Date.now() - known(k)?.at < age)) continue;
    const job = coming[k] = get(k).then(() => show(), () => { if (k === span && coming[k] === job) show(true); }).finally(() => { if (coming[k] === job) coming[k] = null; });
  }
}
// Opening Stats: a daily game that was just played is saved first, and then the list has it.
const look = () => on ? refresh() : refresh(HOUR, ['all']);
const open = () => { if (account.behind()) account.sync().finally(look); else look(); };

/* ---------- on screen ---------- */
function draw() {
  document.body.classList.toggle('board', on);
  for (const b of $('stats-tabs').children) b.setAttribute('aria-pressed', (b.dataset.show === 'board') === on);
  for (const b of $('board-span').children) b.setAttribute('aria-pressed', b.dataset.span === span);
}
let drawn = '';   // what the list shows, so the same one isn't drawn again
function show(failed) {
  const d = known(span), rows = d?.rows || [], text = JSON.stringify([span, rows, hidden]);
  if (text !== drawn) {
    drawn = text;
    const table = $('stats-board').querySelector('table'); table.hidden = !rows.length; table.classList.toggle('day', span === 'today');   // one day is one game, so that column goes
    $('board-rows').replaceChildren(...rows.filter(r => !hides(r)).map(r => {
      const e = make('tr', null, r.you ? 'you' : ''), name = make('th'); name.scope = 'row';
      if (!r.tag) name.append(r.name); else name.append(press(r.you ? r.name + ' (you)' : r.name, 'bare', () => r.you ? window.Profile.mine() : about(r)));
      e.append(make('td', plain(r.place)), name, make('td', plain(r.games)), make('td', plain(r.points))); return e;
    }));
  }
  const gone = rows.filter(hides).length;
  $('board-hint').hidden = !rows.some(r => r.tag && !r.you && !hides(r)); $('board-back').hidden = !gone;
  $('board-back').textContent = `Show ${gone === 1 ? 'the player' : `${gone} players`} you hid`;
  $('board-say').textContent = failed ? !navigator.onLine ? `You’re offline. ${d ? 'This may be out of date.' : 'The leaderboard needs a connection.'}` : d ? 'The latest scores didn’t load. This may be out of date.' : 'The leaderboard didn’t load. Please try again later.'
    : !d ? 'Loading…' : rows.length ? '' : span === 'today' ? 'Nobody on the leaderboard has played today’s game yet.' : 'Nobody is on the leaderboard yet.';
  $('board-more').hidden = !d || rows.filter(r => r.line > (d.skip || 0)).filter(r => r.line <= (d.skip || 0) + PAGE).length < PAGE;
  // Everyone with a name is on the all time list, so it also says what the player's name is.
  const all = known('all'), mine = all?.rows.find(r => r.you); if (all) me(!!account.who(), mine?.name || '', mine?.masked);
}
async function more() {
  const b = $('board-more'), k = span, d = known(k); if (!d || b.disabled) return;
  b.disabled = true;
  try { await get(k, (d.skip || 0) + PAGE); show(); } catch { show(true); }
  b.disabled = false;
}
// How to get on it, above the list, or the name the player has there, below it.
let said = '';   // who the lines below were written for
function me(signed, name, masked) {
  const join = $('board-join'), mine = $('board-me');
  if (join.contains(document.activeElement) || mine.querySelector('form')) return;   // the player is typing a name
  if (said === (said = JSON.stringify([signed, name, masked]))) return;
  join.replaceChildren(); mine.replaceChildren();
  if (!signed) join.append(make('p', 'Make an account to get on the leaderboard.'), press('Create account', 'go', account.signUp));
  else if (!name) join.append(make('p', 'Choose a name to get on the leaderboard. Everyone can see it. Your email stays private.'), form('', 'Join'));
  else mine.append(masked ? make('p', 'Players reported your name, so others see “Name hidden” instead. You can choose another.') : '', press('Change name', 'bare', () => {
    const f = form(name, 'Save');
    mine.replaceChildren(f, press('Leave the leaderboard', 'bare', () => save('', f)), press('Cancel', 'bare', () => { mine.replaceChildren(); said = ''; me(true, name, masked); }));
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
// The box for another player: their profile, if they have made it visible, and ways to report the name or hide the player. Who is hidden is saved in the browser as
// fifty-fast-hidden: {tag: [hidden (1) or shown again (0), changed, in seconds]}, and in the account with the rest of the progress.
// A tag stays the same when the player changes their name.
const HIDDEN = 'fifty-fast-hidden';
let hidden = {};
function recall() {
  try { hidden = JSON.parse(localStorage.getItem(HIDDEN)) || {}; } catch {}
  for (const tag in hidden) if (!Array.isArray(hidden[tag])) hidden[tag] = [1, 1];   // a name, as it was saved until 2026-12-29
}
const hides = r => hidden[r.tag]?.[0] && !r.you;
function hide(tags, yes) {
  recall(); for (const tag of tags) hidden[tag] = [yes, Math.round(Date.now() / 1000)];
  store(); show(); account.soon();
}
const store = () => { try { localStorage.setItem(HIDDEN, JSON.stringify(hidden)); } catch {} };
const box = make('dialog'); box.id = 'board-box'; box.setAttribute('aria-labelledby', 'board-who'); document.body.append(box);
const x = START.closer(box); box.addEventListener('click', e => { if (e.target === box) box.close(); });
// got: their profile when it is here already, as from a link.
function about(r, got = window.Profile.get(r.tag)) {
  const inner = make('div'), title = make('h3', r.name), spot = make('div', 'Loading…'), foot = make('div', null, 'foot'), say = make('p', r.masked ? 'Players reported this name, so nobody can see it.' : 'Report a name that is rude, hateful or pretends to be someone else.');
  title.id = 'board-who'; say.setAttribute('role', 'status'); say.classList.add('small'); spot.setAttribute('role', 'status');
  const off = press('Hide this player', 'bare', () => { box.close(); hide([r.tag], 1); });
  const go = r.masked ? '' : !account.who() ? press('Sign in to report', 'bare', () => { box.close(); account.signIn(); }) : press('Report this name', 'bare', async () => {
    go.disabled = true;
    try {
      const said = await account.report(r.tag, r.name);
      say.textContent = said === 'ok' ? 'Thanks for telling us. If other players report this name too, it’s hidden for everyone.' : said === 'changed' ? 'This player has changed or removed that name.' : said === 'limit' ? 'That’s a lot of reports for one day. Try again tomorrow.' : 'That didn’t work. Please try again.';
      if (said === 'ok') go.remove();
    } catch { say.textContent = navigator.onLine ? 'That didn’t work. Please try again.' : 'You’re offline. Try again when you’re connected.'; }
    go.disabled = false;
  });
  foot.append(go, off); inner.append(title, spot, ...(r.you ? [] : [say, foot])); box.replaceChildren(inner, x); box.showModal();
  got.then(d => { if (!spot.isConnected) return; d ? spot.replaceWith(window.Profile.show(d)) : spot.textContent = 'This player’s profile isn’t visible.'; },
    () => { spot.textContent = navigator.onLine ? 'The profile didn’t load. Please try again later.' : 'You’re offline, so the profile didn’t load.'; });
}
// A profile needs a name, so leaving the leaderboard turns it off. Choosing a name again later doesn't bring it back by itself.
async function rename(name) {
  const wrong = await account.rename(name); if (wrong) return wrong;
  if (!name) window.Profile.off();
  await Promise.allSettled([get('all'), get('today')]); return '';
}
async function save(name, f) {
  const go = f.querySelector('button'), say = f.querySelector('p'); if (go.disabled) return;
  go.disabled = true; say.textContent = '';
  try {
    say.textContent = await rename(name);
    if (!say.textContent) {
      f.remove(); document.activeElement?.blur(); said = ''; show();
    }
  } catch { say.textContent = navigator.onLine ? 'That didn’t work. Please try again.' : 'You’re offline. Try again when you’re connected.'; }
  go.disabled = false;
}

try { data = JSON.parse(localStorage.getItem(KEY)) || {}; } catch {}
recall(); if (Object.keys(hidden).length) store();
$('stats-tabs').hidden = false; draw();
$('stats-tabs').addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; on = b.dataset.show === 'board'; draw(); if (on) { show(); refresh(); } });
$('board-span').addEventListener('click', e => { const b = e.target.closest('button'); if (!b || b.dataset.span === span) return; span = b.dataset.span; draw(); show(); refresh(); });
$('board-more').addEventListener('click', more);
$('board-back').addEventListener('click', () => hide(Object.keys(hidden).filter(tag => hidden[tag][0]), 0));
document.addEventListener('stats-open', () => { draw(); show(); open(); });   // opening the page clears the body's classes
document.addEventListener('progress-changed', () => { recall(); show(); });   // hidden or shown again on another device
document.addEventListener('game-saved', () => { for (const k of ['all', 'today']) if (data[k]) data[k].at = 0; keep(); if (!$('stats-top').hidden) look(); });
// Someone signed in or out: what is kept marks the last player's own line, so it goes.
document.addEventListener('account-changed', () => {
  data = {}; coming = {}; said = drawn = ''; turns.all++; turns.today++; localStorage.removeItem(KEY);
  $('board-join').replaceChildren(); $('board-me').replaceChildren(); show(); if (!$('stats-top').hidden) refresh(0);
});
// For profile.js: the player's own line, or undefined without a name, a new name, and the box for another player.
window.KnowMy50Board = {about, async rename(name) { const wrong = await rename(name); if (!wrong) { said = ''; show(); } return wrong; },
  async mine() { if (!known('all')) { await get('all'); show(); } return known('all')?.rows.find(r => r.you); }};
// Players with an account have the most to load, so their first list comes once the game has settled.
if (account.who() && !known('all')) (window.requestIdleCallback || setTimeout)(() => refresh(FRESH, ['all']));
})();
