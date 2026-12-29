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
// One that doesn't arrive is asked for once more. `short` means that questions are missing, so today's game would not be everyone's.
let short = false;
const file = id => fetch($(id).href).then(r => r.ok ? r.text() : Promise.reject());
const read = (id, add) => file(id).catch(() => file(id)).catch(() => { short = true; LOST(); return ''; }).then(text => {
  let group;
  for (const row of text.split('\n').map(r => r.trim())) {
    if (row[0] === '[') group = row.match(/\w+/)[0].toLowerCase(); else if (row && row[0] !== '#') add(group, row);
  }
});
const CITY = {biggest: [], well: [], harder: [], hard: []};   // [city, state, states with a place of the same name]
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
// Easy mode asks about the best known airports and these. The daily game keeps to the best known.
const FAMILIAR_AIRPORTS = 'SNA OGG BDL CHS BOI OMA RIC ORF MEM OKC TUL DSM BHM TUS ELP RNO GEG EYW SAV MYR PVD ALB SYR PSP BTV ASE JAC FAI COS LIT'.split(' ');
const AIRPORTS = [...AIRPORT.well, ...AIRPORT.harder], placeOf = p => `${p.city}, ${p.home}`;
// The questions one airport gives. The choices for each are worked out in choices().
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
  edge: [...FIFTY.filter(s => {
    const n = s.nb.filter(x => x !== 'DC');
    return n.length > 1 && n.length < 5 && STATES.filter(o => n.every(x => o.nb.includes(x))).length === 1;
  }).map(s => {
    const n = s.nb.filter(x => x !== 'DC').map(x => S[x].n);
    return {q: `Which state borders ${n.slice(0, -1).join(', ')} and ${n.at(-1)}?`, a: s.n, st: [s.id]};
  }), ...more('both', b => b.split(', ').map(t => t.split(' ')).map(([id, x, y]) => ({q: `Which state borders both ${S[x].n} and ${S[y].n}?`, a: S[id].n, st: [id]})))],
  // forms() adds the singular, so Rebel counts for Rebels.
  school: [...SCHOOLS.map(mascot), ...more('school', b => b.map(mascot))],
  team: Object.entries(TEAMS).flatMap(([league, rows]) => rows.map(([st, place, names, also]) => {
    const two = names.includes('/');
    return {q: two ? `Name ${'AEIOFHLMNRSX'.includes(league[0]) ? 'an' : 'a'} ${place} ${league} team` : `What is the ${place} ${league} team called?`,
      a: names.replace('/', ' or '), st: [st], lit: 1, also: names.split('/').flatMap(n => forms(n, also))};
  })),
  flag: FIFTY.map(s => flagQ(s.id)),
  // Add new kinds at the end, since the daily game's order depends on each kind's place here.
  past: more('past', b => b.map(fact)),
  food: [...more('food', b => b.map(fact)), ...more('most', b => b.map(([does, x, st]) => ({q: `Which state ${does} the most ${x}?`, a: S[st].n, st: [st]}))),
    ...more('makers', b => b.map(([x, how, a, st, also]) => fact([`Which ${a === S[st].n ? 'state' : 'city'} ${{start: 'did', invented: 'was', based: 'is'}[how]} ${x} ${how} in?`, a, st, also])))],
  big: CITY.biggest.filter(([c, st]) => !c.includes(S[st].n.slice(0, 7)) && !FACTS.some(f => f[0] === `What is the biggest city in ${S[st].n}?`))
    .map(([c, st]) => ({q: `What is the biggest city in ${S[st].n}${st === 'WA' ? ' state' : ''}?`, a: c, st: [st], from: 3})),
  air: AIRPORT.well.flatMap(airportQs)
};
// Every college. Quick questions, the daily game and the College mascots round stick to the major ones in BANK.school.
// Left out: schools whose own name holds the answer, such as Long Beach State, the Beach.
const COLLEGES = [...BANK.school, ...MORE_SCHOOLS.filter(([, school, a]) => !school.includes(a.replace('The ', ''))).map(mascot)];
const EASY_SCHOOLS = [...BANK.school, ...COLLEGES.filter(c => FAMILIAR_SCHOOLS.some(s => c.q === `What is the mascot of ${s}?`))];
// Every city: the ones quick questions and the daily game use, the harder ones, and the ones only hard mode asks for.
const citiesFrom = (rows, but) => { const had = new Set(but.map(c => c.q)); return cityQ(firsts(rows)).filter(c => !had.has(c.q)); };
const HARDER_CITIES = citiesFrom([...CITY.biggest, ...CITY.well, ...CITY.harder], BANK.city), SMALL_CITIES = citiesFrom(CITY.hard, [...BANK.city, ...HARDER_CITIES]);
const ALL_CITIES = [...BANK.city, ...HARDER_CITIES, ...SMALL_CITIES];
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
// The list in a random order, but with what the player has not been asked yet first, then what was asked longest ago.
// of gives the questions behind an item that is not a question itself. The daily game doesn't use this: it is the same for everyone.
let past = {q: {}, lists: {}};                // the player's history
const given = new Map();                      // questions drawn for a round that may still be on screen
const recall = c => c.list ? past.lists?.[c.q]?.[4] || 0 : Math.max(past.q?.[`${c.q}|${c.a}`]?.[4] || 0, given.get(c.q + c.a) || 0);
function fresh(list, of = c => [c]) {
  past = Stats.history();
  return shuffle(list, Math.random).map(x => [Math.max(...of(x).map(recall)), x]).sort((a, b) => a[0] - b[0]).map(([, x]) => x);
}
const some = (list, n, of) => shuffle(fresh(list, of).slice(0, n), Math.random);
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
    // A clash skips half the deck ahead, or tomorrow would ask the same one. After that it goes a little further each time.
    const deck = decks[k], size = deck.length, half = 1 + (size >> 1), skip = i => day < 5 ? i * half : i && half + Math.floor(size * .17 * (i - 1));
    let i = 0, j = n; while (used.has(deck[j % size].a) || used.has(deck[j % size].st[0])) j = n + skip(++i);
    const c = deck[j % size]; used.add(c.a); c.st[0] && used.add(c.st[0]); return c;
  });
  const lists = deckOn(day, EVERY_LIST, l => l[2], 1492);
  return [...shuffle(picks, rng(day * 7919)), listQ(lists[n % lists.length])];
}
function quickSet() {
  const used = new Set(), out = [], bank = {...BANK, sky: FAMED_SKIES, sight: SIGHTS}, kinds = Object.keys(bank).filter(k => bank[k].length);
  for (const k of shuffle([...kinds, ...kinds], Math.random)) {
    if (out.length === 10) break;
    const c = fresh(bank[k]).find(c => !used.has(c.a)); used.add(c.a); out.push(c);
  }
  return out;
}
// Ten questions about these states, taking turns, each time of another kind.
function weakSet(list) {
  const kinds = PLACES.filter(k => !['air', 'fact'].includes(k)), out = [];
  const piles = list.map(id => shuffle(kinds, Math.random).map(k => fresh(BANK[k].filter(c => c.st.length === 1 && c.st[0] === id))[0]).filter(Boolean));
  for (let i = 0; out.length < 10 && piles.some(p => p[i]); i++) for (const p of shuffle(piles, Math.random)) if (p[i] && out.length < 10) out.push(p[i]);
  return out;
}
// Photos to name, listed in pictures.js. Not in the daily game, so it never waits on a picture.
// Two cities can share a name. The one added later goes by its state too, and the two are never offered together.
const skyName = row => SKYLINES.find(o => o[1] === row[1]) === row ? row[1] : `${row[1]}, ${S[row[2]].n}`;
// The best known cities have a second photo, sky2-<key>, so that a player learns the city and not the picture.
const skyOf = c => c.photo && SKYLINES.find(([key]) => key === c.photo.replace('sky2-', 'sky-'));
const skyQ = (row, photo) => ({q: 'Which city is this?', a: skyName(row), st: [row[2]], pick: 1, photo});
const SKIES = [...SKYLINES.map(row => skyQ(row, row[0])), ...SKYLINES.map(row => skyQ(row, row[0].replace('sky-', 'sky2-')))].filter(c => PHOTOS[c.photo]);
const FAMED_SKIES = SKIES.filter(c => FAMOUS.includes(skyOf(c)[0])), OTHER_SKIES = SKIES.filter(c => !FAMED_SKIES.includes(c));
// n questions with one photo of each answer. An answer with two photos shows them in turns: the player's history counts both as one question.
const byPhoto = (list, n) => some(list.filter((c, i) => list.findIndex(x => x.a === c.a) === i), n).map(c => { const all = list.filter(x => x.a === c.a); return all[(past.q?.[`${c.q}|${c.a}`]?.[0] || 0) % all.length]; });
const sightQ = (s, photo) => ({q: 'Which state is this in?', a: s.n, st: [s.id], pick: 1, photo});
const SIGHTS = [...FIFTY.map(s => sightQ(s, 'state-' + s.id)), ...FIFTY.map(s => sightQ(s, SECOND[s.id] || 'also-' + s.id))].filter(c => PHOTOS[c.photo]);
// National parks, from the Learn cards: which park a photo shows, or which state a park is in. The first is left out where the photo
// could be anywhere (bears, bison, a ranger), the second where the park is in several states or none, or says its state's name.
const PARK = 'Which national park is this?', SHORT = {'Great Smoky Mtns': 'Great Smoky Mountains', 'Black Canyon': 'Black Canyon of the Gunnison'};
const VAGUE = ['wind-cave', 'lake-clark', 'gates-arctic'], ALIKE = [['Kobuk Valley', 'Great Sand Dunes', 'White Sands', 'Indiana Dunes', 'Death Valley'],
  ['Wrangell-St. Elias', 'Kenai Fjords', 'Glacier Bay', 'Glacier', 'North Cascades', 'Mount Rainier', 'Denali']];   // these can look the same, so they are never offered together
