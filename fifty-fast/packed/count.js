(() => {
const config = window.KnowMy50Cloud, KEY = 'fifty-fast-counted';
if (!config || window.FiftyFastApp || location.hostname !== 'bianlee.github.io' || navigator.webdriver || navigator.globalPrivacyControl || navigator.doNotTrack === '1' || /\bClaude\//.test(navigator.userAgent)) return;
const read = () => { try { return JSON.parse(localStorage.getItem(KEY)) || {wait: {}}; } catch { return {wait: {}}; } };
const write = c => { try { localStorage.setItem(KEY, JSON.stringify(c)); return true; } catch { return false; } };
const today = () => new Intl.DateTimeFormat('en-CA', {timeZone: 'America/New_York', year: 'numeric', month: '2-digit', day: '2-digit'}).format();
const days = day => Date.parse(day) / 864e5, week = day => Math.floor((days(day) + 3) / 7);
const add = (c, name) => { const d = c.wait[today()] ??= {}; d[name] = (d[name] || 0) + 1; document.dispatchEvent(new CustomEvent('counted', {detail: name})); };
const once = (c, name) => { if (!c.seen.includes(name)) { c.seen.push(name); add(c, name); } };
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
let round = null, at = 0, over = false, asked = window.ASKED;
window.COUNT = (G, end) => count(c => {
const daily = G.mode === 'daily';
if (round !== G) {
round = G; over = false; at = daily && c.daily?.[0] === G.day ? c.daily[1] : 0;
if (!daily) add(c, 'start/' + G.mode);
if (!end) once(c, 'played');
}
const kind = daily ? 'daily/' : 'practice/', n = Math.min(daily ? 9 : 30, end ? G.set.length : G.i + 1);
if (at > 90) return;
while (at < n) add(c, kind + ++at);
if (end && !over) { over = true; add(c, daily ? 'daily/end' : 'end/' + G.mode); if (daily) at = 99; }
if (daily) c.daily = [G.day, at];
});
let sent = 0;
function send(leaving) {
const c = read(), from = days(today()) - 7;
for (const day of Object.keys(c.wait).sort()) if (days(day) < from || JSON.stringify(c.wait).length > 4000) delete c.wait[day];
const wait = c.wait, body = JSON.stringify(wait);
if (body === '{}' || navigator.onLine === false) return;
if (!leaving && Date.now() - sent < 6e5 && !body.includes('"daily/')) return;
c.wait = {}; if (!write(c)) return;
sent = Date.now();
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
