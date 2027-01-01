function PinCity({cities, spot, place, state, shuffle, spread, whole, say, settle, busy, closeAt, overview}) {
const NEAR = 25, RIGHT = 100, FAR = 500;
const SHARED = ['Columbus', 'Portland', 'Kansas City', 'Aurora', 'Arlington', 'Charleston', 'Columbia', 'Rochester', 'Richmond', 'Jackson', 'Wilmington', 'Lafayette',
'Glendale', 'Peoria', 'Fayetteville', 'Augusta', 'Burlington', 'Manchester', 'Salem', 'Lexington', 'Fremont', 'Riverside', 'Cambridge', 'Birmingham'];
const $ = id => document.getElementById(id), svg = $('map'), NS = 'http://www.w3.org/2000/svg', rad = Math.PI / 180, fmt = n => n.toLocaleString('en-US');
const PIN = new Map();
const fullOf = c => c.st === 'DC' ? 'Washington, DC' : `${c.city}, ${state(c.st)}`, called = (c, full = fullOf(c)) => c.st === 'DC' || SHARED.includes(c.city) ? full : c.city;
const ask1 = (c, q = `Where is ${called(c)}?`) => { PIN.set(q, c); return {q, a: fullOf(c), st: [], tap: 1, pin: 1}; };
const make = list => list.filter(c => c.st !== 'AK' && c.st !== 'HI').map(c => ask1(c)), well = make(cities.well);
const easy = well.slice(0, 60), hard = [...well.slice(60), ...make(cities.harder)];
const others = {easy: [], hard: []};
function vary(ways) { for (const [k, list] of Object.entries({easy, hard})) others[k] = list.flatMap(c => { const it = PIN.get(c.q); return ways(it.city, it.st).filter(q => !PIN.has(q)).map(q => ask1(it, q)); }); }
const ten = k => { const plain = k === 'easy' ? easy : hard, used = new Set(), by = c => c.a, more = spread(others[k], 5, by, used); return shuffle([...more, ...spread(plain, 10 - more.length, by, used)], Math.random); };
let now = null, tapped = null, over = false, area = null, cross = null;
const phone = () => $('close').getClientRects().length > 0;
const apart = (a, b) => { const s = Math.sin((b[1] - a[1]) * rad / 2) ** 2 + Math.cos(a[1] * rad) * Math.cos(b[1] * rad) * Math.sin((b[0] - a[0]) * rad / 2) ** 2; return 2 * 3959 * Math.asin(Math.sqrt(s)); };
const milesOff = at => apart(place(...at), [now.lon, now.lat]);
function show(points, room = 1) {
if (!phone()) return;
const el = $('close'), tall = el.clientHeight / el.clientWidth || 1, keep = (v, from, size, all) => size > all ? from + (all - size) / 2 : Math.max(from, Math.min(v - size / 2, from + all - size));
const xs = points.map(p => p[0]), ys = points.map(p => p[1]), wide = Math.max(...xs) - Math.min(...xs), high = Math.max(...ys) - Math.min(...ys);
const w = Math.min(whole[2], Math.max(150, Math.min(250, el.clientWidth * .3), wide * room, high * room / tall)), h = w * tall;
area = [keep((Math.max(...xs) + Math.min(...xs)) / 2, whole[0], w, whole[2]), keep((Math.max(...ys) + Math.min(...ys)) / 2, whole[1], h, whole[3]), w, h];
const [x, y] = area, x0 = Math.max(whole[0] + 2, x), y0 = Math.max(whole[1] + 2, y);
closeAt(area); mark([x0, y0, Math.min(whole[0] + whole[2] - 2, x + w) - x0, Math.min(whole[1] + whole[3] - 2, y + h) - y0]);
}
const lens = () => $('lens'), mark = b => ['x', 'y', 'width', 'height'].forEach((k, i) => lens().setAttribute(k, b[i]));
function draw(el, into, names) {
let g = into.querySelector('.pins'); g?.remove();
const m = el.getScreenCTM(); if (!m?.a || !el.clientWidth) return;
g = document.createElementNS(NS, 'g'); g.setAttribute('class', 'pins'); into.append(g);
const u = 1 / m.a, put = (tag, at, text) => { const e = document.createElementNS(NS, tag); for (const k in at) e.setAttribute(k, at[k]); if (text) e.textContent = text; g.append(e); return e; };
g.style.setProperty('--px', u);
const home = spot(now), ends = [[home, now.city, 'home'], ...tapped ? [[tapped, 'Your tap', 'yours']] : []];
if (tapped) put('path', {d: `M${tapped}L${home}`, class: 'gap'});
for (const [[x, y], , cls] of [...ends].reverse()) put('circle', {cx: x, cy: y, r: (names ? 6 : 4) * u, class: cls});
if (!names) return;
const box = el.getBoundingClientRect(), corner = new DOMPoint(box.left, box.top).matrixTransform(m.inverse()), far = new DOMPoint(box.right, box.bottom).matrixTransform(m.inverse());
const top = !tapped || home[1] <= tapped[1] ? 'home' : 'yours', ys = ends.map(([[, y]]) => y), tall = 10 * u;
const labels = ends.map(([[x, y], name, cls]) => {
const e = put('text', {'text-anchor': 'middle', 'font-size': 13 * u}, name), half = e.getComputedTextLength() / 2 + 2 * u, mid = Math.max(corner.x + half + 4 * u, Math.min(far.x - half - 4 * u, x));
const above = [mid, y - 11 * u], below = [mid, y + 20 * u], sides = [[x + half + 9 * u, y + 5 * u], [x - half - 9 * u, y + 5 * u]];
const spots = [...cls === top ? [above, below] : [below, above], ...sides, [mid, Math.min(...ys) - 27 * u], [mid, Math.max(...ys) + 36 * u]].map(([a, b]) => ({x: a, y: b, l: a - half, r: a + half, t: b - tall, b: b + 2 * u}));
const free = spots.filter(p => p.l >= corner.x && p.r <= far.x && p.t >= corner.y + u && p.b <= far.y - u && ends.every(([[a, b]]) => a + 7 * u < p.l || a - 7 * u > p.r || b + 7 * u < p.t || b - 7 * u > p.b));
return {e, spots: free.length ? free : spots};
});
const [a, b] = labels, meet = (p, q) => p.l < q.r && q.l < p.r && p.t < q.b + 2 * u && q.t < p.b + 2 * u;
let best = [a.spots[0], b?.spots[0]];
if (b) best = a.spots.flatMap((p, i) => b.spots.map((q, k) => [p, q, i + k])).filter(([p, q]) => !meet(p, q)).sort((m, n) => m[2] - n[2])[0] || best;
labels.forEach(({e}, i) => { e.setAttribute('x', best[i].x); e.setAttribute('y', best[i].y); });
}
const redraw = () => { if (now && over) { draw(svg, $('fx'), !phone()); if (phone()) draw($('close'), $('close'), true); } };
/* ---------- tapping ---------- */
const spotOf = e => { const p = new DOMPoint(e.clientX, e.clientY).matrixTransform(e.currentTarget.getScreenCTM().inverse()); return [p.x, p.y]; };
function guess(at) {
tapped = at; const off = Math.round(milesOff(at));
settle(off <= RIGHT, off <= NEAR ? 1 : off >= FAR ? 0 : .5 ** ((off - NEAR) / 100));
}
function tap(e) {
if (!now || over || busy()) return;
const at = spotOf(e);
if (e.currentTarget === svg && phone()) { show([at]); return hint(2); }
guess(at);
}
/* By keyboard: the arrow keys move a cross over the map, faster with Shift, and Enter taps there. */
const WAYS = {ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1]};
function aim(at) {
cross?.remove(); cross = null; aimed = at; if (!at) return;
const u = 1 / (svg.getScreenCTM()?.a || 1); cross = document.createElementNS(NS, 'path');
cross.id = 'cross'; cross.setAttribute('d', `M${at[0] - 12 * u} ${at[1]}h${24 * u}M${at[0]} ${at[1] - 12 * u}v${24 * u}`); cross.style.setProperty('--px', u); svg.append(cross);
}
let aimed = null;
document.addEventListener('keydown', e => {
if (!now || over || !document.body.classList.contains('pin') || busy() || e.altKey || e.ctrlKey || e.metaKey || document.querySelector('dialog[open]')) return;
const way = WAYS[e.key], step = e.shiftKey ? 30 : 6;
if (way) { e.preventDefault(); aim(aimed ? aimed.map((v, i) => Math.max(whole[i], Math.min(whole[i] + whole[i + 2], v + way[i] * step))) : [487, 305]); }
else if (e.key === 'Enter' && aimed && !e.target.closest('button,[role=button]')) { e.preventDefault(); guess(aimed); }
});
let ready = false;
let side = false;
function listen() {
if (ready) return; ready = true;
for (const el of [svg, $('close')]) el.addEventListener('click', tap);
const seen = new ResizeObserver(() => { if (!now || !document.body.classList.contains('pin')) return; over ? frame() : aimHere(); redraw();
if (!over && phone() !== side) hint(); side = phone(); });
seen.observe(svg); seen.observe($('close'));
}
function ask(c) {
const was = now; now = c?.pin ? PIN.get(c.q) || null : null; tapped = null; over = false; aim(null);
document.body.classList.toggle('pin', !!now);
if (was || now) $('close').querySelector('.pins')?.remove();
if (!now) { if (was) { area = null; closeAt(null); mark($('close').getAttribute('viewBox').split(' ')); } return; }
listen(); area = null; aimHere();
svg.setAttribute('aria-label', 'Map of the United States. The arrow keys move a cross, and Enter picks the spot');
hint(); side = phone();
}
const HINTS = ['Tap the spot on the map', 'Tap the map, then the exact spot below', 'Now tap the exact spot below'];
function hint(n = +phone()) { say('', HINTS[n]); }
function aimHere() { show([area ? [area[0] + area[2] / 2, area[1] + area[3] / 2] : [487, 305]]); }
function frame() {
const home = spot(now), out = ([x, y]) => x < area[0] + area[2] * .06 || x > area[0] + area[2] * .94 || y < area[1] + area[3] * .06 || y > area[1] + area[3] * .94;
if (phone() && (!area || out(home) || tapped && out(tapped))) show(tapped ? [home, tapped] : [home], 1.35);
}
function done(c, r, right) {
over = true; aim(null); overview();
frame(); redraw();
const off = tapped && Math.round(milesOff(tapped)), away = !tapped ? '' : off < 1 ? 'Less than a mile away' : `${fmt(off)} mile${off === 1 ? '' : 's'} away`;
say(right ? 'ok' : 'bad', away ? `${away}, ${fmt(r.pts)} point${r.pts === 1 ? '' : 's'}` : `The dot is ${c.a}`);
r.note = away || 'No tap'; if (tapped) r.at = tapped.map(Math.round);
}
return {
modes: easy.length > 9 && hard.length > 9 ? {
pins: ['Pin the city, easy', '10 big cities', () => ten('easy')],
pinpoint: ['Pin the city, hard', '10 smaller cities', () => ten('hard')]
} : {},
plain: [...easy, ...hard], vary, get all() { return [...easy, ...hard, ...others.easy, ...others.hard]; }, cityOf: c => PIN.get(c.q), mine: c => !!c?.pin && PIN.has(c.q), ask, done, called, apart
};
}