const PARKS = DECKS.parks.cards.map(c => {
  const name = SHORT[c.pins?.[0][1]] || c.pins?.[0][1] || c.ask[1], st = c.part?.split(' ') || [], one = st.length === 1 && !name.includes(S[st[0]].n);
  return {name, st, pin: c.pins?.[0][0], qs: [...VAGUE.includes(c.photo) ? [] : [{q: PARK, a: name, st, pick: 1, photo: c.photo}],
    ...one ? [{q: `Which state is ${name} National Park in?`, a: S[st[0]].n, st, pick: 1, photo: c.photo}] : []]};
});
const PARK_QS = PARKS.flatMap(p => p.qs);
// The right park and three in other states.
function parkChoices(c, day) {
  const me = PARKS.find(p => p.name === c.a), like = ALIKE.find(a => a.includes(c.a)) || [], rand = seeded(c.photo, day);
  return shuffle([c.a, ...shuffle(PARKS.filter(p => p !== me && !like.includes(p.name) && !p.st.some(x => me.st.includes(x))), rand).slice(0, 3).map(p => p.name)], rand);
}
// Rounds with photos are drawn one ahead, so their first photos can load before the player starts them.
const DRAW = {quick: quickSet, skylines: () => byPhoto(FAMED_SKIES, 20), sights: () => byPhoto(SIGHTS, 20), parks: () => some(PARKS, 20, p => p.qs).map(p => fresh(p.qs)[0]), flags: () => shuffle(FIFTY, Math.random).map(s => flagQ(s.id))};
const coming = {}, made = {}, upcoming = k => { if (!coming[k]) { coming[k] = DRAW[k](); made[k] = Date.now() / 1000; } return coming[k]; };
// Back on the start page, a round drawn ahead is drawn again if another mode has asked one of its questions since.
const redraw = () => { past = Stats.history(); for (const k in coming) if (k !== 'flags' && coming[k]?.some(c => recall(c) > made[k])) delete coming[k]; };
const drawn = k => { const set = upcoming(k); for (const c of set) given.set(c.q + c.a, Date.now() / 1000); delete coming[k]; upcoming(k); return set; };
// The same answer twice running feels like a mistake, so the second one trades places with a question where both fit.
const apart = set => {
  const clash = i => set[i]?.a && (set[i].a === set[i - 1]?.a || set[i].a === set[i + 1]?.a), swap = (i, j) => { [set[i], set[j]] = [set[j], set[i]]; };
  for (let i = 1; i < set.length; i++) for (let j = set.length - 1; j >= 0 && clash(i); j--) { swap(i, j); if (clash(i) || clash(j)) swap(i, j); else break; }
  return set;
};
const FIND = FIFTY.map(s => ({q: `Find ${s.n}`, a: s.n, st: [s.id], tap: 1}));   // answered by tapping, see maptap.js
// The next two hide the map until they are answered, see mystery.js. Shapes were typed until December 29, 2026, and older links still say so.
const TYPED_SHAPES = FIFTY.map(s => ({q: 'Which state has this shape?', a: s.n, st: [s.id], shape: 1})), SHAPES = picked(TYPED_SHAPES);
const TWINS = {CO: 'WY', WY: 'CO'};   // they look alike on their own, so neither is a wrong answer to the other
const MYSTERIES = FIFTY.flatMap(s => [1, 2].map(set => ({q: 'Which state do these clues describe?', a: s.n, st: [s.id], clues: set})));
const clueList = mysteryClues({rows: CLUES, states: STATES, nicknames: NICKNAMES, capitals: CAPITALS, biggest: Object.fromEntries(CITY.biggest.map(([c, st]) => [st, c])),
  landmarks: id => [LANDMARKS, ...MORE.map(b => b.land || {})].flatMap(b => b[id] || []), most: id => MORE.flatMap(b => b.most || []).filter(m => m[2] === id)});
// This or That. Not in the daily game or Quick questions, where a coin toss would be right half the time.
const DUELS = Versus.build(FIGURES, {seeded, shuffle, fresh, code: p => p.st || idOf(p.name)});
// Four answers to pick from, or two in This or That. They stay the same all day, so a friend's link offers them too.
function choices(c, day) {
  if (SQUADS().has(c.q)) return squadChoices(c, day);
  const roads = rounds.wrong(c);
  if (roads) return [c.a, ...shuffle(roads, seeded(c.q, day)).slice(0, 3)].sort((a, b) => a.slice(2) - b.slice(2));
  const duel = DUELS.of.get(c.q); if (duel) return duel.two.map(([name]) => name);
  if (c.q === PARK) return parkChoices(c, day);
  const sky = skyOf(c);
  if (sky) return shuffle([c.a, ...shuffle(SKYLINES.filter(o => o[1] !== sky[1] && (FAMOUS.includes(o[0]) || !FAMOUS.includes(sky[0]))), seeded(c.photo, day)).slice(0, 3).map(skyName)], seeded(c.a, day));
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
  // Where every right name says it, as in Atlanta United, the wrong ones do too. They are made up in the style of other clubs.
  if (tells(me)(out[0])) return shuffle([...out, ...shuffle([`${me.place} United`, `Inter ${me.place}`, `Sporting ${me.place}`, `Racing ${me.place}`, `Real ${me.place}`].filter(n => !me.right.includes(n)), rand).slice(0, 3)], rand);
  for (const o of shuffle(others, rand).sort((a, b) => far(a) - far(b))) { const n = o.names[0]; if (near.length < 9 && !tells(o)(n) && !near.some(x => alike(x, n))) near.push(n); }
  return shuffle([...out, ...shuffle(near, rand).slice(0, 3)], rand);
}
// The right state and three of those nearest to it.
function stateChoices(c, day) {
  const st = c.st[0], not = [st, ...Object.values(CITY).flat().find(([x, s]) => s === st && c.q === `Which state is ${x} in?`)?.[2] || [], ...c.shape ? [TWINS[st]] : []];
  const far = s => Math.hypot(s.c[0] - S[st].c[0], s.c[1] - S[st].c[1]), rand = seeded(c.photo || (c.shape ? c.a : c.q), day);   // every photo and every shape asks the same thing
  // Alaska and Hawaii sit out of place on the map, so they only go with each other and the West Coast.
  const near = ['AK', 'HI'].includes(st) ? ['AK', 'HI', 'CA', 'OR', 'WA'].filter(id => !not.includes(id)).map(id => S[id])
    : FIFTY.filter(s => !not.includes(s.id) && s.id !== 'AK' && s.id !== 'HI').sort((a, b) => far(a) - far(b)).slice(0, 7);
  return shuffle([st, ...shuffle(near, rand).slice(0, 3).map(s => s.id)], rand).map(id => S[id].n);
}
// One question from each of 20 airports.
const airportRound = list => some(list, 20, airportQs).map(p => fresh(airportQs(p))[0]);
// Driving distances, interstates, and cities in order of size; see rounds.js.
const PEOPLE = {well: [], harder: []};
for (const [group, row] of FIGURES.populations) {
  const [place, now, , lat, lon] = row.split(' | '), [city, st] = place.split(', ');
  PEOPLE[group].push({city, st, now: +now, lat: +lat, lon: +lon});
}
const rounds = Rounds({once, drives: DRIVES, people: PEOPLE, state: id => S[id].n, shuffle, fresh, seeded, rng, hash, look: b => look(b), whole: [-61, 11, 1021, 598],
  say: (cls, text) => { $('say').className = cls; $('say').textContent = text; }, settle: (right, share) => settle(right, share), waiting: () => wait});
