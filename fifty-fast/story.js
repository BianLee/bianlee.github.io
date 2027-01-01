// The picture of a player's map, sized for an Instagram story. places.js opens it from Places you've been.
// It is drawn on the device and goes only where the player sends it: phones open their own share menu, computers save a file.
//
// Story.open({states: Set of state codes, flags: {CA: {img, x, y, w, h}}, cities: how many, airports, parks: the same, dots: [[x, y], ...], flights and trees: the same for airports and parks}), with spots as on the map in map.js.
// The iPhone app has to provide FiftyFastApp.sharePicture(blob, name), since its web view can't share or save files. Without it there is no button.
const Story = (() => {
const W = 1080, H = 1920, EDGE = 72, NAME = 'knowmy50-map.png';
const APP = window.FiftyFastApp, $ = id => document.getElementById(id);
const font = (weight, size) => `${weight} ${size}px Overpass, "Segoe UI", sans-serif`;

// The look of the app's icon: its shield, with the player's count where the 50 is, above the map as a raised white sticker.
const RED = '#e5263c', BLUE = '#1747b5', NAVY = '#0c2a78';
const SHIELD = 'M512 120C600 190 740 190 830 150C900 270 905 400 885 520C850 720 690 850 512 920C334 850 174 720 139 520C119 400 124 270 194 150C284 190 424 190 512 120Z';   // in a 1024 by 1024 box
const MAP = [-58, 14, 1015, 592];   // x, y, width and height of all states as drawn in map.js
// Cities get a dot like the one on the map; in a 32 by 32 box, as Places.PLANE and Places.TREE are.
const DOT = 'M16 4a12 12 0 1 0 .01 0z';

// Instagram covers about 250 pixels at the top and 340 at the bottom with its own buttons, so everything stays between.
function paint({states, flags, cities, airports, parks, dots, flights, trees}) {
  const canvas = document.createElement('canvas'), c = canvas.getContext('2d');
  canvas.width = W; canvas.height = H;
  const write = (text, x, y, style, colour) => { c.font = style; c.fillStyle = colour; c.fillText(text, x, y); };
  const within = (x, y, scale, draw) => { c.save(); c.translate(x, y); c.scale(scale, scale); draw(); c.restore(); };
  const shadow = (colour, blur, y) => { c.shadowColor = colour; c.shadowBlur = blur; c.shadowOffsetY = y; };
  c.lineJoin = 'round'; c.textAlign = 'center';

  const sky = c.createLinearGradient(0, 0, 0, H);
  sky.addColorStop(0, '#ffd840'); sky.addColorStop(.5, '#ffb52e'); sky.addColorStop(1, '#ff7d1a');
  c.fillStyle = sky; c.fillRect(0, 0, W, H);
  // Rays from behind the shield, fading out.
  const rays = c.createRadialGradient(W / 2, 510, 100, W / 2, 510, 1250);
  rays.addColorStop(0, 'rgba(255,255,255,.22)'); rays.addColorStop(1, 'rgba(255,255,255,0)');
  c.fillStyle = rays; c.beginPath();
  for (let i = 0, step = Math.PI / 14; i < 28; i += 2) { c.moveTo(W / 2, 510); c.arc(W / 2, 510, 1500, (i - .5) * step, (i + .5) * step); }
  c.fill();

  // Read from the top: I've been to, the number on the shield, of 50 states.
  write('I’ve been to', W / 2, 308, font(600, 60), NAVY);

  const count = [...states].filter(id => id !== 'DC').length;
  within(W / 2 - 512 * .43, 300, .43, () => {
    const d = new Path2D(SHIELD);
    c.lineWidth = 56; c.fillStyle = c.strokeStyle = '#fff';
    c.save(); shadow('rgba(150,60,0,.45)', 50, 24); c.stroke(d); c.restore();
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
  write(`of 50 states${states.has('DC') ? ' + DC' : ''}`, W / 2, 774, font(600, 60), NAVY);

  // What else was logged, each with its mark from the map.
  const also = [[cities, 'city', 'cities', DOT, .8], [airports, 'airport', 'airports', Places.PLANE, 1.35], [parks, 'national park', 'national parks', Places.TREE, 1.3]].filter(([n]) => n)
    .map(([n, one, more, d, size]) => [`${n.toLocaleString('en-US')} ${n === 1 ? one : more}`, d, size]);

  const [x, y, w] = MAP, scale = (W - 64) / w;
  within(32, also.length ? 818 : 860, scale, () => {
    c.translate(-x, -y);
    const shapes = STATES.map(s => [states.has(s.id), new Path2D(s.d), flags[s.id]]), all = new Path2D();
    for (const [, d] of shapes) all.addPath(d);
    // The sticker: a white edge around everything, with its shadow.
    c.lineWidth = 13; c.strokeStyle = c.fillStyle = '#fff';
    c.save(); shadow('rgba(150,60,0,.5)', 34, 16); c.stroke(all); c.restore();
    c.fill(all);
    c.fillStyle = '#ffe3b0'; c.lineWidth = 1.6;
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

  // One line, drawn smaller when it wouldn't fit between the edges.
  c.font = font(600, 46); c.textAlign = 'left';
  const gap = 52, wide = also.map(([text]) => c.measureText(text).width + 54), line = wide.reduce((a, b) => a + b, 0) + gap * (also.length - 1), fit = Math.min(1, (W - 2 * EDGE) / line);
  let at = 0;
  within((W - line * fit) / 2, 1462, fit, () => also.forEach(([text, d, size], i) => {
    within(at + 20, 0, size, () => { c.translate(-16, -16); c.fillStyle = NAVY; c.fill(new Path2D(d)); });
    write(text, at + 54, 16, font(600, 46), NAVY); at += wide[i] + gap;
  }));
  c.textAlign = 'center';
  c.textAlign = 'left'; write('KnowMy50', EDGE, 1572, font(800, 46), NAVY);
  c.textAlign = 'right'; write('bianlee.github.io/knowmy50', W - EDGE, 1572, font(400, 36), NAVY);
  return new Promise((done, fail) => canvas.toBlob(b => b ? done(b) : fail(new Error('No picture')), 'image/png'));
}

const box = document.createElement('dialog');
box.id = 'story'; box.setAttribute('aria-labelledby', 'story-name');
box.innerHTML = '<div><h3 id="story-name">Share your map</h3><img id="story-picture" width="1080" height="1920"><p id="story-say" role="status"></p><button id="story-go" class="go" type="button"></button></div>';
document.body.append(box);

let blob = null, url = '';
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

async function open(log) {
  const states = [...log.states].filter(id => id !== 'DC').length;
  await Promise.all([400, 600, 800].map(w => document.fonts.load(font(w, 60)))).catch(() => {});
  try { blob = await paint(log); } catch { return; }
  URL.revokeObjectURL(url); url = URL.createObjectURL(blob);
  $('story-picture').src = url; $('story-picture').alt = `A map with the ${states} of 50 states you’ve been to filled in`;
  const shares = APP || menu();
  $('story-go').textContent = shares ? 'Share picture' : 'Save picture';
  $('story-say').textContent = shares ? 'Choose Instagram, then Story.' : 'To post it on Instagram, send the file to your phone.';
  if (!box.open) box.showModal();
}
$('story-go').addEventListener('click', send);
START.closer(box, 'story-close');
box.addEventListener('click', e => { if (e.target === box) box.close(); });
return {open, ready: !APP || !!APP.sharePicture};
})();
