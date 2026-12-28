// Your stats, and the practice round made of questions you missed.
// game.js calls Stats.init once, then Stats.record after every answer.
//
// Saved in the browser as fifty-fast-stats:
//   {v: 1,
//    q: {"question|answer": [times asked, times right, seconds spent on right answers, fastest, last asked, still missed]},
//    lists: {"Name the ...": [times played, states found, states asked for, fastest full list, last played]},
//    days: {daily game number: points}, long: longest streak}
// Every row is keyed by what it is about and carries the time it last changed, so two devices can be merged. progress.js does that, and a change to these shapes needs one there too.
// Best scores and the streak stay where game.js has always kept them (fifty-fast-best, fifty-fast-streak).
const Stats = (() => {
let g, book;   // g: what game.js shares; book: every question that can be asked, by key
const TOPICS = {map: 'States by shape', find: 'Finding states', shape: 'State outlines', mystery: 'Mystery states', nick: 'Nicknames', cap: 'Capitals', land: 'Landmarks', city: 'Cities', sky: 'Skylines', sight: 'State photos', fact: 'Trivia', edge: 'Neighbors', school: 'College mascots', team: 'Pro teams', flag: 'State flags', past: 'History', food: 'Food and brands', big: 'Biggest cities', air: 'Airports', duel: 'This or that', drive: 'Driving distances', road: 'Interstates', rank: 'Cities by size'};
const ROUND = 10, SHOWN = 30;
const $ = id => document.getElementById(id);
const key = c => `${c.q}|${c.a}`;
// Questions shown in other words than the ones they are kept under. Players' history, saved games and challenge links know a question
// by its first wording, so to reword one, leave it as it is and add a line here.
const REWORDED = {'Which state is filled in solid?': 'Which state is highlighted?'};
const words = c => REWORDED[c.q] || c.q;
const now = () => Math.round(Date.now() / 1000);
const read = () => ({v: 1, q: {}, lists: {}, days: {}, long: 0, ...g.load('stats', {})});
const many = (n, one) => `${n.toLocaleString('en-US')} ${one}${n === 1 ? '' : 's'}`;

function init(game) {
  g = game; book = new Map();
  for (const [kind, list] of Object.entries(g.questions())) for (const c of list) if (!book.has(key(c))) book.set(key(c), {c, kind});
  // First visit since stats arrived: count what is already answered in the saved daily game.
  const d = g.load('daily', null);
  if (!g.load('stats', null) && d?.done?.length) {
    d.done.forEach((r, i) => record(d.set[i], r));
    if (d.i >= d.set.length) finished(d.day, d.done.reduce((n, r) => n + r.pts, 0));
  }
}

function record(c, r) {
  const s = read();
  if (c.list) {
    const [n, found, asked, fast] = s.lists[c.q] || [0, 0, 0, 0], all = r.got.length === c.st.length;
    s.lists[c.q] = [n + 1, found + r.got.length, asked + c.st.length, all ? Math.min(fast || Infinity, tidy(r.t)) : fast, now()];
  } else {
    const [n, right, time, fast] = s.q[key(c)] || [0, 0, 0, 0], ok = r.tier !== 'miss';
    s.q[key(c)] = [n + 1, right + ok, tidy(time + (ok ? r.t : 0)), ok ? Math.min(fast || Infinity, tidy(r.t)) : fast, now(), ok ? 0 : 1];
  }
  g.save('stats', s);
}
const tidy = t => Math.round(t * 100) / 100;

// A daily game is done. Safe to call again when the result is reopened.
function finished(day, pts) {
  const s = read(); s.days[day] = pts; s.long = Math.max(s.long, g.load('streak', {n: 0}).n); g.save('stats', s);
}

// Questions whose latest answer was wrong, newest first. One that has since left the game is dropped.
const missed = () => Object.entries(read().q).filter(([k, r]) => r[5] && book.has(k)).sort((a, b) => b[1][4] - a[1][4]).map(([k]) => book.get(k).c);
const round = () => missed().slice(0, ROUND);

/* ---------- the page ---------- */
const make = (tag, text, cls) => { const e = document.createElement(tag); if (text != null) e.textContent = text; if (cls) e.className = cls; return e; };
const sum = () => ({n: 0, right: 0, time: 0});
const tally = (t, [n, right, time]) => { t.n += n; t.right += right; t.time += time; };
const speed = t => t.right ? `${(t.time / t.right).toFixed(1)} s` : '';
let states = {};

function open() {
  const s = read(), all = sum(), topics = {}, lists = sum(); states = {}; let fastest = 0;
  for (const [k, r] of Object.entries(s.q)) {
    tally(all, r); if (r[3] && (!fastest || r[3] < fastest)) fastest = r[3];
    const b = book.get(k); if (!b) continue;
    tally(topics[b.kind] ??= sum(), r);
    // Knowing a team says little about knowing its state, so sports are left off the map.
    if (b.c.st.length === 1 && !g.sports.includes(b.kind)) tally(states[b.c.st[0]] ??= sum(), r);
  }
  for (const [, found, asked] of Object.values(s.lists)) { lists.n += asked; lists.right += found; }

  g.show('stats'); g.wipe();
  $('back').textContent = 'Home'; $('step').textContent = $('score').textContent = '';
  for (const [id, t] of Object.entries(states)) g.paint(id, t.right === t.n ? 'got' : t.right > t.n / 2 ? 'fast' : t.right ? 'slow' : 'miss');

  const days = Object.values(s.days), streak = Math.max(s.long, g.load('streak', {n: 0}).n), empty = !all.n && !lists.n;
  $('stats-tiles').replaceChildren(...[
    [all.n.toLocaleString('en-US'), all.n === 1 ? 'question answered' : 'questions answered'], [all.n ? Math.round(100 * all.right / all.n) + '%' : '', 'right'],
    [speed(all), 'average right answer'], [fastest ? fastest.toFixed(1) + ' s' : '', 'fastest answer'],
    [streak || '', streak === 1 ? 'day, longest streak' : 'days, longest streak'], [days.length || '', days.length === 1 ? 'daily game finished' : 'daily games finished']
  ].filter(t => t[0] !== '').map(([n, t]) => { const e = make('div'); e.append(make('b', n), make('span', t)); return e; }));
  $('stats-tiles').hidden = empty;

  // Two answers at least, so one lucky guess doesn't put a state on top.
  const rank = Object.entries(states).filter(([, t]) => t.n > 1).sort(([, a], [, b]) => (b.right + 1) / (b.n + 2) - (a.right + 1) / (a.n + 2) || a.time / a.right - b.time / b.right).map(([id]) => id);
  const strong = rank.filter(id => states[id].right > states[id].n / 2).slice(0, 3), weak = rank.filter(id => states[id].right < states[id].n && !strong.includes(id)).slice(-3).reverse();
  const names = ids => ids.map(id => g.name(id)).join(', ');
  $('stats-say').textContent = empty ? 'Nothing here yet. Play a round and your results show up on this page.'
    : [strong.length && `Strongest states: ${names(strong)}.`, weak.length && `Weakest: ${names(weak)}.`].filter(Boolean).join(' ') || 'Answer a few more questions to see your strongest and weakest states.';
  $('stats-tap').textContent = 'Tap a state for your record there.'; $('stats-tap').hidden = $('stats-key').hidden = empty;

  const left = missed();
  $('stats-missed').hidden = empty;
  $('stats-left').textContent = left.length ? `${many(left.length, 'question')} to retry. One leaves this list once you get it right.` : 'None right now. Questions you miss are kept here until you get them right.';
  $('stats-go').hidden = $('stats-look').hidden = !left.length; $('stats-look').open = false;
  $('stats-go').textContent = left.length > ROUND ? `Practice ${ROUND} of them` : left.length === 1 ? 'Practice it' : 'Practice them';
  $('stats-qs').replaceChildren(...left.slice(0, SHOWN).map(c => {
    // The map question reads the same for every state, so only its answer tells them apart.
    const e = make('li'); e.append(make('b', c.a), make('small', words(c))); return e;
  }), ...(left.length > SHOWN ? [make('li', `And ${left.length - SHOWN} more`)] : []));

  const rows = Object.entries(topics).map(([k, t]) => [TOPICS[k] || g.title(k), t]).sort(([, a], [, b]) => b.right / b.n - a.right / a.n || b.n - a.n);
  if (lists.n) rows.push(['States named in lists', lists]);
  $('stats-topics').hidden = !rows.length;
  $('stats-bars').replaceChildren(...rows.map(([name, t]) => {
    const e = make('li'), bar = make('i', null, 'bar'), fill = make('i'); fill.style.width = 100 * t.right / t.n + '%'; bar.append(fill);
    const top = make('span'); top.append(make('b', name), make('small', `${t.right} of ${t.n}${t.time ? `, ${speed(t)}` : ''}`)); e.append(top, bar); return e;
  }));

  const best = Object.entries(g.load('best', {})).filter(([k, n]) => n && g.title(k)).map(([k, n]) => [g.title(k), n]);
  if (days.length) best.unshift(['Daily game', Math.max(...days)]);
  $('stats-best').hidden = !best.length;
  $('stats-scores').replaceChildren(...best.flatMap(([t, n]) => [make('dt', t), make('dd', n.toLocaleString('en-US'))]));
  document.dispatchEvent(new Event('stats-open'));
}

$('stats-open').addEventListener('click', open);
$('stats-go').addEventListener('click', () => g.start('missed'));
$('land').addEventListener('click', e => {
  const id = document.body.classList.contains('stats') && g.stateAt(e.target); if (!id) return;
  const t = states[id];
  $('stats-tap').textContent = t ? `${g.name(id)}: ${t.right} of ${t.n} right${t.right ? `, ${speed(t)} on average` : ''}` : `${g.name(id)}: not asked yet`;
});
return {words, init, open, record, finished, missed, round};
})();
