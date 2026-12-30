// What the iPhone app adds to the web game: the share sheet, vibration, a daily reminder and a second copy of saved progress.
import {Directory, Filesystem} from '@capacitor/filesystem';
import {Haptics, ImpactStyle, NotificationType} from '@capacitor/haptics';
import {Keyboard, KeyboardStyle} from '@capacitor/keyboard';
import {LocalNotifications} from '@capacitor/local-notifications';
import {Preferences} from '@capacitor/preferences';
import {Share} from '@capacitor/share';
import {StatusBar, Style} from '@capacitor/status-bar';

const SITE = 'https://bianlee.github.io/knowmy50/', PRE = 'fifty-fast-';
const $ = id => document.getElementById(id), root = document.documentElement;
const quiet = p => p.catch(() => {});
const load = (k, or) => { try { return JSON.parse(localStorage.getItem(PRE + k)) ?? or; } catch { return or; } };

/* ---------- sharing ---------- */
// The game uses these for its links, its two share buttons and the story picture. Closing the sheet counts as a failure, which is fine.
const base64 = blob => new Promise((done, fail) => {
  const r = new FileReader(); r.onload = () => done(r.result.split(',')[1]); r.onerror = () => fail(r.error); r.readAsDataURL(blob);
});
async function sharePicture(blob, name) {   // no text with it, because some apps take the text and drop the picture
  const {uri} = await Filesystem.writeFile({path: name, data: await base64(blob), directory: Directory.Cache});
  await Share.share({files: [uri]});
}
window.FiftyFastApp = {site: SITE, accounts: true, share: text => quiet(Share.share({text})), sharePicture: (blob, name) => quiet(sharePicture(blob, name))};

// A page of the app itself can't open in Safari, so the help and privacy pages open from the website.
document.addEventListener('click', e => {
  const a = e.target.closest?.('a[href="help.html"], a[href="privacy.html"]'); if (a) a.href = 'https://bianlee.github.io/fifty-fast/' + a.getAttribute('href');
}, true);

/* ---------- keyboard ---------- */
// The web view shrinks for the keyboard. In case it doesn't, FiftyFastApp.seen says how much height is left, and fit() in app.js uses the smaller of the two.
const app = window.FiftyFastApp, look = window.visualViewport;
let wide = 0, full = 0;
// How tall the page is without a keyboard. On a phone that is the screen, whichever way it is held. After turning it, innerHeight may still be missing the keyboard.
const tall = () => innerWidth === screen.width ? screen.height : innerWidth === screen.height ? screen.width : full;
const seen = px => { app.seen = px; look.dispatchEvent(new Event('resize')); };
quiet(Keyboard.addListener('keyboardWillShow', ({keyboardHeight: h}) => {
  if (!app.seen) full = innerHeight;
  wide = innerWidth; seen(h ? Math.max(0, tall() - h) : 0);
}));
quiet(Keyboard.addListener('keyboardWillHide', () => seen(0)));
addEventListener('resize', () => { if (app.seen && innerWidth !== wide) seen(0); });   // turned on its side: the numbers no longer fit

/* ---------- progress ---------- */
// iPhones may clear a web view's storage when space runs low, so progress is also kept in the app's own settings.
const mine = () => Object.keys(localStorage).filter(k => k.startsWith(PRE));
let kept = '';
async function backUp() {
  const all = JSON.stringify(Object.fromEntries(mine().map(k => [k, localStorage.getItem(k)])));
  if (all === kept || all === '{}') return;
  kept = all; await quiet(Preferences.set({key: 'progress', value: all}));
}
async function restore() {
  if (mine().length) return;
  const {value} = await Preferences.get({key: 'progress'});
  if (!value) return;
  for (const [k, v] of Object.entries(JSON.parse(value))) localStorage.setItem(k, v);
  location.reload();
}
quiet(restore());

/* ---------- vibration ---------- */
const say = $('say'), clock = $('clock');
new MutationObserver(() => {
  if (say.className === 'bad') quiet(Haptics.notification({type: NotificationType.Error}));
  else if (say.className === 'ok') quiet(/ found$/.test(say.textContent) ? Haptics.impact({style: ImpactStyle.Light}) : Haptics.notification({type: NotificationType.Success}));
}).observe(say, {attributes: true, attributeFilter: ['class'], childList: true});
let low = false;
new MutationObserver(() => {   // one tap when the clock enters its last quarter
  const now = clock.className === 'low';
  if (now && !low && !$('ask').hidden) quiet(Haptics.impact({style: ImpactStyle.Medium}));
  low = now;
}).observe(clock, {attributes: true, attributeFilter: ['class']});

