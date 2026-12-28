/* Playing offline, adding the game to the home screen, and fitting the screen around the phone keyboard. */
{
const root = document.documentElement, $ = id => document.getElementById(id);

/* ---------- offline ---------- */
if ('serviceWorker' in navigator && location.protocol.startsWith('http')) {
  addEventListener('load', () => navigator.serviceWorker.register('sw.js', {updateViaCache: 'none'}).catch(() => {}));
}

// A home screen app can stay open for days. Coming back to its first screen after a while, or on a new day, loads the latest version.
let left = 0;
document.addEventListener('visibilitychange', () => {
  if (document.hidden) { left = Date.now(); return; }
  const away = left && (Date.now() - left > 36e5 || new Date(left).toDateString() !== new Date().toDateString());
  if (away && document.body.classList.contains('home') && !document.querySelector('dialog[open]')) location.reload();
});

/* ---------- keyboard ---------- */
// Phones lay the keyboard over the page. --seen is the height that is still visible, and phone.css fits the question into it.
const view = window.visualViewport;
function fit() {
  if (!view || view.scale > 1.01) return;   // leave the page alone while someone has zoomed in
  root.style.setProperty('--seen', view.height + 'px');
  root.toggleAttribute('data-tight', view.height < 520);
  if (document.body.classList.contains('play') && (scrollY || view.offsetTop)) scrollTo(0, 0);   // iPhones scroll the page to reach the answer box
}
if (view) { view.addEventListener('resize', fit); view.addEventListener('scroll', fit); fit(); }

/* ---------- the bar around the game ---------- */
// Phones colour their own bars to match the page, including after the light and dark switch.
const bars = [...document.querySelectorAll('meta[name=theme-color]')], usual = bars.map(m => m.content);
const colour = () => bars.forEach((m, i) => { m.content = {light: '#ffffff', dark: '#000000'}[root.dataset.theme] || usual[i]; });
new MutationObserver(colour).observe(root, {attributeFilter: ['data-theme']}); colour();

/* ---------- home screen ---------- */
const installed = navigator.standalone || matchMedia('(display-mode: standalone)').matches;
const apple = /iPhone|iPad|iPod/.test(navigator.userAgent) || navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1;
let ask = null;   // Chrome's own install prompt, once it offers one
const button = document.createElement('button');
button.id = 'install'; button.className = 'bare'; button.textContent = matchMedia('(pointer: coarse)').matches ? 'Add to home screen' : 'Install as an app'; button.hidden = installed || !apple;
$('modes').append(button);
const help = document.createElement('dialog');
help.id = 'install-help'; help.setAttribute('aria-labelledby', 'install-name');
help.innerHTML = '<div><h3 id="install-name">Add to home screen</h3><ol><li>Tap your browser’s Share button.</li><li>Choose “Add to Home Screen”.</li></ol><p>It opens like an app and works offline. Your streak and best scores start fresh there.</p><button class="bare">Close</button></div>';
document.body.append(help);
help.addEventListener('click', e => { if (e.target === help || e.target.tagName === 'BUTTON') help.close(); });
addEventListener('beforeinstallprompt', e => { e.preventDefault(); ask = e; button.hidden = false; });
addEventListener('appinstalled', () => { button.hidden = true; });
button.addEventListener('click', async () => {
  if (!ask) return help.showModal();
  const prompt = ask; ask = null; button.hidden = true;   // each prompt can be shown once; Chrome sends another if it's turned down
  await prompt.prompt();
});

/* ---------- flags ---------- */
// The home screen app saves every flag ahead of time, so the flag round works offline. Pictures are otherwise saved as they are seen.
// One at a time and slowly, because Wikimedia turns away anyone who asks too fast. After a refusal it waits a minute, and after three it leaves the rest for the next visit.
async function saveFlags() {
  const pause = ms => new Promise(done => setTimeout(done, ms));
  let refused = 0;
  await navigator.serviceWorker.ready;
  for (const url of window.flagUrls?.() || []) {
    if (await caches.match(url)) continue;
    do await pause(4000); while (document.hidden);
    const img = new Image(); img.src = url;
    try { await img.decode(); } catch { if (++refused === 3) return; await pause(60000); }
  }
}
if (installed && navigator.serviceWorker?.controller && navigator.onLine && !navigator.connection?.saveData) addEventListener('load', () => saveFlags().catch(() => {}));
}
