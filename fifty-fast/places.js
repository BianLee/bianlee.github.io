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
const PLANE = 'M16 2.5c1.5 0 2.3 1.7 2.3 3.5v6L29 18.5v3l-10.7-3.2v6L21.5 27v2.2L16 27.7l-5.5 1.5V27l3.2-2.7v-6L3 21.5v-3L13.7 12V6c0-1.8.8-3.5 2.3-3.5z';   // in a 32 by 32 box
let g, st = null, shown = {cities: [], airports: []}, loading = null;   // st: the state that is open, or null for all of them
let CITIES = [], AIRPORTS = [], CITY = new Map(), AIRPORT = new Map();
const SOME = 8, MOST = 12;   // how many to offer before the player searches, and how much of each part of the log to show at first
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
  CITIES = cities.map(([name, st, x, y], rank) => ({rank, kind: 'cities', id: `${name}, ${st}`, name, st, at: x && [+x, +y], key: plain(name)}));
  AIRPORTS = airports.map(([id, name, city, st, site, x, y]) => ({kind: 'airports', id, name, city, st, site, at: x && [+x, +y], key: plain(`${city} ${name}`)}));
  CITY = new Map(CITIES.map(c => [c.id, c])); AIRPORT = new Map(AIRPORTS.map(a => [a.id, a]));
}).catch(() => { loading = null; });   // tried again the next time the page is opened

const inState = p => !st || p.st === st || p.site === st;
const airportName = a => a.name.includes(a.city) ? a.name : `${a.name}, ${a.city}`;
const label = p => p.kind === 'states' ? `${g.name(p.id)}, the state` : p.kind === 'airports' ? `${p.id} ${airportName(p)}` : st ? p.name : p.id;

const stateNames = {}, stateName = st => stateNames[st] ??= plain(g.name(st) || '');
// What people call the biggest places, where the list has only the full name.
const CALLED = {nyc: 'new york', 'new york city': 'new york', la: 'los angeles', sf: 'san francisco', 'san fran': 'san francisco', philly: 'philadelphia', nola: 'new orleans', okc: 'oklahoma city', slc: 'salt lake city', indy: 'indianapolis', bronx: 'the bronx'};
// A state's own name offers the state, ahead of the small towns called the same.
const BIG = 50;   // cities this large come before a state of the same name: New York, Washington
function stateFor(text) {
  const q = plain(text); if (st || q.length < 4) return null;
  const s = g.states.find(s => stateName(s.id) === q) || g.states.find(s => stateName(s.id).startsWith(q));
  return s && {kind: 'states', id: s.id, whole: stateName(s.id) === q};
}
// Names that start with what was typed come first, then names with a later word that does. Cities are already in order of size.
function search(text) {
  const typed = plain(text).replace(/(.) airport$/, '$1'), city = CITIES.some(c => c.key === CALLED[typed] && inState(c)) && CALLED[typed], q = city || typed; if (!q) return [];
  const full = p => p.full ??= `${p.key} ${p.st.toLowerCase()}`, long = p => p.long ??= `${p.key} ${stateName(p.st)}`;   // kept: there are 16,000 to look through at each key press
  const starts = p => full(p).startsWith(q) || long(p).startsWith(q), later = p => full(p).includes(' ' + q) || long(p).includes(' ' + q) && p.key.includes(' ' + q.split(' ')[0]);
  const code = AIRPORTS.filter(a => inState(a) && a.id.toLowerCase() === typed), exact = [], first = [], rest = [];
  for (const c of CITIES) if (inState(c)) { if (c.key === q) exact.push(c); else if (starts(c)) first.push(c); else if (later(c)) rest.push(c); }
  const flights = AIRPORTS.filter(a => inState(a) && !code.includes(a) && (starts(a) || later(a)));
  // Room for airports even when many cities match.
  const cities = [...exact, ...first, ...rest].slice(0, flights.length ? 6 : 8);
  const all = [...city ? [...cities.slice(0, 1), ...code, ...cities.slice(1)] : [...code, ...cities], ...flights.slice(0, 3)], state = stateFor(text);
  if (state) all.splice(!state.whole ? all.length : exact[0]?.rank < BIG ? 1 : 0, 0, state);
  return all;
}

