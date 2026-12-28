(async () => {
const $ = id => document.getElementById(id);
const S = Object.fromEntries(STATES.map(s => [s.id, s]));
const FIFTY = STATES.filter(s => s.id !== 'DC');
const once = make => { let made; return () => made ??= make(); };   // for lists that are slow to build and not always needed
const QUICK_SECS = 15, LIST_SECS = 45, ALL_SECS = 180;

// The iPhone app (../fifty-fast-ios) sets FiftyFastApp, so links still point at the website and results open the share sheet.
const APP = window.FiftyFastApp, SITE = APP ? APP.site : new URL('../knowmy50/', location).href;   // the address players share, which opens this page

/* ---------- questions ---------- */
// The .txt files. Calls add(group, row) for each row, where group is the first word of the heading above it.
const read = (id, add) => fetch($(id).href).then(r => r.ok ? r.text() : '').catch(() => '').then(text => {
  let group;
  for (const row of text.split('\n').map(r => r.trim())) {
    if (row[0] === '[') group = row.match(/\w+/)[0].toLowerCase(); else if (row && row[0] !== '#') add(group, row);
  }
});
const CITY = {biggest: [], well: [], harder: []};   // [city, state, states with a place of the same name]
const CLUES = {};                                   // {state: {1: [clue, clue], 2: [clue, clue]}}, see mystery.js
const DRIVES = {drives: [], well: [], harder: []};   // for rounds.js
const AIRPORT = {well: [], harder: []};             // {code, name, city, st, home: the city's own state, near: cities close by, was: an old code players may still know}
const FIGURES = {populations: [], states: [], counties: [], weather: []};   // rows for This or That, see versus.js
await Promise.all([
  read('cities', (group, row) => { const [, city, st, not] = row.match(/^(.+), (\w\w)(?: \| (.+))?$/); CITY[group].push([city, st, not ? not.split(' ') : []]); }),
  read('airports', (group, row) => {
    const [code, name, place, more = ''] = row.split(' | '), [, city, home] = place.match(/^(.+), (\w\w)$/);
    AIRPORT[group].push({code, name, city, home, st: more.match(/\bin (\w\w)/)?.[1] || home, near: more.match(/\bnear (.+)/)?.[1].split(', ') || [], was: more.match(/\bwas ([^;]+)/)?.[1]});
  }),
  read('mystery', (group, row) => { const [level, clue] = row.split(' | '); ((CLUES[group.toUpperCase()] ??= {})[level] ??= []).push(clue); }),
  read('drives', (group, row) => {
    const [ends, miles, road, wrong, path] = row.split('|').map(x => x.trim()), [from, to] = ends.split(' to ');
    DRIVES[group].push({from, to, miles: +miles, road, wrong: wrong.split(' '), path});
  }),
  ...Object.entries(FIGURES).map(([id, list]) => read(id, (group, row) => { list.push([group, row]); }))
]);
const flat = (obj, ask) => Object.entries(obj).flatMap(([id, v]) => [v].flat().map(x => ({q: ask(x), a: S[id].n, st: [id]})));
// Each name with its singular, except for ones as short as A’s, which would leave a single letter.
const forms = (name, also) => [name, ...(also ? also.split(',') : [])].flatMap(n => n.length > 3 ? [n, n.replace(/ies$/, 'y').replace(/s$/, '')] : [n]);
const mascot = ([st, school, a, also]) => ({q: `What is the mascot of ${school}?`, a: a.replace('/', ' or '), st: [st], lit: 1, also: a.split('/').flatMap(n => forms(n, also))});
const flagQ = id => ({q: 'Which state has this flag?', a: S[id].n, st: [id], flag: id});
const fact = ([q, a, st, also]) => ({q, a, st: st ? st.split(' ') : [], also: also && [also].flat().flatMap(x => x.split(','))});
// Questions of one kind from the batches in questions.js, marked with the daily game they start in.
const more = (kind, make) => MORE.flatMap(b => b[kind] ? make(b[kind]).map(c => ({...c, from: b.from})) : []);
// A city whose name holds its state's name, such as Oklahoma City, would give itself away.
const cityQ = rows => rows.filter(([c, st]) => !c.includes(S[st].n.slice(0, 7))).map(([c, st]) => ({q: `Which state is ${c} in?`, a: S[st].n, st: [st], pick: 1}));
const firsts = rows => rows.filter(([c], i) => rows.findIndex(r => r[0] === c) === i);
const TYPED_CITIES = flat(CITIES, x => `Which state is ${x} in?`);   // daily games 1 and 2 had these typed. Can go in January 2027, with CITIES
// The questions one airport gives. The choices for each are worked out in choices().
const AIRPORTS = [...AIRPORT.well, ...AIRPORT.harder], placeOf = p => `${p.city}, ${p.home}`;
function airportQs(p) {
  const holds = p.name.includes(p.city), called = p.name + (/ (Field|Airfield|Sunport|Jetport)$/.test(p.name) ? '' : ' airport'), q = (q, a) => ({q, a, st: [p.st], pick: 1, from: 3});
  return [
    q(`Which city’s airport is ${p.code}?`, placeOf(p)),
    q(`What is the code for ${called}${holds ? '' : p.st === p.home ? ` in ${p.city}` : `, near ${p.city}`}?`, p.code),
    ...holds ? [] : [q(`Which city’s airport is called ${p.name}?`, placeOf(p))],
    ...p.st === p.home ? [] : [q(`${p.code} is an airport for ${p.city}. Which state is it in?`, S[p.st].n)]
  ];
}
const AIRPORT_OF = new Map(AIRPORTS.flatMap(p => airportQs(p).map(c => [c.q, p])));
const homeTo = x => `Which state is home to ${x}?`;
const BANK = {   // some are shown in other words, see REWORDED in stats.js
  map: FIFTY.map(s => ({q: 'Which state is filled in solid?', a: s.n, st: [s.id], lit: 1})),
  nick: flat(NICKNAMES, x => `Which state is ${x}?`),
  cap: Object.entries(CAPITALS).flatMap(([id, c]) => {
    const back = {q: `${c} is the capital of which state?`, a: S[id].n, st: [id]};
    const there = {q: `What is the capital of ${S[id].n}?`, a: c, st: [id]};
    return id === 'OK' || id === 'IN' ? [there] : [there, back];   // the reverse gives these two away
  }),
  land: [...flat(LANDMARKS, homeTo), ...more('land', b => flat(b, homeTo))],
  city: cityQ(firsts([...CITY.biggest, ...CITY.well])),
  fact: [...FACTS.map(fact), ...more('fact', b => b.map(fact)), ...more('called', b => b.map(([name, a, st, also]) => fact([`Which city is ${name}?`, a, st, also])))],
  edge: FIFTY.filter(s => {
    const n = s.nb.filter(x => x !== 'DC');
    return n.length > 1 && n.length < 5 && STATES.filter(o => n.every(x => o.nb.includes(x))).length === 1;
  }).map(s => {
    const n = s.nb.filter(x => x !== 'DC').map(x => S[x].n);
    return {q: `Which state borders ${n.slice(0, -1).join(', ')} and ${n.at(-1)}?`, a: s.n, st: [s.id]};
  }),
  // forms() adds the singular, so Rebel counts for Rebels.
  school: [...SCHOOLS.map(mascot), ...more('school', b => b.map(mascot))],
  team: Object.entries(TEAMS).flatMap(([league, rows]) => rows.map(([st, place, names, also]) => {
    const two = names.includes('/');
    return {q: two ? `Name ${'AEIOFHLMNRSX'.includes(league[0]) ? 'an' : 'a'} ${place} ${league} team` : `What is the ${place} ${league} team called?`,
      a: names.replace('/', ' or '), st: [st], lit: 1, also: names.split('/').flatMap(n => forms(n, also))};
  })),
  // Flags with the state's name written across them stay in the flag round, where everything is asked.
  flag: FIFTY.filter(s => !NAMED_FLAGS.includes(s.id)).map(s => flagQ(s.id)),
  // Add new kinds at the end, since the daily game's order depends on each kind's place here.
  past: more('past', b => b.map(fact)),
  food: [...more('food', b => b.map(fact)), ...more('most', b => b.map(([does, x, st]) => ({q: `Which state ${does} the most ${x}?`, a: S[st].n, st: [st]}))),
    ...more('makers', b => b.map(([x, how, a, st, also]) => fact([`Which ${a === S[st].n ? 'state' : 'city'} ${{start: 'did', invented: 'was', based: 'is'}[how]} ${x} ${how} in?`, a, st, also])))],
  big: CITY.biggest.filter(([c, st]) => !c.includes(S[st].n.slice(0, 7)) && !FACTS.some(f => f[0] === `What is the biggest city in ${S[st].n}?`))
    .map(([c, st]) => ({q: `What is the biggest city in ${S[st].n}${st === 'WA' ? ' state' : ''}?`, a: c, st: [st], from: 3})),
  air: AIRPORT.well.flatMap(airportQs)
};
// Every college. Quick questions, the daily game and the College mascots round stick to the major ones in BANK.school.
const COLLEGES = [...BANK.school, ...MORE_SCHOOLS.map(mascot)];
const ALL_CITIES = [...BANK.city, ...cityQ(firsts([...CITY.biggest, ...CITY.well, ...CITY.harder])).filter(c => !BANK.city.some(b => b.q === c.q))];
// The Sports rounds and Missed questions give sports questions four choices. Elsewhere the same ones are typed.
// The choice is a field, so a friend's link knows which way a question was asked.
const picked = list => list.map(c => ({...c, pick: 1}));
// For each sports question: the names that are right, the state, where the team is, and the questions to take wrong names from.
const SQUADS = once(() => {
  const all = new Map();
  const add = (c, pool, place) => all.set(c.q, {names: c.a.split(' or '), right: [c.a.split(' or '), c.also].flat(), st: c.st[0], pool, place});
  for (const c of COLLEGES) add(c, BANK.school.includes(c) ? BANK.school : COLLEGES);
  let i = 0; for (const rows of Object.values(TEAMS)) { const league = BANK.team.slice(i, i += rows.length); league.forEach((c, j) => add(c, league, rows[j][1])); }
  return all;
});
const isRight = (c, text) => text === c.a || !!SQUADS().get(c.q)?.names.includes(text);
const KINDS = Object.keys(BANK), SPORTS = ['school', 'team'], PLACES = KINDS.filter(k => !SPORTS.includes(k) && k !== 'flag');   // the daily game has no flags, so it never waits on a picture

const rng = seed => () => { seed = seed + 0x6D2B79F5 | 0; let t = Math.imul(seed ^ seed >>> 15, 1 | seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
const shuffle = (list, rand) => { const a = [...list]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(rand() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const hash = (text, n) => { for (let i = 0; i < text.length; i++) n = Math.imul(n, 31) + text.charCodeAt(i) | 0; return n; };
const seeded = (text, day) => rng(hash(text, day));
const idOf = name => STATES.find(s => s.n === name)?.id;
const today = START.today;   // the number of today's daily game
// Every list, each ending with the daily game it starts in.
const EVERY_LIST = [...LISTS.map(l => [...l, 1]), ...MORE.flatMap(b => (b.lists || []).map(([p, st]) => [p, st, b.from])),
  // Neighbors come from the map. Utah and Colorado are left out, since they touch a fourth state at the Four Corners.
  ...FIFTY.map(s => [s, s.nb.filter(x => x !== 'DC')]).filter(([s, nb]) => nb.length > 4 && !['UT', 'CO'].includes(s.id) && !LISTS.some(l => l[0] === `states that border ${s.n}`)).map(([s, nb]) => [`states that border ${s.n}`, nb.join(' '), 3])];
const listQ = ([p, st]) => { const ids = st.split(' '); return {list: 1, q: `Name the ${ids.length} ${p}`, st: ids, secs: LIST_SECS}; };

// The order the daily game goes through a kind of question. When a batch starts, its questions are mixed in with the ones not
// yet asked, so past games stay as they were and nothing comes round again until everything has had a turn.
function deckOn(day, list, start, seed) {
  let deck = [];
  for (const from of [...new Set(list.map(start))].filter(f => f <= day).sort((a, b) => a - b)) {
    const past = from - 1;
    deck = [...deck.slice(0, past), ...shuffle([...deck.slice(past), ...list.filter(c => start(c) === from)], rng(seed))];
  }
  return deck;
}
function dailySet(day) {
  const used = new Set(), n = Math.max(0, day - 1), decks = {};
  for (const k of KINDS) decks[k] = deckOn(day, k === 'city' && day < 3 ? TYPED_CITIES : BANK[k], c => c.from || 1, 1776 + KINDS.indexOf(k));
  // Five kinds of place question, taking turns, plus one school and one pro team.
  const places = PLACES.filter(k => decks[k].length), m = places.length;
  const kinds = [...places.filter((k, i) => ((i - 2 * n - 2) % m + m) % m < 5), ...SPORTS];
  const picks = kinds.map(k => {
    const deck = decks[k], half = 1 + (deck.length >> 1);   // a clash skips half the deck ahead, or tomorrow would ask the same one
    let j = n; while (used.has(deck[j % deck.length].a) || used.has(deck[j % deck.length].st[0])) j += half;
    const c = deck[j % deck.length]; used.add(c.a); c.st[0] && used.add(c.st[0]); return c;
  });
  const lists = deckOn(day, EVERY_LIST, l => l[2], 1492);
  return [...shuffle(picks, rng(day * 7919)), listQ(lists[n % lists.length])];
}
function quickSet() {
  const used = new Set(), out = [], bank = {...BANK, sky: SKIES, sight: SIGHTS}, kinds = Object.keys(bank).filter(k => bank[k].length);
  for (const k of shuffle([...kinds, ...kinds], Math.random)) {
    if (out.length === 10) break;
    const c = shuffle(bank[k], Math.random).find(c => !used.has(c.a)); used.add(c.a); out.push(c);
  }
  return out;
}
// Photos to name, listed in pictures.js. Not in the daily game, so it never waits on a picture.
// Two cities can share a name. The one added later goes by its state too, and the two are never offered together.
const skyName = row => SKYLINES.find(o => o[1] === row[1]) === row ? row[1] : `${row[1]}, ${S[row[2]].n}`;
const SKIES = SKYLINES.map(row => ({q: 'Which city is this?', a: skyName(row), st: [row[2]], pick: 1, photo: row[0]}));
const SIGHTS = FIFTY.filter(s => PHOTOS['state-' + s.id]).map(s => ({q: 'Which state is this in?', a: s.n, st: [s.id], pick: 1, photo: 'state-' + s.id}));
// Rounds with photos are drawn one ahead, so their first photos can load before the player starts them.
const DRAW = {quick: quickSet, skylines: () => shuffle(SKIES, Math.random).slice(0, 20), sights: () => shuffle(SIGHTS, Math.random).slice(0, 20)};
const coming = Object.fromEntries(Object.keys(DRAW).map(k => [k, DRAW[k]()]));
const drawn = k => { const set = coming[k]; coming[k] = DRAW[k](); return set; };
const FIND = FIFTY.map(s => ({q: `Find ${s.n}`, a: s.n, st: [s.id], tap: 1}));   // answered by tapping, see maptap.js
// The next two hide the map until they are answered, see mystery.js. Colorado and Wyoming look alike on their own, so either counts.
const TWINS = {CO: 'Wyoming', WY: 'Colorado'};
const SHAPES = FIFTY.map(s => ({q: 'Which state has this shape?', a: s.n, st: [s.id], shape: 1, also: TWINS[s.id] && [TWINS[s.id]]}));
const MYSTERIES = FIFTY.flatMap(s => [1, 2].map(set => ({q: 'Which state do these clues describe?', a: s.n, st: [s.id], clues: set})));
const clueList = mysteryClues({rows: CLUES, states: STATES, nicknames: NICKNAMES, capitals: CAPITALS, biggest: Object.fromEntries(CITY.biggest.map(([c, st]) => [st, c])),
  landmarks: id => [LANDMARKS, ...MORE.map(b => b.land || {})].flatMap(b => b[id] || []), most: id => MORE.flatMap(b => b.most || []).filter(m => m[2] === id)});
// This or That. Not in the daily game or Quick questions, where a coin toss would be right half the time.
const DUELS = Versus.build(FIGURES, {seeded, shuffle, code: p => p.st || idOf(p.name)});
// Four answers to pick from, or two in This or That. They stay the same all day, so a friend's link offers them too.
function choices(c, day) {
  if (SQUADS().has(c.q)) return squadChoices(c, day);
  const roads = rounds.wrong(c);
  if (roads) return [c.a, ...shuffle(roads, seeded(c.q, day)).slice(0, 3)].sort((a, b) => a.slice(2) - b.slice(2));
  const duel = DUELS.of.get(c.q); if (duel) return duel.two.map(([name]) => name);
  const sky = SKYLINES.find(([key]) => key === c.photo);
  if (sky) return shuffle([c.a, ...shuffle(SKYLINES.filter(o => o[1] !== sky[1]), seeded(c.photo, day)).slice(0, 3).map(skyName)], seeded(c.a, day));
  const p = AIRPORT_OF.get(c.q);
  return p && c.a !== S[p.st].n ? airportChoices(p, c.a, seeded(c.q, day)) : stateChoices(c, day);
}
// Wrong codes and cities that look right: two that share a first letter with the code or the city, then any other.
function airportChoices(p, a, rand) {
  const codes = a === p.code, pool = AIRPORT.well.includes(p) ? AIRPORT.well : AIRPORTS;
  const alike = o => codes ? [p.code[0], p.city[0]].includes(o.code[0]) : p.code.includes(o.city[0]);
  const others = shuffle(pool.filter(o => o !== p && (codes || o.city !== p.city && !p.near.includes(o.city) && !o.near.includes(p.city))), rand);
  const wrong = [...new Set([...others.filter(alike).slice(0, 2), ...others].map(o => codes ? o.code : placeOf(o)))].slice(0, 3);
  return shuffle([a, ...wrong], rand);
}
// The right team name and three from the nearest teams of the same league or level.
// None may pass for the right one: a school with the same name, or one like it such as Eagles and Golden Eagles, is left out.
const plain = name => name.toLowerCase().replace(/[^a-z0-9]/g, '').replace(/ies$/, 'y').replace(/s$/, '');
const alike = (a, b) => { const last = x => plain(x.split(' ').at(-1)), [p, q] = [plain(a), plain(b)]; return p.includes(q) || q.includes(p) || last(a) === last(b); };
function squadChoices(c, day) {
  const me = SQUADS().get(c.q), rand = seeded(c.q, day), at = id => S[id].c, far = o => Math.hypot(at(o.st)[0] - at(me.st)[0], at(o.st)[1] - at(me.st)[1]);
  const others = me.pool.map(o => SQUADS().get(o.q)).filter(o => o !== me && !(me.place && o.place === me.place) && !o.names.some(n => me.right.some(a => alike(n, a))));
  // A name that says where the team is, such as New York City FC, is offered only when it is the one right name.
  const tells = o => n => o.place && n.includes(o.place.split(' ')[0]), near = [], out = [shuffle(me.names, rand).sort((a, b) => tells(me)(a) - tells(me)(b))[0]];
  for (const o of shuffle(others, rand).sort((a, b) => far(a) - far(b))) { const n = o.names[0]; if (near.length < 9 && !tells(o)(n) && !near.some(x => alike(x, n))) near.push(n); }
  return shuffle([...out, ...shuffle(near, rand).slice(0, 3)], rand);
}
// The right state and three of those nearest to it.
function stateChoices(c, day) {
  const st = c.st[0], not = [st, ...Object.values(CITY).flat().find(([x, s]) => s === st && c.q === `Which state is ${x} in?`)?.[2] || []];
  const far = s => Math.hypot(s.c[0] - S[st].c[0], s.c[1] - S[st].c[1]), rand = seeded(c.photo || c.q, day);   // every photo asks the same thing
  // Alaska and Hawaii sit out of place on the map, so they only go with each other and the West Coast.
  const near = ['AK', 'HI'].includes(st) ? ['AK', 'HI', 'CA', 'OR', 'WA'].filter(id => !not.includes(id)).map(id => S[id])
    : FIFTY.filter(s => !not.includes(s.id) && s.id !== 'AK' && s.id !== 'HI').sort((a, b) => far(a) - far(b)).slice(0, 7);
  return shuffle([st, ...shuffle(near, rand).slice(0, 3).map(s => s.id)], rand).map(id => S[id].n);
}
// One question from each of 20 airports.
const airportRound = list => shuffle(list, Math.random).slice(0, 20).map(p => shuffle(airportQs(p), Math.random)[0]);
// Driving distances, interstates, and cities in order of size; see rounds.js.
const PEOPLE = {well: [], harder: []};
for (const [group, row] of FIGURES.populations) {
  const [place, now, , lat, lon] = row.split(' | '), [city, st] = place.split(', ');
  PEOPLE[group].push({city, st, now: +now, lat: +lat, lon: +lon});
}
const rounds = Rounds({drives: DRIVES, people: PEOPLE, state: id => S[id].n, shuffle, seeded, rng, hash, look: b => look(b), whole: [-61, 11, 1021, 598],
  say: (cls, text) => { $('say').className = cls; $('say').textContent = text; }, settle: (right, share) => settle(right, share), waiting: () => wait});
const MODES = {
  quick: [...CARDS.quick, () => drawn('quick')],
  cities: [...CARDS.cities, () => [...shuffle(BANK.city, Math.random).slice(0, 15), ...shuffle(ALL_CITIES.slice(BANK.city.length), Math.random).slice(0, 5)]],
  skylines: [...CARDS.skylines, () => drawn('skylines')],
  sights: [...CARDS.sights, () => drawn('sights')],
  airports: ['Airports, easy', '20 from the best known', () => airportRound(AIRPORT.well)],
  airfields: ['Airports, hard', `20 from all ${AIRPORTS.length} airports`, () => airportRound(AIRPORTS)],
  find: [...CARDS.find, () => shuffle(FIND, Math.random).slice(0, 25)],
  mystery: [...CARDS.mystery, () => shuffle(FIFTY, Math.random).slice(0, 5).map(s => shuffle(MYSTERIES.filter(c => c.st[0] === s.id), Math.random)[0])],
  shapes: [...CARDS.shapes, () => shuffle(SHAPES, Math.random).slice(0, 25)],
  ...rounds.modes,
  caps: [...CARDS.caps, () => shuffle(FIFTY, Math.random).map(s => ({q: `What is the capital of ${s.n}?`, a: CAPITALS[s.id], st: [s.id], lit: 1}))],
  flags: [...CARDS.flags, () => shuffle(FIFTY, Math.random).map(s => flagQ(s.id))],
  schools: ['College mascots, easy', '25 major schools', () => shuffle(picked(BANK.school), Math.random).slice(0, 25)],
  colleges: ['College mascots, hard', `25 from all ${COLLEGES.length.toLocaleString('en-US')} colleges`, () => shuffle(picked(COLLEGES), Math.random).slice(0, 25)],
  teams: [...CARDS.teams, () => shuffle(picked(BANK.team), Math.random).slice(0, 25)],
  trivia: [...CARDS.trivia, () => shuffle(['fact', 'past', 'food', 'land'].flatMap(k => shuffle(BANK[k], Math.random).slice(0, 5)), Math.random)],
  list: [...CARDS.list, () => [listQ(EVERY_LIST[Math.floor(Math.random() * EVERY_LIST.length)])]],
  all: [...CARDS.all, () => [{list: 1, q: 'Name all 50 states', st: FIFTY.map(s => s.id), secs: ALL_SECS}]],
  missed: [...CARDS.missed, () => shuffle(Stats.round(), Math.random)]   // see stats.js
};

// Rounds that run straight through and count how many you got.
const RUNS = {cities: 'city', skylines: 'skyline', sights: 'photo', airports: 'airport', airfields: 'airport', find: 'state', mystery: 'state', shapes: 'state', drives: 'drive', roads: 'interstate', highways: 'interstate', ranks: 'set', sizes: 'set', caps: 'capital', flags: 'flag', schools: 'school', colleges: 'school', teams: 'team', trivia: 'question', missed: 'question'};

// Rounds with one button that asks for easy or hard: {easy round: hard round}.
const HARD = {airports: 'airfields', ...rounds.modes.roads && {roads: 'highways'}, ...rounds.modes.ranks && {ranks: 'sizes'}, schools: 'colleges'};

// A test for each Learn topic, started from the end of its cards. These have no button under Practice.
const PRACTICE = Object.keys(MODES).filter(k => !Object.values(HARD).includes(k));
const FACT_DECKS = Object.keys(DECKS).filter(k => !['states', 'routes', 'skylines'].includes(k));   // the topics with a question on each card
// Every question a topic's cards can ask. A question with no state is about a place outside the 50.
const cardQs = k => DECKS[k].cards.map(({ask: [q, a, st, also]}) => ({q, a, st: ids(st || idOf(a)), also: also?.split(',')}));
for (const [k, d] of Object.entries(DECKS)) {
  if (k !== 'routes') RUNS['test-' + k] = 'question';
  MODES['test-' + k] = [`${d.name} test`, '', () => k === 'states' ? shuffle([...shuffle(BANK.nick, Math.random).slice(0, 5), ...shuffle(BANK.cap, Math.random).slice(0, 5)], Math.random)
    : k === 'routes' ? (pick => [listQ(EVERY_LIST.find(l => l[0] === pick))])(shuffle(d.cards, Math.random)[0].list)
    : k === 'skylines' ? shuffle(SKIES, Math.random).slice(0, 20)
    : shuffle(cardQs(k), Math.random).slice(0, 15)];
}

// This or That has one button too, which opens a list of its topics.
for (const [k, r] of Object.entries(DUELS.rounds)) for (const level of ['easy', 'hard']) {
  MODES[`vs-${k}-${level}`] = [`${r.name}, ${level}`, '', r[level]]; RUNS[`vs-${k}-${level}`] = r.run;
}

// Challenges are played from a friend's link and have no button either.
MODES.challenge = ['Challenge', '', () => []];
// Every question a round can hold, so a challenge link can find its own again.
const everyQuestion = () => [...Object.values(BANK).flat(), ...SKIES, ...SIGHTS, ...FIND, ...SHAPES, ...MYSTERIES, ...DUELS.all, ...rounds.all, ...COLLEGES, ...picked([...COLLEGES, ...BANK.team]), ...ALL_CITIES, ...AIRPORTS.flatMap(airportQs), ...TYPED_CITIES, ...EVERY_LIST.map(listQ), ...['caps', 'flags', 'all'].flatMap(k => MODES[k][2]()), ...FACT_DECKS.flatMap(cardQs)];

/* ---------- checking answers ---------- */
const norm = s => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z0-9 ]/g, m => m === '-' ? ' ' : '').replace(/\s+/g, ' ').trim()
  .replace(/^the /, '').replace(/^(lake|mount|mt) /, '').replace(/ (river|lake)$/, '').replace(/^st /, 'saint ');
const answers = list => list.flatMap(c => [c.a, ...(c.also || [])]).map(norm);
const KNOWN = once(() => new Set([...answers(Object.values(BANK).flat().filter(c => !c.pick)), ...STATES.map(s => norm(s.n)), ...Object.values(CAPITALS).map(norm)]));
const EVERY = once(() => new Set([...KNOWN(), ...answers(COLLEGES)]));
function dist(a, b) {
  let p = [...Array(b.length + 1).keys()];
  for (let i = 1; i <= a.length; i++) { const r = [i]; for (let j = 1; j <= b.length; j++) r[j] = Math.min(p[j] + 1, r[j - 1] + 1, p[j - 1] + (a[i - 1] !== b[j - 1])); p = r; }
  return p[b.length];
}
// A near miss counts only if it isn't another answer, and nothing in the main bank is as close to what was typed.
// Small colleges are left out of the second check, or their odd names would block ordinary typos.
function near(guess, target, own = [target]) {
  const d = dist(guess, target), allow = target.length > 8 ? 2 : target.length > 4 ? 1 : 0;
  if (d > allow || EVERY().has(guess)) return false;
  for (const k of KNOWN()) if (!own.includes(k) && dist(guess, k) <= d) return false;
  return true;
}
const accepts = c => [c.a, ...(c.also || [])].map(norm);

/* ---------- storage ---------- */
const load = (k, or) => { try { return JSON.parse(localStorage.getItem('fifty-fast-' + k)) ?? or; } catch { return or; } };
const save = (k, v) => { try { localStorage.setItem('fifty-fast-' + k, JSON.stringify(v)); } catch {} };

/* ---------- pictures ---------- */
const flagUrl = id => `flags/${id}.webp`;
const photoUrl = key => `photos/${key}.webp?color=2`;   // browsers keep a photo they have seen: raise the number here, in start.js and in sw.js when a photo changes
const pictureOf = c => c?.flag ? flagUrl(c.flag) : c?.photo ? photoUrl(c.photo) : '';
// Loads pictures in the background, two at a time and the latest asked for first, and holds on to them so they show at once.
const held = {}; let queue = [], busy = 0;
function ahead(cards) {
  const urls = cards.map(pictureOf).filter(u => u && !held[u]);
  queue = [...new Set([...urls, ...queue])]; pump();
}
function pump() {
  while (busy < 2 && queue.length) {
    const u = queue.shift(), i = held[u] = new Image(); busy++;
    i.onload = () => { busy--; pump(); }; i.onerror = () => { delete held[u]; busy--; pump(); }; i.src = u;
  }
}
// While the start page is open: the first photo of each round, then the flags, which are small, then a few more photos
// for each round and the one each Learn topic opens on.
function preload() {
  if (navigator.connection?.saveData) return;
  const at = load('learn', {}), photos = ['skylines', 'sights', 'quick'].map(k => coming[k].filter(c => c.photo).slice(0, 3));
  ahead([...photos.flatMap(p => p.slice(0, 1)), ...FIFTY.map(s => ({flag: s.id})), ...photos.flatMap(p => p.slice(1)),
    ...Object.entries(DECKS).flatMap(([k, d]) => pictures(d.cards[at[k] || 0] || d.cards[0]))]);
  coversAhead();
}
const whenIdle = job => window.requestIdleCallback ? requestIdleCallback(job) : setTimeout(job, 100);   // Safari has no idle callbacks
const idle = () => whenIdle(preload);
// The slow lists are made while the start page is open, a few at a time so that no tap has to wait for them all.
function prepare(jobs = [() => DUELS.all, () => rounds.all, KNOWN, EVERY, Stats.prepare, () => { warm = true; if (!$('home').hidden) countMissed(); }]) {
  if (jobs.length) whenIdle(() => { jobs[0](); prepare(jobs.slice(1)); });
}
const opened = () => { idle(); prepare(); };
document.readyState === 'complete' ? setTimeout(opened) : addEventListener('load', opened);

/* ---------- map ---------- */
const NS = 'http://www.w3.org/2000/svg', path = {};
$('map').insertAdjacentHTML('afterbegin', '<pattern id="p-soft" width="7" height="7" patternUnits="userSpaceOnUse"><rect width="7" height="7" class="paper"/><rect width="1.4" height="7" class="inked"/></pattern>');
[...$('land').children].forEach((el, i) => { path[STATES[i].id] = el; });   // drawn by start.js
const paint = (id, cls) => { path[id].setAttribute('class', cls); if (/pop/.test(cls)) $('land').append(path[id]); };
const wipe = () => { look(); for (const s of STATES) paint(s.id, ''); $('fx').replaceChildren(); };
const fill = () => { look(); for (const s of STATES) paint(s.id, 'k' + s.k); $('fx').replaceChildren(); };
const dot = (c, r, cls) => { const e = document.createElementNS(NS, 'circle'); e.setAttribute('cx', c[0]); e.setAttribute('cy', c[1]); e.setAttribute('r', r); e.setAttribute('class', cls); $('fx').append(e); return e; };
// look() shows the whole country; look(box) glides to part of it, then calls done.
const WHOLE = [-61, 11, 1021, 598];
let box = WHOLE, glide = 0;
const frame = b => { box = b; $('map').setAttribute('viewBox', b.join(' ')); const u = b[2] / ($('map').clientWidth || 1); $('map').style.setProperty('--u', u); $('p-soft').setAttribute('patternTransform', `rotate(45) scale(${u})`); };
function look(to = WHOLE, done) {
  cancelAnimationFrame(glide);
  if (!done) return frame(to);
  const from = box, began = performance.now(), ms = matchMedia('(prefers-reduced-motion: reduce)').matches || from.every((v, i) => Math.abs(v - to[i]) < 1) ? 0 : 450;
  const step = now => {
    const t = ms ? Math.min(1, Math.max(0, now - began) / ms) : 1, e = t * t * (3 - 2 * t);
    frame(from.map((v, i) => v + (to[i] - v) * e));
    if (t < 1) glide = requestAnimationFrame(step); else done();
  };
  step(began);
}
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
const cur = () => G.set[G.i], secs = c => c.clues ? CLUE_SECS * stage.count() : c.secs || QUICK_SECS;
const total = () => G.done.reduce((n, r) => n + r.pts, 0);
const best = () => G.set.reduce((n, c) => n + (c.list ? 3000 : 1000), 0);
const fmt = n => n.toLocaleString('en-US');
const elapsed = () => (performance.now() - t0) / 1000;
const keep = () => { if (G?.mode === 'daily') save('daily', G); };

// The link at the top left. Once a practice round has an answer, it leads to the result instead of back.
function backLink(ends = false) { $('back').textContent = ends ? 'End round' : 'Back'; $('back').classList.toggle('arrow', !ends); }
function show(view) {
  backLink();
  document.body.className = view === 'ask' ? 'play' : view; START.view(view);
  $('home').hidden = $('modes').hidden = view !== 'home';
  $('ask').hidden = view !== 'ask'; $('back').hidden = !['ask', 'end', 'learn', 'stats', 'places'].includes(view);
  $('top').hidden = $('end').hidden = view !== 'end';
  $('dare').hidden = view !== 'dare';
  for (const id of ['top', 'rest', 'states', 'key', 'note']) $('stats-' + id).hidden = view !== 'stats';
  $('places-top').hidden = $('places-rest').hidden = view !== 'places';
  $('lesson').hidden = view !== 'learn'; if (view !== 'learn') L = null;
  if (view !== 'ask') scrollTo(0, 0);
}
let warm = false;   // the slow lists are made
function home() {
  stop(); G = null; show('home'); fill();
  if (document.readyState === 'complete') idle();   // photos for the rounds drawn since
  if (location.hash) history.replaceState(null, '', location.pathname + location.search);
  warm ? countMissed() : START.player(load('missed-left', 0));   // the first time, the count from last time does until prepare() has checked it
}
function countMissed() {
  const left = Stats.missed().length;
  if (left !== load('missed-left', 0)) save('missed-left', left);   // so start.js can show it before the questions are here
  START.player(left);
}
function start(mode) {
  const old = mode === 'daily' && load('daily', null);
  G = old && old.day === today() ? old : {mode, day: today(), set: mode === 'daily' ? dailySet(today()) : MODES[mode][2](), i: 0, el: 0, got: [], done: []};
  run();
}
function run() {
  // outlines.js is big and only one round needs it, so it comes after everything else on the page.
  if (typeof OUTLINES === 'undefined' && document.readyState === 'loading' && G.set.some(c => c.shape)) return addEventListener('DOMContentLoaded', run, {once: true});
  if (G.i >= G.set.length) return finish();
  show('ask'); next();
}
function next() {
  clearTimeout(wait); wait = 0;
  if (G.i >= G.set.length) return finish();
  const c = cur(); backLink(!!RUNS[G.mode] && G.done.length > 0);
  repaint(); mapGame.ask(c); stage.ask(c); offer(c); $('guess').inputMode = c.miles ? 'numeric' : 'text'; cursor();
  if (c.list) { wipe(); G.got.forEach(id => paint(id, 'got')); }
  if (c.lit) wipe();   // the highlighted state is the only one filled in
  if (c.lit) c.st.forEach(id => { paint(id, 'ask'); if (S[id].a < 1500) dot(S[id].c, 30, 'ring'); });
  if (c.q === 'Which state is lit up in red?') c.q = BANK.map[0].q;   // daily games saved before the restyle say red
  document.body.classList.toggle('clued', !!c.clues);
  $('q').textContent = DUELS.of.get(c.q)?.ask || (c.pick ? Stats.words(c).replace(/^Name a (.+ team)$/, 'Which of these is a $1?') : Stats.words(c)); $('guess').value = ''; $('guess').placeholder = c.list ? 'Keep typing states' : 'Type your answer';
  $('skip').textContent = c.list ? 'Give up' : 'Skip';
  $('say').className = ''; $('say').textContent = c.list ? count(c) : '';
  $('step').textContent = G.set.length > 1 ? `${G.i + 1} of ${G.set.length}` : '';
  $('score').textContent = standing();
  $('flag').hidden = !c.flag; $('shot').hidden = !c.photo; document.body.classList.toggle('shown', !!c.photo);
  if (c.clues) { skipped = 0; showClue(clueAt()); }
  rounds.ask(c);
  if (c.miles) $('guess').placeholder = 'Guess the miles';   // a phone's number pad has no Enter key, so Skip turns into Enter
  if (c.photo) credit($('maker'), c.photo, true);
  if (c.flag || c.photo) return showPicture(c);
  go();
}
// Puts the cursor in the answer box, which opens a phone's keyboard, only when the question coming up is typed.
// Phones allow that only during a tap, so this also runs as soon as a choice is tapped.
const cursor = () => { const c = G?.set[G.i]; c && !c.tap && !c.pick ? $('guess').focus() : $('guess').blur(); };
// Questions with choices to pick from.
function offer(c) {
  const duel = DUELS.of.get(c.q);
  document.body.classList.toggle('pick', !!c.pick); document.body.classList.toggle('duel', !!duel); $('picks').hidden = !c.pick;
  $('source').hidden = !duel; $('source').className = ''; $('source').textContent = duel?.source || '';
  if (!c.pick) return;
  $('picks').className = '';
  if (c.rank) return $('picks').replaceChildren(...rounds.cityButtons(c, G.day, next));
  $('picks').replaceChildren(...choices(c, G.day).map(text => {
    const b = document.createElement('button'); b.type = 'button'; b.textContent = b.value = text;
    if (duel) {   // the figure is out of sight until it is answered
      const name = document.createElement('span'), shown = document.createElement('small');
      name.textContent = text; shown.textContent = duel.two.find(([name]) => name === text)[1]; b.replaceChildren(name, shown);
    }
    b.addEventListener('click', () => { if (wait) return next(); if (waiting || tooSoon()) return; const right = isRight(c, text); if (!right) b.className = 'wrong'; settle(right); cursor(); });
    return b;
  }));
}
addEventListener('keydown', e => {
  if (!document.body.classList.contains('pick') || e.altKey || e.ctrlKey || e.metaKey) return;
  if ('1234'.includes(e.key) && !wait) $('picks').children[e.key - 1]?.click();
  else if (e.key === 'Enter' && wait && e.target === document.body) next();
});
// Mystery state and State outlines; see mystery.js.
const stage = roundStage({map: $('map'), clues: c => clueList(c.st[0], c.clues), outline: c => OUTLINES[c.st[0]]});
let skipped = 0;   // seconds left on clues that were cut short, which are not thinking time
const clueAt = (el = G.el) => Math.min(stage.count(), Math.floor(el / CLUE_SECS) + 1);
function showClue(n, after = '') {
  if (!stage.show(n)) return;
  const last = n === stage.count();
  $('say').className = after ? 'bad' : ''; $('say').textContent = `${after}${last ? 'Last clue' : `Clue ${n} of ${stage.count()}`}, worth ${fmt(cluePoints(n))}`;
  $('skip').textContent = last ? 'Give up' : 'Next clue';
}
// Moves on to the next clue early. A wrong guess does this too. After the last clue the state is missed.
function nextClue(after) {
  const n = clueAt(elapsed()), jump = n * CLUE_SECS - elapsed();
  if (n >= stage.count()) return settle(false);
  skipped += jump; t0 -= jump * 1000; G.el = n * CLUE_SECS; $('guess').value = ''; showClue(n + 1, after);
}
// Questions answered on the map itself; see maptap.js.
const mapGame = mapTap({svg: $('map'), land: $('land'), path, states: FIFTY, paint, waiting: () => wait || tooSoon(), answer: settle,
  lose: s => { t0 -= s * 1000; }, say: text => { $('say').className = 'bad'; $('say').textContent = text; }});
const go = () => { t0 = performance.now() - G.el * 1000; keep(); tick(); };
// The clock waits for the flag or photo. One that won't load is dropped, not marked wrong.
let waiting = false;
// Every picture gets an image of its own, put in place whole. Changing the address of the one on screen would leave a gap
// while the browser reads it, even when it is already downloaded. One that ahead() has ready shows in the same frame as its question.
function showPicture(c) {
  cancelAnimationFrame(raf);
  const old = $(c.flag ? 'flag' : 'view'), u = pictureOf(c), ready = !!held[u]?.naturalWidth && held[u].complete, img = ready ? held[u] : new Image();
  const here = () => waiting && G && cur() === c;
  const begin = () => {
    waiting = false; img.style.visibility = ''; go();
    held[pictureOf(G.set[G.i + 1])]?.decode?.().catch(() => {});   // unpacked now, so the next one is only drawn
    ahead(G.set.slice(G.i + 1, navigator.connection?.saveData ? G.i + 3 : undefined));   // the rest of the round, next one first
  };
  img.alt = old.alt; img.decoding = 'sync'; img.hidden = false;
  if (img !== old) { old.removeAttribute('id'); img.id = c.flag ? 'flag' : 'view'; old.replaceWith(img); }
  if (ready) return begin();
  waiting = true; queue = [];   // nothing else should slow this one down
  $('clock').firstChild.style.transform = 'scaleX(1)'; $('clock').className = '';
  img.style.visibility = 'hidden';
  img.onload = () => { held[u] = img; if (here()) begin(); };
  img.onerror = () => { if (here()) { $('say').className = 'bad'; $('say').textContent = `This ${c.flag ? 'flag' : 'photo'} didn’t load. Check your connection`; $('skip').textContent = 'Next'; } };
  img.src = u;
  setTimeout(() => { if (here() && !img.naturalWidth) img.onerror(); }, 8000);
}
function dropPicture() { waiting = false; G.set.splice(G.i, 1); G.vs?.splice(G.i, 1); G.set.length ? next() : home(); }
const count = c => `${G.got.length} of ${c.st.length} found`;
function tick() {
  cancelAnimationFrame(raf);
  const c = cur(), left = Math.max(0, secs(c) - elapsed());
  G.el = elapsed();
  // The bar runs down once per clue in a Mystery state, and once per question otherwise.
  const bar = !c.clues ? left / secs(c) : left ? 1 - G.el % CLUE_SECS / CLUE_SECS : 0;
  $('clock').firstChild.style.transform = `scaleX(${bar})`;
  $('clock').className = bar < 1 / 4 ? 'low' : '';
  if (c.clues) showClue(clueAt());
  if (performance.now() - saved > 1000) { saved = performance.now(); keep(); }
  if (left <= 0) return settle(false);
  raf = requestAnimationFrame(tick);
}
function stop() { waiting = false; cancelAnimationFrame(raf); clearTimeout(wait); wait = 0; if (G && G.i < G.set.length) keep(); }

// share is the part of the points earned, for answers that can be close.
function settle(right, share = +right) {
  cancelAnimationFrame(raf);
  const c = cur(), t = Math.min(elapsed(), secs(c)) - (c.clues ? skipped : 0), clue = c.clues && clueAt(Math.min(elapsed(), secs(c))); let r;
  if (c.list) {
    const f = G.got.length / c.st.length;
    r = {pts: Math.round(3000 * f), t, got: G.got, tier: f === 1 ? 'fast' : f >= .6 ? 'mid' : f > 0 ? 'slow' : 'miss'};
    $('say').className = f === 1 ? 'ok' : ''; $('say').textContent = f === 1 ? `All ${c.st.length} in ${t.toFixed(1)} seconds` : `${count(c)}. The rest are crossed.`;
    c.st.forEach(id => { if (!G.got.includes(id)) paint(id, 'miss'); });
  } else {
    // Full points up to 1.5 seconds, then falling to 200 at the buzzer.
    const pts = Math.round((1000 - 800 * Math.max(0, t - 1.5) / (QUICK_SECS - 1.5)) * share);
    r = right ? {pts, t, tier: t < 4 ? 'fast' : t < 8 ? 'mid' : 'slow'} : {pts, t, tier: 'miss'};
    if (clue && right) { r.pts = cluePoints(clue); r.tier = clue < 3 ? 'fast' : clue < 4 ? 'mid' : 'slow'; }
    $('fx').replaceChildren(); stage.off();
    c.st.forEach(id => paint(id, r.tier + ' pop'));
    if (right && c.st[0]) burst(c.st[0]);
    $('say').className = right ? 'ok' : 'bad';
    $('say').textContent = right ? `${c.a} in ${t.toFixed(1)} seconds, +${r.pts}` : c.tap ? `${c.a} is the crossed one` : `It was ${c.a}`;
    if (clue) {
      r.note = right ? `Clue ${clue}: ${stage.clue(clue)}` : `Not found. ${stage.clue(clue)}`;
      if (right) $('say').textContent = `${c.a} on clue ${clue}, +${fmt(r.pts)}`;
    }
    if (c.shape && TWINS[c.st[0]] && right) $('say').textContent += `. ${TWINS[c.st[0]]} counts too`;
    if ((c.clues || c.shape) && S[c.st[0]].a < 1500) dot(S[c.st[0]].c, 30, 'ring');
    if (c.tap) { r.note = mapGame.note(right); if (!right && S[c.st[0]].a < 1500) dot(S[c.st[0]].c, 30, 'ring'); }
  }
  if (c.photo) { credit($('maker'), c.photo); r.note = PHOTOS[c.photo][0]; }   // what it shows, now that it can't give the answer away
  if (c.pick) for (const b of $('picks').children) if (isRight(c, b.value)) b.className = 'right';
  const port = AIRPORT_OF.get(c.q);
  if (port?.was) { r.note = `${c.a}. ${port.code} was ${port.was}`; $('say').textContent += `. ${port.code} was ${port.was}`; }
  const duel = DUELS.of.get(c.q);
  if (duel) { $('source').className = 'seen'; $('picks').classList.add('seen'); r.note = `${duel.ask} ${duel.two.map(two => two.join(': ')).join('. ')}`; }
  rounds.done(c, r, right);
  Stats.record(c, r);
  G.done.push(r); G.i++; G.el = 0; G.got = [];
  $('score').textContent = standing(); $('guess').value = ''; $('guess').placeholder = 'Enter for next'; $('skip').textContent = 'Next';
  // A right answer moves straight on: just long enough to see it turn black, or for the last letters of a typed answer to land.
  // A wrong answer or a guessed distance stays long enough to read the right one, and longer where there are several things to read.
  const pause = right && !c.miles ? (c.pick || c.tap ? 250 : 400) : c.list ? 2500 : c.rank ? 1800 : 1200;
  keep(); wait = setTimeout(() => { next(); moved = performance.now(); }, pause);
}
// A second tap meant for the last question, or for its Next button, must not answer or skip the new one.
let moved = -1e9;
const tooSoon = () => performance.now() - moved < 250;
function check(final) {
  if (!G || wait || waiting) return;
  const c = cur(), g = norm($('guess').value); if (!g) return;
  if (c.miles) return final ? rounds.miles(c, $('guess').value) : undefined;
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
  if (final && c.clues) {
    // Only a state costs a clue, so a slip of the keyboard is free.
    const s = FIFTY.find(s => norm(s.n) === g) || FIFTY.find(s => near(g, norm(s.n)));
    if (s) return nextClue(`Not ${s.n}. `);
    $('say').className = 'bad'; $('say').textContent = 'That isn’t a state, try again'; $('guess').select(); return shake();
  }
  if (final) { $('say').className = 'bad'; $('say').textContent = 'Not that one, try again'; $('guess').select(); shake(); }
}
function shake() { $('form').classList.remove('no'); void $('form').offsetWidth; $('form').classList.add('no'); }

// Ending one of these rounds early still shows the results so far.
function leave() {
  if (!$('end').hidden || !RUNS[G?.mode] || !G.done.length) { home(); START.reopen(); return; }
  G.set.length = G.i = G.done.length; finish();
}

function finish() {
  stop(); show('end'); repaint(); rounds.recap(G.set.slice(0, G.done.length)); $('guess').blur();
  const daily = G.mode === 'daily', right = G.done.filter((r, i) => !G.set[i].list && r.tier !== 'miss').length, quick = G.set.filter(c => !c.list).length;
  if (daily) {
    const s = load('streak', {n: 0, last: 0});
    if (s.last < G.day) save('streak', {n: s.last === G.day - 1 ? s.n + 1 : 1, last: G.day});
    Stats.finished(G.day, total());
  }
  const top = load('best', {}); let record = false;
  if (!daily && G.mode !== 'list' && G.mode !== 'missed' && G.mode !== 'challenge' && total() > (top[G.mode] || 0)) { record = !!top[G.mode]; top[G.mode] = total(); save('best', top); }
  $('step').textContent = ''; $('score').textContent = daily ? `${load('streak', {n: 1}).n}-day streak` : '';
  $('which').textContent = daily ? `Game ${G.day}` : MODES[G.mode][0];
  const run = RUNS[G.mode];
  $('total').textContent = run ? `${right} of ${quick}` : fmt(total());
  const li = G.set.findIndex(c => c.list), parts = [];
  if (quick) parts.push(`${right} of ${quick} questions right`);
  if (li >= 0) parts.push(`${G.done[li].got.length} of ${G.set[li].st.length} on the list`);
  const time = G.done.reduce((n, r) => n + r.t, 0);
  $('sum').textContent = `${run ? `${fmt(total())} points, ${(time / quick).toFixed(1)} seconds per ${run} on average.` : `Out of ${fmt(best())}. ${parts.join(', ')}.`}${record ? ' That is your best yet.' : ''}`;
  $('versus').hidden = !G.vs; if (G.vs) $('versus').textContent = verdict();
  $('list').replaceChildren(...G.done.map((r, i) => {
    const c = G.set[i], el = document.createElement('li'), missed = c.list && c.st.filter(id => !r.got.includes(id)).map(id => S[id].n);
    el.innerHTML = '<i></i><span><b></b><small></small></span><span></span>';
    el.children[0].className = r.tier;
    el.querySelector('b').textContent = c.list ? `${r.got.length} of ${c.st.length} found` : c.a;
    el.querySelector('small').textContent = (r.note || Stats.words(c)) + (missed?.length ? `. Missed: ${missed.join(', ')}` : '');
    el.children[2].textContent = !c.list && r.pts ? `${r.t.toFixed(1)} s, ${fmt(r.pts)}` : fmt(r.pts);
    if (G.vs) { const f = document.createElement('small'); f.textContent = `Friend ${fmt(G.vs[i])}`; el.children[2].append(f); }
    return el;
  }));
  const key = G.set.every(c => c.clues) ? ['Clue 1 or 2', 'Clue 3', 'Clue 4 or 5'] : ['Under 4 seconds', 'Under 8 seconds', 'Slower'];
  key.forEach((t, i) => { $('key').children[i].lastChild.textContent = t; });
  $('key').hidden = !quick; $('share').hidden = true; $('copy').textContent = 'Share';
  const left = Stats.missed().length;
  if (G.mode === 'missed') $('sum').textContent += left ? ` ${left} still to retry.` : ' That clears your missed questions.';
  $('retry').hidden = G.mode === 'missed' || right === quick;
  $('again').textContent = daily || G.vs || G.mode === 'missed' && !left ? 'Play a quick round' : G.mode === 'missed' ? 'Keep practicing' : 'Play again';
  document.dispatchEvent(new Event('round-over'));
}
// The result, with a link to the same questions where links can carry them.
function shareText() {
  const sq = {fast: '⬛', mid: '🔳', slow: '🔲', miss: '⬜'}, li = G.set.findIndex(c => c.list);
  const lines = [`KnowMy50 ${G.mode === 'daily' ? 'game ' + G.day : MODES[G.mode][0].toLowerCase()}: ${RUNS[G.mode] ? `${G.done.filter(r => r.tier !== 'miss').length} of ${G.done.length}` : `${fmt(total())} of ${fmt(best())}`}`];
  const row = G.done.filter((r, i) => !G.set[i].list).map(r => sq[r.tier]); for (let i = 0; i < row.length; i += 10) lines.push(row.slice(i, i + 10).join(''));
  if (li >= 0) lines.push(`List: ${G.done[li].got.length} of ${G.set[li].st.length}`);
  const link = challengeLink();
  lines.push(...link ? ['Can you beat me? Same questions:', link] : [SITE]);
  return lines.join('\n');
}

/* ---------- challenge a friend ---------- */
// G.vs holds the friend's points for each question. The link itself is read and written in challenge.js.
let dared = null;
const sum = list => list.reduce((a, b) => a + b, 0);
const things = set => {
  const n = set.filter(c => !c.list).length, long = set.find(c => c.list);
  const list = long && (secs(long) < 60 ? `${secs(long)}-second list` : `${secs(long) / 60}-minute list`);
  return [n && `${n} question${n === 1 ? '' : 's'}`, list && (n ? 'a ' + list : list)].filter(Boolean).join(' and ');
};
function challengeLink() {
  const odd = G.set.filter(c => !DUELS.of.has(c.q)), known = odd.length && new Set(everyQuestion().map(Challenge.code));   // slow, so skipped for a whole round of This or That
  if (!odd.every(c => known.has(Challenge.code(c)))) return '';   // a kind of question that links can't carry yet
  return SITE + Challenge.write(G.set, G.done.map(r => r.pts), G.mode === 'daily' ? G.day : 0);
}
// Opens the challenge in the address, if there is one.
function dare() {
  if (!location.hash.startsWith('#vs=')) return false;   // before making every question, which is slow
  const d = Challenge.read(location.hash, everyQuestion());
  stop(); G = null; show('dare'); fill();
  $('step').textContent = 'Challenge'; $('score').textContent = '';
  const ok = !!d.set?.length, n = d.set?.length + d.lost;
  dared = ok ? d : null;
  $('dare-go').hidden = !ok; $('dare-home').textContent = ok ? 'Not now' : 'See all games'; $('dare-home').className = ok ? 'bare' : 'go';
  if (!ok) {
    $('dare-title').textContent = d.broken ? 'This link is incomplete' : 'This challenge has expired';
    $('dare-text').textContent = d.broken ? 'Part of it went missing on the way. Ask your friend to copy it again.' : 'Its questions have been replaced since your friend played.';
    return true;
  }
  // Today's daily game counts as today's daily game, and one already played goes straight to the result.
  const old = load('daily', null), mine = old?.day === today() ? old : null;
  d.daily = d.day === today() && Challenge.same(d.set, mine ? mine.set : dailySet(d.day)) ? mine || {mode: 'daily', day: d.day, set: d.set, i: 0, el: 0, got: [], done: []} : null;
  const over = d.daily && d.daily.i >= d.set.length;
  $('dare-title').textContent = `A friend scored ${fmt(sum(d.points))}`;
  $('dare-text').textContent = (over ? 'You already played this one today.' : `You get the same ${things(d.set)}${d.daily ? ', and it counts as today’s game' : ''}.`)
    + (d.lost ? ` ${d.lost} of the ${n} your friend played ${d.lost === 1 ? 'has' : 'have'} changed since, so ${d.lost === 1 ? 'it is' : 'they are'} left out of both scores.` : '');
  $('dare-go').textContent = over ? 'See who won' : 'Beat that score';
  return true;
}
function takeDare() {
  G = dared.daily || {mode: 'challenge', day: today(), set: dared.set, i: 0, el: 0, got: [], done: []};
  G.vs = dared.points; run();
}
function verdict() {
  const them = sum(G.vs), gap = total() - them;
  return `${gap > 0 ? `You win by ${fmt(gap)}.` : gap < 0 ? `Your friend wins by ${fmt(-gap)}.` : 'It’s a tie.'} Your friend scored ${fmt(them)}.`;
}
// The running score. In a challenge it also shows where the friend stood at the same point.
const standing = () => G.vs ? `${fmt(total())} vs ${fmt(sum(G.vs.slice(0, G.done.length)))}` : fmt(total());

/* ---------- learn ---------- */
let L = null;   // {k: topic, i: card} while a card is open
const ordinal = n => n + (n % 100 > 10 && n % 100 < 14 ? 'th' : ['th', 'st', 'nd', 'rd'][n % 10] || 'th');
const upper = s => s[0].toUpperCase() + s.slice(1);
const ids = s => s ? s.split(' ') : [];

// People and size of each state with where it ranks, from states.txt. Size counts water.
const [PEOPLE_IN, SIZE_OF] = [7, 5].map(col => {
  const all = FIGURES.states.map(([, row]) => row.split('|').map(x => x.trim())).map(v => [idOf(v[0]), +v[col]]).filter(([id]) => JOINED.some(j => j[0] === id)).sort((a, b) => b[1] - a[1]);
  return Object.fromEntries(all.map(([id, n], i) => [id, {n, rank: `${ordinal(i + 1)} of ${all.length}`}]));
});
const inMillions = n => n < 1e6 ? fmt(Math.round(n / 1000) * 1000) : `${(n / 1e6).toFixed(1)} million`;
function stateCard([id, date], i) {
  const schools = [...SCHOOLS, ...MORE.flatMap(b => b.school || []), ...MORE_SCHOOLS].filter(r => r[0] === id).slice(0, 2).map(r => `${upper(r[1].replace(/^the /, ''))} ${r[2].split('/')[0]}`);
  const teams = Object.values(TEAMS).flat().filter(r => r[0] === id).flatMap(r => r[2].split('/').map(n => `${r[1]} ${n}`)), more = teams.length - 4;
  return {h: `${S[id].n} (${id})`, state: id, photo: PHOTOS['state-' + id] && 'state-' + id, on: id, see: id, rows: [
    ['Nickname', [NICKNAMES[id]].flat().map(n => upper(n.replace(/^the /, ''))).join(', ')], ['Capital', CAPITALS[id]], ['Joined', `${ordinal(i + 1)} state, ${date}`],
    ['Population', `${inMillions(PEOPLE_IN[id].n)}, ${PEOPLE_IN[id].rank}`], ['Size', `${fmt(SIZE_OF[id].n)} square miles, ${SIZE_OF[id].rank}`],
    ['Highest point', HIGHEST[id]], ['College teams', schools.join(', ')], ['Pro teams', teams.slice(0, 4).join(', ') + (more > 0 ? ` and ${more} more` : '')]
  ].filter(r => r[1])};
}
DECKS.states.cards = JOINED.map(stateCard);
DECKS.skylines.cards = SKYLINES.map(([photo, city, st, x, y, t]) => ({photo, h: `${city}, ${S[st].n}`, t, part: st, see: st, pins: [[[x, y], city]]}));

function topics() {
  show('learn'); document.body.classList.add('topics'); L = null; fill();
  $('topics').hidden = false; $('card').hidden = true; $('step').textContent = $('score').textContent = '';
  const at = load('learn', {});
  for (const [k, d] of Object.entries(DECKS)) {
    const n = d.cards.length, on = at[k] || 0, b = $('deck-' + k);
    b.querySelector('.count').textContent = !on ? `${n} cards` : on >= n ? 'Finished' : `Card ${on + 1} of ${n}`;
    b.style.setProperty('--done', Math.min(1, on / n));
  }
  covers();
}
// The picture on each topic: the deck's cover photo or four flags, or what its first card shows.
const coverOf = d => ({photo: d.cover || d.cards[0].photo, flags: d.flags || d.cards[0].flags});
const showCover = i => { i.src = i.dataset.src; i.removeAttribute('data-src'); };
const coversLeft = () => [...$('decks').querySelectorAll('img[data-src]')];
const covers = () => coversLeft().forEach(showCover);
// One at a time while the start page is open, so that the topics open with their photos in place.
async function coversAhead() { for (let i; (i = coversLeft()[0]);) { showCover(i); await i.decode().catch(() => {}); } }
function learn(k, i = load('learn', {})[k] || 0) {
  const d = DECKS[k], n = d.cards.length;
  if (i > n) i = 0;
  const fresh = !L; show('learn'); L = {k, i: Math.max(0, i)}; save('learn', {...load('learn', {}), [k]: L.i});
  document.body.classList.toggle('states', k === 'states');
  $('topics').hidden = true; $('card').hidden = false;
  $('step').textContent = ''; $('score').textContent = L.i < n ? `${L.i + 1} of ${n}` : '';
  const c = d.cards[L.i], done = !c;
  $('fact').textContent = done ? `That’s all ${n} cards` : c.h;
  $('why').textContent = done ? `Next, see how much of it stuck. ${d.test ? d.test + ',' : `${n > 15 ? 'Fifteen questions' : 'One question per card'},`} against the clock.` : c.t || '';
  $('why').hidden = !$('why').textContent;
  $('rows').replaceChildren(...(c?.rows || []).flatMap(r => r.map((t, j) => { const e = document.createElement(j ? 'dd' : 'dt'); e.textContent = t; return e; })));
  const key = c?.solid || c?.striped ? [['got', c.solid], ['part', c.striped]].filter(x => x[1]) : [];
  $('fills').replaceChildren(...key.map(([cls, t]) => { const s = document.createElement('span'), b = document.createElement('i'); b.className = cls; s.append(b, t); return s; }));
  $('tap').hidden = k !== 'states' || done;
  picture(c || coverOf(d));
  ahead(d.cards.slice(L.i + 1, L.i + 5).flatMap(pictures));   // so the next photos are already here
  $('prev').disabled = !L.i; $('more').textContent = done ? 'Test yourself' : 'Next'; $('restart').hidden = !done;
  if (done) return fill();
  drawCard(c, fresh);
}
// What a card shows behind its headline: a photo, or flags. A state's card has its flag on the photo.
const pictures = c => [...(PHOTOS[c.photo] ? [{photo: c.photo}] : []), ...ids(c.flags || c.state).map(flag => ({flag}))];
// A picture that has already loaded is put in as it is, so it shows at once.
function image(c, alt) {
  const u = pictureOf(c), done = held[u]?.complete && held[u].naturalWidth && !held[u].isConnected, img = done ? held[u] : new Image();
  img.alt = alt; img.decoding = 'sync'; img.hidden = false; img.onerror = () => { img.hidden = true; }; if (!done) img.src = u;
  return img;
}
function picture(c) {
  const has = PHOTOS[c.photo], list = ids(c.flags || c.state), img = has ? image({photo: c.photo}, has[0]) : new Image(), old = $('photo');
  old.removeAttribute('id'); img.id = 'photo'; img.hidden = !has; old.replaceWith(img);
  $('flags').hidden = !list.length; $('flags').className = c.state ? 'one' : 'n' + list.length;
  $('flags').replaceChildren(...list.map(id => image({flag: id}, `Flag of ${S[id].n}`)));
  $('credit').hidden = !has; if (has) credit($('credit'), c.photo);
}
// The credit that has to go with a photo. While the photo is a question, how is 'secret': it leaves out what it shows and the link that would tell.
// 'short' is for the list under the topics.
function credit(to, key, how) {
  const [shows, by, licence, file] = PHOTOS[key], link = (text, href) => { const a = document.createElement('a'); a.textContent = text; a.href = href; if (to.id === 'maker') a.target = '_blank'; return a; };
  const [, kind, version, place] = licence.match(/^CC (BY(?:-SA)?) ([\d.]+) ?(\w*)/) || [], page = 'https://commons.wikimedia.org/wiki/File:' + encodeURIComponent(file.replaceAll(' ', '_'));
  const terms = kind ? link(licence, `https://creativecommons.org/licenses/${kind.toLowerCase()}/${version}/${place ? place + '/' : ''}`) : by && licence !== 'CC0' ? licence.toLowerCase() : licence;
  if (how === 'short') return to.replaceChildren(link(shows, page), ', ', by ? by + ', ' : '', terms);
  to.replaceChildren(how ? 'Photo: ' : `${shows}. `, by ? by + ', ' : '', terms, ', ', how ? 'Wikimedia Commons' : link('Wikimedia Commons', page));
}
// The part of the map to show: the states asked for, with room around them, in the map's own shape.
function around(list) {
  if (!list.length) return WHOLE;
  const b = list.map(id => path[id].getBBox()), x0 = Math.min(...b.map(b => b.x)), y0 = Math.min(...b.map(b => b.y)), x1 = Math.max(...b.map(b => b.x + b.width)), y1 = Math.max(...b.map(b => b.y + b.height));
  const w = Math.max((x1 - x0) * 1.5, (y1 - y0) * 1.5 * WHOLE[2] / WHOLE[3], 150);
  if (w >= WHOLE[2]) return WHOLE;
  const hgt = w * WHOLE[3] / WHOLE[2];
  return [(x0 + x1 - w) / 2, (y0 + y1 - hgt) / 2, w, hgt];
}
function drawCard(c, still) {
  for (const s of STATES) paint(s.id, '');
  $('fx').replaceChildren(); ids(c.part).forEach(id => paint(id, 'part')); ids(c.on).forEach(id => paint(id, 'got'));
  // Solid states go last so their outlines stay whole.
  ids(c.on).forEach(id => $('land').append(path[id]));
  const to = around(ids(c.see));
  if (still) look(to);
  look(to, () => annotate(c, to));
}
const add = (tag, at, text) => { const e = document.createElementNS(NS, tag); for (const k in at) e.setAttribute(k, at[k]); if (text) e.textContent = text; $('fx').append(e); return e; };
const spot = ([at]) => SPOTS[at] || at;   // a pin is a key in SPOTS, or a place on the map
function annotate(c, view) {
  const u = view[2] / ($('map').clientWidth || 1), [vx, vy, vw, vh] = view, taken = [];
  const free = b => b.x > vx + 4 * u && b.y > vy + 4 * u && b.x + b.width < vx + vw - 4 * u && b.y + b.height < vy + vh - 4 * u && !taken.some(t => b.x < t.x + t.width && t.x < b.x + b.width && b.y < t.y + t.height && t.y < b.y + b.height);
  const label = (text, spots, cls) => {
    const e = add('text', {class: cls, 'font-size': (cls === 'pin' ? 15 : 13) * u}, text);
    for (const [x, y, anchor] of spots) { e.setAttribute('x', x); e.setAttribute('y', y); e.setAttribute('text-anchor', anchor); const b = e.getBBox(); if (free(b)) { taken.push(b); return true; } }
    e.remove(); return false;
  };
  if (c.overlay) {   // the usual inset is drawn at 35% of the scale of the lower 48
    const b = path.AK.getBBox();
    for (const cls of ['real case', 'real']) add('path', {d: S.AK.d, class: cls, transform: `translate(440 300) scale(${1 / .35}) translate(${-b.x - b.width / 2} ${-b.y - b.height / 2})`});
    label('Alaska at its true size', [[480, 230, 'middle']], 'pin');
  }
  if (c.line) { add('path', {d: LINES[c.line], class: 'case'}); add('path', {d: LINES[c.line], class: 'river'}); }
  if (c.away) {   // an arrow towards a place too far off to be on the map
    const [text, [x1, y1], [x2, y2]] = c.away, t = Math.atan2(y2 - y1, x2 - x1), tip = a => `${x2 - 11 * u * Math.cos(t + a)} ${y2 - 11 * u * Math.sin(t + a)}`;
    add('path', {d: `M${x1} ${y1}L${x2} ${y2}M${tip(.5)}L${x2} ${y2}L${tip(-.5)}`, class: 'river'});
    for (let i = 0; i <= 4; i++) taken.push({x: x1 + (x2 - x1) * i / 4 - 6 * u, y: y1 + (y2 - y1) * i / 4 - 6 * u, width: 12 * u, height: 12 * u});
    label(text, [[x2 + 14 * u, y2 + 5 * u, 'start'], [x2, y2 + 24 * u, 'middle'], [x2 - 14 * u, y2 + 5 * u, 'end'], [x2, y2 - 30 * u, 'middle']], 'pin');
  }
  if (vw < WHOLE[2] * .8 && !c.away) {   // a small map of the whole country shows where this is
    const w = vw * .24, h = w * WHOLE[3] / WHOLE[2], lit = [...ids(c.on), ...ids(c.part)], m = 8 * u;
    // In the corner that covers the least of what the card is about.
    const cost = ([x, y]) => { let n = 0; for (let i = 0; i <= 8; i++) for (let j = 0; j <= 6; j++) n += lit.some(id => path[id].isPointInFill(new DOMPoint(x + w * i / 8, y + h * j / 6))); return n + 9 * (c.pins || []).map(spot).filter(p => p[0] > x - m && p[0] < x + w + m && p[1] > y - m && p[1] < y + h + m).length; };
    const R = vx + vw - w - m, B = vy + vh - h - m, [x, y] = [[R, B], [vx + m, B], [R, vy + m], [vx + m, vy + m]].map(p => [p, cost(p)]).sort((a, b) => a[1] - b[1])[0][0];
    add('rect', {x: x - 5 * u, y: y - 5 * u, width: w + 10 * u, height: h + 10 * u, class: 'frame'});
    const s = add('svg', {x, y, width: w, height: h, viewBox: WHOLE.join(' '), style: `--part:var(--ink);--line:${WHOLE[2] * u / w * .5}px`}), use = document.createElementNS(NS, 'use'); use.setAttribute('href', '#land'); s.append(use);
    if (c.state && S[c.state].a < 1500) { const o = document.createElementNS(NS, 'circle'); for (const [k, v] of Object.entries({cx: S[c.state].c[0], cy: S[c.state].c[1], r: 42, class: 'here'})) o.setAttribute(k, v); s.append(o); }
    taken.push({x: x - 9 * u, y: y - 9 * u, width: w + 18 * u, height: h + 18 * u});
  }
  const pins = [...(c.pins || []).map(p => [spot(p), p[1]]), ...(c.state ? [[CAPITAL_AT[c.state], CAPITALS[c.state]]] : [])];
  for (const [[x, y]] of pins) taken.push({x: x - 7 * u, y: y - 7 * u, width: 14 * u, height: 14 * u});
  for (const [[x, y], t] of pins) {
    add('circle', {cx: x, cy: y, r: 6 * u, class: 'spot'});
    label(t, [[x + 11 * u, y + 5 * u, 'start'], [x - 11 * u, y + 5 * u, 'end'], [x, y - 13 * u, 'middle'], [x, y + 23 * u, 'middle'], [x + 9 * u, y - 11 * u, 'start'], [x - 9 * u, y - 11 * u, 'end'], [x + 9 * u, y + 21 * u, 'start'], [x - 9 * u, y + 21 * u, 'end']], 'pin');
  }
  const names = c.state ? S[c.state].nb.filter(id => id !== 'DC') : [...new Set([...ids(c.on), ...ids(c.part), ...ids(c.away && c.see)])];
  for (const id of names.sort((a, b) => S[b].a - S[a].a)) {
    const spots = middle(id, view, u).map(([x, y]) => [x, y + 5 * u, 'middle']);
    label(S[id].n, spots, 'name') || label(id, spots, 'name');
  }
}
// Places inside the visible part of a state for its name, roomiest first.
function middle(id, [x, y, w, h], u) {
  const pts = [], out = [];
  for (let i = 1; i < 28; i++) for (let j = 1; j < 17; j++) {
    const p = new DOMPoint(x + w * i / 28, y + h * j / 17);
    (path[id].isPointInFill(p) ? pts : out).push([p.x, p.y]);
  }
  const room = p => Math.min(...out.map(o => Math.hypot(p[0] - o[0], (p[1] - o[1]) * 1.6)), (p[0] - x) * .7, (x + w - p[0]) * .7, p[1] - y, y + h - p[1]);
  const c = S[id].c, near = c[0] > x + 40 * u && c[0] < x + w - 40 * u && c[1] > y + 12 * u && c[1] < y + h - 12 * u;
  return [...(near ? [c] : []), ...pts.map(p => [p, room(p)]).sort((a, b) => b[1] - a[1]).slice(0, 12).map(p => p[0])];
}
$('decks').innerHTML = Object.entries(DECKS).map(([k, d]) => {
  const {photo, flags} = coverOf(d), urls = photo ? [photoUrl(photo)] : ids(flags).slice(0, 4).map(flagUrl);
  return `<button id="deck-${k}"><span class="pic${photo ? '' : ' flags'}">${urls.map(u => `<img data-src="${u}" alt="" decoding="sync">`).join('')}</span><span class="words">${d.name}<small><span class="about">${d.about}. </span><span class="count"></span></small></span></button>`;
}).join('');
$('covers').replaceChildren('Photos on this page: ', ...Object.values(DECKS).map(d => coverOf(d).photo).filter(p => PHOTOS[p]).flatMap((p, i) => { const s = document.createElement('span'); credit(s, p, 'short'); return [i ? '; ' : '', s]; }), '. All from Wikimedia Commons, cropped.');
for (const k in DECKS) $('deck-' + k).addEventListener('click', () => { const i = load('learn', {})[k] || 0; learn(k, i >= DECKS[k].cards.length ? 0 : i); });
$('learn').addEventListener('click', topics);
$('more').addEventListener('click', () => L.i < DECKS[L.k].cards.length ? learn(L.k, L.i + 1) : start('test-' + L.k));
$('prev').addEventListener('click', () => learn(L.k, L.i - 1));
$('restart').addEventListener('click', () => learn(L.k, 0));
$('land').addEventListener('click', e => { const s = L?.k === 'states' && STATES.find(s => path[s.id] === e.target), i = s ? JOINED.findIndex(j => j[0] === s.id) : -1; if (i >= 0) learn('states', i); });
addEventListener('keydown', e => {
  if (!L || e.altKey || e.ctrlKey || e.metaKey) return;
  if (e.key === 'ArrowRight' && L.i < DECKS[L.k].cards.length) learn(L.k, L.i + 1);
  if (e.key === 'ArrowLeft' && L.i) learn(L.k, L.i - 1);
});
addEventListener('resize', () => { const c = L && DECKS[L.k].cards[L.i]; if (c) drawCard(c, true); });

/* ---------- light and dark ---------- */
// White unless the player picks black, whatever the device is set to.
const isDark = () => document.documentElement.dataset.theme === 'dark';
const nameTheme = () => { $('theme').title = isDark() ? 'Switch to light mode' : 'Switch to dark mode'; $('theme').setAttribute('aria-label', $('theme').title); };
$('theme').addEventListener('pointerdown', e => e.preventDefault());   // keeps the cursor in the answer box
$('theme').addEventListener('click', () => { const t = isDark() ? 'light' : 'dark'; document.documentElement.dataset.theme = t; save('theme', t); nameTheme(); });
nameTheme();

/* ---------- controls ---------- */
// The cards are drawn by start.js. A round whose file didn't load loses its card.
const button = START.button;
for (const k in CARDS) if (k === 'duels' ? !DUELS.rounds.mix : !MODES[k]) $('mode-' + k).remove();
for (const k of PRACTICE) if (!HARD[k]) $('mode-' + k).addEventListener('click', () => start(k));
for (const [easy, hard] of Object.entries(HARD)) $('mode-' + easy).addEventListener('click', () => {
  $('level-name').textContent = MODES[easy][0].split(',')[0];
  $('levels').innerHTML = button('level-easy', 'Easy', MODES[easy][1]) + button('level-hard', 'Hard', MODES[hard][1]);
  for (const [id, k] of [['level-easy', easy], ['level-hard', hard]]) $(id).addEventListener('click', () => { $('level').close(); start(k); });
  $('level').showModal();
});
if (DUELS.rounds.mix) {
  $('mode-duels').addEventListener('click', () => $('duels').showModal());
  $('duel-topics').innerHTML = Object.entries(DUELS.rounds).map(([k, r]) => `<h4>${r.name}</h4>${['easy', 'hard'].map(level => `<button id="vs-${k}-${level}" aria-label="${r.name}, ${level}">${level === 'easy' ? 'Easy' : 'Hard'}</button>`).join('')}`).join('');
  for (const b of $('duel-topics').querySelectorAll('button')) b.addEventListener('click', () => { $('duels').close(); start(b.id); });
}
for (const id of ['level', 'duels']) {
  $(id + '-close').addEventListener('click', () => $(id).close());
  $(id).addEventListener('click', e => { if (e.target === $(id)) $(id).close(); });   // a click outside the box
}
$('daily').addEventListener('click', () => start('daily'));
$('back').addEventListener('click', () => document.body.classList.contains('inside') ? $('places-back').click() : $('lesson').hidden ? leave() : L ? topics() : home()); $('menu').addEventListener('click', home);
$('again').addEventListener('click', () => start(G.mode === 'daily' || G.vs || G.mode === 'missed' && !Stats.missed().length ? 'quick' : G.mode));
$('retry').addEventListener('click', () => start('missed'));
$('guess').addEventListener('input', () => { check(false); if (!wait && G && cur()?.miles) $('skip').textContent = $('guess').value ? 'Enter' : 'Skip'; });
$('form').addEventListener('submit', e => { e.preventDefault(); wait ? next() : check(true); });
$('skip').addEventListener('pointerdown', e => e.preventDefault());   // keeps the phone keyboard open
$('skip').addEventListener('click', () => { if (!wait && tooSoon()) return; wait ? next() : cur().miles && $('guess').value ? check(true) : waiting ? dropPicture() : cur().clues ? nextClue('') : settle(false); if (!$('ask').hidden) cursor(); });
// Phones open their share sheet. Computers copy the text, since most have no sheet or an awkward one.
async function share(text) {
  if (APP) return APP.share(text);
  if (navigator.share && matchMedia('(pointer: coarse)').matches) try { return await navigator.share({text}); } catch (e) { if (e.name === 'AbortError') return; }
  try { await navigator.clipboard.writeText(text); $('copy').textContent = 'Copied'; }
  catch { $('share').hidden = false; $('share').value = text; $('share').focus(); $('share').select(); }
}
$('copy').addEventListener('click', () => share(shareText()));
$('dare-go').addEventListener('click', takeDare); $('dare-home').addEventListener('click', home);
addEventListener('hashchange', dare);   // a second link opened in the same tab
addEventListener('pagehide', keep);
// account.js brought in progress from another device. Only screens that show it are drawn again.
document.addEventListener('progress-changed', e => {
  const y = scrollY;
  if (e.detail?.start && $('stats-top').hidden || !$('home').hidden) home(); else if (!$('stats-top').hidden) { Stats.open(); scrollTo(0, y); } else if (!$('places-top').hidden) Places.draw();
});
Stats.init({load, save, wipe, paint, start, show: view => { G = null; show(view); }, sports: SPORTS, name: id => S[id].n, title: k => MODES[k]?.[0], easier: k => Object.keys(HARD).find(e => HARD[e] === k), stateAt: el => STATES.find(s => path[s.id] === el)?.id,
  questions: () => ({...BANK, city: ALL_CITIES, air: AIRPORTS.flatMap(airportQs), sky: SKIES, sight: SIGHTS, duel: DUELS.all, ...rounds.topics, find: FIND, shape: SHAPES, mystery: MYSTERIES, school: picked(COLLEGES), team: picked(BANK.team), flag: FIFTY.map(s => flagQ(s.id)), fact: [...BANK.fact, ...FACT_DECKS.flatMap(cardQs)]})});
Places.init({load, save, wipe, paint, show: view => { G = null; show(view); }, name: id => S[id]?.n, states: STATES.toSorted((a, b) => a.n.localeCompare(b.n)), stateAt: mapGame.at,
  dot: at => dot(at, 3.2 * box[2] / ($('map').clientWidth || 1), 'place')});
dare() || home();
START.ready();
})();