const MODES = {
  quick: [...CARDS.quick, () => drawn('quick')],
  cities: ['Cities, easy', '15 well known, 5 less so', () => [...some(BANK.city, 15), ...some(HARDER_CITIES, 5)]],
  towns: ['Cities, hard', `20 from ${SMALL_CITIES.length} smaller ones`, () => some(SMALL_CITIES, 20)],
  skylines: ['Skylines, easy', '20 famous ones', () => drawn('skylines')],
  horizons: ['Skylines, hard', `20 from ${new Set(OTHER_SKIES.map(c => c.a)).size} smaller cities`, () => byPhoto(OTHER_SKIES, 20)],
  sights: [...CARDS.sights, () => drawn('sights')],
  parks: [...CARDS.parks, () => drawn('parks')],
  airports: ['Airports, easy', '20 from the best known', () => airportRound(AIRPORTS.filter(p => AIRPORT.well.includes(p) || FAMILIAR_AIRPORTS.includes(p.code)))],
  airfields: ['Airports, hard', `20 from all ${AIRPORTS.length} airports`, () => airportRound(AIRPORTS)],
  find: [...CARDS.find, () => some(FIND, 25)],
  mystery: [...CARDS.mystery, () => some(MYSTERIES.filter(c => c.clues === 1), 5).map(c => shuffle(MYSTERIES.filter(x => x.a === c.a), Math.random)[0])],
  shapes: [...CARDS.shapes, () => some(SHAPES, 25)],
  ...rounds.modes,
  caps: [...CARDS.caps, () => shuffle(FIFTY, Math.random).map(s => ({q: `What is the capital of ${s.n}?`, a: CAPITALS[s.id], st: [s.id], lit: 1}))],
  flags: [...CARDS.flags, () => { const set = upcoming('flags'); delete coming.flags; return set; }],
  schools: ['College mascots, easy', '25 well-known schools', () => some(picked(EASY_SCHOOLS), 25)],
  colleges: ['College mascots, hard', `25 from all ${COLLEGES.length.toLocaleString('en-US')} colleges`, () => some(picked(COLLEGES), 25)],
  teams: [...CARDS.teams, () => some(picked(BANK.team), 25)],
  trivia: [...CARDS.trivia, () => shuffle(Object.entries({fact: 5, past: 3, food: 4, land: 8}).flatMap(([k, n]) => some(BANK[k], n)), Math.random)],
  list: [...CARDS.list, () => [fresh(EVERY_LIST.map(listQ))[0]]],
  all: [...CARDS.all, () => [{list: 1, q: 'Name all 50 states', st: FIFTY.map(s => s.id), secs: ALL_SECS}]],
  missed: [...CARDS.missed, () => shuffle(Stats.round(), Math.random)]   // see stats.js
};

// Modes that can also be played as a timer: {mode: its countdown}. The clock counts up, there are no points, a skipped question
// comes back at the end, and the best time for finishing is kept (fifty-fast-times, in seconds, by mode or by the text of a list).
const TIMED = {all: 'Three minutes', list: `${LIST_SECS} seconds`, caps: `${QUICK_SECS} seconds each`, flags: `${QUICK_SECS} seconds each`};

// Rounds that run straight through and count how many you got.
const RUNS = {cities: 'city', towns: 'city', skylines: 'skyline', horizons: 'skyline', sights: 'photo', parks: 'park', airports: 'airport', airfields: 'airport', find: 'state', mystery: 'state', shapes: 'state', drives: 'drive', roads: 'interstate', highways: 'interstate', ranks: 'set', sizes: 'set', caps: 'capital', flags: 'flag', schools: 'school', colleges: 'school', teams: 'team', trivia: 'question', missed: 'question'};

// Rounds with one button that asks for easy or hard: {easy round: hard round}.
const HARD = {cities: 'towns', skylines: 'horizons', airports: 'airfields', ...rounds.modes.roads && {roads: 'highways'}, ...rounds.modes.ranks && {ranks: 'sizes'}, schools: 'colleges'};

const ids = s => s ? s.split(' ') : [];
const FACT_DECKS = Object.keys(DECKS).filter(k => !['states', 'routes', 'skylines'].includes(k));   // the topics with a question on each card
// Every question a topic's cards can ask. A question with no state is about a place outside the 50.
const cardQs = k => DECKS[k].cards.map(({ask: [q, a, st, also]}) => ({q, a, st: ids(st || idOf(a)), also: also?.split(',')}));
// A test for each Learn topic, started from the end of its cards. These have no button under Practice.
for (const [k, d] of Object.entries(DECKS)) {
  if (k !== 'routes') RUNS['test-' + k] = 'question';
  MODES['test-' + k] = [`${d.name} test`, '', () => k === 'states' ? shuffle([...some(BANK.nick, 5), ...some(BANK.cap, 5)], Math.random)
    : k === 'routes' ? (pick => [listQ(EVERY_LIST.find(l => l[0] === pick))])(shuffle(d.cards, Math.random)[0].list)
    : k === 'skylines' ? byPhoto(SKIES, 20)
    : some(cardQs(k), 15)];
}

// The Learn card about a question, as [topic, card], if there is one. The first match counts, so a topic's own card comes before
// the general card of the state.
const CARD_OF = once(() => {
  const all = new Map(), cards = k => DECKS[k].cards, put = (list, k, i) => { for (const c of [list].flat()) { const key = `${c.q}|${c.a}`; if (c && i >= 0 && !all.has(key)) all.set(key, [k, i]); } };
  for (const k of FACT_DECKS) cardQs(k).forEach((c, i) => put(c, k, i));
  // The questions a card names in `answers`: a whole question, or a city for "Which state is it in?".
  const asked = new Map([...ALL_CITIES, ...BANK.land, ...BANK.fact, ...BANK.past, ...BANK.food, ...BANK.big].map(c => [c.q, c]));
  for (const k of FACT_DECKS) cards(k).forEach((c, i) => c.answers?.forEach(q => { const it = asked.get(q.endsWith('?') ? q : `Which state is ${q} in?`); if (it) put(it, k, i); }));
  SKIES.forEach((c, i) => put(c, 'skylines', i));
  // A city's skyline card also shows where it is.
  SKYLINES.forEach(([, city, st], i) => { for (const c of asked.values()) if (c.st[0] === st && (c.q === `Which state is ${city} in?` || [city, `${city} City`].includes(c.a) && /^Which city is |^What is the (second-)?biggest city in /.test(c.q))) put(c, 'skylines', i); });
  PARKS.forEach((p, i) => { put(p.qs, 'parks', i); put(BANK.land.filter(c => c.q === homeTo(`${p.name} National Park`)), 'parks', i); });
  for (const p of AIRPORTS) put(airportQs(p), 'codes', cards('codes').findIndex(c => c.pins.some(x => x[1] === p.code)));
  const caps = Object.entries(CAPITALS).flatMap(([id, a]) => [{q: `What is the capital of ${S[id].n}?`, a, st: [id]}, {q: `${a} is the capital of which state?`, a: S[id].n, st: [id]}]);
  for (const c of caps) put(c, 'capitals', cards('capitals').findIndex(x => x.ask[2] === c.st[0]));
  for (const s of FIFTY) put(flagQ(s.id), 'flags', cards('flags').findIndex(x => ids(x.flags).includes(s.id)));
  for (const c of [...caps, ...BANK.map, ...BANK.nick, ...BANK.edge, ...FIND, ...SHAPES, ...MYSTERIES, ...FIFTY.map(s => flagQ(s.id))]) put(c, 'states', JOINED.findIndex(j => j[0] === c.st[0]));
  return all;
});
// The answer to a question, as a link to its Learn card where there is one. back shows the screen it is on again.
function answerLink(c, back) {
  const at = CARD_OF().get(`${c.q}|${c.a}`); if (!at) return c.a;
  const b = document.createElement('button'); b.type = 'button'; b.className = 'bare'; b.textContent = c.a; b.title = 'See its Learn card';
  b.addEventListener('click', () => { const y = scrollY; learnPage.card(...at, () => { back(); scrollTo(0, y); }); });
  return b;
}
const stateCard = (id, back) => learnPage.card('states', JOINED.findIndex(j => j[0] === id), back);

// This or That has one button too, which opens a list of its topics.
for (const [k, r] of Object.entries(DUELS.rounds)) for (const level of ['easy', 'hard']) {
  MODES[`vs-${k}-${level}`] = [`${r.name}, ${level}`, level === 'easy' ? '20 clear ones' : '20 close calls', r[level]]; RUNS[`vs-${k}-${level}`] = r.run;
}

