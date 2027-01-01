// Counts how much the website is played, so it is clear which parts people like and where they stop. Nothing here is about a person: what is
// sent is only "one more of this today", with no account, device name or address, and the server keeps one number a day for each name
// (backend/counts.sql). What needs a memory, such as whether someone has been here before, this device works out by itself.
//
// The names, all per day:
//   age/0 to age/60   devices that came, by how many days ago they first did: age/0 are new. age/old: played before counting began
//   week, month       devices that came for the first time this week (from Monday) or this month
//   played            devices that started a daily game or a round        open/learn, open/places, open/stats   devices that opened the page
//   daily/1 to /8     daily games that got to that question, so where the numbers fall is where people stop. daily/end: finished
//   practice/1 to /30 the same for all other rounds together              start/cities, end/cities   rounds of a mode begun, and finished
//   app-store         taps on the App Store badge
//
// A new name has to fit the pattern in tally() too. Counts wait on the device and go in one small request when the page is left.
// The iPhone app sends nothing: its App Store privacy answers would have to say so first.
(() => {
const config = window.KnowMy50Cloud, KEY = 'fifty-fast-counted';
if (!config || window.FiftyFastApp || location.hostname !== 'bianlee.github.io' || navigator.webdriver || navigator.globalPrivacyControl || navigator.doNotTrack === '1' || /\bClaude\//.test(navigator.userAgent)) return;   // the last is Claude's own browser, testing the game

// {first: the day of the first visit, last: of the latest, seen: what was counted once today, daily: [game, question], wait: {day: {name: number}}}
const read = () => { try { return JSON.parse(localStorage.getItem(KEY)) || {wait: {}}; } catch { return {wait: {}}; } };
const write = c => { try { localStorage.setItem(KEY, JSON.stringify(c)); return true; } catch { return false; } };   // where nothing can be saved, nothing is counted
const today = () => new Intl.DateTimeFormat('en-CA', {timeZone: 'America/New_York', year: 'numeric', month: '2-digit', day: '2-digit'}).format();   // 2027-01-01
const days = day => Date.parse(day) / 864e5, week = day => Math.floor((days(day) + 3) / 7);   // January 1, 1970 was a Thursday
const add = (c, name) => { const d = c.wait[today()] ??= {}; d[name] = (d[name] || 0) + 1; document.dispatchEvent(new CustomEvent('counted', {detail: name})); };   // visits.js hears it
const once = (c, name) => { if (!c.seen.includes(name)) { c.seen.push(name); add(c, name); } };

// Counts this device, once a day.
function here() {
  const c = read(), day = today();
  if (c.last !== day) {
    if (!c.last) c.first = localStorage.getItem('fifty-fast-stats') ? 'old' : day;
    add(c, 'age/' + (c.first === 'old' ? 'old' : Math.max(0, Math.min(60, days(day) - days(c.first)))));
    if (!c.last || week(c.last) !== week(day)) add(c, 'week');
    if (c.last?.slice(0, 7) !== day.slice(0, 7)) add(c, 'month');
    c.last = day; c.seen = [];
  }
  return c;
}
const count = job => { try { const c = here(); job(c); write(c); } catch {} };

// game.js calls this with the round at each question, and once more when it is over.
let round = null, at = 0, over = false, asked = window.ASKED;   // asked: the round that began before this file was here, as one's own address can open
window.COUNT = (G, end) => count(c => {
  const daily = G.mode === 'daily';
  if (round !== G) {
    round = G; over = false; at = daily && c.daily?.[0] === G.day ? c.daily[1] : 0;   // a daily game goes on after the page was closed
    if (!daily) add(c, 'start/' + G.mode);
    if (!end) once(c, 'played');
  }
  const kind = daily ? 'daily/' : 'practice/', n = Math.min(daily ? 9 : 30, end ? G.set.length : G.i + 1);
  if (at > 90) return;   // this daily game is finished and counted
  while (at < n) add(c, kind + ++at);
  if (end && !over) { over = true; add(c, daily ? 'daily/end' : 'end/' + G.mode); if (daily) at = 99; }
  if (daily) c.daily = [G.day, at];
});

let sent = 0;
function send(leaving) {
  const c = read(), from = days(today()) - 7;
  for (const day of Object.keys(c.wait).sort()) if (days(day) < from || JSON.stringify(c.wait).length > 4000) delete c.wait[day];   // the server takes no more
  const wait = c.wait, body = JSON.stringify(wait);
  if (body === '{}' || navigator.onLine === false) return;
  // Someone who only looks at another tab is likely to be back, so within ten minutes what is new waits, except for the daily game.
  if (!leaving && Date.now() - sent < 6e5 && !body.includes('"daily/')) return;
  c.wait = {}; if (!write(c)) return;
  sent = Date.now();
  // Plain text and the key in the address: then the browser needn't ask the server first, which it can't while the page closes.
  fetch(`${config.url}/rest/v1/rpc/tally?apikey=${config.key}`, {method: 'POST', body, keepalive: true, credentials: 'omit'}).catch(() => {
    sent = 0; const c = read(); for (const day in wait) for (const k in wait[day]) { const d = c.wait[day] ??= {}; d[k] = (d[k] || 0) + wait[day][k]; } write(c);
  });
}

const visit = () => { if (!document.hidden) count(() => {}); };
visit(); document.addEventListener('visibilitychange', () => document.hidden ? send() : visit()); addEventListener('pagehide', () => send(true));
const opened = () => { const page = ['learn', 'places', 'stats'].find(p => document.body.classList.contains(p)); if (page) count(c => once(c, 'open/' + page)); };
opened(); if (asked) COUNT(asked); new MutationObserver(opened).observe(document.body, {attributeFilter: ['class']});
document.getElementById('app-store')?.addEventListener('click', () => count(c => add(c, 'app-store')));
})();
