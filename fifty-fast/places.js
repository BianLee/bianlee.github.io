// Places you've been: the player's own log of states, the cities in them, and airports flown from.
// game.js calls Places.init once. places.txt holds the cities and airports to choose from.
//
// Saved in the browser as fifty-fast-places:
//   {v: 1,
//    states: {"CA": [been, changed]},
//    cities: {"San Jose, CA": [been, changed]},
//    airports: {"SJC": [been, changed]}}
// been is 1, or 0 once the player takes it back. changed is when, in seconds. A place taken back stays in the list as a 0,
// so that joining the logs of two devices can't bring it back. Only what the player chose is saved: a state that counts because
// of a city in it is worked out here. The log is read again for every drawing, so anything that arrives meanwhile shows.
// Where someone has been is personal, so nothing here is shared unless the player shares a picture
// of it (story.js). The log leaves the device only for the player's own account (account.js).
const Places = (() => {
let g, st = null, shown = {cities: [], airports: []}, loading = null;   // st: the state that is open, or null for all of them
let CITIES = [], AIRPORTS = [], CITY = new Map(), AIRPORT = new Map();
const SOME = 8;   // how many to offer before the player searches
const $ = id => document.getElementById(id);
const make = (tag, text, cls) => { const e = document.createElement(tag); if (text != null) e.textContent = text; if (cls) e.className = cls; return e; };
const read = () => ({v: 1, states: {}, cities: {}, airports: {}, ...g.load('places', {})});
const set = (kind, id, been) => { const log = read(); log[kind] = {...log[kind], [id]: [been ? 1 : 0, Math.round(Date.now() / 1000)]}; g.save('places', log); document.dispatchEvent(new Event('places-changed')); };
const on = list => Object.keys(list).filter(id => list[id][0]);
const stateOf = city => city.slice(-2), nameOf = city => city.slice(0, -4);
const byName = (a, b) => a.localeCompare(b);

// Everything in the log that counts, with states worked out from their cities.
function been() {
  const log = read(), cities = on(log.cities), airports = on(log.airports);
  return {cities, airports, states: new Set([...on(log.states), ...cities.map(stateOf)].filter(g.name))};
}

/* ---------- what there is to choose from ---------- */
// The same for "St. Paul", "saint paul" and "St Paul".
const plain = s => s.normalize('NFD').replace(/[\u0300-\u036f.'’]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim()
  .replace(/\b(saint|sainte|fort|mount)\b/g, w => ({saint: 'st', sainte: 'ste', fort: 'ft', mount: 'mt'})[w]);
const fetchPlaces = () => loading ||= fetch($('places').href).then(r => { if (!r.ok) throw r; return r.text(); }).then(text => {
  const [cities, airports] = text.split('[Airports]').map(t => t.split('\n').filter(l => l.includes('|') && l[0] !== '#').map(l => l.trim().split('|')));
  CITIES = cities.map(([name, st, x, y]) => ({kind: 'cities', id: `${name}, ${st}`, name, st, at: x && [+x, +y], key: plain(name)}));
  AIRPORTS = airports.map(([id, name, city, st, site]) => ({kind: 'airports', id, name, city, st, site, key: plain(`${city} ${name}`)}));
  CITY = new Map(CITIES.map(c => [c.id, c])); AIRPORT = new Map(AIRPORTS.map(a => [a.id, a]));
}).catch(() => { loading = null; });   // tried again the next time the page is opened

const inState = p => !st || p.st === st || p.site === st;
const airportName = a => a.name.includes(a.city) ? a.name : `${a.name}, ${a.city}`;
const label = p => p.kind === 'airports' ? `${p.id} ${airportName(p)}` : st ? p.name : p.id;

// Names that start with what was typed come first, then names with a later word that does. Cities are already in order of size.
function search(text) {
  const q = plain(text); if (!q) return [];
  const full = p => `${p.key} ${p.st.toLowerCase()}`, long = p => `${p.key} ${plain(g.name(p.st) || '')}`;
  const starts = p => full(p).startsWith(q) || long(p).startsWith(q), later = p => full(p).includes(' ' + q) || long(p).includes(' ' + q) && p.key.includes(' ' + q.split(' ')[0]);
  const code = AIRPORTS.filter(a => inState(a) && a.id.toLowerCase() === q), exact = [], first = [], rest = [];
  for (const c of CITIES) if (inState(c)) { if (c.key === q) exact.push(c); else if (starts(c)) first.push(c); else if (later(c)) rest.push(c); }
  const flights = AIRPORTS.filter(a => inState(a) && !code.includes(a) && (starts(a) || later(a)));
  // Room for airports even when many cities match.
  const cities = [...exact, ...first, ...rest].slice(0, flights.length ? 6 : 8);
  return [...code, ...cities, ...flights.slice(0, 3)];
}

/* ---------- the page ---------- */
function chip(text, pressed, tap) {
  const b = make('button', text, 'chip'); b.type = 'button'; b.setAttribute('aria-pressed', pressed); b.addEventListener('click', tap); return b;
}
// Draws the page again and keeps the cursor or keyboard focus where it was.
function draw() {
  const old = document.activeElement, box = old?.closest?.('.chips'), at = box && [...box.children].indexOf(old);
  const now = been(), {states, cities, airports} = now, count = [...states].filter(id => id !== 'DC').length;
  g.wipe(); for (const id of states) g.paint(id, 'got');
  for (const c of cities) { const at = CITY.get(c)?.at; if (at) g.dot(at); }
  $('places-tiles').replaceChildren(...[[count, `of 50 states${states.has('DC') ? ', and DC' : ''}`], [cities.length, cities.length === 1 ? 'city' : 'cities'], [airports.length, airports.length === 1 ? 'airport' : 'airports']]
    .map(([n, t]) => { const e = make('div'); e.append(make('b', n.toLocaleString('en-US')), make('span', t)); return e; }));
  $('places-here').hidden = $('places-state').hidden = !st; $('places-all').hidden = !!st;
  $('places-find').placeholder = st ? 'Add another city or airport' : 'Add a city or airport';
  st ? drawState(now) : drawAll(now);
  found(now);
  if (box && !old.isConnected) (box.children[Math.min(at, box.children.length - 1)] || $('places-find')).focus({preventScroll: true});
}

function drawState({states, cities, airports}) {
  const here = cities.some(c => stateOf(c) === st);
  $('places-name').textContent = g.name(st);
  $('places-been').hidden = here; $('places-been').setAttribute('aria-pressed', states.has(st));
  $('places-been').textContent = states.has(st) ? 'I’ve been here' : 'Mark as been here';
  $('places-why').hidden = !here;
  for (const [kind, list] of [['cities', cities], ['airports', airports]]) {
    $('places-' + kind).replaceChildren(...shown[kind].map(id => { const p = (kind === 'cities' ? CITY : AIRPORT).get(id), yes = list.includes(id); return chip(p ? label(p) : kind === 'cities' ? nameOf(id) : id, yes, () => toggle(kind, id, !yes)); }));
    $('places-' + kind).previousElementSibling.hidden = !shown[kind].length;
  }
}

function drawAll({states, cities, airports}) {
  $('places-states').replaceChildren(...g.states.map(s => chip(s.n, states.has(s.id), () => cities.some(c => stateOf(c) === s.id) ? open(s.id) : toggle('states', s.id, !states.has(s.id)))));
  $('places-share').hidden = !states.size || !Story.ready;
  $('places-log').hidden = !states.size;
  $('places-rows').replaceChildren(...g.states.filter(s => states.has(s.id)).map(s => {
    const li = make('li'), b = make('button', null, 'row-go'), its = cities.filter(c => stateOf(c) === s.id).map(nameOf).sort(byName);
    b.type = 'button'; b.append(make('b', s.n), make('small', its.join(', ') || 'Add cities')); b.addEventListener('click', () => open(s.id)); li.append(b); return li;
  }));
  $('places-flown').hidden = !airports.length;
  $('places-codes').replaceChildren(...airports.sort(byName).map(id => { const a = AIRPORT.get(id); return chip(a ? label(a) : id, true, () => toggle('airports', id, false)); }));
}

// What matches the search box, under it.
function found(now = been()) {
  const text = $('places-find').value.trim().replace(/\s+/g, ' '), list = search(text), yes = p => now[p.kind].includes(p.id);
  const chips = list.map(p => chip(label(p), yes(p), () => pick(p.kind, p.id, !yes(p))));
  // Somewhere too small for the list can be added as typed, in the state that is open.
  const own = text.replace(/[,|].*/, '').trim().slice(0, 60);
  if (st && own.length > 1 && !list.some(p => p.key === plain(own) || p.id === own.toUpperCase())) {
    const name = own === own.toLowerCase() ? own.replace(/(^|[ -])\p{L}/gu, x => x.toUpperCase()) : own;
    chips.push(chip(`Add “${name}”`, false, () => pick('cities', `${name}, ${st}`, true)));
  }
  $('places-found').replaceChildren(...chips);
  $('places-none').hidden = !text || !!chips.length;
  $('places-none').textContent = CITIES.length ? 'Nothing by that name. Open its state to add it yourself.' : 'The list of cities didn’t load. Check your connection and open this page again.';
}

const toggle = (kind, id, yes) => { set(kind, id, yes); draw(); };
function pick(kind, id, yes) {
  if (st && !shown[kind].includes(id)) shown[kind].unshift(id);
  $('places-find').value = ''; toggle(kind, id, yes); $('places-find').focus({preventScroll: true});
}

function open(id = null) {
  const now = been(); st = id; $('places-find').value = '';
  // The player's own first, then the biggest. The order holds while the state is open, so nothing moves under a finger.
  const some = (mine, all) => [...mine, ...all.filter(p => p.st === st || p.site === st).map(p => p.id).filter(x => !mine.includes(x)).slice(0, SOME)];
  if (st) shown = {cities: some(now.cities.filter(c => stateOf(c) === st).sort(byName), CITIES), airports: some(now.airports.filter(a => AIRPORT.get(a) && inState(AIRPORT.get(a))), AIRPORTS)};
  draw(); document.body.classList.toggle('inside', !!st);
}

function page() {
  st = null; g.show('places');
  $('step').textContent = $('score').textContent = '';
  open();
  if (!CITIES.length) fetchPlaces().then(() => { if (document.body.classList.contains('places')) { const typed = $('places-find').value; open(st); $('places-find').value = typed; found(); } });
}

function init(game) {
  g = game;
  $('places-open').addEventListener('click', page);
  $('places-find').addEventListener('input', () => found());
  $('places-form').addEventListener('submit', e => { e.preventDefault(); const b = $('places-found').querySelector('[aria-pressed=false]'); b ? b.click() : $('places-find').select(); });
  $('places-found').addEventListener('pointerdown', e => e.preventDefault());   // keeps the phone keyboard open
  $('places-been').addEventListener('click', () => toggle('states', st, !been().states.has(st)));
  $('places-share').addEventListener('click', () => {
    const {states, cities, airports} = been();
    Story.open({states, cities: cities.length, airports: airports.length, dots: cities.map(c => CITY.get(c)?.at).filter(Boolean)});
  });
  $('places-back').addEventListener('click', () => { open(); $('places-find').blur(); });
  // The first tap on a state logs it and opens it. Taking it back is the button's job, so a second tap can't undo it by accident.
  $('map').addEventListener('click', e => {
    if (!document.body.classList.contains('places')) return;
    const id = g.stateAt(e); if (!id) return;
    if (!been().states.has(id)) set('states', id, true);
    open(id);
  });
}
return {init, draw};
})();
