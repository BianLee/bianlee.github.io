// Zooming a map the player taps: pinch, drag, the + and − in its corner, or a mouse wheel or trackpad.
// A map is an svg whose viewBox is the part on show, as [x, y, width, height]. game.js calls mapZoom() once for each one.
//   whole: the furthest out it goes. most(): how many times closer it goes.
//   get(): the part on show. set(box, glide): show another part, or null for the whole map.
//   zoomed(): has the player zoomed in? If so, one finger drags the map; if not, it scrolls the page.
//   on(): can it be zoomed now? fixed(): does the page around it stay put? wheel(): does a plain wheel zoom, and not only with ctrl?
//   done(): the map has come to rest.
// touch-action in zoom.css has to agree with this, or the browser scrolls or zooms the page as well.
function mapZoom({svg, whole, most, get, set, zoomed, on, fixed, wheel = fixed, done = () => {}}) {
  const SLOP = 8;           // pixels a finger may slip and still count as a tap
  let hold = null, dragged = false, resting = 0;
  const middle = p => p.length > 1 ? [(p[0].clientX + p[1].clientX) / 2, (p[0].clientY + p[1].clientY) / 2] : [p[0].clientX, p[0].clientY];
  const apart = p => p.length > 1 ? Math.max(20, Math.hypot(p[0].clientX - p[1].clientX, p[0].clientY - p[1].clientY)) : 1;

  // Remembers what is under a point of the screen, so that it can be kept under the fingers.
  function grab([x, y]) {
    const box = get(), m = svg.getScreenCTM(), corner = [m.a * box[0] + m.e, m.d * box[1] + m.f];
    return {box, x, y, corner, u: 1 / m.a, under: [box[0] + (x - corner[0]) / m.a, box[1] + (y - corner[1]) / m.a]};
  }
  // The part to show when what was grabbed is now at x, y and everything is this many times larger.
  function place({box, corner, u, under}, [x, y], times) {
    const w = Math.min(whole[2], Math.max(whole[2] / most(), box[2] / times)), k = u * w / box[2], h = w * whole[3] / whole[2];
    if (w > whole[2] * .999) return null;
    // Stays on the map. A fact card can start a little past the edge, so that counts as part of it.
    const keep = (v, i, size) => Math.max(Math.min(whole[i], box[i]), Math.min(v, Math.max(whole[i] + whole[i + 2], box[i] + box[i + 2]) - size));
    return [keep(under[0] - (x - corner[0]) * k, 0, w), keep(under[1] - (y - corner[1]) * k, 1, h), w, h];
  }
  const rest = () => { clearTimeout(resting); resting = setTimeout(done, 150); };
  function begin(points) { hold = points.length ? {...grab(middle(points)), n: points.length, apart: apart(points)} : null; }
  function move(points) {
    const at = middle(points);
    if (points.length === 1 && !dragged) {   // not a drag until it has gone far enough, and then from where it is
      if (Math.hypot(at[0] - hold.x, at[1] - hold.y) < SLOP) return;
      dragged = true; begin(points);
    }
    set(place(hold, at, apart(points) / hold.apart));
  }

  /* Fingers */
  const fingers = e => on() ? [...e.touches].filter(t => svg.contains(t.target)).slice(0, 2) : [];
  svg.addEventListener('touchstart', e => {
    const f = fingers(e); if (!f.length) return;
    if (f.length === 1) dragged = false; else { dragged = true; e.preventDefault(); }
    begin(f);
  }, {passive: false});
  svg.addEventListener('touchmove', e => {
    const f = fingers(e); if (!hold || !f.length || f.length === 1 && !zoomed()) return;
    if (e.cancelable) e.preventDefault();
    if (f.length !== hold.n) begin(f);
    move(f);
  }, {passive: false});
  for (const type of ['touchend', 'touchcancel']) svg.addEventListener(type, e => { if (!hold) return; begin(fingers(e)); if (!hold && dragged) rest(); });

  /* Mouse and trackpad */
  svg.addEventListener('pointerdown', e => {
    if (e.pointerType !== 'mouse' || e.button || !on()) return;
    dragged = false; if (!zoomed()) return;
    begin([e]);
    const drag = e => move([e]), stop = () => { hold = null; removeEventListener('pointermove', drag); removeEventListener('pointerup', stop); removeEventListener('pointercancel', stop); if (dragged) rest(); };
    addEventListener('pointermove', drag); addEventListener('pointerup', stop); addEventListener('pointercancel', stop);
  });
  // On a page that scrolls, a plain wheel zooms too, except that the map in full lets the page scroll on down, and a page on its way
  // past the map isn't caught by it. A turn that has just zoomed all the way out ends there, and doesn't go on to scroll.
  let turned = 0, scrolled = -1e4;
  addEventListener('scroll', () => { scrolled = performance.now(); }, {passive: true});
  function passes(e, now) {
    if (e.ctrlKey || fixed()) return false;
    if (now - turned < 300) return false;
    return now - scrolled < 200 || !zoomed() && e.deltaY >= 0;
  }
  svg.addEventListener('wheel', e => {   // a trackpad pinch arrives as a wheel with ctrlKey
    const now = performance.now(); if (!on() || !e.ctrlKey && !wheel() || passes(e, now)) return;
    e.preventDefault(); turned = now;
    if (!e.ctrlKey && Math.abs(e.deltaX) > Math.abs(e.deltaY)) return;   // sideways on a trackpad
    const at = [e.clientX, e.clientY], by = e.deltaY * (e.deltaMode ? 16 : 1);
    set(place(grab(at), at, Math.exp(-Math.max(-60, Math.min(60, by)) * (e.ctrlKey ? .01 : .004)))); rest();
  }, {passive: false});
  let pinch = null;   // Safari has events of its own for a pinch. On a phone they only have to be kept from zooming the page.
  svg.addEventListener('gesturestart', e => { if (!on()) return; e.preventDefault(); pinch = hold ? null : grab([e.clientX, e.clientY]); });
  svg.addEventListener('gesturechange', e => { if (!on()) return; e.preventDefault(); if (pinch && !hold) { set(place(pinch, [pinch.x, pinch.y], e.scale)); rest(); } });

  // Letting go after a drag or a pinch is not a tap on the state under the finger.
  document.addEventListener('click', e => { if (dragged && svg.contains(e.target)) { dragged = false; e.stopImmediatePropagation(); e.preventDefault(); } }, true);

  /* The + and − in the corner. They are part of the drawing, so they need no room of their own on any screen. */
  function buttons() {
    const NS = 'http://www.w3.org/2000/svg', all = document.createElementNS(NS, 'g'); all.id = 'zoom';
    all.innerHTML = [['in', 'Zoom in', -88, 'M-29 -66H-15M-22 -73V-59'], ['out', 'Zoom out', -44, 'M-29 -22H-15']]
      .map(([id, name, y, d]) => `<g id="zoom-${id}" role="button" tabindex="0" aria-label="${name}"><rect class="reach" x="-44" y="${y}" width="44" height="44"/><rect x="-40" y="${y + 4}" width="36" height="36" rx="7"/><path d="${d}"/></g>`).join('');
    svg.append(all);
    const [nearer, further] = all.children;
    const press = times => { const b = get(), at = [b[0] + b[2] / 2, b[1] + b[3] / 2], g = {box: b, corner: [b[0], b[1]], u: 1, under: at}; set(place(g, at, times), true); };
    for (const [b, times] of [[nearer, 2], [further, .5]]) {
      b.addEventListener('click', e => { e.stopPropagation(); if (b.getAttribute('aria-disabled') !== 'true') press(times); });
      b.addEventListener('mousedown', e => e.preventDefault());   // no focus ring from a tap, only from the Tab key
      b.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); b.dispatchEvent(new MouseEvent('click')); } });
    }
    // Keeps them the same size in the corner, whatever part of the map is on show.
    function draw() {
      const b = get(), m = svg.getScreenCTM(); if (!m?.a) return;
      const r = svg.getBoundingClientRect(), pad = parseFloat(getComputedStyle(svg).paddingRight) || 0;   // the corner of the panel, which can be wider than the map in it
      all.setAttribute('transform', `translate(${(r.right - pad - m.e) / m.a} ${(r.bottom - pad - m.f) / m.a}) scale(${Math.min(1 / m.a, b[2] / 305)})`);   // a little smaller on the smallest phones, to stay clear of Florida
      nearer.setAttribute('aria-disabled', b[2] < whole[2] / most() * 1.01); further.setAttribute('aria-disabled', b[2] > whole[2] * .999 && !zoomed());   // at once after a +, so that a quick − counts
    }
    new ResizeObserver(draw).observe(svg);
    return draw;
  }
  return {buttons};
}
