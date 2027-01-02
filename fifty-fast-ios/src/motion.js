/* Screens slide in and back out instead of changing at once. app.js calls MOVED() when the screen has changed and says which way:
   push, pop, rise or fade. native.css holds the movements. Only the app has them;
   the website doesn't load this file, and there screens change at once. */
{
const root = document.documentElement, app = document.getElementById('app'), calm = matchMedia('(prefers-reduced-motion: reduce)'), phone = matchMedia('(max-width:600px)'), touch = matchMedia('(pointer:coarse)');
// The buttons that lead to another screen. Starting a mode isn't among them: an iPhone only opens its keyboard during the tap itself.
const WAYS = '#tabs button,#tabs b,#groups button,#group-back,#back,#places-back,#places-rows button,#day-fact,#go-on [data-for=reading],#decks button,#start-with button,#fifty button,#stats-tap button,#list .bare';
// Those of them that lead one step further in, and the tabs do from the start page.
const FURTHER = '#groups button,#places-rows button,#day-fact,#go-on [data-for=reading],#decks button,#start-with button,#fifty button,#stats-tap button,#list .bare';
let now = null, changing = false, how = '';   // the movement under way; the screen is being changed inside it; which way it went

// With a picture of the old screen, both can move. The browser takes it first, so the tap is held for that moment and then passed on.
addEventListener('click', e => {
  // While the pictures move, a tap lands on them and not on the button the player sees. The movement ends there and the button gets it.
  if (now && how && e.isTrusted && e.target === root && e.clientX + e.clientY) {
    const {clientX: x, clientY: y} = e, was = now; was.skipTransition();
    was.finished.then(() => document.elementFromPoint(x, y)?.closest('button,a')?.click(), () => {}); return;
  }
  const b = e.isTrusted && !calm.matches && document.startViewTransition && e.target.closest?.(WAYS);
  if (!b) return;
  if (now && !changing && !how) { e.preventDefault(); e.stopImmediatePropagation(); return; }   // the second tap of a double tap
  if (document.activeElement?.matches('input,textarea')) return;   // the keyboard closes, which resizes the page and would end the movement
  e.preventDefault(); e.stopImmediatePropagation();
  how = '';
  if (b.matches(FURTHER) || b.matches('#tabs button:not([aria-current])') && document.body.classList.contains('home') && !root.dataset.group) window.AHEAD();
  const mine = now = document.startViewTransition(async () => {
    changing = true;
    try { b.click(); await null; } finally { changing = false; }   // app.js notices the change before this goes on
    if (!how) { how = 'none'; window.SETTLE(); mine.skipTransition(); }
  });
  // The browser takes its picture with the next frame, and holds frames back while the keyboard closes. Taps do nothing until then,
  // so after half a second the screen changes without a slide.
  const late = setTimeout(() => { if (now === mine && !changing && !how) mine.skipTransition(); }, 500);
  const over = () => { clearTimeout(late); if (now === mine) { now = null; how = ''; delete root.dataset.move; } };
  mine.ready.catch(() => {}); mine.updateCallbackDone.catch(() => {}); mine.finished.then(over, over);
}, true);

// Any other change: only the new screen is there to move, so it comes a shorter way. swiped: the phone has shown it already.
window.MOVED = (way, swiped) => {
  if (changing) { how = root.dataset.move = way; return; }
  if (now) now.skipTransition();
  // A phone's keyboard comes up in this same moment and holds every movement still, a closing pop-up included. So the round is there at once.
  if (touch.matches && document.activeElement?.matches('input,textarea')) {
    root.dataset.still = ''; requestAnimationFrame(() => requestAnimationFrame(() => delete root.dataset.still)); return;
  }
  if (swiped || calm.matches || way === 'fade' || !app.animate) return;
  const far = phone.matches ? 72 : 28, from = {push: `translateX(${far}px)`, pop: `translateX(${-far}px)`, rise: 'translateY(32px)'}[way];
  app.animate([{transform: from, opacity: 0}, {opacity: 1, offset: .6}, {transform: 'none', opacity: 1}], {duration: 300, easing: 'cubic-bezier(.32,.72,0,1)'});
};
window.MOVING = () => now?.updateCallbackDone.catch(() => {});   // for the tests: done once the screen has changed
}