/* ---------- the page ---------- */
function chip(text, pressed, tap) {
  const b = make('button', text, 'chip'); b.type = 'button'; b.setAttribute('aria-pressed', pressed); b.addEventListener('click', tap); return b;
}
// Draws the page again and keeps the cursor or keyboard focus where it was.
function draw() {
  const old = document.activeElement, box = old?.closest?.('.chips'), at = box && [...box.children].indexOf(old);
  const now = been(), {states, cities, airports} = now, count = [...states].filter(id => id !== 'DC').length;
  g.wipe(); for (const id of states) { g.paint(id, 'got'); const shape = shapeOf(id); shape.parentNode.append(shape); fly(id); }   // last, so that its whole outline shows
  marks(now);
  const key = {c: '<circle cx="16" cy="16" r="9"/>', a: `<path d="${PLANE}"/>`};   // the same marks as on the map
  $('places-tiles').replaceChildren(...[[count, states.has('DC') ? 'states + DC' : 'of 50 states'], [cities.length, cities.length === 1 ? 'city' : 'cities', key.c], [airports.length, airports.length === 1 ? 'airport' : 'airports', key.a]]
    .map(([n, t, mark]) => { const e = make('div'), s = make('span', t); if (mark) s.insertAdjacentHTML('afterbegin', `<svg viewBox="0 0 32 32" aria-hidden="true">${mark}</svg>`); e.append(make('b', n.toLocaleString('en-US')), s); return e; }));
  $('places-here').hidden = $('places-state').hidden = !st; $('places-all').hidden = !!st; $('places-share').hidden = !!st || !states.size || !Story.ready;
  $('places-undo').hidden = !!st || !lost;
  if (lost) $('places-undo').textContent = `Put ${g.name(lost.id)} and its ${lost.cities.length === 1 ? 'city' : `${lost.cities.length} cities`} back`;
  $('places-find').placeholder = st ? 'Add another city or airport' : 'Add a city or airport';
  st ? drawState(now) : drawAll(now);
  found(now);
  if (box && !old.isConnected) (box.children[Math.min(at, box.children.length - 1)] || $('places-find')).focus({preventScroll: true});
}

/* ---------- the flags that fill the states ---------- */
const shapeOf = id => document.querySelector(`#land [data-st="${id}"]`);
// A flag covers its state's whole box and is cut to its shape. Most are centered. These have what matters at the pole side, so they
// start at the state's left edge.
const FROM_LEFT = ['TX', 'NV', 'MN', 'FL', 'GA'];
// Alaska's long chain of islands would push the stars out of the state, so its flag covers the mainland and the rest is its blue.
const MAINLAND = {AK: {part: [.37, .1, .42, .5], color: '#0f1f4c'}};   // part: x, y, width and height, as shares of the state's box
const flags = {};   // id: a promise of {img, color, box, x, y, w, h}, in the map's own units, or of null when the flag doesn't load
const flagOf = id => flags[id] ||= new Promise(done => {
  const img = new Image();
  img.onload = () => {
    const all = shapeOf(id).getBBox(), {part, color} = MAINLAND[id] || {}, b = part ? {x: all.x + all.width * part[0], y: all.y + all.height * part[1], width: all.width * part[2], height: all.height * part[3]} : all;
    const scale = Math.max(b.width / img.naturalWidth, b.height / img.naturalHeight) * 1.02;   // a little over, for the soft edge some of the pictures have
    const w = img.naturalWidth * scale, h = img.naturalHeight * scale;
    done({img, color, box: all, x: b.x - (w - b.width) * (FROM_LEFT.includes(id) ? 0 : .5), y: b.y - (h - b.height) / 2, w, h});
  };
  img.onerror = () => { delete flags[id]; done(null); };   // tried again at the next drawing
  img.src = g.flagUrl(id);
});
// Until its flag is there, a state is plain black.
async function fly(id) {
  const shape = shapeOf(id); if (shape.style.getPropertyValue('--flag')) return;
  const f = await flagOf(id); if (!f || $('flag-' + id)) return;
  const {x, y, width, height} = f.box, p = 2;   // a little beyond the shape, so that no edge shows
  $('map').insertAdjacentHTML('afterbegin', `<pattern id="flag-${id}" patternUnits="userSpaceOnUse" x="${x - p}" y="${y - p}" width="${width + 2 * p}" height="${height + 2 * p}">${f.color ? `<rect width="100%" height="100%" fill="${f.color}"/>` : ''}<image href="${f.img.src}" x="${f.x - x + p}" y="${f.y - y + p}" width="${f.w}" height="${f.h}" preserveAspectRatio="none"/></pattern>`);
  shape.style.setProperty('--flag', `url(#flag-${id})`);
}

