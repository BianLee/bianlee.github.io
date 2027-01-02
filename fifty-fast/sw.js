// Keeps KnowMy50 playable with no connection. It only looks after /fifty-fast/, where its files are, and /knowmy50/, where people play
// (../knowmy50/sw.js loads this file), not the rest of the site. Both open the page at /knowmy50/, whose files are smaller, and share what is saved.
//
// The page itself comes from the network first, so players get each new version the next time they open the game. When the network
// fails or takes longer than WAIT_PAGE, the saved copy opens at once, and the new one is saved for the next time. Files with a ?v= come from the saved copy when it has them.
// There is no list of files to maintain: the files to save are read from the <script> and <link> tags in index.html.
// Each ?v= there is made from what is in the file (version.mjs), so save() downloads only what changed.
const APP = 'fifty-fast-app', PICTURES = 'fifty-fast-pictures', MAX_PICTURES = 1000, WAIT = 3000, WAIT_PAGE = 600;
const SCOPE = self.registration.scope, HOME = new URL('/fifty-fast/', SCOPE).href, PAGE = new URL('/knowmy50/', SCOPE).href;   // what is saved of the page is under HOME
const PICTURE_HOSTS = ['upload.wikimedia.org', 'thumb.wikimedia.org', 'commons.wikimedia.org'];

const fresh = url => fetch(url, {cache: 'no-cache'});   // skips the ten minutes that GitHub Pages lets browsers reuse a file
const fromSaved = new Set();                            // open pages that came from the saved copy

self.addEventListener('install', e => {
  self.skipWaiting();
  e.waitUntil(fresh(PAGE).then(r => save(r, true)));
});
self.addEventListener('activate', e => e.waitUntil(Promise.all([self.clients.claim(), dropOld()])));

// Photos were .webp until December 2026. A browser that has since saved .avif ones never asks for those again.
async function dropOld() {
  const box = await caches.open(PICTURES);
  const photos = (await box.keys()).filter(r => r.url.startsWith(HOME + 'photos/')), old = r => !r.url.endsWith('.avif');
  if (!photos.every(old)) for (const r of photos.filter(old)) await box.delete(r);
}

self.addEventListener('fetch', e => {
  const {request} = e, url = new URL(request.url);
  if (request.method !== 'GET') return;
  if (PICTURE_HOSTS.includes(url.hostname)) {
    if (request.destination === 'image') e.respondWith(picture(e));
    return;
  }
  if (request.mode === 'navigate' && SCOPE !== HOME) {
    const at = url.origin + url.pathname;
    // Learn, Places, Stats and the daily game open in the game at their own address, so loading one again changes nothing on the way. Someone
    // without this worker yet gets the page that is there, which leads to the game.
    if ([SCOPE, SCOPE + 'index.html', ...['learn', 'states-visited-map', 'stats', 'daily-us-geography-game'].map(x => SCOPE + x + '/')].includes(at)) e.respondWith(page(e));
    // The page of one mode isn't saved. Without a connection the game opens instead.
    else if (at.startsWith(SCOPE)) e.respondWith(fetch(request).catch(() => Response.redirect(SCOPE)));
    return;
  }
  if (!url.href.startsWith(HOME)) return;
  if (['flags/', 'photos/'].some(dir => url.href.startsWith(HOME + dir))) { e.respondWith(picture(e)); return; }
  if (request.mode === 'navigate') {
    if ([HOME, HOME + 'index.html'].includes(url.origin + url.pathname)) e.respondWith(page(e));
  } else e.respondWith(file(e));
});

// The first good answer from the network, or the saved copy if that fails or is slow.
async function networkFirst(live, saved, wait = WAIT) {
  const good = live.then(r => { if (!r.ok) throw r; return r; });
  const slow = new Promise(done => setTimeout(done, wait));
  const first = await Promise.race([good, slow]).catch(() => null);
  return first || await saved() || live;
}

