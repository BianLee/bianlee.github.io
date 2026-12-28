// Optional sign-in, so progress is kept in an account and shared between devices. Everything works without it.
//
// Progress always lives in the browser first. When signed in, sync() puts it together with the copy in the account
// (see progress.js), after each round, when the game opens and when it is left. Google's library, firebase.js,
// loads only for players who are signed in or who open the sign-in box.
//
// Saved in the browser as fifty-fast-account:
//   {uid, who, device: a random name for this browser, base: the progress this device and the account last shared,
//    pending: {id, snap}: a save that was sent but not confirmed, out: signed out, deleting: deletion was begun, at: last saved}
// `pending` is why nothing counts twice: the account remembers the last save from each device, so after a lost
// connection the next sync can tell whether that save arrived.
(() => {
const config = window.FiftyFastFirebase, app = window.FiftyFastApp;
// The iPhone app needs its own way to sign in, because Google refuses to work inside an app's web page.
if (!config || app && !app.signIn) return;

const $ = id => document.getElementById(id), PRE = 'fifty-fast-', DEVICES = 20, STALE = 5 * 60e3;
const get = k => { try { return JSON.parse(localStorage.getItem(PRE + k)); } catch { return null; } };
const put = (k, v) => v == null ? localStorage.removeItem(PRE + k) : localStorage.setItem(PRE + k, JSON.stringify(v));   // fails loudly when storage is full
const name = () => crypto.getRandomValues(new Uint32Array(2)).join('-');
const progress = () => Object.fromEntries(Progress.KEYS.map(k => [k, get(k)]).filter(([, v]) => v != null));
const playing = () => document.body.classList.contains('play');
const active = () => { const a = get('account'); return a && !a.out && !a.deleting ? a : null; };
const alone = job => navigator.locks ? navigator.locks.request('fifty-fast-account', job) : job();   // one tab at a time

/* ---------- Google's library ---------- */
let loading = null, F, auth, db;
function connect() {
  return loading ??= (async () => {
    F = await import('./firebase.js');
    const site = F.initializeApp(config);
    auth = F.initializeAuth(site, {persistence: [F.indexedDBLocalPersistence, F.browserLocalPersistence], popupRedirectResolver: app ? undefined : F.browserPopupRedirectResolver});
    db = F.getFirestore(site);
    if (config.emulators) { F.connectAuthEmulator(auth, config.emulators.auth, {disableWarnings: true}); F.connectFirestoreEmulator(db, ...config.emulators.db); }
    await auth.authStateReady();
  })().catch(e => { loading = null; throw e; });
}
// The Google window, or the app's own sign-in, which answers {idToken}.
const google = async () => F.GoogleAuthProvider.credential((await app.signIn()).idToken);
const signIn = async () => (app ? await F.signInWithCredential(auth, await google()) : await F.signInWithPopup(auth, new F.GoogleAuthProvider())).user;
const confirmIt = async user => app ? F.reauthenticateWithCredential(user, await google()) : F.reauthenticateWithPopup(user, new F.GoogleAuthProvider());
const paper = uid => F.doc(db, 'players', uid);

/* ---------- saving ---------- */
class Gone extends Error {}      // the account was deleted on another device
class Newer extends Error {}     // the account was saved by a later version of the game
const VERSION = 1;
let state = '', timer = 0;       // state: '', 'saving', 'failed', 'newer'

function write(next) {
  for (const k of Progress.KEYS) {
    if (k === 'daily' && playing()) continue;   // the game on screen saves itself
    if (next[k] !== undefined) put(k, next[k]);
  }
}
async function exchange(uid) {
  let sent, result;
  await F.runTransaction(db, async t => {
    const page = await t.get(paper(uid)), cloud = page.exists() ? JSON.parse(page.data().data) : null, a = get('account');
    if (a?.uid !== uid) throw new Error('Another account is signed in');
    if (!cloud && a.base) throw new Gone();
    if (cloud?.v > VERSION) throw new Newer();
    const base = a.pending && cloud?.saves[a.device] === a.pending.id ? a.pending.snap : a.base;
    sent = progress(); result = Progress.merge(cloud?.progress, sent, base);
    if (cloud && Progress.same(result, cloud.progress)) return;
    const id = name(), {[a.device]: _, ...others} = cloud?.saves || {};
    const saves = Object.fromEntries([...Object.entries(others).slice(1 - DEVICES), [a.device, id]]);
    put('account', {...a, base, pending: {id, snap: sent}});
    t.set(paper(uid), {data: JSON.stringify({v: VERSION, saves, progress: result}), saved: F.serverTimestamp()});
  });
  // Answers given while that was on its way are added on top. The base goes first: if storage fills up in between, nothing counts twice.
  const next = Progress.merge(result, progress(), sent), {pending, ...a} = get('account');
  put('account', {...a, base: result, at: Date.now()});
  write(next);
}
async function sync() {
  clearTimeout(timer);
  if (!active() || playing()) return;
  state = 'saving'; draw();
  try {
    await connect();
    await alone(async () => {
      const a = active(); if (!a) return;
      if (auth.currentUser?.uid !== a.uid) { put('account', {...a, out: true}); return; }   // the sign-in ran out
      const before = JSON.stringify(progress());
      await exchange(a.uid);
      if (JSON.stringify(progress()) !== before) refresh();
    });
    state = '';
  } catch (e) {
    state = 'failed';
    if (e instanceof Gone || ['auth/user-not-found', 'auth/user-disabled'].includes(e.code)) { put('account', null); state = ''; note = 'That account was deleted. Your progress is still on this device.'; await F.signOut(auth).catch(() => {}); }
    else if (e.code === 'auth/user-token-expired') { put('account', {...get('account'), out: true}); state = ''; }
    else if (e instanceof Newer) state = 'newer';
    else if (e.code === 'permission-denied' && !get('account')?.base) { put('account', {...get('account'), out: true}); state = ''; note = 'Sign-in took too long to finish. Please try again.'; }
  }
  draw();
}
const soon = (wait = 1500) => { clearTimeout(timer); timer = setTimeout(sync, wait); };
// Shows progress that came from another device, unless the player is busy with something.
function refresh() {
  if (document.querySelector('dialog[open]:not(#account-box)')) return;
  document.dispatchEvent(new CustomEvent('progress-changed'));
}

/* ---------- signing in and out ---------- */
// Progress on this device goes into the first account used on it. If someone else signs in later,
// the first player's progress is set aside here and comes back with them.
// `who` is the player's Google id, which stays the same if they delete their account and later make a new one.
// Answers true when this device changed hands.
function attach(user) {
  const uid = user.uid, who = user.providerData[0]?.uid || uid, a = get('account'), mine = !a || a.who === who;
  if (!mine) {
    put('kept-' + a.who, {account: a, progress: progress()});
    for (const k of Progress.KEYS) put(k, null);
    const kept = get('kept-' + who);
    for (const [k, v] of Object.entries(kept?.progress || {})) put(k, v);
    put('account', kept?.account);
  }
  const {out, ...old} = get('account') || {};
  put('account', old.uid === uid ? old : {uid, who, device: name()});   // a new account takes in everything on this device
  put('kept-' + who, null);
  return !mine;
}
async function leave() {
  await sync();
  await alone(async () => { const a = get('account'); if (a) put('account', {...a, out: true}); await F?.signOut(auth); });
  draw();
}
async function remove() {
  await connect();
  const uid = get('account').uid;
  if (auth.currentUser) await confirmIt(auth.currentUser);
  else {
    // Signed out part way through. Signing in again makes a new, empty account if the old one is already gone.
    const user = await signIn();
    if (user.uid !== uid) {
      if (user.metadata.creationTime === user.metadata.lastSignInTime) await F.deleteUser(user); else await F.signOut(auth);
      put('account', null); return;
    }
  }
  await alone(async () => {
    put('account', {...get('account'), deleting: true});   // no more saves from here, even if the next steps fail
    await F.deleteDoc(paper(uid)); await F.deleteUser(auth.currentUser);
    put('account', null);
  });
}

/* ---------- on screen ---------- */
let note = '';
const make = (tag, text, cls) => { const e = document.createElement(tag); if (text) e.textContent = text; if (cls) e.className = cls; return e; };
const press = (text, cls, f) => { const b = make('button', text, cls); b.type = 'button'; b.addEventListener('click', f); return b; };
const privacy = () => { const a = make('a', 'Privacy'); a.href = 'privacy.html'; a.target = '_blank'; return a; };

const panel = make('div'); panel.id = 'account'; $('stats-rest').prepend(panel);
const offer = press('Save your progress', 'bare', () => open('in')); offer.id = 'account-offer'; $('menu').after(offer);
const log = press('Save it to an account', 'bare', () => open('in')); log.id = 'account-places'; $('places-note').before(log);
const box = make('dialog'); box.id = 'account-box'; box.setAttribute('aria-labelledby', 'account-title'); document.body.append(box);
box.addEventListener('click', e => { if (e.target === box) box.close(); });

function draw() {
  const a = get('account'), on = !!a && !a.out && !a.deleting, row = make('div', '', 'row'), said = make('p', note); said.setAttribute('role', 'status');
  // After a round this shows only for the daily game, which is where a streak is at stake.
  offer.hidden = !!a && !a.out || !/^Game /.test($('which').textContent);
  log.hidden = !!a && !a.out;
  $('places-where').textContent = on ? 'Your log is saved to your account. Only you can see it.' : 'Your log is saved on this device only.';
  if (on) {
    const who = auth?.currentUser?.email, late = state === 'failed' ? ' It will be saved when you’re back online.' : '';
    row.append(press('Sign out', 'bare', leave), press('Delete account', 'bare', () => open('delete')), privacy());
    panel.replaceChildren(make('h3', 'Your account'), make('p', state === 'newer' ? 'Close the game and open it again to get the latest version, then your progress will save.'
      : state === 'saving' ? 'Saving your progress…' : state === 'failed' ? `Not saved yet.${late}` : 'Your progress is saved to your account.'), ...(who ? [make('p', `Signed in as ${who}`, 'small')] : []), said, row);
  } else if (a?.deleting) {
    row.append(press('Finish deleting', '', () => open('delete')));
    panel.replaceChildren(make('h3', 'Your account'), make('p', 'Your account is only partly deleted.'), row);
  } else {
    row.append(press('Sign in to save', '', () => open('in')), privacy());
    panel.replaceChildren(make('h3', 'Save your progress'), make('p', 'Sign in to keep your streak, scores, Learn progress and places on all your devices.'), said, row);
  }
  said.hidden = !note;
}
const PROBLEMS = {
  'auth/popup-blocked': 'Your browser blocked the Google window. Allow pop-ups for this page and try again.',
  'auth/network-request-failed': 'No connection. Check your internet and try again.',
  'auth/user-mismatch': 'That is a different Google account. Choose the one you’re signed in with.'
};
const CLOSED = ['auth/popup-closed-by-user', 'auth/cancelled-popup-request', 'auth/user-cancelled'];

function open(kind) {
  note = '';
  const del = kind === 'delete', inner = make('div'), say = make('p'), title = make('h3', del ? 'Delete your account?' : 'Save your progress'); title.id = 'account-title'; say.setAttribute('role', 'status');
  const go = press('One moment…', 'go', async () => {
    go.disabled = true; say.textContent = '';
    try {
      if (del) { await remove(); note = 'Your account is deleted. Your progress is still on this device.'; }
      else {
        const user = await signIn();
        const changed = await alone(() => attach(user));
        document.dispatchEvent(new CustomEvent('progress-changed', {detail: {start: changed}}));
      }
      state = ''; box.close(); draw(); if (!del) await sync();
    } catch (e) {
      if (!CLOSED.includes(e.code)) say.textContent = PROBLEMS[e.code] || (del ? 'That didn’t finish. Please try again.' : 'Sign-in didn’t work. Please try again.');
      draw();
    }
    go.disabled = false;
  });
  const label = del ? 'Delete account' : 'Continue with Google';
  inner.append(title, make('p', del ? 'This erases the progress saved in your account. Google will ask you to confirm it’s you. Progress on this device stays.'
    : 'Your streak, scores, Learn progress and places will be the same on every device where you sign in. What you’ve done here is included.'), go, say, press(del ? 'Keep it' : 'Not now', 'bare', () => box.close()));
  if (!del) inner.append(privacy());
  box.replaceChildren(inner); box.showModal();
  // The library has to be ready before the tap, or browsers block the Google window.
  go.disabled = true;
  connect().then(() => { go.textContent = label; go.disabled = false; }, () => { go.textContent = label; say.textContent = 'No connection. Check your internet, then close this and try again.'; });
}

document.addEventListener('round-over', () => { draw(); soon(); });
document.addEventListener('places-changed', () => soon(5000));   // long enough to tick off several places in one save
document.addEventListener('stats-open', () => { draw(); if (active() && !(Date.now() - active().at < STALE)) soon(); });
document.addEventListener('visibilitychange', () => {
  const a = active(); if (!a) return;
  if (document.hidden ? !Progress.same(progress(), a.base) : !(Date.now() - a.at < STALE)) sync();
});
addEventListener('online', sync);
addEventListener('storage', e => { if (e.key === PRE + 'account') draw(); });
draw();
if (active()) (window.requestIdleCallback || setTimeout)(sync);
})();
