const Stats = (() => {
let g, made;
const book = () => {
if (!made) { made = new Map(); for (const [kind, list] of Object.entries(g.questions())) for (const c of list) if (!made.has(key(c))) made.set(key(c), {c, kind}); }
return made;
};
const KINDS = {cities: 'city', skylines: 'sky', sights: 'sight', parks: 'park', capitols: 'hall', airports: 'air', area: 'area', duels: 'duel', find: 'find', mystery: 'mystery', shapes: 'shape', drives: 'drive', roads: 'road', ranks: 'rank', near: 'near', pins: 'pin', caps: 'cap', flags: 'flag', schools: 'school', teams: 'team'};
const roundOf = kind => Object.keys(KINDS).find(k => KINDS[k] === kind) || 'trivia';
const homeOf = mode => mode.startsWith('vs-') ? 'duels' : g.easier(mode) || mode;
const ROUND = 10, SHOWN = 30, ROWS = 8, SPAN = 14;
const $ = id => document.getElementById(id);
const key = c => `${c.q}|${c.a}`;
const REWORDED = {
'Which state is filled in solid?': 'Which state is highlighted?',
'Interstate 495 is the loop around which city?': 'Which city does Interstate 495 circle in Maryland and Virginia?',
'Which state flag shows an anchor?': 'Which state flag shows an anchor and the word Hope?',
'Which city was once called New Amsterdam?': 'Which city did the Dutch call New Amsterdam in the 1600s?',
'Which state is home to Fort Mandan, where Lewis and Clark spent their first winter?': 'Which state is home to Fort Mandan, where Lewis and Clark spent the winter of 1804?',
'Which state is the arsenal that John Brown raided in 1859 in?': 'Which state is the arsenal town that John Brown raided in 1859 now in?',
'Which state had land runs that gave settlers its nickname?': 'Which state got its nickname from settlers who sneaked in before a land run?',
'Which state is sugar cream pie from?': 'Which state is known for sugar cream pie?',
'Which state is she-crab soup from?': 'Which state is known for she-crab soup?',
'Which lake is on the line between California and Nevada?': 'Which deep lake do California and Nevada share?',
'Which state is home to the Okefenokee Swamp?': 'Which state is most of the Okefenokee Swamp in?',
'Which state is home to Chimney Rock?': 'Which state is Chimney Rock, the landmark on the Oregon Trail, in?',
'Which state is home to Roswell?': 'Which state is Roswell, the town known for UFOs, in?'
};
const words = c => REWORDED[c.q] || c.q.replace(/^Name an (?=.+ team$)/, 'Name a ').replace(/ team plays in this city\?$/, ' team is from this city?');
const now = () => Math.round(Date.now() / 1000);
let log = null, saved = null;
const stored = () => { try { return localStorage.getItem('fifty-fast-stats'); } catch { return null; } };
const read = () => { if (waiting.length) keep(); const s = stored(); if (!log || s === null || s !== saved) { log = {v: 1, q: {}, lists: {}, days: {}, long: 0, ...g.load('stats', {})}; saved = s; } return log; };
const write = s => { g.save('stats', s); saved = stored(); };
const many = (n, one) => `${n.toLocaleString('en-US')} ${one}${n === 1 ? '' : 's'}`;
function init(game) {
g = game;
const d = g.load('daily', null);
if (!g.load('stats', null) && d?.done?.length) {
d.done.forEach((r, i) => record(d.set[i], r));
if (d.i >= d.set.length) finished(d.day, d.done.reduce((n, r) => n + r.pts, 0));
}
}
let waiting = [], soon = 0;
function record(...answer) { waiting.push(answer); clearTimeout(soon); soon = setTimeout(keep, 60); }
function keep() { clearTimeout(soon); const all = waiting; waiting = []; if (!all.length) return; const s = read(); for (const [c, r] of all) add(s, c, r); write(s); keepPhotos(all.map(([c]) => c.photo).filter(Boolean)); }
const photos = () => g ? g.load('photos', []) : [], keepPhotos = list => list.length && g.save('photos', [...photos().filter(k => !list.includes(k)), ...new Set(list)].slice(-500));
addEventListener('pagehide', keep); document.addEventListener('visibilitychange', () => { if (document.hidden) keep(); });
function add(s, c, r) {
if (c.list) {
const [n, found, asked, fast] = s.lists[c.q] || [0, 0, 0, 0], all = r.got.length === c.st.length;
s.lists[c.q] = [n + 1, found + r.got.length, asked + c.st.length, all ? Math.min(fast || Infinity, tidy(r.t)) : fast, now()];
for (const id of leftOut(c, r)) { const k = key(g.leftOut(c, id)); s.q[k] = [...(s.q[k] || [0, 0, 0, 0]).slice(0, 4), now(), 1]; }
} else {
const [n, right, time, fast, last, left = 0] = s.q[key(c)] || [0, 0, 0, 0], ok = r.tier !== 'miss';
s.q[key(c)] = [n + 1, right + ok, tidy(time + (ok ? r.t : 0)), ok ? Math.min(fast || Infinity, tidy(r.t)) : fast, now(), !ok ? 1 : left === 1 || left === 2 && !rested(last) ? 2 : 0];
}
}
const LEFT = 5, leftOut = (c, r) => r.got.length * 2 < c.st.length ? [] : c.st.filter(id => !r.got.includes(id)).slice(0, LEFT);
const tidy = t => Math.round(t * 100) / 100;
function finished(day, pts) {
const s = read(); s.days[day] = pts; s.long = Math.max(s.long, g.load('streak', {n: 0}).n); write(s);
}
const topped = day => { const d = read().days, past = Object.keys(d).filter(k => k > 2 && k < day); return day > 2 && past.length > 0 && past.every(k => d[k] < d[day]); };
const rested = last => now() - last > 18 * 3600;
const missed = () => Object.entries(read().q).filter(([k, r]) => (r[5] === 1 || r[5] === 2 && rested(r[4])) && book().has(k)).sort((a, b) => b[1][4] - a[1][4]).map(([k]) => book().get(k).c);
const round = () => { const all = missed(); return all.length > ROUND ? [...all.slice(0, ROUND - 4), ...all.slice(-4)] : all; };
let weakest = [];
const drill = make => make(weakest);
/* ---------- the page ---------- */
const make = (tag, text, cls) => { const e = document.createElement(tag); if (text != null) e.textContent = text; if (cls) e.className = cls; return e; };
const sum = () => ({n: 0, right: 0, time: 0});
const tally = (t, [n, right, time]) => { t.n += n; t.right += right; t.time += time; };
const speed = t => t.right ? `${(t.time / t.right).toFixed(1)} s` : '';
const plain = n => n.toLocaleString('en-US'), percent = t => Math.round(100 * t.right / t.n) + '%';
let states = {}, every = false;
function open() {
if (!g) return;
const s = read(), all = sum(), rounds = {}, lists = sum(); states = {};
for (const [k, r] of Object.entries(s.q)) {
if (!r[0]) continue;
tally(all, r);
const b = book().get(k); if (!b) continue;
tally(rounds[roundOf(b.kind)] ??= sum(), r);
if (b.c.st.length === 1 && !g.sports.includes(b.kind)) tally(states[b.c.st[0]] ??= sum(), r);
}
for (const [, found, asked] of Object.values(s.lists)) { lists.n += asked; lists.right += found; }
const empty = !all.n && !lists.n, days = Object.values(s.days);
g.show('stats'); g.wipe(); document.body.classList.toggle('new', empty);
$('step').textContent = $('score').textContent = '';
for (const [id, t] of Object.entries(states)) g.paint(id, t.right === t.n ? 'got' : t.right > t.n / 2 ? 'fast' : t.right ? 'slow' : 'miss');
$('stats-new').hidden = $('stats-first').hidden = !empty;
$('stats-tiles').hidden = empty; $('stats-rest').hidden = empty;
const bare = !empty && !Object.keys(states).length; $('stats-states').hidden = $('stats-key').hidden = bare; document.body.classList.toggle('mapless', bare);
const streak = Math.max(s.long, g.load('streak', {n: 0}).n);
$('stats-tiles').replaceChildren(...[
[plain(all.n), all.n === 1 ? 'question answered' : 'questions answered'], [all.n ? percent(all) : '–', 'right'],
[speed(all) || '–', 'average right answer'], [plain(streak), streak === 1 ? 'day, longest streak' : 'days, longest streak']
].map(([n, t]) => { const e = make('div'); e.append(make('b', n), make('span', t)); return e; }));
const left = missed();
$('stats-missed').hidden = !left.length; $('stats-look').open = false;
$('stats-left').replaceChildren(make('b', many(left.length, 'missed question')), make('small', left.length === 1 ? 'It leaves this list after right answers on two days.' : 'Each leaves this list after right answers on two days.'));
$('stats-go').textContent = left.length > ROUND ? `Practice ${ROUND}` : 'Practice';
$('stats-qs').replaceChildren(...left.slice(0, SHOWN).map(c => {
const e = make('li'), b = make('b'); b.append(g.answerLink(c, () => { open(); $('stats-look').open = true; })); e.append(b, make('small', words(c))); return e;
}), ...(left.length > SHOWN ? [make('li', `And ${left.length - SHOWN} more`)] : []));
week(s.days);
const best = {};
for (const [mode, n] of Object.entries(g.load('best', {}))) { const k = mode.slice(0, -1); if (n && mode.endsWith('+') && g.title(k)) best[homeOf(k)] = Math.max(best[homeOf(k)] || 0, n); }
if (days.length) best.daily = Math.max(...days);
if (lists.n) rounds.list = lists;
const names = [...new Set([...Object.keys(rounds), ...Object.keys(best)])].sort((a, b) => (b === 'daily') - (a === 'daily') || (rounds[b]?.n || 0) - (rounds[a]?.n || 0));
$('stats-rounds').hidden = !names.length; every = false;
$('stats-rows').replaceChildren(...names.map(k => {
const e = make('tr'), name = make('th', k === 'daily' ? 'Daily game' : k === 'duels' ? GROUPS.duels[0] : CARDS[k]?.[0] || g.title(k)); name.scope = 'row';
if (rounds[k]) { const bar = make('i'); bar.style.setProperty('--far', rounds[k].right / rounds[k].n); name.append(bar); }
name.insertAdjacentHTML('afterbegin', symbol({daily: 'stats', duels: 'vs-mix'}[k] || k));
e.append(name, make('td', rounds[k] ? percent(rounds[k]) : '–'), make('td', best[k] ? plain(best[k]) : '–')); return e;
}));
fold();
const rank = Object.entries(states).filter(([, t]) => t.n > 1).sort(([, a], [, b]) => (b.right + 1) / (b.n + 2) - (a.right + 1) / (a.n + 2) || (a.time / a.right || 0) - (b.time / b.right || 0)).map(([id]) => id);
const strong = rank.filter(id => states[id].right > states[id].n / 2).slice(0, 3); weakest = rank.filter(id => states[id].right < states[id].n && !strong.includes(id)).slice(-5).reverse();
const weak = weakest.slice(0, 3);
const line = (label, ids) => { const e = make('span'); e.append(make('small', label), ...ids.map(id => {
const row = make('span'), img = make('img'), bar = make('i'); img.src = g.flagUrl(id); img.alt = ''; img.onerror = () => { img.style.visibility = 'hidden'; }; bar.style.setProperty('--far', states[id].right / states[id].n);
row.append(img, make('b', g.name(id)), make('small', `${states[id].right}/${states[id].n}`), bar); return row;
})); return e; };
$('stats-say').replaceChildren(...[strong.length && line('Strongest', strong), weak.length && line('Weakest', weak)].filter(Boolean));
$('stats-ranks').hidden = !strong.length && !weak.length; $('stats-weak').hidden = weakest.length < 3;
$('stats-tap').textContent = empty ? 'The states fill in as you get them right. Tap one to see its card.' : 'Tap a state for your record there.';
document.dispatchEvent(new Event('stats-open'));
}
function week(days) {
const end = START.today(), from = Math.max(1, end - SPAN + 1), list = Array.from({length: end - from + 1}, (_, i) => from + i), played = list.filter(d => d in days);
const date = d => { const t = new Date(); t.setDate(t.getDate() - end + d); return t.toLocaleDateString('en-US', {month: 'short', day: 'numeric'}); };
const say = `${played.length} played in ${list.length} days, ${plain(Math.round(played.reduce((n, d) => n + days[d], 0) / played.length))} points on average`;
$('stats-days').hidden = played.length < 2; if (played.length < 2) return;
$('stats-day').textContent = say; $('stats-ends').firstChild.textContent = date(from);
$('stats-bars').setAttribute('aria-label', `${say}. ${played.map(d => `${date(d)}: ${plain(days[d])}`).join(', ')}`);
$('stats-bars').replaceChildren(...list.map(d => {
const e = make('span'), bar = make('i'), on = d in days;
if (on) bar.style.height = `${Math.max(4, days[d] / 100)}%`; else bar.className = 'none';
e.onpointerenter = e.onclick = () => { $('stats-day').textContent = `${d === end ? 'Today' : date(d)}: ${on ? `${plain(days[d])} points` : d === end ? 'not played yet' : 'not played'}`; };
e.append(bar); return e;
}));
$('stats-bars').onpointerleave = e => { if (e.pointerType === 'mouse') $('stats-day').textContent = say; };
}
function fold() {
const rows = [...$('stats-rows').children], extra = rows.length > ROWS + 1;
rows.forEach((e, i) => { e.hidden = extra && !every && i >= ROWS; });
$('stats-more').hidden = !extra; $('stats-more').textContent = every ? 'Show fewer' : `Show all ${rows.length} modes`; $('stats-more').setAttribute('aria-expanded', every);
}
$('stats-more').addEventListener('click', () => { every = !every; fold(); });
$('stats-first').addEventListener('click', () => g.start('daily'));
$('stats-empty').insertAdjacentHTML('afterbegin', symbol('stats'));
$('stats-open').addEventListener('click', open);
$('stats-go').addEventListener('click', () => g.start('missed'));
$('stats-weak').addEventListener('click', () => g.start('weak'));
$('land').addEventListener('click', e => {
const id = document.body.classList.contains('stats') && g.stateAt(e.target); if (!id) return;
const t = states[id];
const more = make('button', 'See its card', 'bare'); more.type = 'button';
more.addEventListener('click', () => { const y = scrollY; g.stateCard(id, () => { open(); scrollTo(0, y); }); });
$('stats-tap').textContent = t ? `${g.name(id)}: ${t.right} of ${t.n} right${t.right ? `, ${speed(t)} on average` : ''}` : `${g.name(id)}: not asked yet`; $('stats-tap').append(more);
});
const renew = () => { made = null; };
return {words, init, renew, history: () => g ? read() : {}, photos: () => { if (waiting.length) keep(); return photos(); }, prepare: book, open, record, finished, topped, leftOut, missed, round, drill};
})();