// Questions about the states a player gets wrong most, started from Stats.
MODES.weak = ['Your weakest states', '', () => Stats.drill(ids => weakSet(ids))]; RUNS.weak = 'question';
// Challenges are played from a friend's link and have no button either.
MODES.challenge = ['Challenge', '', () => []];
// Every question a round can hold, so a challenge link can find its own again.
const everyQuestion = () => [...Object.values(BANK).flat(), ...SKIES, ...SIGHTS, ...PARK_QS, ...FIND, ...SHAPES, ...MYSTERIES, ...DUELS.all, ...rounds.all, ...COLLEGES, ...picked([...COLLEGES, ...BANK.team]), ...ALL_CITIES, ...AIRPORTS.flatMap(airportQs), ...TYPED_CITIES, ...EVERY_LIST.map(listQ), ...['caps', 'all'].flatMap(k => MODES[k][2]()), ...FIFTY.map(s => flagQ(s.id)), ...FACT_DECKS.flatMap(cardQs), ...TYPED_SHAPES];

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
// A flag that is a question (it has a q) doesn't show its state's name until it is answered; see reveal().
const named = c => !!(c?.flag && c.q && NAMED_FLAGS.includes(c.flag));
const pictureOf = c => c?.flag ? flagUrl(named(c) ? `plain/${c.flag}` : c.flag) : c?.photo ? photoUrl(c.photo) : '';
// Loads pictures in the background, two at a time and the latest asked for first, and holds on to them so they show at once.
const held = {}; let queue = [], busy = 0;
function ahead(cards) {
  const urls = cards.flatMap(c => [pictureOf(c), named(c) && flagUrl(c.flag)]).filter(u => u && !held[u]);
  queue = [...new Set([...urls, ...queue])]; pump();
}
function pump() {
  while (busy < 2 && queue.length) {
    const u = queue.shift(), i = held[u] = new Image(); busy++;
    i.onload = () => { busy--; pump(); }; i.onerror = () => { delete held[u]; busy--; pump(); }; i.src = u;
  }
}
// While the start page is open: the pictures in Quick questions, and the first ones of the other rounds, which load the rest
// themselves. From the second visit on, when sw.js looks after the page, also what rounds need to work offline: every flag and
// a few more photos. Someone who only looks in downloads much less this way.
function preload() {
  if (navigator.connection?.saveData) return;
  const [quick, ...rounds] = ['quick', 'skylines', 'sights', 'parks', 'flags'].map(k => upcoming(k).filter(pictureOf)), firsts = n => rounds.flatMap(r => r.slice(0, n));
  ahead([...firsts(1), ...quick, ...(navigator.serviceWorker?.controller ? [...FIFTY.map(s => flagQ(s.id)), ...firsts(3), ...learnPage.firsts()] : [])]);
  learnPage.coversAhead();
}
const whenIdle = job => window.requestIdleCallback ? requestIdleCallback(job) : setTimeout(job, 100);   // Safari has no idle callbacks
const idle = () => whenIdle(preload);
// The slow lists are made while the start page is open, a few at a time so that no tap has to wait for them all.
function prepare(jobs = [loadSpots, loadOutlines, ...DUELS.parts, () => rounds.all, KNOWN, EVERY, Stats.prepare, () => { warm = true; if (!$('home').hidden) countMissed(); }]) {
  if (jobs.length) whenIdle(() => { jobs[0](); prepare(jobs.slice(1)); });
}
const opened = () => { START.shown().then(idle); prepare(); };
document.readyState === 'complete' ? setTimeout(opened) : addEventListener('load', opened);

// What a card shows behind its headline: a photo, or flags. A state's card has its flag on the photo.
const pictures = c => [...(PHOTOS[c.photo] ? [{photo: c.photo}] : []), ...ids(c.flags || c.state).map(flag => ({flag}))];
// The credit that has to go with a photo. While the photo is a question, how is 'secret': it leaves out what it shows and the link that would tell.
// 'short' is for the list under the topics.
function credit(to, key, how) {
  const [shows, by, licence, file] = PHOTOS[key], link = (text, href) => { const a = document.createElement('a'); a.textContent = text; a.href = href; if (to.id === 'maker') a.target = '_blank'; return a; };
  const [, kind, version, place] = licence.match(/^CC (BY(?:-SA)?) ([\d.]+) ?(\w*)/) || [], page = 'https://commons.wikimedia.org/wiki/File:' + encodeURIComponent(file.replaceAll(' ', '_'));
  const terms = kind ? link(licence, `https://creativecommons.org/licenses/${kind.toLowerCase()}/${version}/${place ? place + '/' : ''}`) : by && licence !== 'CC0' ? licence.toLowerCase() : licence;
  if (how === 'short') return to.replaceChildren(link(shows, page), ', ', by ? by + ', ' : '', terms);
  to.replaceChildren(how ? 'Photo: ' : `${shows}. `, by ? by + ', ' : '', terms, ', ', how ? 'Wikimedia Commons' : link('Wikimedia Commons', page));
}

/* ---------- map ---------- */
const NS = 'http://www.w3.org/2000/svg', path = {};
$('map').insertAdjacentHTML('afterbegin', '<pattern id="p-soft" width="7" height="7" patternUnits="userSpaceOnUse"><rect width="7" height="7" class="paper"/><rect width="1.4" height="7" class="inked"/></pattern>');
for (const el of $('land').children) path[el.dataset.st] = el;   // drawn by start.js
const paint = (id, cls) => { path[id].setAttribute('class', cls); if (/pop/.test(cls)) $('land').append(path[id]); };
const wipe = () => { look(); for (const s of STATES) paint(s.id, ''); $('fx').replaceChildren(); };
const fill = () => { look(); for (const s of STATES) paint(s.id, 'k' + s.k); $('fx').replaceChildren(); };
const dot = (c, r, cls) => { const e = document.createElementNS(NS, 'circle'); e.setAttribute('cx', c[0]); e.setAttribute('cy', c[1]); e.setAttribute('r', r); e.setAttribute('class', cls); $('fx').append(e); return e; };
// look() shows the whole country, or the part the player zoomed in on; look(box) shows part of it, and glides there if done is given.
const WHOLE = [-61, 11, 1021, 598];
let box = WHOLE, glide = 0, part = null;   // part: the part the player zoomed in on
const frame = b => { box = b; if (b === WHOLE) $('map').classList.remove('zoomed'); $('map').setAttribute('viewBox', b.join(' ')); const u = b[2] / ($('map').clientWidth || 1); $('map').style.setProperty('--u', u); $('p-soft').setAttribute('patternTransform', `rotate(45) scale(${u})`); zoomButtons(); };
function look(to = part || WHOLE, done) {
  cancelAnimationFrame(glide);
  if (!done) return frame(to);
  const from = box, began = performance.now(), ms = calm.matches || from.every((v, i) => Math.abs(v - to[i]) < 1) ? 0 : 450;
  const step = now => {
    const t = ms ? Math.min(1, Math.max(0, now - began) / ms) : 1, e = t * t * (3 - 2 * t);
    frame(from.map((v, i) => v + (to[i] - v) * e));
    if (t < 1) glide = requestAnimationFrame(step); else done();
  };
  step(began);
}
// The map has come to rest, so names and marks are placed again to suit what is on show.
const zoomed = () => { learnPage.zoomed(box); Places.marks(); };
// Zooming by hand, on every map with something to tap; see zoom.js.
// While zoomed, the map fills its frame and is cut off there. That has to last until it is all the way out again, or it would spill over
// the page on its way. The whole map has a margin in the frame, so a glide starts from and ends at the box that looks the same without one.
function zoomTo(b, slow) {
  const whole = slow ? unpadded() : WHOLE; if (box === WHOLE) box = whole;
  part = b; $('map').classList.add('zoomed');
  look(b || whole, slow && (() => { if (!part) look(); zoomed(); }));
}
function unpadded() {
  const m = $('map'), on = m.classList.contains('zoomed'); m.classList.remove('zoomed');
  const pad = parseFloat(getComputedStyle(m).paddingLeft), w = m.clientWidth, h = m.clientHeight, k = Math.max(WHOLE[2] / (w - 2 * pad), WHOLE[3] / (h - 2 * pad));   // map units to a pixel
  m.classList.toggle('zoomed', on);
  return pad ? [WHOLE[0] - (w * k - WHOLE[2]) / 2, WHOLE[1] - pad * k, w * k, h * k] : WHOLE;
}
const ZOOMS = ['tap', 'places', 'stats', 'states'], zoomButtons = mapZoom({svg: $('map'), whole: WHOLE, most: 12, get: () => box, set: zoomTo, zoomed: () => !!part,
  on: () => ZOOMS.some(c => document.body.classList.contains(c)), fixed: () => document.body.classList.contains('tap'), done: () => zoomed()}).buttons();
const unzoom = () => { part = null; $('map').classList.remove('zoomed'); };   // from the next drawing on
const inView = ([x, y]) => x > box[0] && x < box[0] + box[2] && y > box[1] && y < box[1] + box[3];
// Dots fly out of a state. They have a layer of their own, so they finish while the next question is already up.
const calm = matchMedia('(prefers-reduced-motion: reduce)');
function burst(id, n = 9, far = 75) {
  if (calm.matches || !$('map').getClientRects().length) return;   // no map beside a photo
  const z = box[2] / WHOLE[2];   // the same size on the screen when zoomed in
  for (let i = 0; i < n; i++) { const e = dot(S[id].c, 6 * z, 'bit'), t = i * 2 * Math.PI / n; $('joy').append(e); e.style.setProperty('--x', Math.cos(t) * far * z + 'px'); e.style.setProperty('--y', Math.sin(t) * far * z + 'px'); e.addEventListener('animationend', () => e.remove()); }
}
// The next question draws the map again. The state just answered carries on growing and settling from where it was.
function landed() {
  const c = G.set[G.i - 1], r = G.done.at(-1);
  if (c && r && r.tier !== 'miss' && !c.list && !c.lit && !G.timer) c.st.forEach(id => paint(id, r.tier + ' pop on'));
}
// A finished game: the states you got rise one after another, in the order you answered. all: each sends out dots as well.
function cheer(all) {
  const got = [...new Set(G.done.flatMap((r, i) => r.got || (r.tier === 'miss' ? [] : G.set[i].st)))], gap = Math.min(70, 900 / got.length);
  if (calm.matches) return;
  got.forEach((id, i) => { path[id].style.setProperty('--wait', i * gap + 'ms'); path[id].classList.add('cheer'); });
  if (all) got.filter((id, i) => i % Math.ceil(got.length / 12) === 0).forEach((id, i, few) => setTimeout(() => { if (!$('end').hidden) burst(id); }, 900 * i / few.length));
}
function repaint() {   // everything answered so far
  wipe();
  G.done.forEach((r, i) => G.set[i].st.forEach(id => { if (!r.got || r.got.includes(id)) paint(id, r.tier); else paint(id, 'miss'); }));
}