// Marks the logged cities with dots and the airports with planes, all the same size on the screen however far the map is zoomed in.
// Every mark stays at its real spot. A plane right by a dot joins it, as a larger dot with a plane inside, and of planes on top of
// each other one is drawn. Zooming in pulls them apart, and gives room for names.
function marks({cities, airports} = been()) {
  if (!document.body.classList.contains('places')) return;
  const {box, u} = g.view(), NS = 'http://www.w3.org/2000/svg', w = box[2] / u, h = box[3] / u;
  const svg = (tag, at, into) => { const e = document.createElementNS(NS, tag); for (const k in at) e.setAttribute(k, at[k]); into.append(e); return e; };
  const known = (list, from) => list.map(id => from.get(id)).filter(p => p?.at).map(p => ({p, x: (p.at[0] - box[0]) / u, y: (p.at[1] - box[1]) / u})).filter(m => m.x > -9 && m.x < w + 9 && m.y > -9 && m.y < h + 9);
  const dots = known(cities, CITY).sort((a, b) => a.p.rank - b.p.rank), planes = [];
  const near = (a, b, d) => Math.hypot(a.x - b.x, a.y - b.y) < d;
  for (const m of known(airports, AIRPORT)) if (!planes.some(o => near(o, m, 9))) planes.push({...m, joined: dots.some(d => near(d, m, 10))});
  const all = document.createDocumentFragment();
  const mark = (m, cls) => { const e = svg('g', {class: 'mark ' + cls}, all); e.style.transform = `translate(${m.p.at[0]}px,${m.p.at[1]}px) scale(var(--u))`; return e; };
  const drawn = [...dots.map(m => { const e = mark(m, 'city'); svg('circle', {r: 3.4}, e); return {m, e, r: 5}; }), ...planes.map(m => {
    const e = mark(m, m.joined ? 'flight joined' : 'flight'); if (m.joined) svg('circle', {r: 8.5}, e);
    svg('path', {d: PLANE, transform: `scale(${m.joined ? .4 : .44}) translate(-16 -16)`}, e); return {m, e, r: 9};
  })];
  $('fx').replaceChildren(all);
  if (box[2] > g.view().whole * .55) return;
  const taken = [[w - 46, h - 90, w, h], ...drawn.map(({m, r}) => [m.x - r, m.y - r, m.x + r, m.y + r])];   // the zoom buttons, and every mark
  for (const {m, e} of drawn) {   // cities first, the biggest of them before the rest
    const t = svg('text', {}, e); t.textContent = m.p.kind === 'cities' ? m.p.name : m.p.id;
    const long = t.getComputedTextLength(), at = [5, 9, 13].flatMap(r => [[r + 4, 4], [-r - 4 - long, 4], [-long / 2, -r - 5], [-long / 2, r + 13]])
      .find(([x, y]) => { const b = [m.x + x, m.y + y - 11, m.x + x + long, m.y + y + 3]; return b[0] > 3 && b[1] > 3 && b[2] < w - 3 && b[3] < h - 3 && !taken.some(o => b[0] < o[2] && o[0] < b[2] && b[1] < o[3] && o[1] < b[3]) && taken.push(b); });
    if (at) { t.setAttribute('x', at[0]); t.setAttribute('y', at[1]); } else t.remove();
  }
}

function drawState({states, cities, airports}) {
  const here = cities.some(c => stateOf(c) === st);
  $('places-name').textContent = g.name(st);
  $('places-been').hidden = here; $('places-been').setAttribute('aria-pressed', states.has(st));
  $('places-been').textContent = states.has(st) ? 'I’ve been here' : 'Mark as been here';
  const some = cities.filter(c => stateOf(c) === st).length, its = some === 1 ? 'the city' : `the ${some} cities`;
  $('places-why').hidden = $('places-drop').hidden = !here;
  $('places-why').textContent = `${g.name(st)} is marked because of ${its} you logged here.`;
  $('places-drop').textContent = `Unmark it and remove ${its}`;
  for (const [kind, list] of [['cities', cities], ['airports', airports]]) {
    $('places-' + kind).replaceChildren(...shown[kind].map(id => { const p = (kind === 'cities' ? CITY : AIRPORT).get(id), yes = list.includes(id); return chip(p ? label(p) : kind === 'cities' ? nameOf(id) : id, yes, () => toggle(kind, id, !yes)); }));
    $('places-' + kind).previousElementSibling.hidden = !shown[kind].length;
  }
}

