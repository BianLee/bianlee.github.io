// Everything the game can ask: reads the .txt files, makes the questions from them and from data.js, questions.js, colleges.js, learn.js
// and pictures.js, and draws the questions of each mode and of the daily game. It draws nothing on the page.
// game.js calls Bank once, with what the rounds in rounds.js need from the screen.
async function Bank(screen) {
const S = Object.fromEntries(STATES.map(s => [s.id, s]));
const FIFTY = STATES.filter(s => s.id !== 'DC');
const redone = [], anew = make => { let made; redone.push(() => { made = undefined; }); return () => made ??= make(); };   // once(), but made again when variety.js has brought more questions
const once = make => { let made; return () => made ??= make(); };   // for lists that are slow to build and not always needed
const QUICK_SECS = 15, LIST_SECS = 45, ALL_SECS = 180;
// The .txt files. Calls add(group, row) for each row, where group is the first word of the heading above it.
// One that doesn't arrive is asked for once more. `short` means that questions are missing, so today's game would not be everyone's.
let short = false;
const file = id => fetch(document.getElementById(id).href).then(r => r.ok ? r.text() : Promise.reject());
const read = (id, add) => file(id).catch(() => file(id)).catch(() => { short = true; LOST(); return ''; }).then(text => {
  let group;
  for (const row of text.split('\n').map(r => r.trim())) {
    if (row[0] === '[') group = row.match(/\w+/)[0].toLowerCase(); else if (row && row[0] !== '#') add(group, row);
  }
});
const CITY = {biggest: [], well: [], harder: [], hard: []};   // [city, state, states with a place of the same name]
const CLUES = {};                                   // {state: {1: [four clues], 2: [four clues]}}, see mystery.js
const DRIVES = {drives: [], well: [], harder: []};   // for rounds.js
const AIRPORT = {well: [], harder: []};             // {code, name, city, st, home: the city's own state, near: cities close by, was: an old code players may still know}
const FIGURES = {populations: [], states: [], counties: [], weather: []};   // rows for This or That, see versus.js. Those of the capitols are in learn.js
await Promise.all([
  read('cities', (group, row) => { const [, city, st, not] = row.match(/^(.+), (\w\w)(?: \| (.+))?$/); CITY[group].push([city, st, not ? not.split(' ') : []]); }),
  read('airports', (group, row) => {
    const [code, name, place, more = ''] = row.split(' | '), [, city, home] = place.match(/^(.+), (\w\w)$/);
    AIRPORT[group].push({code, name, city, home, st: more.match(/\bin (\w\w)/)?.[1] || home, near: more.match(/\bnear (.+)/)?.[1].split(', ') || [], was: more.match(/\bwas ([^;]+)/)?.[1]});
  }),
  read('mystery', (group, row) => { const [level, clue] = row.split(' | '); ((CLUES[group.toUpperCase()] ??= {})[level] ??= []).push(clue); }),
  read('drives', (group, row) => {
    const [ends, miles, road, wrong] = row.split('|').map(x => x.trim()), [from, to] = ends.split(' to ');
    DRIVES[group].push({from, to, miles: +miles, road, wrong: wrong.split(' '), get path() { return WAYS[ends]; }});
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
// Area codes, asked both ways: the city a code belongs to, and a code of that city.
const AREA = Object.fromEntries(Object.entries(AREA_CODES).map(([group, text]) => [group, text.split(';').map(x => { const [, code, city, st] = x.trim().match(/^(\d+) (.+), (\w\w)$/); return {code, city, st}; })]));
const areaQs = p => [{q: `Which city has area code ${p.code}?`, a: `${p.city}, ${p.st}`, st: [p.st], pick: 1}, {q: `Which is an area code for ${p.city}${SAME_NAME.includes(p.city) ? `, ${p.st}` : ''}?`, a: p.code, st: [p.st], pick: 1}];
const SAME_NAME = ['Portland', 'Charleston', 'Columbia', 'Columbus', 'Kansas City', 'Rochester', 'Jackson', 'Lafayette', 'Wilmington', 'Fayetteville', 'Manchester', 'Burlington', 'Richmond', 'Birmingham'];
const AREA_ALL = [...AREA.well, ...AREA.harder], AREA_OF = new Map(AREA_ALL.flatMap(p => areaQs(p).map(c => [c.q, p])));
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
const EASY_SCHOOLS = [...BANK.school, ...COLLEGES.filter(c => FAMILIAR_SCHOOLS.some(s => c.q === `What is the mascot of ${s}?`))].filter(c => !LESSER_SCHOOLS.test(c.q.slice(0, -1)));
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
// Other ways to ask the same things, from variety.js. It arrives once the start page is up (loadVariety in game.js), and until then the rounds
// do without them. mixed(name) gives one of its lists.
let variety = null;
const mixed = name => variety ? variety.get(name) : [], mixOf = c => variety?.of(c);
const vary = () => { variety ||= Variety({S, drives: [...DRIVES.well, ...DRIVES.harder], FIFTY, once, shuffle, seeded, CITY, CLUES, AIRPORT, FAMILIAR_AIRPORTS, AREA_ALL, SKIES, skyRow, SIGHTS, PARKS, ALIKE, FIGURES, SQUADS, COLLEGES, FACT_DECKS, cardQs, BANK, alike, PEOPLE, between: rounds.between, EASY_SCHOOLS}); rounds.vary(variety.pinWays, mixed, c => mixOf(c).by); redone.forEach(f => f()); };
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
// n questions, the least recently asked first, with no two about the same thing. by(c) says what one is about. used carries over from another call.
function spread(list, n, by, used = new Set()) {
  const out = [];
  for (const c of fresh(list)) { if (out.length === n) break; const x = by(c); if (!used.has(x)) { used.add(x); out.push(c); } }
  return out;
}
const hash = (text, n) => { for (let i = 0; i < text.length; i++) n = Math.imul(n, 31) + text.charCodeAt(i) | 0; return n; };
const seeded = (text, day) => rng(hash(text, day));
const idOf = name => STATES.find(s => s.n === name)?.id;
const today = START.today;   // the number of today's daily game
// Lists that follow from the figures, the teams and the names. They stay out of the daily game, which is why they start in game 9999.
const FROM_DATA = (() => {
  const rows = FIGURES.states.map(([, row]) => { const [name, ...v] = row.split(' | '); return {id: idOf(name), people: +v[6], high: +v[7], joined: +v[8], parks: +v[9]}; });
  const where = f => rows.filter(f).map(s => s.id), home = league => [...new Set(TEAMS[league].map(r => r[0]))].filter(id => id !== 'DC');
  return [
    ['states with the fewest people', [...rows].sort((a, b) => a.people - b.people).slice(0, 10).map(s => s.id)], ['states with land more than 10,000 feet high', where(s => s.high > 1e4)],
    ['states that joined the US before 1800', where(s => s.joined < 1800)], ['states that joined the US after 1880', where(s => s.joined > 1880)], ['states with three or more national parks', where(s => s.parks > 2)],
    ['states with an NBA team', home('NBA')], ['states with a Major League Baseball team', home('MLB')],
    ...['A', 'I', 'W', 'New'].map(x => [`states that start with ${x}`, FIFTY.filter(s => s.n.startsWith(x)).map(s => s.id)])
  ].filter(([, st]) => st.length > 3).map(([name, st]) => [name, st.join(' '), 9999]);
})();
// Every list, each ending with the daily game it starts in.
const EVERY_LIST = [...LISTS.map(l => [...l, 1]), ...MORE.flatMap(b => (b.lists || []).map(([p, st]) => [p, st, b.from])),
  // Neighbors come from the map. Utah and Colorado are left out, since they touch a fourth state at the Four Corners.
  ...FIFTY.map(s => [s, s.nb.filter(x => x !== 'DC')]).filter(([s, nb]) => nb.length > 4 && !['UT', 'CO'].includes(s.id) && !LISTS.some(l => l[0] === `states that border ${s.n}`)).map(([s, nb]) => [`states that border ${s.n}`, nb.join(' '), 3]), ...FROM_DATA];
const listQ = ([p, st]) => { const ids = st.split(' '); return {list: 1, q: `Name the ${ids.length} ${p}`, st: ids, secs: LIST_SECS}; };
// What Missed questions asks about a state that was left out of a list: "Which is one of the 8 states that border Missouri?". Where the
// name itself would tell, as in the states that start with M, or where the list is all 50, the state is highlighted on the map instead.
const drawnFinds = () => variety ? variety.fair() : [];
const LEFT_OUT = once(() => EVERY_LIST.filter(([p]) => !/(start|end) with|\bnames?$/.test(p)).map(listQ).flatMap(l => l.st.map(id => ({q: `Which is one of the ${l.q.slice(9)}?`, a: S[id].n, st: [id], pick: 1}))));
const leftOut = (list, id) => LEFT_OUT().find(c => c.st[0] === id && c.q === `Which is one of the ${list.q.slice(9)}?`) || BANK.map.find(c => c.st[0] === id);
const ACROSS_WATER = {IL: 'MI', NY: 'RI'};   // these share a border in a lake or the sea, which the lists leave out, so neither is a wrong answer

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
// The daily game's questions by the names daily.js has for them: {kind: name => question}. Trivia comes with four states to pick from.
const DAILY_Q = once(() => {
  const pick = list => new Map(picked(list).map(c => [c.q, c])), by = (list, name) => new Map(list.map(c => [name(c), c])), trivia = pick([...BANK.land, ...BANK.food, ...BANK.fact, ...BANK.past]);
  const nick = by(picked(BANK.nick), c => c.st[0]), cap = by(picked(BANK.cap.filter(c => c.a === S[c.st[0]].n)), c => c.st[0]), map = by(picked(BANK.map), c => c.st[0]), flag = by(picked(BANK.flag), c => c.st[0]);
  const find = by(FIND, c => c.st[0]), city = by(BANK.city, c => `${c.q.slice(15, -4)}, ${c.st[0]}`), photo = by([...SIGHTS, ...SKIES], c => c.photo), park = by(PARK_QS.filter(c => c.q === PARK), c => c.photo), pin = by(rounds.plainPins, c => c.a);
  const shape = by(SHAPES, c => c.st[0]), duels = once(() => new Map(DUELS.all.map(c => [c.q, c]))), ask = q => trivia.get(q), get = m => name => m.get(name);
  return {find: get(find), city: get(city), sky: get(photo), sight: get(photo), park: get(park), pin: get(pin), nick: get(nick), cap: get(cap), map: get(map), flag: get(flag), shape: get(shape), land: x => ask(homeTo(x)), food: ask, fact: ask, past: ask,
    air: code => BANK.air.find(c => c.q === `Which city’s airport is ${code}?`), list: name => { const l = EVERY_LIST.find(l => l[0] === name); return l && listQ(l); },
    duel: row => { const [, how, a, b] = row.match(/^(\w+): (.+) \/ (.+)$/), q = (x, y) => duels().get(`${DAILY_ASKS[how]}: ${x} or ${y}?`); return q(a, b) || q(b, a); }};
});
// A game since the easier ones began: one question from each slot in daily.js, then a list. Every kind goes through its names in an order
// of its own, and none comes back until all have had a turn.
const EASIER = DAILY[0].from;
function dailySet(day) {
  if (day < EASIER) return oldDailySet(day);
  if (day >= EVENED) return evenGames(day).at(-1).map(c => ({...c}));
  const used = new Set(), turn = (kinds, i, d) => Math.floor((d - EASIER - i + kinds.length) / kinds.length);   // how often the kind in place i has been asked, day d included
  const draw = (kinds, i) => {
    const k = kinds[i], names = DAILY.flatMap(b => (b[k] || []).map(name => ({name, from: turn(kinds, i, b.from - 1) + 1})));
    const deck = deckOn(turn(kinds, i, day), names, x => x.from, hash(k, 60)), size = deck.length, n = turn(kinds, i, day) - 1;
    // One about a state that has come up today steps aside for one from half the deck ahead, so that tomorrow doesn't ask the same.
    for (let t = 0; t < 2 * size; t++) {
      const c = DAILY_Q()[k](deck[(n + (t && (size >> 1) + Math.floor(size * .17 * (t - 1)))) % size].name), st = c && (c.pin ? rounds.pinned(c).st : !c.list && c.st[0]);
      if (!c || st && used.has(st)) continue;
      if (st) used.add(st); return {...c};
    }
  };
  const kindOn = kinds => (day - EASIER) % kinds.length, picks = DAILY_SLOTS.map(kinds => draw(kinds, kindOn(kinds)));
  return [picks[0], ...shuffle(picks.slice(1, -1), rng(day * 7919)), picks.at(-1), draw(['list'], 0)];
}
// The games from EVENED to this day. Each question goes to a state that has come up least in the four weeks before, so that all of them get
// their turn, and nothing comes back until most of its kind has been asked. A game depends on those before it, so they are made in order and
// kept. Whole numbers only: every browser has to come to the same games.
const WEEKS = 28, evened = [], seenOn = {}, askedOn = new Map(), duelOn = {}, pools = {};
const stateOf = c => c.list ? '' : c.pin ? rounds.pinned(c).st : c.st[0], codeOf = c => `${c.q}|${c.a}|${c.photo || c.flag || (c.shape ? 'shape' : '')}`, wayOf = c => c.q.split(': ')[0];
// Every question of a kind, worked out once: {c, st, code, from}.
const poolOf = k => pools[k] ??= DAILY.flatMap(b => (b[k] || []).map(name => { const c = DAILY_Q()[k](name); return c && {c, st: stateOf(c), code: codeOf(c), way: k === 'duel' && wayOf(c), from: b.from}; })).filter(Boolean);
function evenGames(day) {
  const note = (set, d) => { for (const c of set) { askedOn.set(codeOf(c), d); if (DUELS.of.has(c.q)) duelOn[wayOf(c)] = d; if (!c.list) (seenOn[stateOf(c)] ??= []).push(d); } };
  if (!evened.length) for (let d = EASIER; d < EVENED; d++) note(dailySet(d), d);
  for (let d = EVENED + evened.length; d <= day; d++) {
    const used = new Set(), recent = {}, rand = rng(d * 104729);
    for (const st in seenOn) { const on = seenOn[st] = seenOn[st].filter(x => x >= d - WEEKS); recent[st] = 2 * on.length + 3 * on.filter(x => x >= d - 3).length; }
    const draw = (k, every) => {   // every: how many days apart this kind comes
      const all = poolOf(k).filter(x => x.from <= d), rest = Math.floor(all.length * every * 3 / 5);
      let best, least = Infinity;
      for (const x of all) {
        const luck = Math.floor(rand() * 1000);
        if (used.has(x.st) || d - (askedOn.get(x.code) ?? -1e6) <= rest) continue;
        const score = 1000 * ((recent[x.st] || 0) + (x.way && d - (duelOn[x.way] ?? -1e6) < 6 ? 8 : 0)) + luck;   // This or That also changes what it asks about
        if (score < least) { least = score; best = x; }
      }
      best ||= all.find(x => !used.has(x.st));
      if (best.st) used.add(best.st); return {...best.c};
    };
    // Those with the fewest states to choose from go first. The opening one, which can be any state, goes last.
    const picks = []; for (const i of [6, 2, 3, 5, 4, 1, 0]) { const kinds = EVENED_SLOTS[i]; picks[i] = draw(kinds[(d - EVENED) % kinds.length], kinds.length); }
    const set = [picks[0], ...shuffle(picks.slice(1, -1), rng(d * 7919)), picks[6], draw('list', 1)];
    note(set, d); evened.push(set);
  }
  return evened.slice(0, day - EVENED + 1);
}
// Games 1 to 3, as they were. Can go in January 2027, once nobody can open them any more.
function oldDailySet(day) {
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
// What Trivia and Quick questions ask, by kind: everything but the dull ones, always with four answers to pick from.
const LIVELY = once(() => Object.fromEntries(['land', 'food', 'fact', 'past'].map(k => [k, picked(BANK[k].filter(c => !DULL.test(c.q)))])));
// The teams of the leagues most people follow, then of the others. Trivia about women's soccer and the UFL goes stale every year, so those two are left out.
const TEAM_IN = leagues => BANK.team.filter(c => leagues.test(c.q));
const BIG_TEAMS = once(() => picked(TEAM_IN(/ (NFL|NBA|MLB|NHL) /))), OTHER_TEAMS = once(() => picked(TEAM_IN(/ (MLS|WNBA) /)));
// Ten questions of different kinds. Like the daily game, each has one photo and one city to tap, and nothing to type.
function quickSet() {
  const used = new Set(), out = [], photos = {hall: HALLS, sky: FAMED_SKIES, sight: EASY_SIGHTS(), park: PARK_QS.filter(c => c.q === PARK)};
  const bank = {...LIVELY(), ...photos, pin: rounds.modes.pins?.[2]() || [], find: FIND, shape: SHAPES, city: BANK.city, air: BANK.air, team: BIG_TEAMS(), flag: picked(BANK.flag),
    ...Object.fromEntries(['map', 'nick', 'cap', 'big', 'edge'].map(k => [k, picked(BANK[k])]))};
  photos.sky = bank.sky = [...bank.sky, ...mixed('sky').filter(c => FAMED_SKIES.some(x => x.photo === c.photo))]; photos.sight = bank.sight = [...bank.sight, ...mixed('sight').filter(c => !DULL_SIGHTS.includes(c.photo))];
  if (variety) { bank.find = [...FIND, ...drawnFinds()]; for (const [k, list] of Object.entries({shape: 'shape', city: 'cities', air: 'air', team: 'team', nick: 'nick', edge: 'border', clue: 'clue', card: 'card', turned: 'turned', figure: 'figure'})) bank[k] = [...bank[k] || [], ...mixed(list)]; }
  const kinds = [shuffle(Object.keys(photos), Math.random)[0], 'pin', ...shuffle(Object.keys(bank).filter(k => k !== 'pin' && !photos[k]), Math.random)];
  for (const k of kinds) {
    if (out.length === 10) break;
    const st = c => c.pin ? rounds.pinned(c).st : c.st[0], c = fresh(bank[k]).find(c => !used.has(c.a) && !used.has(st(c))); if (!c) continue;
    used.add(c.a); st(c) && used.add(st(c)); out.push(c);
  }
  return shuffle(out, Math.random);
}
// Ten questions about these states, taking turns, each time of another kind.
function weakSet(list) {
  const kinds = PLACES.filter(k => !['air', 'fact'].includes(k)), out = [];
  const piles = list.map(id => shuffle(kinds, Math.random).map(k => fresh(BANK[k].filter(c => c.st.length === 1 && c.st[0] === id))[0]).filter(Boolean));
  for (let i = 0; out.length < 10 && piles.some(p => p[i]); i++) for (const p of shuffle(piles, Math.random)) if (p[i] && out.length < 10) out.push(p[i]);
  return out;
}
// Photos to name, listed in pictures.js. The daily game has one a day, see daily.js.
// Two cities can share a name. The one added later goes by its state too, and the two are never offered together.
const skyName = row => SKYLINES.find(o => o[1] === row[1]) === row ? row[1] : `${row[1]}, ${S[row[2]].n}`;
// Every city has a second photo, sky2-<key>, and some a third, sky3-<key>, so that a player learns the city and not the picture.
const skyRow = photo => SKYLINES.find(([key]) => key === photo.replace(/^sky\d-/, 'sky-'));
const skyOf = c => c.photo && c.q === 'Which city is this?' && skyRow(c.photo);
const skyQ = (row, photo) => ({q: 'Which city is this?', a: skyName(row), st: [row[2]], pick: 1, photo});
const SKIES = [...SKYLINES.map(row => skyQ(row, row[0])), ...['sky2-', 'sky3-'].flatMap(n => SKYLINES.map(row => skyQ(row, row[0].replace('sky-', n))))].filter(c => PHOTOS[c.photo]);
const FAMED_SKIES = SKIES.filter(c => FAMOUS.includes(skyOf(c)[0])), OTHER_SKIES = SKIES.filter(c => !FAMED_SKIES.includes(c));
// n questions with photos. Each city or state (by) comes with the photo this player hasn't had yet, or not for the longest time: Stats
// keeps what was shown last, and handed has the round just started, as the next one is drawn before it is played. Where several fit one question, its own history takes them in turns.
let handed = [];
const byPhoto = (list, n, by = c => c.a, used) => {
  const kept = new Map(), due = new Map(), shown = new Map([...Stats.photos(), ...handed].map((k, i) => [k, i + 1])), when = c => shown.get(c.photo) || 0;
  for (const c of list) { const k = by(c), t = when(c); if (!(t >= due.get(k))) due.set(k, t); }
  for (const c of list) if (when(c) === due.get(by(c))) { const k = `${c.q}|${c.a}`; kept.has(k) ? kept.get(k).push(c) : kept.set(k, [c]); }
  return spread([...kept].map(([k, all]) => all[(Stats.history().q?.[k]?.[0] || 0) % all.length]), n, by, used);
};
// Two kinds of question about the same things in one round: n of the first list and the rest from the second.
const byTurns = (first, n, second, all, by, draw = spread) => { const used = new Set(), out = draw(first, second.length ? n : all, by, used); out.push(...draw(second, all - out.length, by, used)); return shuffle(out.length < all ? [...out, ...draw(first, all - out.length, by, used)] : out, Math.random); };
const cityIn = c => skyName(skyRow(c.photo)), skyRound = famous => byTurns(famous ? FAMED_SKIES : OTHER_SKIES, 7, mixed('sky').filter(c => FAMOUS.includes(skyRow(c.photo)[0]) === famous), 20, cityIn, byPhoto);
const sightQ = (s, photo) => ({q: 'Which state is this in?', a: s.n, st: [s.id], pick: 1, photo});
const SIGHTS = [...FIFTY.map(s => sightQ(s, 'state-' + s.id)), ...FIFTY.map(s => sightQ(s, SECOND[s.id] || 'also-' + s.id)), ...Object.entries(MORE_SIGHTS).flatMap(([id, keys]) => keys.split(' ').map(k => sightQ(S[id], k)))].filter(c => PHOTOS[c.photo]);
const EASY_SIGHTS = once(() => SIGHTS.filter(c => !DULL_SIGHTS.includes(c.photo)));
// National parks, from the Learn cards: which park a photo shows, or which state a park is in. The first is left out where the photo
// could be anywhere (bears, bison, a ranger), the second where the park is in several states or none, or says its state's name.
const PARK = 'Which national park is this?', SHORT = {'Great Smoky Mtns': 'Great Smoky Mountains', 'Black Canyon': 'Black Canyon of the Gunnison'};
const VAGUE = ['wind-cave', 'lake-clark', 'gates-arctic', 'park2-wind-cave', 'park2-lake-clark', 'park2-gates-arctic'], ALIKE = [['Kobuk Valley', 'Great Sand Dunes', 'White Sands', 'Indiana Dunes', 'Death Valley'],
  ['Wrangell-St. Elias', 'Kenai Fjords', 'Glacier Bay', 'Glacier', 'North Cascades', 'Mount Rainier', 'Denali']];   // these can look the same, so they are never offered together
// Most parks have a second photo, park2-<photo>, and for some an older photo fits too, see PARK_ALSO.
const PARKS = DECKS.parks.cards.map(c => {
  const name = SHORT[c.pins?.[0][1]] || c.pins?.[0][1] || c.ask[1], st = c.part?.split(' ') || [], one = st.length === 1 && !name.includes(S[st[0]].n);
  const photos = [c.photo, PARK_ALSO[c.photo], `park2-${c.photo}`].filter((k, i) => !i || PHOTOS[k]);
  return {name, st, pin: c.pins?.[0][0], qs: [...photos.filter(photo => !VAGUE.includes(photo)).map(photo => ({q: PARK, a: name, st, pick: 1, photo})),
    ...one ? photos.map(photo => ({q: `Which state is ${name} National Park in?`, a: S[st[0]].n, st, pick: 1, photo})) : []]};
});
const PARK_QS = PARKS.flatMap(p => p.qs);
// The right park and three in other states. The daily game asks this too, in the iPhone app as well, so a park added later is never one of the three.
function parkChoices(c, day) {
  const me = PARKS.find(p => p.name === c.a), like = ALIKE.find(a => a.includes(c.a)) || [], rand = seeded(c.photo, day);
  return shuffle([c.a, ...shuffle(PARKS.filter(p => p !== me && p.name !== 'Ocmulgee Mounds' && !like.includes(p.name) && !p.st.some(x => me.st.includes(x))), rand).slice(0, 3).map(p => p.name)], rand);
}
// Eight parks by photo, and twelve others by something else, a park once in a round. Photos not seen yet come first, and then the ones not seen for long.
function parkRound() {
  const used = new Set(), about = new Map(PARKS.flatMap(p => p.qs.map(c => [c, p.name]))), mine = new Set(PARK_QS.map(c => c.photo));
  const seen = [...new Set([...Stats.photos(), ...handed].reverse())].filter(k => mine.has(k)), late = new Set(seen.slice(0, mine.size / 2));
  const due = list => { const unseen = list.filter(c => !seen.includes(c.photo)); return new Set(unseen.map(c => about.get(c))).size < 8 ? list.filter(c => !late.has(c.photo)) : unseen; };
  const shows = byPhoto(due(PARK_QS.filter(c => c.q === PARK)), 8, c => c.a, used);
  return shuffle([...shows, ...spread([...due(PARK_QS.filter(c => c.q !== PARK)), ...mixed('park')], 20 - shows.length, c => about.get(c) || mixOf(c).by, used)], Math.random);
}
// State capitol buildings, from their Learn cards: whose capitol a photo shows, and the question on each card with four states to pick from.
const CAPITOL = 'Which state’s capitol is this?', HALLS = DECKS.statehouses.cards.map(c => ({q: CAPITOL, a: S[c.part].n, st: [c.part], pick: 1, photo: c.photo}));
const HALL_CLUES = once(() => picked(cardQs('statehouses')));
// Rounds with photos are drawn one ahead, so their first photos can load before the player starts them.
const DRAW = {quick: quickSet, skylines: () => skyRound(true), sights: () => byTurns(EASY_SIGHTS(), 8, mixed('sight').filter(c => !DULL_SIGHTS.includes(c.photo)), 20, c => c.st[0], byPhoto), parks: parkRound, capitols: () => byTurns(HALLS, 9, mixed('hall'), 20, c => c.st[0]), flags: () => shuffle(FIFTY, Math.random).map(s => flagQ(s.id))};
const coming = {}, made = {}, upcoming = k => { if (!coming[k]) { coming[k] = DRAW[k](); made[k] = Date.now() / 1000; } return coming[k]; };
redone.push(() => { for (const k in coming) delete coming[k]; });   // drawn for someone quicker than variety.js
// Back on the start page, a round drawn ahead is drawn again if another mode has asked one of its questions since.
const redraw = () => { past = Stats.history(); for (const k in coming) if (k !== 'flags' && coming[k]?.some(c => recall(c) > made[k])) delete coming[k]; };
const drawn = k => { const set = upcoming(k); for (const c of set) given.set(c.q + c.a, Date.now() / 1000); delete coming[k]; handed = set.map(c => c.photo); upcoming(k); return set; };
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
const MYSTERIES = [[1, 2], [3, 4]].flatMap(sets => FIFTY.flatMap(s => sets.map(set => ({q: 'Which state do these clues describe?', a: s.n, st: [s.id], clues: set}))));
// A state that comes back brings the next set of clues, so its clues repeat only after all four. The history counts the states, not the sets.
const nextClues = c => { const sets = MYSTERIES.filter(x => x.a === c.a), asked = past.q?.[`${c.q}|${c.a}`]?.[0] || 0; return sets[(asked + FIFTY.findIndex(s => s.n === c.a)) % sets.length]; };
const clueList = mysteryClues({rows: CLUES, states: STATES, nicknames: NICKNAMES, capitals: CAPITALS, biggest: Object.fromEntries(CITY.biggest.map(([c, st]) => [st, c])),
  landmarks: id => [LANDMARKS, ...MORE.map(b => b.land || {})].flatMap(b => b[id] || []), most: id => MORE.flatMap(b => b.most || []).filter(m => m[2] === id)});
// This or That. Not in Quick questions, where a coin toss would be right half the time. The daily game has one.
const DUELS = Versus.build({...FIGURES, capitols: FIGURES.states.length ? FIFTY.map(s => ['states', [s.n, ...CAPITOLS[s.id]].join(' | ')]) : []}, {seeded, shuffle, fresh, code: p => p.st || idOf(p.name)});
// Four answers to pick from, or two in This or That. They stay the same all day, so a friend's link offers them too.
function choices(c, day, practice) {
  const better = practice && variety?.closer(c, seeded(c.q + (c.photo || c.a), day)); if (better) return shuffle([c.a, ...better], seeded(c.a + c.q, day));
  const mix = mixOf(c); if (mix) return mix.wrong ? shuffle([c.a, ...mix.wrong(seeded(c.q + c.a, day))], seeded(c.a + c.q, day)) : stateChoices(c, day, practice, mix.not);
  if (SQUADS().has(c.q)) return squadChoices(c, day);
  const roads = rounds.wrong(c);
  if (roads && c.near) return shuffle([c.a, ...roads], seeded(c.q + c.a, day));
  if (roads) return [c.a, ...shuffle(roads, seeded(c.q, day)).slice(0, 3)].sort((a, b) => a.slice(2) - b.slice(2));
  const duel = DUELS.of.get(c.q); if (duel) return duel.two.map(([name]) => name);
  if (c.q === PARK) return parkChoices(c, day);
  const lure = c.photo || c.a === S[c.st[0]]?.n && !/ island /.test(c.q) ? null : lures(c, day); if (lure) return lure;
  const sky = skyOf(c);
  if (sky) return shuffle([c.a, ...shuffle(SKYLINES.filter(o => o[1] !== sky[1] && (FAMOUS.includes(o[0]) || !FAMOUS.includes(sky[0]))), seeded(c.photo, day)).slice(0, 3).map(skyName)], seeded(c.a, day));
  if (AREA_OF.has(c.q)) return areaChoices(c, seeded(c.q, day));
  const p = AIRPORT_OF.get(c.q);
  return p && c.a !== S[p.st].n ? airportChoices(p, c.a, seeded(c.q, day)) : stateChoices(c, day, practice);
}
// Wrong codes and cities that look right: two that share a first letter with the code or the city, then any other.
function airportChoices(p, a, rand) {
  const codes = a === p.code, pool = AIRPORT.well.includes(p) ? AIRPORT.well : AIRPORTS;
  const alike = o => codes ? [p.code[0], p.city[0]].includes(o.code[0]) : p.code.includes(o.city[0]);
  const others = shuffle(pool.filter(o => o !== p && (codes || o.city !== p.city && !p.near.includes(o.city) && !o.near.includes(p.city))), rand);
  const wrong = [...new Set([...others.filter(alike).slice(0, 2), ...others].map(o => codes ? o.code : placeOf(o)))].slice(0, 3);
  return shuffle([a, ...wrong], rand);
}
// One wrong answer from a state close by and two from anywhere.
function areaChoices(c, rand) {
  const p = AREA_OF.get(c.q), at = o => S[o.st].c, far = o => Math.hypot(at(o)[0] - at(p)[0], at(o)[1] - at(p)[1]), show = o => c.a === p.code ? o.code : `${o.city}, ${o.st}`;
  const others = shuffle((AREA.well.includes(p) ? AREA.well : AREA_ALL).filter(o => o !== p), rand), close = [...others].sort((a, b) => far(a) - far(b)).slice(0, 6), one = shuffle(close, rand)[0];
  return shuffle([p, one, ...others.filter(o => o !== one).slice(0, 2)].map(show), rand);
}
// The right team name and three from the nearest teams of the same league or level.
// None may pass for the right one: a school with the same name, or one like it such as Eagles and Golden Eagles, is left out.
const kept = f => { const all = new Map(); return x => { let y = all.get(x); if (y === undefined) all.set(x, y = f(x)); return y; }; };   // works each thing out only once
const plain = kept(name => name.toLowerCase().replace(/[^a-z0-9]/g, '').replace(/ies$/, 'y').replace(/s$/, '')), ending = kept(name => plain(name.split(' ').at(-1)));
const alike = (a, b) => { const p = plain(a), q = plain(b); return p.includes(q) || q.includes(p) || ending(a) === ending(b); };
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
// Trivia about a city, river or lake: wrong answers from LURES. A capital or a state's biggest city: the best known other cities of that state,
// or null when this is no such question.
function lures(c, day) {
  const rand = seeded(c.q, day), other = names => shuffle([c.a, ...names], rand);
  if (/^What is the (biggest city in|capital of) (?!the US)/.test(c.q)) {
    const st = c.st[0], names = [...new Set([CAPITALS[st], ...[CITY.biggest, CITY.well, CITY.harder, CITY.hard].flat().filter(r => r[1] === st).map(r => ({'St. Paul': 'Saint Paul', 'New York': 'New York City', 'Jackson Hole': 'Jackson'})[r[0]] || r[0])])].filter(n => n !== c.a);
    return other(names.slice(0, 3));
  }
  for (const line of LURES) {
    const [about, mine] = line.split(': '), names = (mine || about).split(', ');
    if (mine ? c.q.includes(about) : names.includes(c.a)) return other(mine ? names : shuffle(names.filter(n => n !== c.a), rand).slice(0, 3));
  }
  return null;
}
// The right state and three of those nearest to it.
function stateChoices(c, day, practice, also = []) {
  const st = c.st[0], not = [st, ...also, ...Object.values(CITY).flat().find(([x, s]) => s === st && c.q === `Which state is ${x} in?`)?.[2] || [], ...c.shape ? [TWINS[st]] : []];
  if (c.q.startsWith('Which is one of the ')) {   // no other state on the list, nor the one the list is about
    const about = FIFTY.find(s => c.q.endsWith(`border ${s.n}?`))?.id;
    not.push(...LEFT_OUT().filter(o => o.q === c.q).map(o => o.st[0]), about, ACROSS_WATER[about]);
  }
  // A state the question names can't be the answer. Daily games before the second batch keep the choices they had.
  if (practice || !(day < EVENED)) not.push(...FIFTY.filter(s => new RegExp(`\\b${s.n}\\b`).test(s.id === 'VA' ? c.q.replace('West Virginia', '') : c.q)).map(s => s.id));   // no lookbehind: iOS 15 can't read it
  const far = s => Math.hypot(s.c[0] - S[st].c[0], s.c[1] - S[st].c[1]), rand = seeded(c.photo || (c.shape ? c.a : c.q), day);   // every photo and every shape asks the same thing
  // Alaska and Hawaii sit out of place on the map, so they only go with each other and the West Coast.
  const west = ['AK', 'HI', 'CA', 'OR', 'WA'].filter(id => !not.includes(id)).map(id => S[id]);
  const near = ['AK', 'HI'].includes(st) && west.length > 2 ? west : FIFTY.filter(s => !not.includes(s.id) && s.id !== 'AK' && s.id !== 'HI').sort((a, b) => far(a) - far(b)).slice(0, 7);
  return shuffle([st, ...shuffle(near, rand).slice(0, 3).map(s => s.id)], rand).map(id => S[id].n);
}
// One question from each of 20 airports.
const eachOne = (list, qs, extra) => {
  const more = {}; for (const c of extra) (more[mixOf(c).by] ??= []).push(c);
  const all = p => [...qs(p), ...more[p.code] || []]; return some(list, 20, all).map(p => fresh(all(p))[0]);
};
const airportRound = list => eachOne(list, airportQs, [...mixed('air'), ...mixed('airs')]);
const areaRound = list => eachOne(list, areaQs, mixed('area'));
// What a question about cities is about: the city, or for one about three of them, the state.
const cityBy = c => mixOf(c)?.by || c.q.slice(15, -4), sportBy = c => mixOf(c)?.by || c.q;
// 20 questions of all kinds. Those made from the same facts turned round are spread over their kinds by hand, so the bigger lists don't take over.
function triviaRound() {
  const lively = LIVELY(), used = new Set(), parts = variety ? {fact: 3, past: 2, food: 2, land: 2, card: 4, clue: 2, turned: 2, nick: 1, figure: 1, border: 1} : {fact: 7, past: 3, food: 5, land: 5};
  return shuffle(Object.entries(parts).flatMap(([k, n]) => spread(lively[k] || mixed(k), n, c => mixOf(c)?.by || c.q, used)), Math.random);
}
// Driving distances, interstates, and cities in order of size; see rounds.js.
const PEOPLE = {well: [], harder: []};
for (const [group, row] of FIGURES.populations) {
  const [place, now, , lat, lon] = row.split(' | '), [city, st] = place.split(', ');
  PEOPLE[group].push({city, st, now: +now, lat: +lat, lon: +lon});
}
const RANKED = FIGURES.states.map(([, row]) => { const [name, ...v] = row.split(' | '), id = idOf(name); return {id, name, at: S[id].c, note: `Capital: ${CAPITALS[id]}`, people: +v[6], land: +v[5], high: +v[7]}; });
const rounds = Rounds({once, drives: DRIVES, people: PEOPLE, states: RANKED, state: id => S[id].n, shuffle, fresh, spread, seeded, rng, hash, whole: [-61, 11, 1021, 598], ...screen});
const LESSER_CITIES = once(() => [...HARDER_CITIES, ...SMALL_CITIES]);
const MODES = {
  quick: [...CARDS.quick, () => drawn('quick')],
  cities: ['Cities, easy', '20 well-known ones', () => spread([...BANK.city, ...mixed('cities'), ...picked(BANK.big)], 20, cityBy)],
  towns: ['Cities, hard', `20 from ${LESSER_CITIES().length} smaller ones`, () => spread([...LESSER_CITIES(), ...mixed('towns')], 20, cityBy)],
  skylines: ['Skylines, easy', '20 famous ones', () => drawn('skylines')],
  horizons: ['Skylines, hard', `20 from ${new Set(OTHER_SKIES.map(c => c.a)).size} smaller cities`, () => skyRound(false)],
  sights: [...CARDS.sights, () => drawn('sights')],
  parks: [...CARDS.parks, () => drawn('parks')],
  capitols: [...CARDS.capitols, () => drawn('capitols')],
  domes: [...CARDS.domes, () => byTurns([...HALL_CLUES(), ...mixed('dome'), ...mixed('seat')], 13, mixed('halls'), 20, c => c.st[0])],
  airports: ['Airports, easy', '20 from the best known', () => airportRound(AIRPORTS.filter(p => AIRPORT.well.includes(p) || FAMILIAR_AIRPORTS.includes(p.code)))],
  airfields: ['Airports, hard', `20 from all ${AIRPORTS.length} airports`, () => airportRound(AIRPORTS)],
  area: ['Area codes, easy', '20 from big cities', () => areaRound(AREA.well)],
  areas: ['Area codes, hard', '20 from smaller cities', () => areaRound(AREA.harder)],
  find: [...CARDS.find, () => byTurns(FIND, 4, drawnFinds(), 25, c => c.st[0])],
  mystery: [...CARDS.mystery, () => some(MYSTERIES.filter(c => c.clues === 1), 5).map(nextClues)],
  shapes: [...CARDS.shapes, () => byTurns(SHAPES, 4, mixed('shape'), 25, c => c.st[0])],
  ...rounds.modes,
  caps: [...CARDS.caps, () => shuffle(FIFTY, Math.random).map(s => ({q: `What is the capital of ${s.n}?`, a: CAPITALS[s.id], st: [s.id], lit: 1}))],
  flags: [...CARDS.flags, () => { const set = upcoming('flags'); delete coming.flags; return set; }],
  schools: ['College mascots, easy', '25 well-known schools', () => { const known = new Set(EASY_SCHOOLS.map(c => c.q)); return spread([...picked(EASY_SCHOOLS), ...['school', 'schools'].flatMap(mixed).filter(c => known.has(mixOf(c).by) && !mixOf(c).told)], 25, sportBy); }],
  colleges: ['College mascots, hard', `25 from all ${COLLEGES.length.toLocaleString('en-US')} colleges`, () => spread([...picked(COLLEGES), ...['school', 'schools'].flatMap(mixed).filter(c => !mixOf(c).told)], 25, sportBy)],
  teams: [...CARDS.teams, () => shuffle([...spread([...BIG_TEAMS(), ...mixed('team')], 22, sportBy), ...spread([...OTHER_TEAMS(), ...mixed('club')], 3, sportBy)], Math.random)],
  trivia: [...CARDS.trivia, triviaRound],
  list: [...CARDS.list, () => [fresh(EVERY_LIST.map(listQ))[0]]],
  all: [...CARDS.all, () => [{list: 1, q: 'Name all 50 states', st: FIFTY.map(s => s.id), secs: ALL_SECS}]],
  missed: [...CARDS.missed, () => shuffle(Stats.round(), Math.random)]   // see stats.js
};

// Modes that can also be played as a timer: {mode: its countdown}. The clock counts up, there are no points, a skipped question
// comes back at the end, and the best time for finishing is kept (fifty-fast-times, in seconds, by mode or by the text of a list).
const TIMED = {all: 'Three minutes', list: `${LIST_SECS} seconds`, caps: `${QUICK_SECS} seconds each`, flags: `${QUICK_SECS} seconds each`};

// Rounds that run straight through and count how many you got.
const RUNS = {cities: 'city', towns: 'city', skylines: 'skyline', horizons: 'skyline', sights: 'photo', parks: 'park', capitols: 'capitol', domes: 'capitol', airports: 'airport',
  airfields: 'airport', area: 'area code', areas: 'area code', find: 'state', mystery: 'state', shapes: 'state', drives: 'drive', roads: 'interstate', highways: 'interstate', ranks: 'set', sizes: 'set', near: 'city', nearer: 'city', pins: 'city', pinpoint: 'city',
  caps: 'capital', flags: 'flag', schools: 'school', colleges: 'school', teams: 'team', trivia: 'question', missed: 'question'};

// Rounds with one button that asks for easy or hard: {easy round: hard round}.
const HARD = {cities: 'towns', skylines: 'horizons', airports: 'airfields', area: 'areas', ...rounds.modes.roads && {roads: 'highways'}, ...rounds.modes.ranks && {ranks: 'sizes', near: 'nearer'}, ...rounds.modes.pins && {pins: 'pinpoint'}, schools: 'colleges'};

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
const cardOf = anew(() => {
  const all = new Map(), cards = k => DECKS[k].cards, put = (list, k, i) => { for (const c of [list].flat()) { const key = `${c.q}|${c.a}`; if (c && i >= 0 && !all.has(key)) all.set(key, [k, i]); } };
  for (const k of FACT_DECKS) cardQs(k).forEach((c, i) => put(c, k, i));
  // The questions a card names in `answers`: a whole question, or a city for "Which state is it in?".
  const asked = new Map([...ALL_CITIES, ...BANK.land, ...BANK.fact, ...BANK.past, ...BANK.food, ...BANK.big].map(c => [c.q, c]));
  for (const k of FACT_DECKS) cards(k).forEach((c, i) => c.answers?.forEach(q => { const it = asked.get(q.endsWith('?') ? q : `Which state is ${q} in?`); if (it) put(it, k, i); }));
  SKIES.forEach((c, i) => put(c, 'skylines', i));
  // A city's skyline card also shows where it is.
  const about = (c, city) => c.q === `Which state is ${city} in?` || [city, `${city} City`].includes(c.a) && /^Which city is |^What is the (second-)?biggest city in /.test(c.q);
  SKYLINES.forEach(([, city, st], i) => { for (const c of asked.values()) if (c.st[0] === st && about(c, city)) put(c, 'skylines', i); });
  PARKS.forEach((p, i) => { put(p.qs, 'parks', i); put(BANK.land.filter(c => c.q === homeTo(`${p.name} National Park`)), 'parks', i); });
  HALLS.forEach((c, i) => put(c, 'statehouses', i));
  for (const p of AIRPORTS) put(airportQs(p), 'codes', cards('codes').findIndex(c => c.pins.some(x => x[1] === p.code)));
  const caps = Object.entries(CAPITALS).flatMap(([id, a]) => [{q: `What is the capital of ${S[id].n}?`, a, st: [id]}, {q: `${a} is the capital of which state?`, a: S[id].n, st: [id]}]);
  for (const c of caps) put(c, 'capitals', cards('capitals').findIndex(x => x.ask[2] === c.st[0]));
  for (const s of FIFTY) put(flagQ(s.id), 'flags', cards('flags').findIndex(x => ids(x.flags).includes(s.id)));
  for (const c of [...caps, ...BANK.map, ...BANK.nick, ...BANK.edge, ...FIND, ...SHAPES, ...MYSTERIES, ...LEFT_OUT(), ...FIFTY.map(s => flagQ(s.id))]) put(c, 'states', JOINED.findIndex(j => j[0] === c.st[0]));
  for (const c of [...rounds.topics.pin, ...rounds.topics.near]) { const {city, st} = c.near ? rounds.nearOf(c).right : rounds.pinned(c), at = all.get(`Which state is ${city} in?|${S[st].n}`); if (at) all.set(`${c.q}|${c.a}`, at); }   // the card of the same city, or of the right one
  for (const p of AREA_ALL) { const at = all.get(`Which state is ${p.city} in?|${S[p.st].n}`); if (at) for (const c of areaQs(p)) all.set(`${c.q}|${c.a}`, at); }
  // The questions of variety.js: the card of the one each came from, or that of its state.
  if (variety) for (const c of variety.all()) { const m = mixOf(c), at = all.get(m.from) || c.st.length && ['states', JOINED.findIndex(j => j[0] === c.st[0])], k = `${c.q}|${c.a}`; if (at && !all.has(k)) all.set(k, at); }
  return all;
});
// This or That has one button too, which opens a list of its topics.
for (const [k, r] of Object.entries(DUELS.rounds)) for (const level of ['easy', 'hard']) {
  MODES[`vs-${k}-${level}`] = [`${r.name}, ${level}`, level === 'easy' ? '20 clear ones' : '20 close calls', r[level]]; RUNS[`vs-${k}-${level}`] = r.run;
}

// Questions about the states a player gets wrong most, started from Stats.
MODES.weak = ['Your weakest states', '', () => Stats.drill(ids => weakSet(ids))]; RUNS.weak = 'question';
// Challenges are played from a friend's link and have no button either.
MODES.challenge = ['Challenge', '', () => []];
// Every question a round can hold, so a challenge link can find its own again.
const everyQuestion = () => [...Object.values(BANK).flat(), ...SKIES, ...SIGHTS, ...PARK_QS, ...HALLS, ...HALL_CLUES(), ...FIND, ...SHAPES, ...MYSTERIES, ...DUELS.all, ...rounds.all,
  ...COLLEGES, ...picked([...COLLEGES, ...BANK.team, ...BANK.nick, ...BANK.cap, ...BANK.map, ...BANK.land, ...BANK.food, ...BANK.fact, ...BANK.past, ...BANK.big, ...BANK.edge, ...BANK.flag]), ...ALL_CITIES, ...AIRPORTS.flatMap(airportQs), ...AREA_ALL.flatMap(areaQs), ...TYPED_CITIES, ...EVERY_LIST.map(listQ), 
  ...['caps', 'all'].flatMap(k => MODES[k][2]()), ...FIFTY.map(s => flagQ(s.id)), ...FACT_DECKS.flatMap(cardQs), ...TYPED_SHAPES, ...variety ? [...variety.all(), ...variety.finds()] : []];
// The same by the kinds that Stats counts, see KINDS in stats.js.
const MIX_KINDS = {city: ['cities', 'towns'], air: ['air', 'airs'], area: ['area'], road: ['road', 'roads'], sky: ['sky'], sight: ['sight'], park: ['park'], hall: ['hall', 'dome', 'seat', 'halls'], shape: ['shape'], school: ['school', 'schools'], team: ['team', 'club'], food: ['turned', 'nick', 'clue', 'card', 'figure', 'border']};
const mixedKind = k => (MIX_KINDS[k] || []).flatMap(mixed), finds = () => variety ? variety.finds() : [];
return {S, FIFTY, once, QUICK_SECS, short, file, flagQ, BANK, FIGURES, AIRPORTS, airportQs, AIRPORT_OF, AREA_OF, AREA_QS: AREA_ALL.flatMap(areaQs), COLLEGES, ALL_CITIES, SPORTS,
  SIGHTS, PARKS, PARK_QS, HALLS, HALL_CLUES, SKIES, skyOf, FIND, SHAPES, MYSTERIES, LEFT_OUT, leftOut, DUELS, rounds, FACT_DECKS, cardQs, clueList, idOf, ids, picked, choices,
  isRight, cardOf, today, dailySet, apart, upcoming, redraw, everyQuestion, vary, varied: () => variety ? variety.parts : [], mixOf, mixedKind, finds, MODES, RUNS, TIMED, HARD};
}