// Where the city in a question is, as [{at: [x, y], name, st}], for a dot on the map once it is answered. Most questions have one
// city and This or That has two; those about something else have none. The spots come from spots.txt, the part of
// places.txt that the questions need (version.mjs makes it). Until it is here there are no dots.
// outlines.js is big and only State outlines needs it, so it loads after the start page or when that mode starts.
const loadOutlines = once(() => new Promise(done => { const e = document.createElement('script'); e.src = $('outlines').href; e.onload = done; document.head.append(e); }));
let SPOTS = '';
const loadSpots = () => { file('spots').catch(() => '').then(text => { SPOTS = text; }); };
const CALLED = {'New York City': 'New York', 'Jackson Hole': 'Jackson', 'Dallas-Fort Worth': 'Grapevine'};   // the airport is in Grapevine
function spotOf(name, st) {
  const known = CALLED[name] || name;
  for (const n of [known, known.replace(/\bSt\. /, 'Saint '), known.replace(/^Saint /, 'St. '), known.replace(/^St\. /, 'St ')]) {
    const line = `\n${n}|${st}|`, i = SPOTS.indexOf(line);
    if (i >= 0) return [{at: SPOTS.slice(i + line.length).split('\n', 1)[0].split('|').map(Number), name, st}];
  }
  return [];
}
function citiesIn(c) {
  if (!SPOTS || c.list || rounds.mine(c)) return [];
  const duel = DUELS.of.get(c.q), port = AIRPORT_OF.get(c.q), sky = skyOf(c);
  if (duel) {   // counties and states have no spot, and a dot for one side only would be odd
    const two = duel.names.flatMap(n => { const [, name, st] = n.match(/^(.+), (\w\w)$/) || []; return st ? spotOf(name, st) : []; });
    return two.length === 2 ? two : [];
  }
  if (port) return spotOf(port.city, port.home);
  if (sky) return spotOf(sky[1], sky[2]);
  if (c.photo) return [];   // a park or a state
  if (c.st.length !== 1) return [];
  const [, asked] = c.q.match(/^Which state is (.+) in\?$/) || c.q.match(/^(.+) is the capital of which state\?$/) || [];
  return asked ? spotOf(asked, c.st[0]) : /\b(city|capital)\b/i.test(c.q) ? spotOf(c.a, c.st[0]) : [];
}
// The name of the last answer's city stays while the next question is up, unless that one is about the same place.
function dots(c) {
  const all = G.done.map((r, i) => citiesIn(G.set[i])), last = all.at(-1) || [];
  rounds.showCities(all.flat(), !c ? all.flat() : last.some(x => c.st.includes(x.st) || c.q.includes(x.name)) ? [] : last);
}