function drawAll({states, cities, airports}) {
  $('places-states').replaceChildren(...g.states.map(s => chip(s.n, states.has(s.id), () => cities.some(c => stateOf(c) === s.id) ? open(s.id) : toggle('states', s.id, !states.has(s.id)))));
  const theirs = id => cities.filter(c => stateOf(c) === id).map(nameOf).sort(byName), mine = g.states.filter(s => states.has(s.id));
  some('places-rows', mine.filter(s => theirs(s.id).length).map(s => { const b = make('button', null, 'log-go'); b.type = 'button'; b.append(make('b', s.n), make('small', theirs(s.id).join(', '))); b.addEventListener('click', () => visit(s.id)); return b; }));
  // Everything in the log opens its state, and that is where it can be taken back, so a stray tap here changes nothing.
  const to = (text, id) => { const b = make('button', text, 'chip'); b.type = 'button'; b.addEventListener('click', () => visit(id)); return b; };
  some('places-bare', mine.filter(s => !theirs(s.id).length).map(s => to(s.n, s.id)));
  some('places-codes', airports.sort(byName).map(id => { const a = AIRPORT.get(id); return a ? to(`${id} ${a.city}`, a.st) : chip(id, true, () => toggle('airports', id, false)); }));
}
// Fills one part of the log, which goes away when it is empty. A long one is cut short, with a button for the rest of it.
const whole = new Set();   // the parts shown in full
function some(id, all) {
  const cut = !whole.has(id) && all.length > MOST + 1, more = make('button', `Show all ${all.length}`, 'chip more');
  more.type = 'button'; more.addEventListener('click', () => { whole.add(id); draw(); });
  $(id).replaceChildren(...cut ? [...all.slice(0, MOST), more] : all); $(id).parentNode.hidden = !all.length;
}

// What matches the search box, under it.
function found(now = been()) {
  const text = $('places-find').value.trim().replace(/\s+/g, ' '), list = search(text), yes = p => p.kind === 'states' ? now.states.has(p.id) : now[p.kind].includes(p.id);
  const chips = list.map(p => chip(label(p), yes(p), () => p.kind === 'states' ? enter(p.id) : pick(p.kind, p.id, !yes(p))));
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

const toggle = (kind, id, yes) => { lost = null; set(kind, id, yes); draw(); };
let lost = null;   // the state and cities just removed together, which one tap can put back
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

// Opened from the log, a state starts at its name, and Back returns to the same spot in the log.
let y = null;
function visit(id) {
  y = scrollY; open(id);
  scrollTo(0, matchMedia('(min-width: 900px)').matches ? 0 : scrollY + $('places-here').getBoundingClientRect().top - 16);
}
// From the search box, as from the map: the state is marked and opens.
const enter = id => { if (!been().states.has(id)) set('states', id, true); visit(id); y = 0; };

function page() {
  st = null; y = lost = null; whole.clear(); g.show('places');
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
  $('places-share').addEventListener('click', async () => {
    await fetchPlaces();   // it knows where everything is
    const {states, cities, airports} = been();
    const filled = Object.fromEntries(await Promise.all([...states].map(async id => [id, await flagOf(id)])));
    Story.open({states, flags: filled, cities: cities.length, airports: airports.length, dots: cities.map(c => CITY.get(c)?.at).filter(Boolean), flights: airports.map(a => AIRPORT.get(a)?.at).filter(Boolean)});
  });
  $('places-back').addEventListener('click', () => { open(); $('places-find').blur(); if (y != null) scrollTo(0, y); y = null; });
  $('places-undo').addEventListener('click', () => { const {id, cities} = lost; lost = null; for (const c of cities) set('cities', c, true); set('states', id, true); draw(); });
  // Its cities go with it, so this has a button of its own that says so.
  $('places-drop').addEventListener('click', () => { const id = st, cities = been().cities.filter(c => stateOf(c) === id); for (const c of cities) set('cities', c, false); set('states', id, false); lost = {id, cities}; y = null; open(); scrollTo(0, 0); });
  // A tap marks a state and opens it, and the next one unmarks it. A state with cities only opens, so a stray tap can't lose them.
  // Airports don't matter here: they never mark a state, and they stay in the log without it.
  $('map').addEventListener('click', e => {
    if (!document.body.classList.contains('places')) return;
    const id = g.stateAt(e); if (!id) return;
    const {states, cities} = been(); lost = y = null;
    if (!states.has(id)) set('states', id, true);
    else if (!cities.some(c => stateOf(c) === id)) { set('states', id, false); return st && st !== id ? draw() : open(); }
    open(id);
  });
  let wide = innerWidth; addEventListener('resize', () => { if (innerWidth !== wide) { wide = innerWidth; if (document.body.classList.contains('places')) draw(); } });
}
return {init, draw, marks: () => marks(), PLANE};
})();
