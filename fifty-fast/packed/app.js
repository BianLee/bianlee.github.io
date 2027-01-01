/* Playing offline, adding the game to the home screen, and fitting the screen around the phone keyboard. */
{
const root = document.documentElement, $ = id => document.getElementById(id);
/* ---------- offline ---------- */
if ('serviceWorker' in navigator && location.protocol.startsWith('http')) {
addEventListener('load', () => { for (const at of ['/knowmy50/', '/fifty-fast/']) navigator.serviceWorker.register(at + 'sw.js', {updateViaCache: 'none'}).catch(() => {}); });
}
let left = 0;
document.addEventListener('visibilitychange', () => {
if (document.hidden) { left = Date.now(); return; }
const away = left && (Date.now() - left > 36e5 || new Date(left).toDateString() !== new Date().toDateString());
if (away && document.body.classList.contains('home') && !document.querySelector('dialog[open]')) location.reload();
});
const opened = START.today();
let touched = 0; for (const e of ['pointerdown', 'keydown', 'scroll']) addEventListener(e, () => { touched = Date.now(); }, {capture: true, passive: true});
setInterval(() => { if (START.today() !== opened && Date.now() - touched > 2e4 && !document.hidden && document.body.classList.contains('home') && !document.querySelector('dialog[open]')) location.reload(); }, 6e4);
/* ---------- addresses ---------- */
const ADDRESS = {
daily: 'daily-us-geography-game', find: 'us-states-map-quiz', all: 'name-all-50-states', caps: 'state-capitals-quiz', mystery: 'guess-the-state', list: 'us-states-lists-quiz',
flags: 'state-flags-quiz', shapes: 'state-shapes-quiz', skylines: 'city-skylines-quiz', sights: 'state-photos-quiz', parks: 'national-parks-quiz', capitols: 'state-capitol-buildings-quiz', domes: 'state-capitol-facts-quiz',
cities: 'us-cities-quiz', pins: 'us-cities-map-quiz', near: 'closest-city-quiz', ranks: 'biggest-cities-quiz', airports: 'airport-codes-quiz', area: 'area-codes-quiz',
drives: 'driving-distance-game', roads: 'interstate-quiz', vs: 'this-or-that-states', schools: 'college-mascot-game', teams: 'pro-sports-teams-quiz',
quick: 'us-geography-quiz', trivia: 'us-trivia', learn: 'learn', places: 'states-visited-map', stats: 'stats'
};
const homeTitle = document.title, TITLES = {daily: 'Today’s game', learn: 'Learn', places: 'Places you’ve been', stats: 'Stats'};
const SITE = !window.FiftyFastApp && !navigator.standalone && !matchMedia('(display-mode: standalone)').matches && /^\/(fifty-fast\/|knowmy50\/)(index\.html|(learn|states-visited-map|stats|daily-us-geography-game)\/)?$/.test(location.pathname) && '/knowmy50/';
const going = () => root.hasAttribute('data-going');
if (SITE && !START.stays) history.replaceState(history.state?.deep ? {deep: false} : history.state, '', SITE + location.search + location.hash);
function address() {
if (!SITE) return;
const name = START.card || ['learn', 'places', 'stats'].find(k => document.body.classList.contains(k)), slug = ADDRESS[name?.startsWith('vs-') ? 'vs' : name];
const to = location.hash.startsWith('#vs=') ? location.href : SITE + (slug ? slug + '/' : '');
document.title = slug ? `${TITLES[name] || CARDS[name][0]} | KnowMy50` : homeTitle;
if (new URL(to, location).href !== location.href) history.replaceState(history.state, '', to);
}
/* ---------- the browser's own way back ---------- */
const atStart = () => !document.querySelector('dialog[open]') && (document.body.classList.contains('home') && !root.dataset.group || document.body.classList.contains('dare'));
let quiet = false;
function steps() {
if (quiet || going()) return;
if (!history.state) history.replaceState({deep: false}, '', SITE ? SITE + location.search + location.hash : undefined);
if (atStart() === !history.state.deep) { if (history.state.deep) address(); else document.title = homeTitle; return; }
if (atStart()) { document.title = homeTitle; quiet = true; history.back(); } else { history.pushState({deep: true}, ''); address(); }
}
const noLink = () => { if (location.hash && !document.body.classList.contains('dare')) history.replaceState(history.state, '', location.pathname + location.search); };
addEventListener('popstate', () => {
if (!history.state) return;
if (quiet) { quiet = false; noLink(); return steps(); }
if (!history.state.deep && !atStart()) {
noLink();
const box = document.querySelector('dialog[open]');
if (box) box.close(); else ([$('group-back'), $('back'), $('places-back')].find(b => b.checkVisibility()) || $('menu')).click();
}
steps();
});
history.scrollRestoration = 'manual';
const screens = new MutationObserver(steps);
screens.observe(document.body, {attributeFilter: ['class']}); screens.observe(root, {attributeFilter: ['data-group', 'data-going']});
new MutationObserver(steps).observe(document.body, {attributeFilter: ['open'], subtree: true}); steps();
/* ---------- keyboard ---------- */
const view = window.visualViewport;
let wide = innerWidth, room = Infinity, turned = 0;
function fit() {
if (!view || view.scale > 1.01) return;
const own = window.FiftyFastApp?.seen || Infinity, seen = Math.min(view.height, own), under = own < innerHeight ? innerHeight - own : 0;
root.style.setProperty('--seen', seen + 'px'); root.style.setProperty('--under', under + 'px'); root.toggleAttribute('data-under', !!under);
const typing = innerWidth < 600 && (own < Infinity || innerHeight - seen > 150);
seen < (typing ? 640 : 520) ? root.setAttribute('data-tight', seen < 280 ? 'least' : '') : root.removeAttribute('data-tight');
const box = document.activeElement;
if (innerWidth !== wide || own < Infinity && own !== room) { wide = innerWidth; turned = Date.now(); setTimeout(fit, 700); }
room = own;
const turning = Date.now() - turned < 1500;
if ((under || turning) && box?.matches('input') && !document.body.classList.contains('play')) {
const {top, bottom} = box.getBoundingClientRect();
if (box.closest('dialog')) box.scrollIntoView({block: 'nearest'});
else if (under && bottom > seen * .6 || turning && (top < 0 || bottom > seen)) scrollBy(0, top - seen * .3);
}
if (document.body.classList.contains('play') && (scrollY || view.offsetTop)) scrollTo(0, 0);
}
if (view) { view.addEventListener('resize', fit); view.addEventListener('scroll', fit); fit(); }
/* ---------- the bar around the game ---------- */
const bars = [...document.querySelectorAll('meta[name=theme-color]')], usual = bars.map(m => m.content);
const colour = () => bars.forEach((m, i) => { m.content = {light: '#f1f1f2', dark: '#000000'}[root.dataset.theme] || usual[i]; });
new MutationObserver(colour).observe(root, {attributeFilter: ['data-theme']}); colour();
/* ---------- home screen ---------- */
const installed = navigator.standalone || matchMedia('(display-mode: standalone)').matches;
const apple = /iPhone|iPad|iPod/.test(navigator.userAgent) || navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1;
const android = /Android/.test(navigator.userAgent), INSTALLED = 'fifty-fast-installed';
let ask = null;
const button = document.createElement('button');
button.id = 'install'; button.className = 'bare'; button.textContent = matchMedia('(pointer: coarse)').matches ? 'Add to home screen' : 'Install as an app'; button.hidden = installed || !apple;
$('modes').append(button);
const help = document.createElement('dialog');
help.id = 'install-help'; help.setAttribute('aria-labelledby', 'install-name');
help.innerHTML = '<div><h3 id="install-name">Add to home screen</h3>' + (android
? '<ol><li>Open your browser’s menu, often three dots.</li><li>Choose “Install app” or “Add to home screen”.</li></ol><p>It opens like an app and works offline. Your streak and best scores stay with you.</p></div>'
: '<ol><li>Tap your browser’s Share button.</li><li>Choose “Add to Home Screen”.</li></ol><p>It opens like an app and works offline. Your streak and best scores start fresh there.</p></div>');
document.body.append(help); START.closer(help);
help.addEventListener('click', e => { if (e.target === help) help.close(); });
addEventListener('beforeinstallprompt', e => { e.preventDefault(); ask = e; if (android) localStorage.removeItem(INSTALLED); else button.hidden = false; });
addEventListener('appinstalled', () => { button.hidden = $('get').hidden = true; if (android) localStorage.setItem(INSTALLED, '1'); });
const install = async () => {
if (!ask) return help.showModal();
const prompt = ask; ask = null; button.hidden = true;
await prompt.prompt();
};
button.onclick = $('get').onclick = install;
}
