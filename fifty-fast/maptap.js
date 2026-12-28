// Find it on the map: the player taps the state that is asked for.
// game.js calls mapTap() once, then ask(question) each time a question comes up.
function mapTap({svg, land, path, states, paint, waiting, answer, lose, say}) {
  const LOST = 3;                          // seconds a wrong tap costs
  const LENS = [799, 112, 134, 172];       // the northeast corner, shown larger in its own box
  const SMALL = 1700;                      // states under this area are too small to tap on a phone-sized map
  const NS = 'http://www.w3.org/2000/svg';
  const make = (tag, at, into) => { const e = document.createElementNS(NS, tag); for (const k in at) e.setAttribute(k, at[k]); into.append(e); return e; };
  make('rect', {id: 'lens', x: LENS[0], y: LENS[1], width: LENS[2], height: LENS[3], rx: 5}, svg);
  const close = document.createElementNS(NS, 'svg');
  for (const [k, v] of Object.entries({id: 'close', viewBox: LENS.join(' '), role: 'img', 'aria-label': 'Close-up of the northeastern states'})) close.setAttribute(k, v);
  svg.after(close);
  make('use', {href: '#' + land.id}, close);   // a live copy, so fills stay in step with the big map

  let c, tries = [], touch = false, flash = 0, boxes = null;
  const inside = (id, x, y) => {
    const b = boxes[id];
    return x >= b.x && x <= b.x + b.width && y >= b.y && y <= b.y + b.height && path[id].isPointInFill(new DOMPoint(x, y));
  };
  // Is any part of the state within r of the point?
  const within = (id, x, y, r) => {
    const b = boxes[id];
    if (x < b.x - r || x > b.x + b.width + r || y < b.y - r || y > b.y + b.height + r) return false;
    if (inside(id, x, y)) return true;
    for (let i = 0; i < 24; i++) { const t = i * Math.PI / 12; if (inside(id, x + r * Math.cos(t), y + r * Math.sin(t))) return true; }
    return false;
  };
  // The state under the point, or the closest one if the tap landed just off the coast.
  function pick(x, y, reach) {
    for (let i = 0; i <= 8; i++) { const s = states.find(s => within(s.id, x, y, reach * i / 8)); if (s) return s; }
  }
  const settled = s => /fast|mid|slow|miss/.test(path[s.id].getAttribute('class'));

  // Where on the map an event landed, and how much of the map one screen pixel covers.
  function spot(e) {
    boxes ||= Object.fromEntries(states.map(s => [s.id, path[s.id].getBBox()]));
    const m = e.currentTarget.getScreenCTM(), {x, y} = new DOMPoint(e.clientX, e.clientY).matrixTransform(m.inverse());
    return {m, x, y, px: 1 / m.a};
  }

  function tap(e) {
    if (!document.body.classList.contains('tap') || waiting()) return;
    const el = e.currentTarget, {m, x, y, px} = spot(e);
    const goal = c.st[0];
    // A fingertip covers more than a point, so a touch that only just misses still counts.
    if (within(goal, x, y, touch ? Math.min(7 * px, 8) : 0)) return answer(true);
    const s = pick(x, y, (touch ? 22 : 10) * px);
    if (!s) return;
    if (s.id === goal) return answer(true);
    if (settled(s)) return say(`You already did ${s.n}`);
    // On a phone these states are a few pixels wide on the big map, so a miss there is not held against anyone.
    if (el === svg && m.a < .9 && s.a < SMALL && x > LENS[0] && y > LENS[1] && y < LENS[1] + LENS[3]) {
      close.classList.remove('nudge'); void close.getBoundingClientRect(); close.classList.add('nudge');
      return say('Use the close-up for these small states');
    }
    if (tries.includes(s.n)) return;
    tries.push(s.n);
    if (tries.length > 1) return answer(false);
    paint(s.id, 'oops'); clearTimeout(flash);
    flash = setTimeout(() => { if (path[s.id].getAttribute('class') === 'oops') paint(s.id, ''); }, 900);
    say(`That’s ${s.n}, ${LOST} seconds lost`); lose(LOST);
  }
  for (const el of [svg, close]) {
    el.addEventListener('pointerdown', e => { touch = e.pointerType !== 'mouse'; });
    el.addEventListener('click', tap);
  }
  return {
    at(e) { const {x, y, px} = spot(e); return pick(x, y, (touch ? 14 : 5) * px)?.id; },   // for Places you've been
    ask(q) { c = q; tries = []; document.body.classList.toggle('tap', !!q.tap); close.classList.remove('nudge'); },
    note: r => !tries.length ? r ? 'Right the first time' : 'Not found' : `${r ? 'After tapping' : 'Not found. Tapped'} ${tries.join(' and ')}`
  };
}