async function page(e) {
  const live = fresh(PAGE);
  // Saved as soon as it arrives, even if the player was given the older copy meanwhile.
  e.waitUntil(live.then(r => save(r.clone())).catch(() => {}));
  return networkFirst(live, async () => {
    const copy = await (await caches.open(APP)).match(HOME);
    if (copy) fromSaved.add(e.resultingClientId);
    return copy;
  }, WAIT_PAGE);
}

async function file(e) {
  const app = await caches.open(APP), saved = () => app.match(e.request);
  // A saved page gets the files saved with it, never a mix of two versions.
  if (fromSaved.has(e.clientId)) { const copy = await saved(); if (copy) return copy; }
  // A new version of a file has a new ?v=, so one already saved is used at once and the page opens without a wait.
  const url = new URL(e.request.url);
  if (url.searchParams.has('v') || url.pathname.includes('/fonts/')) { const copy = await saved(); if (copy) return copy; }
  return networkFirst(fresh(e.request.url), saved);
}

// Whether a saved file is the one its ?v= was made from. If the network once gave an older copy, it isn't, and is downloaded again.
async function current(r, url) {
  const v = new URL(url).searchParams.get('v'); if (!v) return false;
  const sum = new Uint8Array(await crypto.subtle.digest('SHA-256', await r.clone().arrayBuffer()));
  return [...sum].map(b => b.toString(16).padStart(2, '0')).join('').startsWith(v);
}

// Saves a page with every file it uses. If a script or stylesheet is missing, the last complete copy stays.
// A big file that few players need is marked rel="later" in index.html: the first visit leaves it out and the next one saves it.
async function save(response, first) {
  if (!response.ok) throw new Error('Page not available');
  const html = await response.clone().text();
  const filesOf = html => [...html.matchAll(/<(script|link)\b[^>]*?\s(?:src|href)="([^"]+)"/g)]
    .filter(([, , link]) => link[0] !== '#').map(([tag, name, link]) => ({url: new URL(link, HOME).href, needed: name === 'script' || /stylesheet|rel="soon"/.test(tag), later: /rel="later"/.test(tag)}))
    .filter(f => f.url.startsWith(HOME) && f.url !== HOME);
  const files = filesOf(html), app = await caches.open(APP), before = await (await app.match(HOME))?.text() || '';
  const got = (await Promise.all(files.map(async f => {
    const old = await app.match(f.url); if (old && await current(old, f.url)) return;
    if (first && f.later && !await app.match(f.url, {ignoreSearch: true})) return;
    const r = await fresh(f.url).catch(() => null);
    if (r?.ok) return [f.url, r];
    if (f.needed) throw new Error('Missing ' + f.url);
  }))).filter(Boolean);
  await Promise.all(got.map(([url, r]) => app.put(url, r)));
  await app.put(HOME, new Response(html, {headers: {'Content-Type': 'text/html; charset=utf-8'}}));
  const keep = new Set([HOME, ...[...files, ...filesOf(before)].map(f => f.url)]);   // the copy before this one may be open, and still need its files
  for (const r of await app.keys()) if (!keep.has(r.url)) await app.delete(r);
}

// Pictures don't change, so a saved one is used straight away. The oldest go once there are too many. All of the game's own have to fit
// (about 760 in January 2027), or the flags, which are saved first, would go and be downloaded again and again.
async function picture(e) {
  const box = await caches.open(PICTURES), saved = await box.match(e.request.url);
  if (saved) return saved;
  const r = await fetch(e.request.url, {mode: 'cors', credentials: 'omit'}).catch(() => null);
  if (!r) return fetch(e.request);
  if (r.ok) {
    const copy = r.clone();
    e.waitUntil(box.put(e.request.url, copy).then(async () => {
      const all = await box.keys();
      await Promise.all(all.slice(0, Math.max(0, all.length - MAX_PICTURES)).map(k => box.delete(k)));
    }).catch(() => {}));   // storage may be full; the picture still shows
  }
  return r;
}
