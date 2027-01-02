/* Screens slide in and back out instead of changing at once. app.js calls MOVED() when the screen has changed and says which way:
push, pop, rise or fade. hover.css holds the movements. Nothing waits for this file: without it screens change at once. */
{
const root = document.documentElement, app = document.getElementById('app'), calm = matchMedia('(prefers-reduced-motion: reduce)'), phone = matchMedia('(max-width:600px)'), touch = matchMedia('(pointer:coarse)');
const WAYS = '#tabs button,#tabs b,#groups button,#group-back,#back,#places-back,#places-rows button,#day-fact,#go-on [data-for=reading],#decks button,#start-with button,#fifty button,#stats-tap button,#list .bare';
const FURTHER = '#groups button,#places-rows button,#day-fact,#go-on [data-for=reading],#decks button,#start-with button,#fifty button,#stats-tap button,#list .bare';
let now = null, changing = false, how = '';
addEventListener('click', e => {
if (now && how && e.isTrusted && e.target === root && e.clientX + e.clientY) {
const {clientX: x, clientY: y} = e, was = now; was.skipTransition();
was.finished.then(() => document.elementFromPoint(x, y)?.closest('button,a')?.click(), () => {}); return;
}
const b = e.isTrusted && !calm.matches && document.startViewTransition && e.target.closest?.(WAYS);
if (!b) return;
if (now && !changing && !how) { e.preventDefault(); e.stopImmediatePropagation(); return; }
if (document.activeElement?.matches('input,textarea')) return;
e.preventDefault(); e.stopImmediatePropagation();
how = '';
if (b.matches(FURTHER) || b.matches('#tabs button:not([aria-current])') && document.body.classList.contains('home') && !root.dataset.group) window.AHEAD();
const mine = now = document.startViewTransition(async () => {
changing = true;
try { b.click(); await null; } finally { changing = false; }
if (!how) { how = 'none'; window.SETTLE(); mine.skipTransition(); }
});
const over = () => { if (now === mine) { now = null; how = ''; delete root.dataset.move; } };
mine.ready.catch(() => {}); mine.updateCallbackDone.catch(() => {}); mine.finished.then(over, over);
}, true);
window.MOVED = (way, swiped) => {
if (changing) { how = root.dataset.move = way; return; }
if (now) now.skipTransition();
if (touch.matches && document.activeElement?.matches('input,textarea')) {
root.dataset.still = ''; requestAnimationFrame(() => requestAnimationFrame(() => delete root.dataset.still)); return;
}
if (swiped || calm.matches || way === 'fade' || !app.animate) return;
const far = phone.matches ? 72 : 28, from = {push: `translateX(${far}px)`, pop: `translateX(${-far}px)`, rise: 'translateY(32px)'}[way];
app.animate([{transform: from, opacity: 0}, {opacity: 1, offset: .6}, {transform: 'none', opacity: 1}], {duration: 300, easing: 'cubic-bezier(.32,.72,0,1)'});
};
window.MOVING = () => now?.updateCallbackDone.catch(() => {});
}
