// The picture of a player's map, sized for an Instagram story. places.js opens it from Places you've been.
// It is drawn on the device and goes only where the player sends it: phones open their own share menu, computers save a file.
//
// Story.open({states: Set of state codes, flags: {CA: {img, x, y, w, h}}, cities: how many, airports, parks: the same, dots: [[x, y], ...], flights and trees: the same for airports and parks}), with spots as on the map in map.js.
// The iPhone app has to provide FiftyFastApp.sharePicture(blob, name), since its web view can't share or save files. Without it there is no button.
const Story = (() => {
const W = 1080, H = 1920, EDGE = 72, NAME = 'knowmy50-map.png';
const APP = window.FiftyFastApp, $ = id => document.getElementById(id);
const font = (weight, size) => `${weight} ${size}px Overpass, "Segoe UI", sans-serif`;

// Instagram covers about 250 pixels at the top and 340 at the bottom with its own buttons, so everything stays between.
function paint({states, flags, cities, airports, parks, dots, flights, trees}) {
  const canvas = document.createElement('canvas'), c = canvas.getContext('2d');
  canvas.width = W; canvas.height = H;
  const write = (text, x, y, style, colour = '#fff') => { c.font = style; c.fillStyle = colour; c.fillText(text, x, y); return c.measureText(text).width; };
  c.fillStyle = '#000'; c.fillRect(0, 0, W, H);

  const count = [...states].filter(id => id !== 'DC').length, many = (n, one, more) => n ? [`${n.toLocaleString('en-US')} ${n === 1 ? one : more}`] : [];
  write('Places I’ve been', EDGE, 372, font(600, 68));
  const lines = [`of 50 states${states.has('DC') ? ' + DC' : ''}`, ...many(cities, 'city', 'cities'), ...many(airports, 'airport', 'airports'), ...many(parks, 'national park', 'national parks')];
  c.font = font(400, 60);
  const beside = Math.max(...lines.map(text => c.measureText(text).width)), room = W - 2 * EDGE - 26 - beside;
  c.font = font(800, 400);   // as large as fits next to the longest line
  const size = Math.min(400, Math.floor(400 * room / c.measureText(count).width)), wide = write(count, EDGE - size / 40, 752, font(800, size));
  lines.forEach((text, i) => write(text, EDGE + wide + 26, 752 - 14 - (lines.length - 1 - i) * 88, font(400, 60)));

  const [x, y, w] = [-61, 11, 1021], scale = (W - 40) / w;
  c.save(); c.translate(20, 850); c.scale(scale, scale); c.translate(-x, -y); c.lineJoin = 'round';
  const shapes = STATES.map(s => [states.has(s.id), new Path2D(s.d), flags[s.id]]);
  c.lineWidth = 1.5; c.strokeStyle = '#8c8c8c'; for (const [been, d] of shapes) if (!been) c.stroke(d);
  // Filled with its flag, or white if that didn't load.
  c.fillStyle = '#fff'; c.strokeStyle = '#999';
  for (const [been, d, flag] of shapes) if (been) { if (flag) { c.save(); c.clip(d); if (flag.color) { c.fillStyle = flag.color; c.fill(d); } c.drawImage(flag.img, flag.x, flag.y, flag.w, flag.h); c.restore(); } else c.fill(d); }
  for (const [been, d] of shapes) if (been) c.stroke(d);
  for (const [dx, dy] of dots) { c.beginPath(); c.arc(dx, dy, 4.2, 0, 7); c.fillStyle = '#000'; c.fill(); c.lineWidth = 1.6; c.strokeStyle = '#fff'; c.stroke(); }
  for (const [spots, shape] of [[trees, new Path2D(Places.TREE)], [flights, new Path2D(Places.PLANE)]])
    for (const [px, py] of spots) { c.save(); c.translate(px, py); c.scale(.6, .6); c.translate(-16, -16); c.lineWidth = 5; c.strokeStyle = '#fff'; c.stroke(shape); c.fillStyle = '#000'; c.fill(shape); c.restore(); }
  c.restore();

  write('KnowMy50', EDGE, 1560, font(800, 60));
  c.textAlign = 'right'; write('bianlee.github.io/knowmy50', W - EDGE, 1558, font(400, 36), '#c4c4c4');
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