/* ---------- game ---------- */
// G is plain JSON so a game survives a reload: {mode, day, set, i, el, got, done}
let G = null, t0 = 0, raf = 0, wait = 0, saved = 0;
const cur = () => G.set[G.i], secs = c => G?.timer ? Infinity : c.clues ? CLUE_SECS * stage.count() : c.secs || QUICK_SECS;
// Speed is most of the score. An answer is worth everything for a moment, long enough to read the question and type,
// then loses half its worth again and again, so one that took long enough to look up earns little.
// Daily games before SPEEDY, and friend links made under the old rules, keep the old points, so everyone compared played by the same rules.
const SPEEDY = 3, speedy = () => G.mode === 'daily' ? G.day >= SPEEDY : !G.old;
const fade = (late, half, least) => Math.max(least, .5 ** (Math.max(0, late) / half));
function worth(c, t) {
  if (G.timer) return 0;
  if (!speedy()) return 1000 - 800 * Math.max(0, t - 1.5) / (QUICK_SECS - 1.5);
  const [free, half] = c.rank ? [5, 4] : c.miles ? [4, 2.5] : c.pick || c.tap ? [2, 2.5] : [2 + .25 * Math.min(12, c.a.length), 2.5];   // longer answers take longer to type
  return 1000 * fade(t - free, half, .05);
}
// A list is worth 3,000. Each name on it has its own time: the first is worth everything for 4.5 seconds, the next for 2.5 more, and so on.
function nameWorth(c, k, t) {
  if (G.timer) return 0;
  if (!speedy()) return 3000 / c.st.length;
  const each = Math.min(2.5, .8 * secs(c) / c.st.length);
  return 3000 / c.st.length * fade(t - 2 - each * (k + 1), secs(c) / 7.5, .1);
}
const listWorth = c => Math.round(G.got.reduce((n, id, k) => n + nameWorth(c, k, G.when?.[k] ?? 0), 0));
const total = () => G.done.reduce((n, r) => n + r.pts, 0);
// Right answers in a row, up to question i. Lists don't count, and a timer brings skipped questions back, so it has none.
const streakAt = (i = G.done.length) => { let n = 0; if (!G.timer) while (i-- && !G.set[i].list && G.done[i].tier !== 'miss') n++; return n; };
const best = () => G.set.reduce((n, c) => n + (c.list ? 3000 : 1000), 0);
const fmt = n => n.toLocaleString('en-US');
const elapsed = () => (performance.now() - t0) / 1000;
const clockTime = (t, tenths) => { const n = Math.floor(t * 10 + 1e-6), s = Math.floor(n / 10); return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, 0)}${tenths ? '.' + n % 10 : ''}`; };
// Today's game as saved by another tab that got further with it. That one counts, so this one must not write over it.
const further = () => { const d = G?.mode === 'daily' && load('daily', null); return d && d.day === G.day && (d.i > G.i || d.i >= d.set.length && JSON.stringify(d.done) !== JSON.stringify(G.done)) ? d : null; };
const keep = () => { if (G?.mode === 'daily' && !further()) save('daily', G); };

// The link at the top left. Once a practice round has an answer, it leads to the result instead of back.
function backLink(ends = false) { $('back').textContent = ends ? 'End round' : 'Back'; $('back').classList.toggle('arrow', !ends); }
function show(view) {
  backLink(); unzoom(); closeUp(null);
  document.body.className = view === 'ask' ? 'play' : view; START.view(view);
  $('home').hidden = $('modes').hidden = view !== 'home';
  $('ask').hidden = view !== 'ask'; $('back').hidden = !['ask', 'end', 'learn', 'stats', 'places'].includes(view);
  $('top').hidden = $('end').hidden = view !== 'end';
  $('dare').hidden = view !== 'dare';
  for (const id of ['top', 'board', 'rest', 'states', 'key', 'note']) $('stats-' + id).hidden = view !== 'stats';
  $('places-top').hidden = $('places-side').hidden = $('places-rest').hidden = view !== 'places';
  $('lesson').hidden = view !== 'learn'; if (view !== 'learn') learnPage.close();
  if (view !== 'ask') scrollTo(0, 0);
}
let warm = false;   // the slow lists are made
function home() {
  stop(); G = null; show('home'); fill();
  redraw();
  if (document.readyState === 'complete') idle();   // photos for the rounds drawn since
  if (location.hash) history.replaceState(history.state, '', location.pathname + location.search);
  warm ? countMissed() : START.player(load('missed-left', 0));   // the first time, the count from last time does until prepare() has checked it
}
function countMissed() {
  const left = Stats.missed().length;
  if (left !== load('missed-left', 0)) save('missed-left', left);   // so start.js can show it before the questions are here
  START.player(left);
}
function start(mode, timer = false) {
  const old = mode === 'daily' && load('daily', null);
  const same = old && old.day === today(); let set;
  if (!same) try { set = mode === 'daily' ? !short && dailySet(today()) : apart(MODES[mode][2]()); } catch (e) { if (!short) throw e; }
  if (short && !same && !set?.length) return LOST();
  G = same ? old : {mode, day: today(), set, i: 0, el: 0, got: [], done: []};
  if (timer) Object.assign(G, {timer: true, spent: 0, back: [], of: G.set.length});   // spent: seconds on the questions so far; back: those skipped
  run();
}
function run() {
  if (typeof OUTLINES === 'undefined' && G.set.some(c => c.shape)) { const now = G; return loadOutlines().then(() => { if (G === now) run(); }); }
  if (G.i >= G.set.length) return finish();
  show('ask'); next();
}
function next() {
  clearTimeout(wait); wait = 0;
  if (G.i >= G.set.length) return finish();
  const c = cur(); backLink(!!RUNS[G.mode] && G.done.length > 0);
  if (!c.tap) unzoom();
  repaint(); mapGame.ask(c); stage.ask(c); offer(c); $('guess').inputMode = c.miles ? 'numeric' : 'text'; cursor();
  if (c.list) { wipe(); G.got.forEach(id => paint(id, 'got')); }
  if (c.lit) wipe();   // the highlighted state is the only one filled in
  if (c.lit) c.st.forEach(id => { paint(id, 'ask'); if (S[id].a < 1500) dot(S[id].c, 30, 'ring'); });
  if (c.q === 'Which state is lit up in red?') c.q = BANK.map[0].q;   // daily games saved before the restyle say red
  document.body.classList.toggle('clued', !!c.clues);
  $('q').textContent = DUELS.of.get(c.q)?.ask || (c.pick ? Stats.words(c).replace(/^Name a (.+ team)$/, 'Which of these is a $1?') : Stats.words(c)); $('guess').value = ''; $('guess').placeholder = c.list ? 'Keep typing states' : 'Type your answer';
  $('skip').textContent = c.list ? 'Give up' : 'Skip';
  $('say').className = ''; $('say').textContent = c.list ? count(c) : G.timer ? !G.i && !G.back.length ? 'Skipped ones come back at the end' : '' : !G.i && speedy() ? 'Faster answers earn more points' : streakAt() > 2 ? `${streakAt()} in a row` : '';
  $('step').textContent = G.set.length > 1 ? `${G.i + 1} of ${G.set.length}` : '';
  score();
  $('flag').hidden = !c.flag; $('shot').hidden = !c.photo; document.body.classList.toggle('shown', !!c.photo);
  if (c.clues) { skipped = 0; showClue(clueAt()); }
  rounds.ask(c);
  if (c.clues || c.shape || rounds.mine(c)) $('joy').replaceChildren();   // these change or hide the map
  else if (!c.list && !c.lit) landed();
  if (!c.list && !c.lit && !c.tap && !rounds.mine(c)) dots(c);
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
  if (c.rank) return $('picks').replaceChildren(...rounds.cityButtons(c, G.day, onward));
  $('picks').replaceChildren(...choices(c, G.day).map(text => {
    const b = document.createElement('button'); b.type = 'button'; b.textContent = b.value = text;
    if (duel) {   // the figure is out of sight until it is answered
      const name = document.createElement('span'), shown = document.createElement('small');
      name.textContent = text; shown.textContent = duel.two.find(([name]) => name === text)[1]; b.replaceChildren(name, shown);
    }
    b.addEventListener('click', () => { if (wait) return onward(); if (waiting || tooSoon()) return; const right = isRight(c, text); if (!right) b.className = 'wrong'; settle(right); cursor(); });
    return b;
  }));
}
addEventListener('keydown', e => {
  if (!document.body.classList.contains('pick') || e.altKey || e.ctrlKey || e.metaKey) return;
  if ('1234'.includes(e.key) && !wait) $('picks').children[e.key - 1]?.click();
  else if (e.key === 'Enter' && wait && e.target === document.body) onward();
});
// Mystery state and State outlines; see mystery.js.
const stage = roundStage({map: $('map'), clues: c => clueList(c.st[0], c.clues), outline: c => OUTLINES[c.st[0]]});
let skipped = 0;   // seconds left on clues that were cut short, which are not thinking time
const clueAt = (el = G.el) => Math.min(stage.count(), Math.floor(el / CLUE_SECS) + 1);
function showClue(n, after = '') {
  if (!stage.show(n)) return;
  const last = n === stage.count();
  $('say').className = after ? 'bad' : ''; $('say').textContent = `${after}${last ? 'Last clue' : `Clue ${n} of ${stage.count()}`}, worth up to ${fmt(cluePoints(n))}`;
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
// The close-up of the northeast zooms by itself.
const CLOSE = $('close').getAttribute('viewBox').split(' ').map(Number);
let closeBox = CLOSE;
function closeUp(b) { closeBox = b || CLOSE; $('close').setAttribute('viewBox', closeBox.join(' ')); $('close').style.setProperty('--line', .8 * Math.max(.5, closeBox[2] / CLOSE[2]) + 'px'); }
mapZoom({svg: $('close'), whole: CLOSE, most: 5, get: () => closeBox, set: closeUp, zoomed: () => closeBox !== CLOSE, on: () => document.body.classList.contains('tap'), fixed: () => true});
// Time away from an open question counts, whether the game was closed or the phone was asleep. Otherwise leaving would stop the clock.
let wall = 0;
const go = () => { if (G.at) G.el += Math.max(0, Date.now() - G.at) / 1000; t0 = performance.now() - G.el * 1000; wall = Date.now() - performance.now(); tick(); keep(); };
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
    ahead(G.set.slice(G.i, navigator.connection?.saveData ? G.i + 3 : undefined));   // this flag with its name, then the rest of the round, next one first
  };
  swap(old, img);
  if (ready) return begin();
  waiting = true; queue = [];   // nothing else should slow this one down
  if (!G.timer) $('clock').firstChild.style.transform = 'scaleX(1)'; $('clock').className = '';
  img.style.visibility = 'hidden';
  img.onload = () => { held[u] = img; if (here()) begin(); };
  img.onerror = () => { if (here()) { $('say').className = 'bad'; $('say').textContent = `This ${c.flag ? 'flag' : 'photo'} didn’t load. Check your connection`; $('skip').textContent = 'Next'; } };
  img.src = u;
  setTimeout(() => { if (here() && !img.naturalWidth) img.onerror(); }, 8000);
}
function swap(old, img) {
  img.alt = old.alt; img.decoding = 'sync'; img.hidden = false;
  if (img !== old) { img.id = old.id; old.removeAttribute('id'); old.replaceWith(img); }
}
// Once a flag is answered, the real one with the state's name takes its place, if it has loaded.
function reveal(c) { const img = named(c) && held[flagUrl(c.flag)]; if (img?.complete && img.naturalWidth && !waiting) { img.style.visibility = ''; swap($('flag'), img); } }
function dropPicture() { waiting = false; G.of--; G.set.splice(G.i, 1); G.vs?.splice(G.i, 1); G.set.length ? next() : home(); }
const count = c => `${G.got.length} of ${c.st.length} found`;
function tick() {
  cancelAnimationFrame(raf);
  const slept = Date.now() - performance.now() - wall; if (slept > 1000) { t0 -= slept; wall += slept; }   // a browser's own timer can stop during sleep
  const c = cur(), left = Math.max(0, secs(c) - elapsed());
  G.el = elapsed(); G.at = Date.now();
  // The bar runs down once per clue in a Mystery state, and once per question otherwise. With a timer it fills up as you go.
  const bar = G.timer ? c.list ? G.got.length / c.st.length : G.i / G.set.length : !c.clues ? left / secs(c) : left ? 1 - G.el % CLUE_SECS / CLUE_SECS : 0;
  $('clock').firstChild.style.transform = `scaleX(${bar})`;
  $('clock').className = !G.timer && bar < 1 / 4 ? 'low' : '';
  if (G.timer) $('score').textContent = standing();
  if (c.clues) showClue(clueAt());
  if (performance.now() - saved > 1000) { saved = performance.now(); keep(); }
  if (left <= 0) return settle(false);
  raf = requestAnimationFrame(tick);
}
function stop() { waiting = false; cancelAnimationFrame(raf); clearTimeout(wait); wait = 0; if (G && G.i < G.set.length) keep(); }

// share is the part of the points earned, for answers that can be close.
function settle(right, share = +right) {
  cancelAnimationFrame(raf); settled = performance.now();
  const c = cur(), t = Math.min(elapsed(), secs(c)) - (c.clues ? skipped : 0), clue = c.clues && clueAt(Math.min(elapsed(), secs(c))); let r;
  if (c.list) {
    const f = G.got.length / c.st.length;
    r = {pts: listWorth(c), t, got: G.got, tier: f === 1 ? 'fast' : f >= .6 ? 'mid' : f > 0 ? 'slow' : 'miss'};
    $('say').className = f === 1 ? 'ok' : ''; $('say').textContent = f === 1 ? G.timer ? `All ${c.st.length} in ${clockTime(t, true)}` : `All ${c.st.length} in ${t.toFixed(1)} seconds, +${fmt(r.pts)}` : `${count(c)}. The rest are crossed.`;
    c.st.forEach(id => { if (!G.got.includes(id)) paint(id, 'miss'); });
  } else {
    const pts = Math.round(worth(c, t) * share);
    r = right ? {pts, t, tier: t < 4 ? 'fast' : t < 8 ? 'mid' : 'slow'} : {pts, t, tier: 'miss'};
    if (clue && right) { r.pts = speedy() ? Math.max(50, Math.round(cluePoints(1) - 20 * Math.min(elapsed(), secs(c)))) : cluePoints(clue); r.tier = clue < 3 ? 'fast' : clue < 4 ? 'mid' : 'slow'; }
    $('fx').replaceChildren(); stage.off();
    c.st.forEach(id => paint(id, r.tier + ' pop'));
    if (c.lit) rounds.showCities(citiesIn(c));   // here the map starts over with each question
    else if (!c.tap) rounds.showCities([...G.done.flatMap((r, i) => citiesIn(G.set[i])), ...citiesIn(c)], citiesIn(c));
    if (right && c.st[0]) streakAt() % 5 === 4 && !G.timer ? burst(c.st[0], 18, 120) : burst(c.st[0]);   // more for every fifth in a row
    $('say').className = right ? 'ok' : 'bad';
    $('say').textContent = right ? `${c.a} in ${t.toFixed(1)} seconds${G.timer ? '' : `, +${fmt(r.pts)}`}` : c.tap ? `${c.a} is the crossed one` : `It was ${c.a}`;
    if (clue) {
      r.note = right ? `Clue ${clue}: ${stage.clue(clue)}` : `Not found. ${stage.clue(clue)}`;
      if (right) $('say').textContent = `${c.a} on clue ${clue}, +${fmt(r.pts)}`;
    }
    if ((c.clues || c.shape) && S[c.st[0]].a < 1500) dot(S[c.st[0]].c, 30, 'ring');
    if (c.tap && !right && !inView(S[c.st[0]].c)) { zoomTo(null, true); closeUp(null); }   // the answer has to be seen
    if (c.tap) { r.note = mapGame.note(right); if (!right && S[c.st[0]].a < 1500) dot(S[c.st[0]].c, 30, 'ring'); }
  }
  reveal(c);
  if (c.photo) { credit($('maker'), c.photo); r.note = PHOTOS[c.photo][0]; }   // what it shows, now that it can't give the answer away
  if (c.pick) for (const b of $('picks').children) if (isRight(c, b.value)) b.className = 'right';
  const port = AIRPORT_OF.get(c.q);
  if (port?.was) { r.note = `${c.a}. ${port.code} was ${port.was}`; $('say').textContent += `. ${port.code} was ${port.was}`; }
  const duel = DUELS.of.get(c.q);
  if (duel) { $('source').className = 'seen'; $('picks').classList.add('seen'); r.note = `${duel.ask} ${duel.two.map(two => two.join(': ')).join('. ')}`; }
  rounds.done(c, r, right);
  Stats.record(c, r);
  if (G.timer) G.spent += t;
  if (G.timer && !c.list && !right) { G.set.push(...G.set.splice(G.i, 1)); if (!G.back.includes(c.a)) G.back.push(c.a); }   // asked again at the end
  else { G.done.push(r); G.i++; }
  G.el = G.at = 0; G.got = []; G.when = [];
  score(true); $('guess').value = ''; $('guess').placeholder = 'Enter for next'; $('skip').textContent = 'Next';
  // A right answer moves straight on: just long enough to see it change color, or for the last letters of a typed answer to land.
  // A wrong answer or a guessed distance stays long enough to read the right one, and longer where there are several things to read.
  const pause = right && !c.miles ? (c.pick || c.tap ? 250 : 400) : c.list ? 2500 : c.rank ? 1800 : 1200;
  keep(); wait = setTimeout(() => { next(); moved = performance.now(); }, pause);
}
// A second tap meant for the last question, or for its Next button, must not answer or skip the new one.
let moved = -1e9;
const tooSoon = () => performance.now() - moved < 250;
// A tap once the answer is in moves on early, but not the second half of a double tap, which would hide the right answer.
let settled = -1e9;
function onward() { if (performance.now() - settled < 250) return; next(); moved = performance.now(); }
function check(final) {
  if (!G || wait || waiting) return;
  const c = cur(), g = norm($('guess').value); if (!g) return;
  // TX for Texas is not wrong, only too short, so it says what to do instead.
  const short = final && !c.miles && S[$('guess').value.trim().toUpperCase()] && !(c.a && accepts(c).includes(g));
  if (short) { $('say').className = 'bad'; $('say').textContent = 'Type the whole name'; $('guess').select(); return; }
  if (c.miles) return final ? rounds.miles(c, $('guess').value) : undefined;
  if (c.list) {
    const id = c.st.find(id => norm(S[id].n) === g) || final && c.st.find(id => near(g, norm(S[id].n)));
    if (id && !G.got.includes(id)) {
      (G.when ||= G.got.map(() => 0)).push(elapsed()); G.got.push(id); $('guess').value = ''; paint(id, 'got pop'); burst(id);
      $('say').className = 'ok'; $('say').textContent = `${S[id].n}${speedy() && !G.timer ? `, +${Math.round(nameWorth(c, G.got.length - 1, G.when.at(-1)))}` : ''}. ${count(c)}`;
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

// The result screen with its map. finish() fills in the rest, which stays there while a Learn card is open.
function result() { show('end'); repaint(); $('joy').replaceChildren(); rounds.recap(G.set.slice(0, G.done.length)); dots(); }
function finish() {
  const other = further(); if (other && other.i >= other.set.length) G = other;
  stop(); result(); $('guess').blur();
  const daily = G.mode === 'daily', right = G.done.filter((r, i) => !G.set[i].list && r.tier !== 'miss').length, quick = G.set.filter(c => !c.list).length;
  if (daily) {
    const s = load('streak', {n: 0, last: 0});
    if (s.last < G.day) save('streak', {n: s.last === G.day - 1 ? s.n + 1 : 1, last: G.day});
    Stats.finished(G.day, total());
  }
  const top = load('best', {}); let record = daily && Stats.topped(G.day);
  const mine = G.mode + '+';   // bests from before speed counted for this much stay saved under the plain name
  if (!daily && !['list', 'missed', 'weak', 'challenge'].includes(G.mode) && !G.timer && total() > (top[mine] || 0)) { record = !!top[mine]; top[mine] = total(); save('best', top); }
  $('step').textContent = ''; $('score').textContent = daily ? `${load('streak', {n: 1}).n}-day streak` : ''; const said = $('score').textContent;
  $('which').textContent = daily ? `Game ${G.day}` : MODES[G.mode][0] + (G.timer ? ', timer' : '');
  const run = RUNS[G.mode];
  const write = run ? n => `${n} of ${quick}` : fmt, reached = run ? right : total();
  $('total').textContent = write(reached);
  const li = G.set.findIndex(c => c.list), parts = [];
  if (quick) parts.push(`${right} of ${quick} questions right`);
  if (li >= 0) parts.push(`${G.done[li].got.length} of ${G.set[li].st.length} on the list`);
  const time = G.done.reduce((n, r) => n + r.t, 0);
  const perfect = quick > 4 && right === quick, row = Math.max(...G.done.map((r, i) => streakAt(i + 1)));
  $('sum').textContent = `${run ? `${fmt(total())} points, ${(time / quick).toFixed(1)} seconds per ${run} on average.` : `Out of ${fmt(best())}. ${parts.join(', ')}.`}${record ? ' That is your best yet.' : perfect ? ' A perfect round.' : row > 2 ? ` Best run: ${row} in a row.` : ''}`;
  if (G.timer) {
    const found = li >= 0 ? G.done[li].got.length : right, of = li >= 0 ? G.set[li].st.length : G.of, all = found === of;
    const times = load('times', {}), key = li >= 0 && G.mode === 'list' ? G.set[li].q : G.mode, old = times[key], t = Math.floor(G.spent * 10 + 1e-6) / 10;
    if (all && !(old <= t)) { times[key] = t; save('times', times); }
    $('total').textContent = all ? clockTime(t, true) : `${found} of ${of}`;
    $('sum').textContent = [G.mode === 'list' ? `${G.set[li].q}.` : '', all ? `You got all ${of}${G.back.length ? `, ${G.back.length} of them after a skip` : ''}.` : `In ${clockTime(t, true)}.`,
      !all ? old ? `Your best time for all ${of} is ${clockTime(old, true)}.` : `Get all ${of} to set a best time.` : !old ? 'That is the time to beat.' : t < old ? `That is your best yet. It was ${clockTime(old, true)}.` : t === old ? 'That ties your best.' : `Your best is ${clockTime(old, true)}.`].filter(Boolean).join(' ');
  }
  if (!G.timer) roll($('total'), 0, reached, 700, write);
  cheer(record || perfect || G.timer && G.done.length && G.done.every(r => r.tier === 'fast' || !r.got) && !G.back.length);
  $('versus').hidden = !G.vs; if (G.vs) $('versus').textContent = verdict();
  $('list').replaceChildren(...G.done.map((r, i) => {
    const c = G.set[i], el = document.createElement('li'), missed = c.list && c.st.filter(id => !r.got.includes(id)).map(id => S[id].n);
    el.innerHTML = '<i></i><span><b></b><small></small></span><span></span>';
    el.children[0].className = r.tier;
    el.querySelector('b').append(c.list ? `${r.got.length} of ${c.st.length} found` : r.tier === 'miss' ? answerLink(c, () => { result(); $('step').textContent = ''; $('score').textContent = said; }) : c.a);
    el.querySelector('small').textContent = (r.note || Stats.words(c)) + (missed?.length ? `. Missed: ${missed.join(', ')}` : '');
    el.children[2].textContent = G.timer ? c.list ? clockTime(r.t, true) : `${r.t.toFixed(1)} s` : !c.list && r.pts ? `${r.t.toFixed(1)} s, ${fmt(r.pts)}` : fmt(r.pts);
    if (G.vs) { const f = document.createElement('small'); f.textContent = `Friend ${fmt(G.vs[i])}`; el.children[2].append(f); }
    return el;
  }));
  if (daily && G.day === today()) $('sum').textContent += ' The next game comes tomorrow.';
  const key = G.set.every(c => c.clues) ? ['Clue 1 or 2', 'Clue 3', 'Clue 4 or 5'] : ['Under 4 seconds', 'Under 8 seconds', 'Slower'];
  key.forEach((t, i) => { $('key').children[i].lastChild.textContent = t; });
  $('key').hidden = !quick; $('share').hidden = true; $('copy').textContent = 'Share';
  const left = Stats.missed().length;
  if (G.mode === 'missed') $('sum').textContent += left ? ` ${left} still to retry.` : ' That clears your missed questions for now.';
  $('retry').hidden = G.mode === 'missed' || right === quick && !G.back?.length;
  $('again').textContent = daily || G.vs || G.mode === 'missed' && !left ? 'Play a quick round' : G.mode === 'missed' ? 'Keep practicing' : 'Play again';
  document.dispatchEvent(new Event('round-over'));
}
// The result, with a link to the same questions where links can carry them.
function shareText() {
  const sq = {fast: '⬛', mid: '🔳', slow: '🔲', miss: '⬜'}, li = G.set.findIndex(c => c.list);
  const lines = [`KnowMy50 ${G.mode === 'daily' ? 'game ' + G.day : MODES[G.mode][0].toLowerCase()}: ${G.timer ? $('total').textContent : RUNS[G.mode] ? `${G.done.filter(r => r.tier !== 'miss').length} of ${G.done.length}` : `${fmt(total())} of ${fmt(best())}`}`];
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
  if (G.timer) return '';   // links compare points
  const odd = G.set.filter(c => !DUELS.of.has(c.q)), known = odd.length && new Set(everyQuestion().map(Challenge.code));   // slow, so skipped for a whole round of This or That
  if (!odd.every(c => known.has(Challenge.code(c)))) return '';   // a kind of question that links can't carry yet
  return SITE + Challenge.write(G.set, G.done.map(r => r.pts), G.mode === 'daily' ? G.day : 0, speedy());
}
// Opens the challenge in the address, if there is one.
function dare() {
  if (!location.hash.startsWith('#vs=')) return false;   // before making every question, which is slow
  const d = Challenge.read(location.hash, everyQuestion());
  if (d.set) d.set = d.set.map(c => c.shape ? {...c, pick: 1} : c);
  stop(); G = null; show('dare'); fill();
  $('step').textContent = 'KnowMy50'; $('score').textContent = '';   // many who open a link have never seen the game
  const ok = !!d.set?.length, n = d.set?.length + d.lost;
  dared = ok ? d : null;
  $('dare-go').hidden = !ok; $('dare-home').textContent = 'See all games'; $('dare-home').className = ok ? 'bare' : 'go';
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
  $('dare-text').textContent = (load('stats', null) ? '' : 'KnowMy50 is a quick game about the 50 states. ') + (over ? 'You already played this one today.' : `You get the same ${things(d.set)}${d.daily ? ', and it counts as today’s game' : ''}.`)
    + (d.lost ? ` ${d.lost} of the ${n} your friend played ${d.lost === 1 ? 'has' : 'have'} changed since, so ${d.lost === 1 ? 'it is' : 'they are'} left out of both scores.` : '');
  $('dare-go').textContent = over ? 'See who won' : 'Beat that score';
  return true;
}
function takeDare() {
  G = dared.daily || {mode: 'challenge', day: today(), set: dared.set, i: 0, el: 0, got: [], done: []};
  if (!dared.daily) G.old = dared.old;
  G.vs = dared.points; run();
}
function verdict() {
  const them = sum(G.vs), gap = total() - them;
  return `${gap > 0 ? `You win by ${fmt(gap)}.` : gap < 0 ? `Your friend wins by ${fmt(-gap)}.` : 'It’s a tie.'} Your friend scored ${fmt(them)}.`;
}
// The running score. In a challenge it also shows where the friend stood at the same point.
// It counts up to the new number after an answer, which goes on while the next question shows.
let rolling = 0;
function roll(el, from, to, ms, write) {
  cancelAnimationFrame(rolling); rolling = 0;
  if (calm.matches || from === to) return void (el.textContent = write(to));
  const began = performance.now();
  const step = now => {
    const t = Math.min(1, Math.max(0, now - began) / ms), n = Math.round(from + (to - from) * (1 - (1 - t) ** 3));
    el.textContent = write(n); rolling = t < 1 ? requestAnimationFrame(step) : 0;
  };
  step(began);
}
let shown = 0;   // the points the header counts from
function score(count) {
  const now = total();
  if (G.timer || G.vs) $('score').textContent = standing();
  else if (count) roll($('score'), shown, now, 450, fmt);
  else if (!rolling || shown !== now) { cancelAnimationFrame(rolling); rolling = 0; $('score').textContent = fmt(now); }
  shown = now;
}
const standing = () => G.timer ? clockTime(G.spent + G.el) : G.vs ? `${fmt(total())} vs ${fmt(sum(G.vs.slice(0, G.done.length)))}` : fmt(total());

/* ---------- learn ---------- */
const learnPage = LearnPage({S, path, figures: FIGURES.states, whole: WHOLE, held, idOf, fmt, ids, load, save, show, fill, look, paint, ahead, pictures, pictureOf, photoUrl, flagUrl, credit, start});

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
// Each of the others asks for easy or hard first: {card: [easy mode, hard mode]}.
const LEVELS = {...Object.fromEntries(Object.entries(HARD).map(([k, hard]) => [k, [k, hard]])), ...Object.fromEntries(Object.keys(DUELS.rounds).map(k => ['vs-' + k, [`vs-${k}-easy`, `vs-${k}-hard`]]))};
// Opens the box with a mode's two ways to play, side by side. Each choice is [id, title, note, what it does].
function ask(title, picks) {
  $('level-name').textContent = title;
  $('levels').innerHTML = picks.map(([id, name, note]) => `<button id="${id}" type="button">${symbol(id)}<b>${name}</b><small>${note}</small></button>`).join('');
  picks.forEach(([, , , go], i) => $('levels').children[i].addEventListener('click', () => { $('level').close(); go(); }));
  $('level').showModal();
}
for (const k in CARDS) {
  const card = $('mode-' + k), levels = LEVELS[k];
  if (TIMED[k]) {
    card.addEventListener('click', () => {
      const best = load('times', {})[k];
      ask(CARDS[k][0], [['level-down', 'Countdown', `${TIMED[k]}, for points`, () => start(k)],
        ['level-up', 'Timer', `No time limit${best ? `, best ${clockTime(best, true)}` : ', beat your best time'}`, () => start(k, true)]]);
    });
    continue;
  }
  if (!levels) { if (MODES[k]) card.addEventListener('click', () => start(k)); else card.remove(); continue; }
  card.addEventListener('click', () => ask(CARDS[k][0], levels.map((mode, i) => [['level-easy', 'level-hard'][i], ['Easy', 'Hard'][i], MODES[mode][1], () => start(mode)])));
}
for (const e of [...$('practice').children]) if (!e.querySelector('button')) { $('groups').querySelector(`[data-open=${e.dataset.in}]`).remove(); e.remove(); }
START.closer($('level'), 'level-close');
$('level').addEventListener('click', e => { if (e.target === $('level')) $('level').close(); });   // a click outside the box
$('daily').addEventListener('click', () => start('daily'));
$('back').addEventListener('click', () => document.body.classList.contains('inside') ? $('places-back').click() : $('lesson').hidden ? leave() : learnPage.reading() ? learnPage.back() : home()); $('menu').addEventListener('click', home);
$('again').addEventListener('click', () => start(G.mode === 'daily' || G.vs || G.mode === 'missed' && !Stats.missed().length ? 'quick' : G.mode, !!G.timer));
$('retry').addEventListener('click', () => start('missed'));
$('guess').addEventListener('input', () => { check(false); if (!wait && G && cur()?.miles) $('skip').textContent = $('guess').value ? 'Enter' : 'Skip'; });
$('form').addEventListener('submit', e => { e.preventDefault(); wait ? onward() : check(true); });
$('skip').addEventListener('pointerdown', e => e.preventDefault());   // keeps the phone keyboard open
$('skip').addEventListener('click', () => { if (!wait && tooSoon()) return; wait ? onward() : cur().miles && $('guess').value ? check(true) : waiting ? dropPicture() : cur().clues ? nextClue('') : settle(false); if (!$('ask').hidden) cursor(); });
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
Stats.init({answerLink, stateCard, load, save, wipe, paint, start, show: view => { G = null; show(view); }, sports: SPORTS, name: id => S[id].n, title: k => MODES[k]?.[0], easier: k => Object.keys(HARD).find(e => HARD[e] === k), stateAt: el => STATES.find(s => path[s.id] === el)?.id,
  questions: () => ({...BANK, city: ALL_CITIES, air: AIRPORTS.flatMap(airportQs), sky: SKIES, sight: SIGHTS, park: PARK_QS, duel: DUELS.all, ...rounds.topics, find: FIND, shape: SHAPES, mystery: MYSTERIES, school: picked(COLLEGES), team: picked(BANK.team), flag: FIFTY.map(s => flagQ(s.id)), fact: [...BANK.fact, ...FACT_DECKS.flatMap(cardQs)]})});
Places.init({load, save, wipe, paint, flagUrl, parks: learnPage.parkSpots(PARKS), show: view => { G = null; show(view); }, name: id => S[id]?.n, states: STATES.toSorted((a, b) => a.n.localeCompare(b.n)), stateAt: mapGame.at,
  view: () => ({box, u: box[2] / ($('map').clientWidth || 1), whole: WHOLE[2]})});
dare() || home();
START.ready();
})();
