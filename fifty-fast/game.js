{
const $ = id => document.getElementById(id);
const S = Object.fromEntries(STATES.map(s => [s.id, s]));
const FIFTY = STATES.filter(s => s.id !== 'DC');
const QUICK_SECS = 15, LIST_SECS = 45, ALL_SECS = 180;
const EPOCH = Date.UTC(2026, 11, 27) / 864e5;   // daily game number 1

/* ---------- questions ---------- */
const flat = (obj, ask) => Object.entries(obj).flatMap(([id, v]) => [v].flat().map(x => ({q: ask(x), a: S[id].n, st: [id]})));
const forms = (name, also) => [name, ...(also ? also.split(',') : [])].flatMap(n => [n, n.replace(/ies$/, 'y').replace(/s$/, '')]);
const mascot = ([st, school, a, also]) => ({q: `What is the mascot of ${school}?`, a: a.replace('/', ' or '), st: [st], lit: 1, also: a.split('/').flatMap(n => forms(n, also))});
const BANK = {
  map: FIFTY.map(s => ({q: 'Which state is filled in solid?', a: s.n, st: [s.id], lit: 1})),
  nick: flat(NICKNAMES, x => `Which state is ${x}?`),
  cap: Object.entries(CAPITALS).flatMap(([id, c]) => {
    const back = {q: `${c} is the capital of which state?`, a: S[id].n, st: [id]};
    const there = {q: `What is the capital of ${S[id].n}?`, a: c, st: [id]};
    return id === 'OK' || id === 'IN' ? [there] : [there, back];   // the reverse gives these two away
  }),
  land: flat(LANDMARKS, x => `Which state is home to ${x}?`),
  city: flat(CITIES, x => `Which state is ${x} in?`),
  fact: FACTS.map(([q, a, st, also]) => ({q, a, st: st ? st.split(' ') : [], also})),
  edge: FIFTY.filter(s => {
    const n = s.nb.filter(x => x !== 'DC');
    return n.length > 1 && n.length < 5 && STATES.filter(o => n.every(x => o.nb.includes(x))).length === 1;
  }).map(s => {
    const n = s.nb.filter(x => x !== 'DC').map(x => S[x].n);
    return {q: `Which state borders ${n.slice(0, -1).join(', ')} and ${n.at(-1)}?`, a: s.n, st: [s.id]};
  }),
  // forms() adds the singular, so Rebel counts for Rebels.
  school: SCHOOLS.map(mascot),
  team: Object.entries(TEAMS).flatMap(([league, rows]) => rows.map(([st, place, names, also]) => {
    const two = names.includes('/');
    return {q: two ? `Name ${'AEIOFHLMNRSX'.includes(league[0]) ? 'an' : 'a'} ${place} ${league} team` : `What is the ${place} ${league} team called?`,
      a: names.replace('/', ' or '), st: [st], lit: 1, also: names.split('/').flatMap(n => forms(n, also))};
  }))
};
// Every college. Quick questions, the daily game and the College mascots round stick to the major ones in BANK.school.
const COLLEGES = [...BANK.school, ...MORE_SCHOOLS.map(mascot)];
const KINDS = Object.keys(BANK), SPORTS = ['school', 'team'], PLACES = KINDS.filter(k => !SPORTS.includes(k));

const rng = seed => () => { seed = seed + 0x6D2B79F5 | 0; let t = Math.imul(seed ^ seed >>> 15, 1 | seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
const shuffle = (list, rand) => { const a = [...list]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(rand() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const today = () => { const d = new Date(); return Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) / 864e5 - EPOCH + 1; };
const listQ = ([p, st]) => { const ids = st.split(' '); return {list: 1, q: `Name the ${ids.length} ${p}`, st: ids, secs: LIST_SECS}; };

function dailySet(day) {
  const used = new Set(), n = Math.max(0, day - 1);
  // Five kinds of place question, taking turns, plus one school and one pro team.
  const kinds = [...PLACES.filter((k, i) => ![(2 * n) % 7, (2 * n + 1) % 7].includes(i)), ...SPORTS];
  const picks = kinds.map(k => {
    const deck = shuffle(BANK[k], rng(1776 + KINDS.indexOf(k)));
    let j = n; while (used.has(deck[j % deck.length].a) || used.has(deck[j % deck.length].st[0])) j++;
    const c = deck[j % deck.length]; used.add(c.a); c.st[0] && used.add(c.st[0]); return c;
  });
  return [...shuffle(picks, rng(day * 7919)), listQ(shuffle(LISTS, rng(1492))[n % LISTS.length])];
}
function quickSet() {
  const used = new Set(), out = [];
  for (const k of shuffle([...KINDS, ...KINDS], Math.random)) {
    if (out.length === 10) break;
    const c = shuffle(BANK[k], Math.random).find(c => !used.has(c.a)); used.add(c.a); out.push(c);
  }
  return out;
}
const MODES = {
  quick: ['Quick questions', '10 random questions', quickSet],
  caps: ['State capitals', 'All 50, one after another', () => shuffle(FIFTY, Math.random).map(s => ({q: `What is the capital of ${s.n}?`, a: CAPITALS[s.id], st: [s.id], lit: 1}))],
  schools: ['College mascots, easy', '25 major schools', () => shuffle(BANK.school, Math.random).slice(0, 25)],
  colleges: ['College mascots, hard', `25 from all ${COLLEGES.length.toLocaleString('en-US')} colleges`, () => shuffle(COLLEGES, Math.random).slice(0, 25)],
  teams: ['Pro teams', '25 from eight leagues', () => shuffle(BANK.team, Math.random).slice(0, 25)],
  list: ['List round', '45 seconds to name them', () => [listQ(LISTS[Math.floor(Math.random() * LISTS.length)])]],
  all: ['All 50 states', 'Three minutes on the clock', () => [{list: 1, q: 'Name all 50 states', st: FIFTY.map(s => s.id), secs: ALL_SECS}]]
};

// Rounds that run straight through and count how many you got.
const RUNS = {caps: 'capital', schools: 'school', colleges: 'school', teams: 'team'};

/* ---------- checking answers ---------- */
const norm = s => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z0-9 ]/g, m => m === '-' ? ' ' : '').replace(/\s+/g, ' ').trim()
  .replace(/^the /, '').replace(/^(lake|mount|mt) /, '').replace(/ (river|lake)$/, '').replace(/^st /, 'saint ');
const answers = list => list.flatMap(c => [c.a, ...(c.also || [])]).map(norm);
const KNOWN = new Set([...answers(Object.values(BANK).flat()), ...STATES.map(s => norm(s.n)), ...Object.values(CAPITALS).map(norm)]);
const EVERY = new Set([...KNOWN, ...answers(COLLEGES)]);
function dist(a, b) {
  let p = [...Array(b.length + 1).keys()];
  for (let i = 1; i <= a.length; i++) { const r = [i]; for (let j = 1; j <= b.length; j++) r[j] = Math.min(p[j] + 1, r[j - 1] + 1, p[j - 1] + (a[i - 1] !== b[j - 1])); p = r; }
  return p[b.length];
}
// A near miss counts only if it isn't another answer, and nothing in the main bank is as close to what was typed.
// Small colleges are left out of the second check, or their odd names would block ordinary typos.
function near(guess, target, own = [target]) {
  const d = dist(guess, target), allow = target.length > 8 ? 2 : target.length > 4 ? 1 : 0;
  if (d > allow || EVERY.has(guess)) return false;
  for (const k of KNOWN) if (!own.includes(k) && dist(guess, k) <= d) return false;
  return true;
}
const accepts = c => [c.a, ...(c.also || [])].map(norm);

/* ---------- storage ---------- */
const load = (k, or) => { try { return JSON.parse(localStorage.getItem('fifty-fast-' + k)) ?? or; } catch { return or; } };
const save = (k, v) => { try { localStorage.setItem('fifty-fast-' + k, JSON.stringify(v)); } catch {} };

/* ---------- map ---------- */
const NS = 'http://www.w3.org/2000/svg', path = {};
$('map').insertAdjacentHTML('afterbegin', PATTERNS);
for (const s of STATES) {
  const b = document.createElementNS(NS, 'path'); b.setAttribute('d', s.d); $('land').append(b); path[s.id] = b;
}
const paint = (id, cls) => { path[id].setAttribute('class', cls); if (/pop/.test(cls)) $('land').append(path[id]); };
const wipe = () => { for (const s of STATES) paint(s.id, ''); $('fx').replaceChildren(); };
const fill = () => { for (const s of STATES) paint(s.id, 'k' + s.k); $('fx').replaceChildren(); };
const dot = (c, r, cls) => { const e = document.createElementNS(NS, 'circle'); e.setAttribute('cx', c[0]); e.setAttribute('cy', c[1]); e.setAttribute('r', r); e.setAttribute('class', cls); $('fx').append(e); return e; };
function burst(id) {
  for (let i = 0; i < 9; i++) { const e = dot(S[id].c, 6, 'bit'), t = i * Math.PI / 4.5; e.style.setProperty('--x', Math.cos(t) * 75 + 'px'); e.style.setProperty('--y', Math.sin(t) * 75 + 'px'); e.addEventListener('animationend', () => e.remove()); }
}
function repaint() {   // everything answered so far
  wipe();
  G.done.forEach((r, i) => G.set[i].st.forEach(id => { if (!r.got || r.got.includes(id)) paint(id, r.tier); else paint(id, 'miss'); }));
}

/* ---------- game ---------- */
// G is plain JSON so a game survives a reload: {mode, day, set, i, el, got, done}
let G = null, t0 = 0, raf = 0, wait = 0, saved = 0;
const cur = () => G.set[G.i], secs = c => c.secs || QUICK_SECS;
const total = () => G.done.reduce((n, r) => n + r.pts, 0);
const best = () => G.set.reduce((n, c) => n + (c.list ? 3000 : 1000), 0);
const fmt = n => n.toLocaleString('en-US');
const elapsed = () => (performance.now() - t0) / 1000;
const keep = () => { if (G?.mode === 'daily') save('daily', G); };

function show(view) {
  document.body.className = view === 'ask' ? 'play' : view;
  $('home').hidden = $('modes').hidden = view !== 'home';
  $('ask').hidden = $('back').hidden = view !== 'ask';
  $('top').hidden = $('end').hidden = view !== 'end';
  if (view !== 'ask') scrollTo(0, 0);
}
function home() {
  stop(); G = null; show('home'); fill();
  const d = load('daily', null), mine = d?.day === today();
  $('daily').textContent = !mine ? 'Play today’s game' : d.i >= d.set.length ? 'See today’s result' : 'Finish today’s game';
  const s = load('streak', {n: 0, last: 0}), live = s.last >= today() - 1 ? s.n : 0;
  $('step').textContent = `Game ${today()}`;
  $('score').textContent = live ? `${live}-day streak` : '';
}
function start(mode) {
  const old = mode === 'daily' && load('daily', null);
  G = old && old.day === today() ? old : {mode, day: today(), set: mode === 'daily' ? dailySet(today()) : MODES[mode][2](), i: 0, el: 0, got: [], done: []};
  run();
}
function run() {
  if (G.i >= G.set.length) return finish();
  $('back').textContent = RUNS[G.mode] ? 'End round' : 'Leave game';
  show('ask'); $('guess').focus(); next();
}
function next() {
  clearTimeout(wait); wait = 0;
  if (G.i >= G.set.length) return finish();
  const c = cur();
  repaint();
  if (c.list) { wipe(); G.got.forEach(id => paint(id, 'got')); }
  if (c.lit) c.st.forEach(id => { paint(id, 'ask'); if (S[id].a < 1500) dot(S[id].c, 30, 'ring'); });
  if (c.q === 'Which state is lit up in red?') c.q = BANK.map[0].q;   // daily games saved before the restyle say red
  $('q').textContent = c.q; $('guess').value = ''; $('guess').placeholder = c.list ? 'Keep typing states' : 'Type your answer';
  $('skip').textContent = c.list ? 'Give up' : 'Skip';
  $('say').className = ''; $('say').textContent = c.list ? count(c) : '';
  $('step').textContent = G.set.length > 1 ? `${G.i + 1} of ${G.set.length}` : '';
  $('score').textContent = fmt(total());
  t0 = performance.now() - G.el * 1000; keep(); tick();
}
const count = c => `${G.got.length} of ${c.st.length} found`;
function tick() {
  cancelAnimationFrame(raf);
  const c = cur(), left = Math.max(0, secs(c) - elapsed());
  $('clock').firstChild.style.transform = `scaleX(${left / secs(c)})`;
  $('clock').className = left < secs(c) / 4 ? 'low' : '';
  G.el = elapsed();
  if (performance.now() - saved > 1000) { saved = performance.now(); keep(); }
  if (left <= 0) return settle(false);
  raf = requestAnimationFrame(tick);
}
function stop() { cancelAnimationFrame(raf); clearTimeout(wait); wait = 0; if (G && G.i < G.set.length) keep(); }

function settle(right) {
  cancelAnimationFrame(raf);
  const c = cur(), t = Math.min(elapsed(), secs(c)); let r;
  if (c.list) {
    const f = G.got.length / c.st.length;
    r = {pts: Math.round(3000 * f), t, got: G.got, tier: f === 1 ? 'fast' : f >= .6 ? 'mid' : f > 0 ? 'slow' : 'miss'};
    $('say').className = f === 1 ? 'ok' : ''; $('say').textContent = f === 1 ? `All ${c.st.length} in ${t.toFixed(1)} seconds` : `${count(c)}. The rest are crossed.`;
    c.st.forEach(id => { if (!G.got.includes(id)) paint(id, 'miss'); });
  } else {
    // Full points up to 1.5 seconds, then falling to 200 at the buzzer.
    r = right ? {pts: Math.round(1000 - 800 * Math.max(0, t - 1.5) / (QUICK_SECS - 1.5)), t, tier: t < 4 ? 'fast' : t < 8 ? 'mid' : 'slow'} : {pts: 0, t, tier: 'miss'};
    $('fx').replaceChildren();
    c.st.forEach(id => paint(id, r.tier + ' pop'));
    if (right && c.st[0]) burst(c.st[0]);
    $('say').className = right ? 'ok' : 'bad';
    $('say').textContent = right ? `${c.a} in ${t.toFixed(1)} seconds, +${r.pts}` : `It was ${c.a}`;
  }
  G.done.push(r); G.i++; G.el = 0; G.got = [];
  $('score').textContent = fmt(total()); $('guess').value = ''; $('guess').placeholder = 'Press Enter for the next one'; $('skip').textContent = 'Next';
  keep(); wait = setTimeout(next, c.list ? 3500 : !right ? 2400 : RUNS[G.mode] ? 700 : 1300);
}
function check(final) {
  if (!G || wait) return;
  const c = cur(), g = norm($('guess').value); if (!g) return;
  if (c.list) {
    const id = c.st.find(id => norm(S[id].n) === g) || final && c.st.find(id => near(g, norm(S[id].n)));
    if (id && !G.got.includes(id)) {
      G.got.push(id); $('guess').value = ''; paint(id, 'got pop'); burst(id);
      $('say').className = 'ok'; $('say').textContent = `${S[id].n}. ${count(c)}`;
      if (G.got.length === c.st.length) settle(true);
      return;
    }
    if (final) { $('say').className = 'bad'; $('say').textContent = id ? `You already have ${S[id].n}` : 'Not on this list'; $('guess').value = ''; if (!id) shake(); }
    return;
  }
  if (accepts(c).includes(g) || final && accepts(c).some(a => near(g, a, accepts(c)))) return settle(true);
  if (final) { $('say').className = 'bad'; $('say').textContent = 'Not that one, try again'; $('guess').select(); shake(); }
}
function shake() { $('form').classList.remove('no'); void $('form').offsetWidth; $('form').classList.add('no'); }

// Ending one of these rounds early still shows the results so far.
function leave() {
  if (!RUNS[G?.mode] || !G.done.length) return home();
  G.set.length = G.i = G.done.length; finish();
}

function finish() {
  stop(); show('end'); repaint(); $('guess').blur();
  const daily = G.mode === 'daily', right = G.done.filter((r, i) => !G.set[i].list && r.pts).length, quick = G.set.filter(c => !c.list).length;
  if (daily) {
    const s = load('streak', {n: 0, last: 0});
    if (s.last < G.day) save('streak', {n: s.last === G.day - 1 ? s.n + 1 : 1, last: G.day});
  }
  const top = load('best', {}); let record = false;
  if (!daily && G.mode !== 'list' && total() > (top[G.mode] || 0)) { record = !!top[G.mode]; top[G.mode] = total(); save('best', top); }
  $('step').textContent = ''; $('score').textContent = daily ? `${load('streak', {n: 1}).n}-day streak` : '';
  $('which').textContent = daily ? `Game ${G.day}` : MODES[G.mode][0];
  const run = RUNS[G.mode];
  $('total').textContent = run ? `${right} of ${quick}` : fmt(total());
  const li = G.set.findIndex(c => c.list), parts = [];
  if (quick) parts.push(`${right} of ${quick} questions right`);
  if (li >= 0) parts.push(`${G.done[li].got.length} of ${G.set[li].st.length} on the list`);
  const time = G.done.reduce((n, r) => n + r.t, 0);
  $('sum').textContent = `${run ? `${fmt(total())} points, ${(time / quick).toFixed(1)} seconds per ${run} on average.` : `Out of ${fmt(best())}. ${parts.join(', ')}.`}${record ? ' That is your best yet.' : ''}`;
  $('list').replaceChildren(...G.done.map((r, i) => {
    const c = G.set[i], el = document.createElement('li'), missed = c.list && c.st.filter(id => !r.got.includes(id)).map(id => S[id].n);
    el.innerHTML = '<i></i><span><b></b><small></small></span><span></span>';
    el.children[0].className = r.tier;
    el.querySelector('b').textContent = c.list ? `${r.got.length} of ${c.st.length} found` : c.a;
    el.querySelector('small').textContent = c.q + (missed?.length ? `. Missed: ${missed.join(', ')}` : '');
    el.children[2].textContent = !c.list && r.pts ? `${r.t.toFixed(1)} s, ${fmt(r.pts)}` : fmt(r.pts);
    return el;
  }));
  $('key').hidden = !quick; $('share').hidden = true; $('copy').textContent = 'Copy result';
  $('again').textContent = daily ? 'Practice round' : 'Play again';
}
function shareText() {
  const sq = {fast: '⬛', mid: '🔳', slow: '🔲', miss: '⬜'}, li = G.set.findIndex(c => c.list);
  const lines = [`Fifty Fast ${G.mode === 'daily' ? 'game ' + G.day : MODES[G.mode][0].toLowerCase()}: ${RUNS[G.mode] ? `${G.done.filter(r => r.pts).length} of ${G.done.length}` : `${fmt(total())} of ${fmt(best())}`}`];
  const row = G.done.filter((r, i) => !G.set[i].list).map(r => sq[r.tier]); for (let i = 0; i < row.length; i += 10) lines.push(row.slice(i, i + 10).join(''));
  if (li >= 0) lines.push(`List: ${G.done[li].got.length} of ${G.set[li].st.length}`);
  lines.push(location.origin + location.pathname);
  return lines.join('\n');
}

/* ---------- light and dark ---------- */
// Follows the device until the player picks one.
const prefersDark = matchMedia('(prefers-color-scheme: dark)');
const isDark = () => (document.documentElement.dataset.theme || (prefersDark.matches ? 'dark' : 'light')) === 'dark';
const nameTheme = () => { $('theme').title = isDark() ? 'Switch to light mode' : 'Switch to dark mode'; $('theme').setAttribute('aria-label', $('theme').title); };
$('theme').addEventListener('pointerdown', e => e.preventDefault());   // keeps the cursor in the answer box
$('theme').addEventListener('click', () => { const t = isDark() ? 'light' : 'dark'; document.documentElement.dataset.theme = t; save('theme', t); nameTheme(); });
prefersDark.addEventListener('change', nameTheme); nameTheme();

/* ---------- controls ---------- */
const button = (id, title, note) => `<button id="${id}">${title}<small>${note}</small></button>`;
// The two college rounds share one button, which asks for easy or hard.
$('practice').innerHTML = Object.entries(MODES).filter(([k]) => k !== 'colleges').map(([k, m]) => k === 'schools' ? button('mode-schools', 'College mascots', 'Easy or hard') : button('mode-' + k, m[0], m[1])).join('');
for (const k in MODES) if (k !== 'schools' && k !== 'colleges') $('mode-' + k).addEventListener('click', () => start(k));
$('levels').innerHTML = button('level-schools', 'Easy', MODES.schools[1]) + button('level-colleges', 'Hard', MODES.colleges[1]);
$('mode-schools').addEventListener('click', () => $('level').showModal());
for (const k of ['schools', 'colleges']) $('level-' + k).addEventListener('click', () => { $('level').close(); start(k); });
$('level-close').addEventListener('click', () => $('level').close());
$('level').addEventListener('click', e => { if (e.target === $('level')) $('level').close(); });   // a click outside the box
$('daily').addEventListener('click', () => start('daily'));
$('back').addEventListener('click', leave); $('menu').addEventListener('click', home);
$('again').addEventListener('click', () => start(G.mode === 'daily' ? 'quick' : G.mode));
$('guess').addEventListener('input', () => check(false));
$('form').addEventListener('submit', e => { e.preventDefault(); wait ? next() : check(true); });
$('skip').addEventListener('pointerdown', e => e.preventDefault());   // keeps the phone keyboard open
$('skip').addEventListener('click', () => { wait ? next() : settle(false); if (!$('ask').hidden) $('guess').focus(); });
$('copy').addEventListener('click', async () => {
  try { await navigator.clipboard.writeText(shareText()); $('copy').textContent = 'Copied'; }
  catch { $('share').hidden = false; $('share').value = shareText(); $('share').focus(); $('share').select(); }
});
addEventListener('pagehide', keep);
home();
}
