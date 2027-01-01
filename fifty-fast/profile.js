// Profiles: a player's map of places they've been, their hometown and up to five favorite cities. Others open one from the leaderboard or
// by a link, but only once the player turns it on. account.js and board.js come first; backend/profiles.sql decides what others can see.
//
// The player's own choices are saved in the browser as fifty-fast-profile, and in the account with the rest of the progress:
//   {open: [shown to others (1) or not (0), changed], home: ["San Jose, CA" or null, changed], top: [["Chicago, IL", ...], changed]}
// changed is in seconds. The map itself is the log in places.js, so there is nothing more to save. The server copies out what is visible when
// progress is saved, so a profile costs no request of its own, except to look at someone else's.
(() => {
const account = window.KnowMy50Account, board = window.KnowMy50Board; if (!account || !board) return;
const KEY = 'fifty-fast-profile', FRESH = 5 * 60e3, MOST = 5, APP = window.FiftyFastApp, SITE = APP ? APP.site : new URL('../knowmy50/', document.baseURI).href;
const make = (tag, text, cls) => { const e = document.createElement(tag); if (text != null) e.textContent = text; if (cls) e.className = cls; return e; };
const press = (text, cls, f) => { const b = make('button', text, cls); b.type = 'button'; b.addEventListener('click', f); return b; };
const icon = (path, label, f) => { const b = press('', 'mini', f); b.setAttribute('aria-label', label); b.title = label; b.innerHTML = `<svg viewBox="0 0 20 20" aria-hidden="true"><path d="${path}"/></svg>`; return b; };
const plain = n => n.toLocaleString('en-US');
const read = () => { let p; try { p = JSON.parse(localStorage.getItem(KEY)); } catch {} return {open: !!p?.open?.[0], home: p?.home?.[0] || null, top: p?.top?.[0] || []}; };
// Each change is later than the one before it, also within a second or on a device whose clock is behind, or turning the profile off could be lost.
function set(part, value) {
  let p; try { p = JSON.parse(localStorage.getItem(KEY)); } catch {}
  try { localStorage.setItem(KEY, JSON.stringify({...p, [part]: [value, Math.max(Math.round(Date.now() / 1000), (p?.[part]?.[1] || 0) + 1)]})); } catch {}
}

/* ---------- what everyone sees ---------- */
// The map and the numbers under it. log: as Places.portrait takes it.
function places(log) {
  const {map, size, live} = Places.portrait(log), tiles = make('div', null, 'sums');
  for (const [kind, one, more] of [['states', 'State', 'States'], ['cities', 'City', 'Cities'], ['airports', 'Airport', 'Airports'], ['parks', 'Park', 'Parks']]) {
    const e = make('p'); e.append(make('b', plain(size[kind])), make('span', size[kind] === 1 ? one : more)); tiles.append(e);
  }
  requestAnimationFrame(live);   // it measures itself, so it has to be on the screen
  return [map, tiles];
}
// d: what the server answered. Cities the game doesn't know are left out, so nobody can write things on their profile.
function show(d) {
  const e = make('div', null, 'profile'), top = (d.top || []).filter(Places.knows);
  if (d.home && Places.knows(d.home)) e.append(make('p', `From ${d.home}`, 'from'));
  e.append(...places(d));
  if (top.length) { const list = make('ol'); list.append(...top.map(c => make('li', c))); e.append(make('h4', top.length > 1 ? 'Favorite cities' : 'Favorite city'), list); }
  if (d.games) e.append(make('p', `${plain(d.points)} points in ${d.games === 1 ? 'one daily game' : `${plain(d.games)} daily games`}`, 'small'));
  return e;
}
const seen = new Map();   // the profiles looked at lately: {tag: [when, a promise of it]}
// Another player's profile, or null when it isn't visible.
function get(tag) {
  const old = seen.get(tag); if (old && Date.now() - old[0] < FRESH) return old[1];
  const got = Promise.all([account.profile(tag), Places.ready()]).then(([d, ready]) => { if (!ready) throw new Error('No list of cities'); return d; });
  seen.set(tag, [Date.now(), got]); got.catch(() => seen.delete(tag));
  return got;
}

/* ---------- the player's own ---------- */
const box = make('dialog'); box.id = 'profile-box'; box.setAttribute('aria-labelledby', 'profile-title'); document.body.append(box);
const x = START.closer(box); box.addEventListener('click', e => { if (e.target === box) box.close(); });
const title = text => { const h = make('h3', text); h.id = 'profile-title'; return h; };
function tell(head, text) { const e = make('div'); e.append(title(head), make('p', text)); box.replaceChildren(e, x); if (!box.open) box.showModal(); }

const WHAT = 'your name, hometown, favorite cities and daily game points, and the states, cities, airports and parks you’ve logged';
async function mine() {
  tell('Your profile', 'Loading…');
  let me; try { [me] = await Promise.all([board.mine(), Places.ready().then(ok => { if (!ok) throw new Error('No list of cities'); })]); }
  catch { return tell('Your profile', navigator.onLine ? 'Your profile didn’t load. Please try again later.' : 'You’re offline. Your profile needs a connection.'); }
  if (!box.open) return;
  const e = make('div', null, 'profile'), log = Places.own(), none = !log.states.length && !log.airports.length && !log.parks.length;
  const empty = make('p', 'The places you log fill this map. ', 'small'); if (none) empty.append(press('Log places', 'bare', () => { box.close(); document.getElementById('places-open').click(); }));
  e.append(title('Your profile'), visible(me), ...places(log), ...(none ? [empty] : []), make('h4', 'Hometown'), hometown(), make('h4', 'Favorite cities'), favorites());
  box.replaceChildren(e, x); box.scrollTop = 0;
}
// The switch that shows the profile to others, or first a name to go by. Nothing is visible before the player turns it on here.
function visible(me) {
  const e = make('div', null, 'visible'), say = make('p', null, 'small'); say.setAttribute('role', 'status');
  let busy = false;
  const turn = async on => {
    set('open', on ? 1 : 0); busy = true; draw();
    const saved = await account.save(); busy = false; draw();
    if (!saved) say.textContent = on ? 'This isn’t saved yet. Your profile will be visible once you’re back online.' : 'This isn’t saved yet. Other players may still see your profile until you’re back online.';
  };
  function draw() {
    const {open} = read();
    if (!me) {
      const f = make('form'), name = make('input'), go = make('button', 'Show my profile', 'go');
      Object.assign(name, {name: 'nickname', autocomplete: 'nickname', maxLength: 20, ariaLabel: 'Your name', placeholder: 'Your name'});
      f.append(name, go); say.textContent = `Only you can see this. To show it to other players, choose a name, which also puts you on the leaderboard. Anyone can then see ${WHAT}. Your email stays private.`;
      f.addEventListener('submit', async ev => {
        ev.preventDefault(); if (!name.value.trim()) return name.focus(); if (go.disabled) return;
        go.disabled = true;
        try { const wrong = await board.rename(name.value); if (wrong) say.textContent = wrong; else { me = await board.mine(); return turn(true); } }
        catch { say.textContent = navigator.onLine ? 'That didn’t work. Please try again.' : 'You’re offline. Try again when you’re connected.'; }
        go.disabled = false;
      });
      return e.replaceChildren(f, say);
    }
    const b = press('', 'switch', () => { if (!busy) turn(!read().open); }); b.setAttribute('role', 'switch'); b.setAttribute('aria-checked', open); b.append(make('span', 'Show my profile to other players'), make('i'));
    say.textContent = busy ? 'Saving…' : open ? `Anyone can see ${WHAT}. Your email stays private.` : `Only you can see this. When it’s on, anyone can see ${WHAT}. Your email stays private.`;
    const had = e.contains(document.activeElement); e.replaceChildren(b, say, ...(open && !busy && me.tag ? [press('Share profile', 'other', share)] : [])); if (had) b.focus();
  }
  async function share(ev) {
    const b = ev.currentTarget, text = `${SITE}#player=${me.tag}`;
    if (APP) return APP.share(text);
    if (navigator.share && matchMedia('(pointer: coarse)').matches) try { return await navigator.share({url: text}); } catch (err) { if (err.name === 'AbortError') return; }
    try { await navigator.clipboard.writeText(text); b.textContent = 'Link copied'; } catch { say.textContent = text; }
  }
  draw(); return e;
}
const changed = () => account.soon();

// A box to type a city in, with what it could be under it. Empty, it offers some of the player's own cities. taken: the ones not to offer.
function finder(label, pick, taken = () => []) {
  const e = make('div', null, 'finder'), f = make('form'), type = make('input'), list = make('div', null, 'chips names'), none = make('p', 'No city by that name.', 'small');
  Object.assign(type, {maxLength: 60, ariaLabel: label, placeholder: label, autocomplete: 'off', spellcheck: false, enterKeyHint: 'done'}); type.setAttribute('autocorrect', 'off'); none.setAttribute('role', 'status');
  const fill = () => {
    const text = type.value.trim(), found = (text ? Places.cityNamed(text) : document.activeElement === type ? Places.own().cities.filter(Places.knows) : []).filter(c => !taken().includes(c)).slice(0, 5);
    list.replaceChildren(...found.map(c => press(c, 'chip', () => pick(c)))); none.hidden = !text || !!found.length;
  };
  type.addEventListener('input', fill); type.addEventListener('focus', fill);
  list.addEventListener('pointerdown', ev => ev.preventDefault());   // keeps the phone keyboard open
  f.addEventListener('submit', ev => { ev.preventDefault(); if (type.value.trim()) list.querySelector('button')?.click(); });
  f.append(type); e.append(f, list, none); none.hidden = true; return e;
}
const CROSS = 'M5 5 15 15M15 5 5 15', UP = 'M10 16V4M5 9l5-5 5 5';
function hometown() {
  const e = make('div');
  const draw = () => {
    const {home} = read(); if (!home) return e.replaceChildren(finder('Add your hometown', c => { set('home', c); changed(); draw(); }));
    const list = make('ol', null, 'picked'), li = make('li', home); li.append(icon(CROSS, `Remove ${home}`, () => { set('home', null); changed(); draw(); })); list.append(li); e.replaceChildren(list);
  };
  draw(); return e;
}
function favorites() {
  const e = make('div');
  const draw = typing => {
    const {top} = read(), list = make('ol', null, 'picked'), put = (next, more) => { set('top', next); changed(); draw(more); };
    list.append(...top.map((c, i) => {
      const li = make('li'); li.append(make('span', `${i + 1}`), c);
      if (i) li.append(icon(UP, `Move ${c} up`, () => put([...top.slice(0, i - 1), c, top[i - 1], ...top.slice(i + 1)])));
      li.append(icon(CROSS, `Remove ${c}`, () => put(top.filter(t => t !== c)))); return li;
    }));
    const add = top.length < MOST ? finder(top.length ? `Add another, up to ${MOST}` : `Add up to ${MOST} cities`, c => put([...read().top, c].slice(0, MOST), true), () => read().top) : '';
    e.replaceChildren(top.length ? list : '', add); if (typing && add) add.querySelector('input').focus();
  };
  draw(); return e;
}

/* ---------- links ---------- */
// A link to a player's profile: /knowmy50/#player=<their tag>. The start page opens, with the profile over it.
async function visit(tag) {
  let d, lost = false; try { d = await get(tag); } catch { lost = true; }
  if (!document.body.classList.contains('home') || document.querySelector('dialog[open]')) return;   // the player has gone on to something else
  if (d) board.about({tag, name: d.name, masked: d.masked, you: (await board.mine().catch(() => null))?.tag === tag}, Promise.resolve(d));
  else tell('Player profile', lost ? navigator.onLine ? 'The profile didn’t load. Please try again later.' : 'You’re offline, so the profile didn’t load.' : 'This player’s profile isn’t visible.');
}
addEventListener('hashchange', () => {
  const tag = location.hash.match(/^#player=([\da-f-]{36})$/)?.[1]; if (!tag) return;
  history.replaceState(history.state, '', location.pathname + location.search); visit(tag);
});

document.addEventListener('account-changed', () => seen.clear());
window.Profile = {mine, show, get, off() { if (read().open) { set('open', 0); changed(); } }};
if (START.guest) visit(START.guest);
})();