/* ---------- status bar and the keyboard's color ---------- */
const bar = () => {
  const dark = root.dataset.theme === 'dark';
  quiet(StatusBar.setStyle({style: dark ? Style.Dark : Style.Light})); quiet(Keyboard.setStyle({style: dark ? KeyboardStyle.Dark : KeyboardStyle.Light}));
};
new MutationObserver(bar).observe(root, {attributes: true, attributeFilter: ['data-theme']}); bar();

/* ---------- daily reminder ---------- */
// Two weeks of single reminders, planned again each time the app is used. A day already played gets none,
// and someone who stops playing stops hearing from us.
const DAYS = 14, EPOCH = Date.UTC(2026, 11, 27) / 864e5;   // daily game number 1, as in game.js
const gameOn = d => Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) / 864e5 - EPOCH + 1;
const wanted = () => load('reminder', null);   // "19:00", or null when off
const clockTime = t => new Date(2000, 0, 1, ...t.split(':')).toLocaleTimeString([], {hour: 'numeric', minute: '2-digit'});
function reminders(time, now = new Date()) {
  const [h, m] = time.split(':').map(Number), streak = load('streak', {n: 0, last: 0}), out = [];
  for (let i = 0; i < DAYS; i++) {
    const at = new Date(now.getFullYear(), now.getMonth(), now.getDate() + i, h, m), game = gameOn(at);
    if (at <= now || streak.last >= game) continue;
    const alive = streak.n > 1 && streak.last === game - 1;
    out.push({id: i + 1, title: `Game ${game} is ready`, body: alive ? `Play today to keep your ${streak.n}-day streak.` : 'Seven quick questions and one list.', schedule: {at}});
  }
  return out;
}
let planning = Promise.resolve();
const plan = () => planning = planning.then(async () => {
  const {notifications} = await LocalNotifications.getPending();
  if (notifications.length) await LocalNotifications.cancel({notifications: notifications.map(({id}) => ({id}))});
  if (wanted()) await LocalNotifications.schedule({notifications: reminders(wanted())});
}).catch(() => {});

const button = document.createElement('button');
button.id = 'remind'; button.className = 'bare';
const label = () => { button.textContent = wanted() ? `Daily reminder: ${clockTime(wanted())}` : 'Set a daily reminder'; };
$('modes').append(button); label();
const box = document.createElement('dialog');
box.id = 'remind-box'; box.setAttribute('aria-labelledby', 'remind-name');
// The cursor starts on Save, or iPhones open the time wheel over the box straight away.
box.innerHTML = '<div><h3 id="remind-name">Daily reminder</h3><p id="remind-say"></p><label>Time <input id="remind-at" type="time" required></label><div class="row"><button id="remind-on" class="go" autofocus>Save</button><button id="remind-off">Turn off</button></div></div>';
document.body.append(box); START.closer(box, 'remind-close');
const tell = text => { $('remind-say').textContent = text; };
button.addEventListener('click', () => {
  tell('One message a day, only if you haven’t played yet.');
  $('remind-at').value = wanted() || '19:00'; $('remind-off').hidden = !wanted(); box.showModal();
});
box.addEventListener('click', e => { if (e.target === box) box.close(); });
const set = time => { localStorage.setItem(PRE + 'reminder', JSON.stringify(time)); label(); box.close(); plan(); backUp(); };
$('remind-on').addEventListener('click', async () => {
  const time = $('remind-at').value; if (!time) return;
  const {display} = await LocalNotifications.requestPermissions().catch(() => ({}));
  if (display !== 'granted') return tell('Notifications are off for KnowMy50. Turn them on in Settings, under Notifications.');
  set(time);
});
$('remind-off').addEventListener('click', () => set(null));

/* ---------- when to save and plan ---------- */
// Leaving the app, coming back to it, and reaching a result or the start screen.
const settle = () => { backUp(); if (wanted()) plan(); };
document.addEventListener('visibilitychange', settle);
let view = '';
new MutationObserver(() => {
  const now = document.body.classList.contains('end') ? 'end' : document.body.classList.contains('home') ? 'home' : '';
  if (now && now !== view) setTimeout(settle, 500);   // once game.js has saved the streak
  view = now;
}).observe(document.body, {attributes: true, attributeFilter: ['class']});
