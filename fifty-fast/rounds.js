// Practice rounds: driving distances, interstates, cities in order of size, the closest city, and Pin the city, which is in pin.js.
// Drives and interstates come from drives.txt (as trips.txt, see version.mjs), city sizes from populations.txt. bank.js reads both and hands over the rows.
// states: for ranking, [{id, name, at: its middle on the map, note, people, land, high}].
// drives: {drives, well, harder}, each a list of {from, to, miles, road, wrong, path}.  people: {well, harder}, each a list of {city, st, now, lat, lon}.
function Rounds({once, drives, people, states, state, shuffle, fresh, spread, seeded, rng, hash, look, whole, say, settle, waiting, busy, closeAt, overview}) {
  const $ = id => document.getElementById(id), svg = $('map'), fx = $('fx'), NS = 'http://www.w3.org/2000/svg';
  const fmt = n => n.toLocaleString('en-US'), sum = list => list.reduce((a, b) => a + b, 0);

  /* ---------- questions ---------- */
  const DRIVE = new Map(), RANK = new Map();   // the row or cities behind each question
  const tie = name => name.replace(/ (?=\w\w$)/, '\u00a0');   // keeps a city and its state on one line
  const driveQ = d => { const q = `How many miles is the drive from ${tie(d.from)} to ${tie(d.to)}?`; DRIVE.set(q, d); return {q, a: `${fmt(d.miles)} miles`, st: [], miles: d.miles}; };
  const roadQ = d => { const q = `Which interstate takes you from ${tie(d.from)} to ${tie(d.to)}?`; DRIVE.set(q, d); return {q, a: d.road, st: [], pick: 1}; };

  // Sets of four cities. Each city starts a few sets, and the other three follow from the names alone, so adding a city
  // to the file leaves most sets, and the friend links that hold them, as they were.
  // The order is the one that sorting by seeded(`${city} ${st} ${other} ${other's st}`, i)() gives. Working out each half of that
  // text's hash once, and looking only as far as the first three that fit, makes it many times faster.
  const rankKey = c => `${c.q}|${c.a}`, fourOf = c => RANK.get(rankKey(c));
  function sets(cities, each, fits, q = 'Tap these cities in order, most people first') {
    const found = new Map(), tails = cities.map(o => { const text = `${o.city} ${o.st}`; let by = 1; for (const _ of text) by = Math.imul(by, 31); return [hash(text, 0), by]; });
    for (const c of cities) for (let i = 0; i < each; i++) {
      const four = [c], head = hash(`${c.city} ${c.st} `, i), score = tails.map(([tail, by]) => rng(Math.imul(head, by) + tail | 0)());
      while (four.length < 4) {
        let next = -1;
        cities.forEach((o, k) => { if ((next < 0 || score[k] < score[next]) && four.every(x => x.city !== o.city && fits(Math.max(x.now, o.now) / Math.min(x.now, o.now)))) next = k; });
        if (next < 0) break;
        four.push(cities[next]);
      }
      if (four.length < 4) continue;
      four.sort((a, b) => b.now - a.now);
      const a = four.map(x => x.at ? x.city : `${x.city}, ${x.st}`).join('; '), set = {q, a, st: [], pick: 1, rank: 1};
      RANK.set(rankKey(set), four); found.set(a, set);
    }
    return [...found.values()];
  }
  // The sets of cities take the longest to work out, so they wait until something asks for them.
  const Q = {
    drive: [...drives.drives, ...drives.well, ...drives.harder].map(driveQ),
    road: drives.well.map(roadQ), roadHard: drives.harder.map(roadQ),
    rank: once(() => sets(people.well.slice(0, 60), 4, r => r >= 1.3)),                               // big names, sizes well apart
    rankHard: once(() => sets([...people.well, ...people.harder], 2, r => r >= 1.08 && r <= 1.8)),    // close calls
    order: once(() => ranked(2, {people: 1.35, land: 1.35, high: 1.3})), orderHard: once(() => ranked(2, {people: 1.1, land: 1.1, high: 1.08}, 2))   // the same with states
  };
  // States in order of a figure, as four items like the cities.
  const ORDERS = {people: ['Tap these states in order, most people first', 'people', 'Census Bureau estimate, July 2026'], land: ['Tap these states in order, most land first', 'square miles', 'Land only, without water. Census Bureau'],
    high: ['Tap these states in order, highest point first', 'feet', 'Feet above sea level']};
  function ranked(each, least, most = Infinity) {
    return Object.entries(ORDERS).flatMap(([k, [q, unit]]) => sets(states.map(s => ({city: s.name, st: s.id, at: s.at, note: s.note, now: s[k], unit})), each, r => r >= least[k] && r <= most, q));
  }
  const some = (list, n) => fresh(list).slice(0, n);
  // Ten drives of all lengths: the list is in order of miles, and each tenth of it gives one.
  function tenDrives() {
    const list = [...Q.drive].sort((a, b) => a.miles - b.miles), n = list.length;
    return shuffle([...Array(10).keys()].map(i => some(list.slice(i * n / 10, (i + 1) * n / 10), 1)[0]), Math.random);
  }
  // Ten sets, with no city twice where that can be managed.
  function tenSets(cities, states) {
    return shuffle([...someSets(cities, 6), ...someSets(states, 4)], Math.random);
  }
  function someSets(list, n) {
    const used = new Set(), out = [], rest = [];
    for (const c of fresh(list)) {
      const four = fourOf(c).map(x => x.at ? x.city : x);
      if (four.some(x => used.has(x))) rest.push(c); else { four.forEach(x => used.add(x)); out.push(c); }
    }
    return [...out, ...rest].slice(0, n);
  }
  // Which of four cities is closest to another one, in a straight line. For each city asked about, i picks another right answer, and again
  // everything follows from the names. The right city has to be nearer by a clear margin, and no two choices may be neighbors, so that
  // where exactly a city begins never matters. Alaska and Hawaii are left out, because the map draws them somewhere else.
  const NEAR = new Map(), nearKey = c => `${c.q}|${c.a}`;   // {home, right, wrong: [three], miles: a city's distance from home} behind each question
  const brief = c => pin.called(c, `${c.city}, ${c.st}`);   // with its state only where another city has the same name
  function closest(homes, pool, each, {times, more, far, room, apart}) {
    const out = [];
    for (const home of homes) for (let i = 0, had = []; i < each; i++) {
      const order = pool.filter(c => c !== home && c.city !== home.city).map(c => ({c, miles: pin.apart([home.lon, home.lat], [c.lon, c.lat]), by: seeded(`${home.city} ${home.st} ${c.city} ${c.st}`, i)()})).sort((a, b) => a.by - b.by);
      for (const right of order) {
        if (right.miles < 60 || right.miles > far || had.includes(right.c)) continue;
        const four = [right];
        for (const o of order) if (four.length < 4 && o.miles >= Math.max(right.miles * times, right.miles + more) && o.miles <= right.miles + room
          && four.every(x => x.c.city !== o.c.city && pin.apart([x.c.lon, x.c.lat], [o.c.lon, o.c.lat]) >= apart)) four.push(o);
        if (four.length < 4) continue;
        had.push(right.c);
        const c = {q: `Which of these is closest to ${tie(brief(home))}?`, a: brief(right.c), st: [], pick: 1, near: 1};
        NEAR.set(nearKey(c), {home, right: right.c, wrong: four.slice(1).map(x => x.c), miles: new Map(four.map(x => [brief(x.c), Math.round(x.miles)]))}); out.push(c);
        break;
      }
    }
    return out;
  }
  const mainland = list => list.filter(c => c.st !== 'AK' && c.st !== 'HI');
  Q.near = once(() => { const big = mainland(people.well.slice(0, 60)); return closest(big, big, 3, {times: 1.4, more: 100, far: 700, room: 900, apart: 100}); });
  Q.nearHard = once(() => { const all = mainland([...people.well, ...people.harder]); return closest(mainland([...people.well.slice(60), ...people.harder]), all, 2, {times: 1.2, more: 50, far: 500, room: 400, apart: 60}); });
  // The same sets asked the other way round, where one city is clearly the farthest.
  const farthest = list => list.flatMap(c => {
    const {home, right, wrong, miles} = NEAR.get(nearKey(c)), all = [right, ...wrong].sort((a, b) => miles.get(brief(b)) - miles.get(brief(a))), [one, two] = all.map(x => miles.get(brief(x)));
    if (one < two * 1.15 || one < two + 75) return [];
    const far = {q: `Which of these is farthest from ${tie(brief(home))}?`, a: brief(all[0]), st: [], pick: 1, near: 1};
    if (NEAR.has(nearKey(far))) return [];
    NEAR.set(nearKey(far), {home, right: all[0], wrong: all.slice(1), miles}); return [far];
  });
  Q.far = once(() => farthest(Q.near())); Q.farHard = once(() => farthest(Q.nearHard()));
  const nearOf = c => { if (!c?.near) return; Q.far(); Q.farHard(); return NEAR.get(nearKey(c)); };
  // Ten questions about ten different cities.
  const homeOf = c => nearOf(c).home, tenNear = (near, far) => { const used = new Set(); return shuffle([...spread(near, 6, homeOf, used), ...spread(far, 4, homeOf, used)], Math.random); };

  const ready = Q.drive.length && Q.road.length, sized = people.well.length && people.harder.length;
  // Which interstate joins two cities, and from variety.js, once it is here, what else there is to ask about interstates.
  let more = null;
  const roadRound = (drives, kinds) => {
    const used = new Set(), extra = more ? kinds.flatMap((k, i) => spread(more.mixed(k), 8 / kinds.length, more.by, used)) : [];
    const own = drives.flatMap(([list, n]) => some(list, n)); if (!extra.length) own.push(...some(drives.at(-1)[0].filter(c => !own.includes(c)), 8));
    return shuffle([...own, ...extra], Math.random);
  };
  const modes = {
    ...ready && {
      drives: [...CARDS.drives, tenDrives],
      roads: ['Interstates, easy', '15 between big cities', () => roadRound([[Q.road, 7]], ['road'])],
      highways: ['Interstates, hard', `15 from all ${Q.road.length + Q.roadHard.length} drives`, () => roadRound([[Q.road, 2], [Q.roadHard, 5]], ['road', 'roads'])]
    },
    ...sized && {
      ranks: ['Biggest to smallest, easy', '10 sets of cities and states', () => tenSets(Q.rank(), Q.order())],
      sizes: ['Biggest to smallest, hard', '10 sets of close calls', () => tenSets(Q.rankHard(), Q.orderHard())],
      near: ['Closest city, easy', '10 big cities', () => tenNear(Q.near(), Q.far())],
      nearer: ['Closest city, hard', '10 smaller cities', () => tenNear(Q.nearHard(), Q.farHard())]
    }
  };

  /* ---------- map ---------- */
  // The projection map.js was drawn in: three conic equal-area maps, with Alaska and Hawaii moved in under the West.
  const rad = Math.PI / 180;
  function conic(p0, p1, turn, lon0, lat0, k, x0, y0) {
    const s = Math.sin(p0 * rad), n = (s + Math.sin(p1 * rad)) / 2, c = 1 + s * (2 * n - s);
    const raw = (lon, lat) => { const r = Math.sqrt(c - 2 * n * Math.sin(lat * rad)) / n, t = lon * rad * n; return [r * Math.sin(t), Math.sqrt(c) / n - r * Math.cos(t)]; };
    const mid = raw(lon0, lat0);
    const there = (lon, lat) => { const p = raw(lon + turn, lat); return [x0 + k * (p[0] - mid[0]), y0 - k * (p[1] - mid[1])]; };
    there.back = (x, y) => {   // a point on the map as [lon, lat]
      const a = (x - x0) / k + mid[0], b = Math.sqrt(c) / n - (y0 - y) / k - mid[1];
      return [Math.atan2(a, b) / n / rad - turn, Math.asin(Math.max(-1, Math.min(1, (c - (a * a + b * b) * n * n) / (2 * n)))) / rad];
    };
    return there;
  }
  const lower = conic(29.5, 45.5, 96, -.6, 38.7, 1300, 487.5, 305), AT = {AK: conic(55, 65, 154, -2, 58.5, 455, 88.4, 566.3), HI: conic(8, 18, 157, -3, 19.9, 1300, 221, 580.6)};
  const spot = c => c.at || (AT[c.st] || lower)(c.lon, c.lat);
  const pin = PinCity({cities: people, spot, place: lower.back, state, shuffle, spread, whole, say, settle, busy, closeAt, overview}); Object.assign(modes, pin.modes);

  let to = fx;   // where make() puts what it draws
  const make = (tag, at, text) => { const e = document.createElementNS(NS, tag); for (const k in at) e.setAttribute(k, at[k]); if (text) e.textContent = text; to.append(e); return e; };
  let u = 1;   // map units per screen pixel
  function scale(box) { u = Math.max(box[2] / (svg.clientWidth || 1), box[3] / (svg.clientHeight || 1)); fx.style.setProperty('--px', u); }
  // The box, made a little bigger where a place would touch its edge. Key West is south of everything map.js draws.
  function around(box, places) {
    scale(box);
    const gap = 14 * u, xs = places.map(p => p[0]), ys = places.map(p => p[1]);
    const x = Math.min(box[0], ...xs.map(v => v - gap)), y = Math.min(box[1], ...ys.map(v => v - gap));
    const all = [x, y, Math.max(box[0] + box[2], ...xs.map(v => v + gap)) - x, Math.max(box[1] + box[3], ...ys.map(v => v + gap)) - y];
    look(all); scale(all); return all;
  }
  // Pins with their names, clear of the edges, of each other and, where there is room, of the road. Up to four names are placed
  // together, so that one never takes the only spot of another. With more, each takes the first spot that is free.
  function pins(list, box, road = []) {
    const square = ([x, y], r) => ({x: x - r * u, y: y - r * u, width: 2 * r * u, height: 2 * r * u});
    const way = road.map(p => square(p, 3)), dots = list.map(([at, , r = 6]) => square(at, r));
    const hits = (b, t) => b.x < t.x + t.width && t.x < b.x + b.width && b.y < t.y + t.height && t.y < b.y + b.height;
    // The box is what must be seen; the screen may show more on either side of it.
    const wide = Math.max(box[2], u * svg.clientWidth), left = box[0] - (wide - box[2]) / 2;
    const inside = b => b.x >= left && b.x + b.width <= left + wide && b.y >= box[1] && b.y + b.height <= box[1] + box[3];
    for (const [[x, y], , r = 6] of list) make('circle', {cx: x, cy: y, r: r * u, class: 'town'});
    const names = list.map(([[x, y], name, r = 6]) => {
      const e = make('text', {class: 'town-name', 'font-size': 13 * u}, name), d = (r + 5) * u, width = e.getComputedTextLength();
      const half = width / 2 + u, mid = Math.min(Math.max(x, left + half), left + wide - half), up = y - d, down = y + d + 10 * u;
      const spots = [[x + d, y + 5 * u, 'start'], [x - d, y + 5 * u, 'end'], [mid, up, 'middle'], [mid, down, 'middle'], [x, up, 'start'], [x, up, 'end'], [x, down, 'start'], [x, down, 'end']];
      const shift = {start: 0, middle: .5, end: 1};
      return {e, spots: spots.map(([X, Y, side], i) => {
        const b = {x: X - shift[side] * width, y: Y - 10 * u, width, height: 13 * u};   // the letters alone, without the room a line of text keeps above and below
        return {X, Y, side, b, cost: i + (way.some(w => hits(b, w)) ? 10 : 0)};
      }).filter(({b}) => inside(b) && !dots.some(t => hits(b, t))).sort((a, b) => a.cost - b.cost)};
    });
    let best = {cost: Infinity};
    const few = names.length <= 4;
    (function place(i, chosen, cost) {
      if (cost >= best.cost) return;
      if (i === names.length) { best = {cost, chosen}; return; }
      const free = names[i].spots.filter(s => !chosen.some(c => c && hits(s.b, c.b)));
      for (const s of few ? free : free.slice(0, 1)) place(i + 1, [...chosen, s], cost + s.cost);
      if (few || !free.length) place(i + 1, [...chosen, null], cost + 100 - i);   // left out, the later ones first
    })(0, [], 0);
    names.forEach(({e}, i) => {
      const s = best.chosen[i];
      if (!s) return e.remove();
      e.setAttribute('x', s.X); e.setAttribute('y', s.Y); e.setAttribute('text-anchor', s.side);
    });
  }
  // The cities of the questions answered so far, dots for all and names for those in named, on whatever map is showing.
  // They stay in one group, drawn again when the map changes size. Each is {at: [x, y], name}.
  let cities = null;
  function showCities(all, named = all) {
    cities?.group.remove();
    const group = document.createElementNS(NS, 'g'); fx.append(group); cities = {group, all, named};
    if (!svg.clientWidth || !all.length) return;   // a photo has taken the place of the map
    scale(whole); to = group;
    const r = 5, low = whole[1] + whole[3] - (r + 1) * u;   // Key West sits on the bottom edge
    const pin = ({at: [x, y], name}) => [[x, Math.min(y, low)], name, r], key = c => c.at + c.name, last = new Set(named.map(key));
    for (const c of all) if (!last.has(key(c))) { const [[cx, cy]] = pin(c); make('circle', {cx, cy, r: r * u, class: 'town'}); }
    pins([...new Map(named.map(c => [key(c), pin(c)])).values()], whole);
    to = fx;
  }
  const line = (d, cls = '') => { make('path', {d, class: 'way case ' + cls, pathLength: 1}); return make('path', {d, class: 'way ' + cls, pathLength: 1}); };
  // Both ends of a drive, and the part of the country around them.
  function ends(d) {
    const p = make('path', {d: d.path, visibility: 'hidden'}), b = p.getBBox(), n = p.getTotalLength(), road = [...Array(81).keys()].map(i => p.getPointAtLength(n * i / 80)).map(p => [p.x, p.y]), at = [road[0], road[80]];
    p.remove();
    // A short drive is shown closer, so its two dots stay apart on a small map.
    const near = Math.hypot(at[0][0] - at[1][0], at[0][1] - at[1][1]) * (svg.clientHeight || 1) / 44 * whole[2] / whole[3], least = Math.max(150, Math.min(340, near));
    const w = Math.min(whole[2], Math.max(b.width * 1.8, b.height * 1.8 * whole[2] / whole[3], least)), h = w * whole[3] / whole[2];
    const keep = (v, size, from, all) => Math.min(Math.max(v - size / 2, from), from + all - size);
    return {at, road, box: [keep(b.x + b.width / 2, w, whole[0], whole[2]), keep(b.y + b.height / 2, h, whole[1], whole[3]), w, h]};
  }
  const town = name => name.split(',')[0];
  function drawDrive(d, answered) {
    const {at, road, box: near} = ends(d), box = around(near, at);
    fx.replaceChildren();
    if (answered) line(d.path, 'drawn');
    pins([[at[0], town(d.from)], [at[1], town(d.to)]], box, road);
  }
  function drawCities(four, answered) {
    const places = four.map(spot), box = around(whole, places);
    fx.replaceChildren();
    const top = Math.sqrt(four[0].now);
    pins(four.map((c, i) => [places[i], c.city, answered ? Math.max(4, 22 * Math.sqrt(c.now) / top) : 5]), box);
  }

  // The city asked about, and once it is answered the right one, the one picked and the way between.
  function drawNear({home, right, wrong}, answered) {
    look(whole); scale(whole); fx.replaceChildren();
    const from = spot(home), to = spot(right);
    if (answered) make('path', {d: `M${from}L${to}`, class: 'gap'});
    pins([[from, home.city, 7], ...answered ? [[to, right.city, 5], ...wrong.filter(c => brief(c) === picked).map(c => [spot(c), c.city, 5])] : []], whole);
  }

  /* ---------- playing ---------- */
  let now = null, over = false, order = [], guess = 0, picked = '';
  const draw = () => { if (now) now.near ? drawNear(nearOf(now), over) : now.rank ? drawCities(fourOf(now), over) : drawDrive(DRIVE.get(now.q), over); };
  const mine = c => !!c && (pin.mine(c) || DRIVE.has(c.q) || !!c.rank && !!fourOf(c) || !!nearOf(c));

  // Called for every question, these or not.
  function ask(c) {
    $('picks').style.minHeight = ''; pin.ask(c); now = mine(c) && !c.pin ? c : null; over = false; order = []; guess = 0; picked = '';
    document.body.classList.toggle('rank', !!c.rank); document.body.classList.toggle('near', !!now && !!c.near);
    document.body.classList.toggle('drive', !!now && !c.rank && !c.near);
    if (!now) return;
    draw();
    if (c.rank) { $('source').hidden = false; $('source').className = 'seen'; $('source').textContent = Object.values(ORDERS).find(([q]) => q === c.q)?.[2] || 'Inside the city limits, without suburbs. Census Bureau, July 2025'; }
  }
  function numbers() {
    [...$('picks').children].forEach(b => { const i = order.indexOf(b.city); b.firstChild.textContent = i < 0 ? '' : i + 1; b.classList.toggle('on', i >= 0); b.setAttribute('aria-pressed', i >= 0); });
  }
  // The four cities as buttons. The last one falls into place by itself, and tapping a city again takes it back out.
  function cityButtons(c, day, next) {
    const four = fourOf(c);
    return shuffle(four, seeded(c.a, day)).map(city => {
      const b = document.createElement('button'), name = document.createElement('span'), small = document.createElement('small');
      b.type = 'button'; b.city = city; name.textContent = city.city; small.textContent = city.note || state(city.st); if (city.unit) small.className = 'long'; name.append(small); b.append(document.createElement('i'), name);
      b.addEventListener('click', () => {
        if (waiting()) return next();
        order = order.includes(city) ? order.filter(x => x !== city) : [...order, city];
        if (order.length === 3) order.push(four.find(x => !order.includes(x)));
        numbers();
        if (order.length < 4) return;
        // Of the six pairs among four cities, how many are the right way round? One pair wrong still earns half.
        const right = sum(order.map((x, i) => order.slice(i + 1).filter(y => x.now > y.now).length));
        settle(right === 6, right === 6 ? 1 : right === 5 ? .5 : 0);
      });
      return b;
    });
  }
  // A typed number of miles. Right means within 20%. Points fall from all of them at 5% off to none at 50% off.
  function miles(c, text) {
    const n = +text.replace(/,/g, '').match(/\d+(\.\d+)?/)?.[0];
    if (!n) return say('bad', 'Type a number of miles');
    guess = Math.round(n);
    const off = Math.abs(guess - c.miles) / c.miles;
    settle(off <= .2, Math.max(0, Math.min(1, 1 - (off - .05) / .45)));
  }
  // The answer is in: show it on the map, say how it went, and leave a line for the results.
  function done(c, r, right) {
    if (!mine(c)) return;
    if (c.pin) return pin.done(c, r, right);
    over = true;
    const points = r.pts ? `, +${fmt(r.pts)}` : '';
    if (c.near) {
      const {home, miles} = nearOf(c); picked = right ? c.a : $('picks').querySelector('.wrong')?.value || ''; draw();
      for (const b of $('picks').children) { const name = document.createElement('span'), small = document.createElement('small'); name.textContent = b.value; small.textContent = `${fmt(miles.get(b.value))} miles`; b.replaceChildren(name, small); }
      say(right ? 'ok' : 'bad', `${right ? '' : 'It was '}${c.a}${right ? `, ${fmt(miles.get(c.a))} miles${points}` : ''}`);
      r.note = `${fmt(miles.get(c.a))} miles from ${brief(home)}${picked && !right ? `. ${picked} is ${fmt(miles.get(picked))}` : ''}`;
      return;
    }
    draw();
    if (c.rank) {
      $('picks').style.minHeight = $('picks').offsetHeight + 'px';   // shorter lines now must not pull up what is below
      const four = fourOf(c), said = order.length === 4 ? order.map(x => x.city) : null;
      for (const b of [...$('picks').children].sort((a, b) => b.city.now - a.city.now)) {
        const i = four.indexOf(b.city), was = order.indexOf(b.city);
        b.firstChild.textContent = i + 1; b.classList.remove('on'); b.classList.toggle('right', was === i);
        b.querySelector('small').textContent = `${fmt(b.city.now)} ${b.city.unit || 'people'}`; $('picks').append(b);
      }
      say(right ? 'ok' : 'bad', right ? `All four in order in ${r.t.toFixed(1)} s${points}` : r.pts ? `Two neighbors were swapped${points}` : 'This is the right order');
      r.note = right ? 'All in order' : said ? `You said ${said.join(', ')}` : 'Not finished';
      return;
    }
    const d = DRIVE.get(c.q);
    if (c.miles) {
      const off = Math.round(100 * Math.abs(guess - c.miles) / c.miles), how = !guess ? '' : guess === c.miles ? 'exactly right' : `${off > 200 ? 'far' : `${off < 1 ? 'less than 1' : off}%`} too ${guess > c.miles ? 'high' : 'low'}`;
      say(right ? 'ok' : 'bad', `${right ? '' : 'It’s '}about ${c.a}${how && `. You were ${how}`}${points}`.replace(/^a/, 'A'));
      r.note = `${d.from} to ${d.to}. ${guess ? `You said ${fmt(guess)}` : 'No guess'}`;
    } else say(right ? 'ok' : 'bad', `${right ? '' : 'It was '}${c.a}, about ${fmt(d.miles)} miles${points}`);
  }
  // At the end, everything from the round on one map.
  // done: what became of each question. A tap for a city keeps its place there, so the map shows how close each one was.
  function recap(set, done) {
    now = null;
    const all = set.filter(mine); if (!all.length) return;
    look(whole); scale(whole);
    for (const c of all) if (c.near) { const {home, right} = nearOf(c); make('path', {d: `M${spot(home)}L${spot(right)}`, class: 'gap'}); } else if (!c.rank && !c.pin) line(DRIVE.get(c.q).path, 'thin');
    const inside = at => at.map((v, i) => Math.max(whole[i] + 6 * u, Math.min(whole[i] + whole[i + 2] - 6 * u, v)));   // a tap at the very edge keeps its whole dot
    const taps = set.flatMap((c, i) => c.pin && mine(c) && done[i].at ? [{at: inside(done[i].at), home: spot(pin.cityOf(c))}] : []);
    for (const {at, home} of taps) make('path', {d: `M${at}L${home}`, class: 'gap'});
    for (const {at: [cx, cy]} of taps) make('circle', {cx, cy, r: 4 * u, class: 'town yours'});
    for (const c of all) for (const x of c.rank ? fourOf(c) : c.pin ? [pin.cityOf(c)] : c.near ? [nearOf(c).home, nearOf(c).right] : []) { const [cx, cy] = spot(x); make('circle', {cx, cy, r: 5 * u, class: 'town'}); }
  }
  // The space for the map changes when a phone's keyboard opens.
  new ResizeObserver(() => { if (cities && fx.contains(cities.group)) showCities(cities.all, cities.named); if (now && document.body.classList.contains('play')) draw(); }).observe(svg);

  const wrong = c => c.miles ? null : c.near ? nearOf(c)?.wrong.map(brief) : DRIVE.get(c.q)?.wrong;
  const topics = {drive: Q.drive, road: [...Q.road, ...Q.roadHard], get pin() { return pin.all; }, get rank() { return [...Q.rank(), ...Q.rankHard(), ...Q.order(), ...Q.orderHard()]; }, get near() { return [...Q.near(), ...Q.nearHard(), ...Q.far(), ...Q.farHard()]; }};
  // The slow ones of these, to be made one at a time.
  const parts = [() => pin.all, Q.rank, Q.rankHard, Q.order, Q.orderHard, Q.near, Q.nearHard, Q.far, Q.farHard];
  return {modes, topics, parts, plainPins: pin.plain, vary: (ways, mixed, by) => { pin.vary(ways); more = {mixed, by}; }, get all() { return Object.values(topics).flat(); }, mine, ask, cityButtons, miles, done, recap, wrong, showCities, pinned: pin.cityOf, nearOf, between: (at, city) => pin.apart(lower.back(...at), [city.lon, city.lat])};   // between: miles from a place on the map to a city, both in the lower 48
}
