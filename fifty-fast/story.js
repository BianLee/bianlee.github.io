// The picture of a player's map, sized for an Instagram story. places.js opens it from Places you've been.
// It is drawn on the device and goes only where the player sends it: phones open their own share menu, computers save a file.
//
// Story.open({states: Set of state codes, flags: {CA: {img, x, y, w, h}}, cities: how many, airports, parks: the same, dots: [[x, y], ...], towns: the cities as in places.js, flights and trees: the same for airports and parks}), with spots as on the map in map.js.
// The iPhone app has to provide FiftyFastApp.sharePicture(blob, name), since its web view can't share or save files. Without it there is no button.
const Story = (() => {
const W = 1080, H = 1920, EDGE = 72, NAME = 'knowmy50-map.png';
const APP = window.FiftyFastApp, $ = id => document.getElementById(id);
const font = (weight, size) => `${weight} ${size}px Overpass, "Segoe UI", sans-serif`;

// The look of the app's icon: its shield, with the player's count where the 50 is, above the map as a raised white sticker.
const RED = '#e5263c', BLUE = '#1747b5', NAVY = '#0c2a78';
const SHIELD = 'M512 120C600 190 740 190 830 150C900 270 905 400 885 520C850 720 690 850 512 920C334 850 174 720 139 520C119 400 124 270 194 150C284 190 424 190 512 120Z';   // in a 1024 by 1024 box
const MAP = [-58, 14];   // where all states together begin in map.js; they are 1015 wide and 592 high
// Cities get a dot like the one on the map; in a 32 by 32 box, as Places.PLANE and Places.TREE are.
const DOT = 'M16 4a12 12 0 1 0 .01 0z';

// The colors to choose from. sky: the background from top to bottom; ink: the text; land: states not visited; shade: what shadows are made of.
const COLOURS = {
  Orange: {sky: ['#ffd840', '#ffb52e', '#ff7d1a'], ink: '12,42,120', land: '#ffcf87', shade: '150,60,0'},
  Blue: {sky: ['#4f8dff', '#2459d6', '#0f2f8c'], ink: '255,255,255', land: '#8fb1f2', shade: '4,16,70'},
  Green: {sky: ['#35c48d', '#0f8f6c', '#075547'], ink: '255,255,255', land: '#8ed3b9', shade: '0,45,35'},
  Pink: {sky: ['#ffc2d1', '#ff8fab', '#f2557f'], ink: '74,12,62', land: '#ffc9d6', shade: '140,10,60'},
  Night: {sky: ['#2b2f45', '#171a2b', '#08090f'], ink: '255,255,255', land: '#5d6482', shade: '0,0,0'}
};

// Names stand around the map, in places that stay free of land: a column on each side, and two rows above and below.
// Each: where the text starts or ends or its middle, its baseline, where its line starts from there, and how wide a name can be.
const PLACES = [
  ...Array.from({length: 14}, (_, i) => ({side: 'left', x: 36, y: 980 + i * 27, room: 150})),
  ...Array.from({length: 14}, (_, i) => ({side: 'right', x: W - 36, y: 1144 + i * 27, room: i < 2 ? 125 : 168})),
  ...[916, 944, 1482, 1510].flatMap((y, row) => Array.from({length: 6}, (_, i) => ({side: y < 1200 ? 'center' : 'below', x: 118 + i * 158 + (row % 2) * 40, y, room: 150})))
];
const MOST = 40;   // names, unless there are more states than that

const placed = new WeakMap();   // where the names of a log went, so another color doesn't work it out again

// Which name goes where: short lines that don't cross each other or run through another name.
function arrange(names) {
  const turn = (a, b, c) => (b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0]);
  const cross = (a, b, c, d) => turn(a, b, c) * turn(a, b, d) < 0 && turn(c, d, a) * turn(c, d, b) < 0;
  // How a name would sit in a place: its box, and its line.
  const sit = names.map(({wide, to}) => PLACES.map(({side, x, y, room}) => {
    const left = side === 'left' ? x : side === 'right' ? x - wide : x - wide / 2;
    const from = side === 'left' ? [x + wide + 7, y - 7] : side === 'right' ? [left - 7, y - 7] : [x, side === 'center' ? y + 7 : y - 22];
    const box = [left - 3, y - 19, left + wide + 3, y + 5];
    const long = Math.hypot(from[0] - to[0], from[1] - to[1]);   // one very long line is worse than a few longer ones
    return {left, y, from, to, box, cost: long + long * long / 300 + (wide > room ? 2000 : 0)};
  }));
  const through = ({from, to}, [l, t, r, b]) => cross(from, to, [l, t], [r, b]) || cross(from, to, [l, b], [r, t]);
  const overlap = ([l, t, r, b], [L, T, R, B]) => l < R && L < r && t < B && T < b;
  const between = (a, b) => (overlap(a.box, b.box) ? 2000 : 0) + (cross(a.from, a.to, b.from, b.to) ? 400 : 0) + (through(a, b.box) ? 400 : 0) + (through(b, a.box) ? 400 : 0);
  // Tried from a few starting orders, since one can get stuck on a crossing that another avoids.
  const orders = [() => 0, (a, b) => names[a].to[0] - names[b].to[0], (a, b) => names[b].to[1] - names[a].to[1], (a, b) => names[b].to[0] - names[a].to[0]];
  let least = Infinity, found = [];
  for (const order of orders) { const {at, sum} = settle(names.map((_, i) => i).sort(order)); if (sum < least) { least = sum; found = at; } }
  return names.map((name, i) => ({...name, ...sit[i][found[i]]}));

  function settle(order) {
    const at = [], used = PLACES.map(() => -1);   // the place of each name, and the name in each place
    const price = (i, place, skip) => { let sum = sit[i][place].cost; for (let j = 0; j < at.length; j++) if (j !== i && j !== skip && at[j] != null) sum += between(sit[i][place], sit[j][at[j]]); return sum; };
    for (const i of order) {
      let best = -1, low = Infinity;
      PLACES.forEach((_, p) => { if (used[p] < 0) { const n = price(i, p); if (n < low) { low = n; best = p; } } });
      at[i] = best; used[best] = i;
    }
    // Then names move, or trade places, as long as that helps. `now` is what each costs where it is, so most tries need no adding up.
    let now = at.map((p, i) => price(i, p));
    for (let round = 0, better = true; better && round < 12; round++) {
      better = false;
      for (let i = 0; i < names.length; i++) for (let p = 0; p < PLACES.length; p++) {
        const old = at[i], j = used[p]; if (p === old) continue;
        const before = now[i] + (j < 0 ? 0 : now[j] - between(sit[i][old], sit[j][p])) - .5;
        if (sit[i][p].cost + (j < 0 ? 0 : sit[j][old].cost) >= before) continue;
        at[i] = p; if (j >= 0) at[j] = old;
        if (price(i, p) + (j < 0 ? 0 : price(j, old, i)) < before) { used[p] = i; used[old] = j; better = true; now = at.map((q, k) => price(k, q)); }
        else { at[i] = old; if (j >= 0) at[j] = p; }
      }
    }
    return {at, sum: names.reduce((sum, _, i) => sum + price(i, at[i]) + sit[i][at[i]].cost, 0)};
  }
}

// Instagram covers about 250 pixels at the top and up to 340 at the bottom with its own buttons, so what matters most stays between. Only the logo and the badge are lower, at the very bottom, as Bian asked.
function paint({states, flags, cities, airports, parks, dots, towns, flights, trees}, icon, badge, {sky: [high, middle, low], ink, land, shade}) {
  const INK = `rgb(${ink})`;
  const canvas = document.createElement('canvas'), c = canvas.getContext('2d');
  canvas.width = W; canvas.height = H;
  const write = (text, x, y, style, colour) => { c.font = style; c.fillStyle = colour; c.fillText(text, x, y); };
  const within = (x, y, scale, draw) => { c.save(); c.translate(x, y); c.scale(scale, scale); draw(); c.restore(); };
  const shadow = (colour, blur, y) => { c.shadowColor = colour; c.shadowBlur = blur; c.shadowOffsetY = y; };
  c.lineJoin = 'round'; c.textAlign = 'center';

  const sky = c.createLinearGradient(0, 0, 0, H);
  sky.addColorStop(0, high); sky.addColorStop(.5, middle); sky.addColorStop(1, low);
  c.fillStyle = sky; c.fillRect(0, 0, W, H);
  // Rays from behind the shield, fading out.
  const rays = c.createRadialGradient(W / 2, 575, 100, W / 2, 575, 1250);
  rays.addColorStop(0, 'rgba(255,255,255,.22)'); rays.addColorStop(1, 'rgba(255,255,255,0)');
  c.fillStyle = rays; c.beginPath();
  for (let i = 0, step = Math.PI / 14; i < 28; i += 2) { c.moveTo(W / 2, 575); c.arc(W / 2, 575, 1500, (i - .5) * step, (i + .5) * step); }
  c.fill();

  // Read from the top: I've been to, the number on the shield, of 50 states.
  write('I’ve been to', W / 2, 326, font(600, 60), INK);

  const count = [...states].filter(id => id !== 'DC').length;
  within(W / 2 - 512 * .5, 318, .5, () => {
    const d = new Path2D(SHIELD);
    c.lineWidth = 56; c.fillStyle = c.strokeStyle = '#fff';
    c.save(); shadow(`rgba(${shade},.45)`, 50, 24); c.stroke(d); c.restore();
    c.fill(d); c.save(); c.clip(d);
    for (let i = 1; i < 7; i += 2) { c.fillStyle = RED; c.fillRect(127 + i * 110, 620, 111, 400); }
    const top = c.createLinearGradient(0, 120, 0, 630); top.addColorStop(0, '#2a63e0'); top.addColorStop(1, '#1440a8');
    c.fillStyle = top; c.fillRect(0, 90, 1024, 540);
    c.restore();
    c.fillStyle = '#fff';
    for (const [x, y, r] of [[512, 222, 48], [360, 250, 36], [664, 250, 36]]) {
      c.beginPath();
      for (let i = 0; i < 10; i++) { const a = (i / 5 - .5) * Math.PI, q = i % 2 ? r * .42 : r; c.lineTo(x + q * Math.cos(a), y + q * Math.sin(a)); }
      c.fill();
    }
    write(count, 512, 588, font(800, 400), '#fff');
  });
  write(`of 50 states${states.has('DC') ? ' + DC' : ''}`, W / 2, 866, font(600, 60), INK);

  // What else was logged, each with its mark from the map.
  const also = [[cities, 'city', 'cities', DOT, .8], [airports, 'airport', 'airports', Places.PLANE, 1.35], [parks, 'national park', 'national parks', Places.TREE, 1.3]].filter(([n]) => n)
    .map(([n, one, more, d, size]) => [`${n.toLocaleString('en-US')} ${n === 1 ? one : more}`, d, size]);

  const [x, y] = MAP, scale = .82, left = 110, down = also.length ? 0 : 30, top = 969 + down;
  within(left, top, scale, () => {
    c.translate(-x, -y);
    const shapes = STATES.map(s => [states.has(s.id), new Path2D(s.d), flags[s.id]]), all = new Path2D();
    for (const [, d] of shapes) all.addPath(d);
    // The sticker: a white edge around everything, with its shadow.
    c.lineWidth = 13; c.strokeStyle = c.fillStyle = '#fff';
    c.save(); shadow(`rgba(${shade},.5)`, 34, 16); c.stroke(all); c.restore();
    c.fill(all);
    c.fillStyle = land; c.lineWidth = 1.6;
    for (const [been, d] of shapes) if (!been) { c.fill(d); c.stroke(d); }
    // Filled with its flag, or blue if that didn't load.
    for (const [been, d, flag] of shapes) if (been) {
      c.save(); c.clip(d); c.fillStyle = flag ? flag.color || '#fff' : BLUE; c.fill(d);
      if (flag) c.drawImage(flag.img, flag.x, flag.y, flag.w, flag.h);
      c.restore();
    }
    // White lines with a thin dark edge, so white flags don't run into the white around the map.
    for (const [colour, width] of [['rgba(12,42,120,.5)', 3.4], ['#fff', 1.6]]) { c.strokeStyle = colour; c.lineWidth = width; for (const [been, d] of shapes) if (been) c.stroke(d); }
    for (const [spots, shape, size] of [[dots, DOT, .3], [trees, Places.TREE, .55], [flights, Places.PLANE, .55]]) {
      const d = new Path2D(shape);
      for (const [px, py] of spots) within(px, py, size, () => { c.translate(-16, -16); c.lineWidth = 2.6 / size; c.strokeStyle = '#fff'; c.stroke(d); c.fillStyle = NAVY; c.fill(d); });
    }
  });

  // The names: every state, then cities, the biggest of each state first, as long as there is room.
  const spot = (px, py) => [left + (px - x) * scale, top - down + (py - y) * scale], turnOf = {};
  const names = STATES.filter(s => states.has(s.id)).map(s => ({text: s.id === 'DC' ? 'DC' : s.n, style: font(600, 20), to: spot(...s.c)}));
  const more = [...towns].sort((a, b) => a.rank - b.rank).map(p => ({p, turn: turnOf[p.st] = (turnOf[p.st] || 0) + 1})).sort((a, b) => a.turn - b.turn || a.p.rank - b.p.rank);
  for (const {p} of more) names.push({text: p.name === STATES.find(s => s.id === p.st).n ? `${p.name} City` : p.name, style: font(400, 20), to: spot(...p.at)});
  for (const name of names) { c.font = name.style; name.wide = c.measureText(name.text).width; }
  const fits = names.filter(name => name.wide <= 168).slice(0, Math.max(MOST, states.size));
  c.textAlign = 'left'; c.lineCap = 'round'; c.save(); c.translate(0, down);
  for (const {text, style, from, to, left: start, y: line} of placed.get(towns) || placed.set(towns, arrange(fits)).get(towns)) {
    c.strokeStyle = 'rgba(255,255,255,.55)'; c.lineWidth = 1.3; c.beginPath(); c.moveTo(...from); c.lineTo(...to); c.stroke();
    write(text, start, line, style, `rgba(${ink},.8)`);
  }
  c.restore();

  // One line, drawn smaller when it wouldn't fit between the edges.
  c.font = font(600, 46); c.textAlign = 'left';
  const gap = 52, wide = also.map(([text]) => c.measureText(text).width + 54), line = wide.reduce((a, b) => a + b, 0) + gap * (also.length - 1), fit = Math.min(1, (W - 2 * EDGE) / line);
  let at = 0;
  within((W - line * fit) / 2, 1562, fit, () => also.forEach(([text, d, size], i) => {
    within(at + 20, 0, size, () => { c.translate(-16, -16); c.fillStyle = INK; c.fill(new Path2D(d)); });
    write(text, at + 54, 16, font(600, 46), INK); at += wide[i] + gap;
  }));
  // At the bottom: the app's icon and name, and Apple's badge as it is. Without a connection they may be missing, so the words stand in.
  const tall = 100, foot = H - EDGE - tall;
  if (icon) { c.save(); shadow(`rgba(${shade},.45)`, 18, 6); c.drawImage(icon, EDGE, foot, tall, tall); c.restore(); }
  write('KnowMy50', EDGE + (icon ? tall + 24 : 0), foot + 70, font(800, 54), INK);
  const broad = tall * 119.66407 / 40;
  if (badge) c.drawImage(badge, W - EDGE - broad, foot, broad, tall);
  else { c.textAlign = 'right'; write('On the App Store', W - EDGE, foot + 67, font(600, 42), INK); }
  return new Promise((done, fail) => canvas.toBlob(b => b ? done(b) : fail(new Error('No picture')), 'image/png'));
}

const box = document.createElement('dialog');
box.id = 'story'; box.setAttribute('aria-labelledby', 'story-name');
box.innerHTML = '<div><h3 id="story-name">Share your map</h3><img id="story-picture" width="1080" height="1920"><div id="story-colours" role="group" aria-label="Color">' +
  Object.entries(COLOURS).map(([name, {sky}]) => `<button type="button" aria-label="${name}" title="${name}" data-colour="${name}" style="--sky:linear-gradient(${sky})"></button>`).join('') + '</div><p id="story-say" role="status"></p><button id="story-go" class="go" type="button"></button></div>';
document.body.append(box);

let blob = null, url = '', colour = 'Orange', last = null;   // last: what is drawn, to draw it again in another color
// Computers can have a share menu too, but Instagram isn't in it, so they get the file.
const file = () => new File([blob], NAME, {type: 'image/png'});
const menu = () => !APP && matchMedia('(pointer: coarse)').matches && !!navigator.canShare?.({files: [file()]});

function download() {
  const a = document.createElement('a'); a.href = url; a.download = NAME; a.click();
  $('story-say').textContent = 'Saved to your downloads.';
}
async function send() {
  if (APP) return APP.sharePicture(blob, NAME);
  if (!menu()) return download();
  // Only the picture goes along: with text next to it, some apps take the text and drop the picture.
  try { await navigator.share({files: [file()]}); } catch (e) { if (e.name !== 'AbortError') download(); }   // AbortError: the menu was closed
}

async function draw() {
  const mine = last, chosen = colour;
  for (const b of box.querySelectorAll('[data-colour]')) b.setAttribute('aria-pressed', b.dataset.colour === chosen);
  let made; try { made = await paint(mine.log, mine.icon, mine.badge, COLOURS[chosen]); } catch { return false; }
  if (mine !== last || chosen !== colour) return true;   // another color was picked meanwhile
  blob = made; URL.revokeObjectURL(url); url = URL.createObjectURL(blob); $('story-picture').src = url;
  return true;
}
async function open(log) {
  const states = [...log.states].filter(id => id !== 'DC').length;
  await Promise.all([400, 600, 800].map(w => document.fonts.load(font(w, 60)))).catch(() => {});
  const picture = src => { const i = new Image(); i.src = src; return i.decode().then(() => i, () => null); };
  const [icon, badge] = await Promise.all([picture('icons/icon-192.png'), picture(document.querySelector('#app-store img')?.src || 'app-store.svg')]);   // the app has no badge on its page
  last = {log, icon, badge};
  if (!await draw()) return;
  $('story-picture').alt = `A map with the ${states} of 50 states you’ve been to filled in`;
  const shares = APP || menu();
  $('story-go').textContent = shares ? 'Share picture' : 'Save picture';
  $('story-say').textContent = shares ? 'Choose Instagram, then Story.' : 'To post it on Instagram, send the file to your phone.';
  if (!box.open) box.showModal();
}
$('story-go').addEventListener('click', send);
$('story-colours').addEventListener('click', e => { const b = e.target.closest('button'); if (b && b.dataset.colour !== colour) { colour = b.dataset.colour; draw(); } });
START.closer(box, 'story-close');
box.addEventListener('click', e => { if (e.target === box) box.close(); });
return {open, ready: !APP || !!APP.sharePicture};
})();
