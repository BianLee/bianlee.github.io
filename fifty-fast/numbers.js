// The page with the numbers, for the accounts listed in public.watchers (backend/numbers.sql). Nothing secret is in this file: the database
// decides who gets an answer. What is counted, and what it means, is in count.js.
(async () => {
const $ = id => document.getElementById(id), {url, key} = window.KnowMy50Cloud;
const GAME = 'knowmy50-session', OWN = 'knowmy50-numbers-session';   // the sign-in of the game, and one made here, which leaves the game's alone
const fmt = n => n.toLocaleString('en-US'), share = (n, of) => of ? Math.round(100 * n / of) : 0;
const make = (tag, text = '', cls = '') => { const e = document.createElement(tag); e.textContent = text; e.className = cls; return e; };
const day = d => new Date(d + 'T00:00:00Z').toLocaleDateString('en-US', {month: 'short', day: 'numeric', timeZone: 'UTC'});
const say = text => { $('wait').textContent = text; $('wait').hidden = !text; };

const NAMES = {find: 'Find it on the map', caps: 'State capitals', mystery: 'Mystery state', list: 'Lists', all: 'All 50 states', flags: 'State flags', shapes: 'State outlines', skylines: 'Skylines, easy', horizons: 'Skylines, hard',
  sights: 'State photos', parks: 'National parks', capitols: 'State capitols', domes: 'Capitol facts', cities: 'Cities, easy', towns: 'Cities, hard', pins: 'Pin the city, easy', pinpoint: 'Pin the city, hard', near: 'Closest city, easy', nearer: 'Closest city, hard',
  ranks: 'Biggest to smallest, easy', sizes: 'Biggest to smallest, hard', airports: 'Airports, easy', airfields: 'Airports, hard', area: 'Area codes, easy', areas: 'Area codes, hard', drives: 'Driving distance',
  roads: 'Interstates, easy', highways: 'Interstates, hard', schools: 'College mascots, easy', colleges: 'College mascots, hard', teams: 'Pro teams', quick: 'Quick questions', trivia: 'Trivia', missed: 'Missed questions',
  weak: 'Weak states', challenge: 'Friend challenge'};
const TOPICS = {mix: 'a bit of everything', people: 'city population', growth: 'growth', prices: 'cost of living', income: 'income', weather: 'weather', place: 'north or west', land: 'state size and age', states: 'vote by state', counties: 'vote by county', capitols: 'capitol buildings'};
function called(k) {
  const [, topic, level] = k.match(/^vs-(\w+?)(?:-(easy|hard))?$/) || [], [, test] = k.match(/^test-(.+)$/) || [];
  return NAMES[k] || (topic ? `This or that: ${TOPICS[topic] || topic}${level ? ', ' + level : ''}` : test ? `Learn test: ${test}` : k);
}

// Rows of a name, a bar and what it says.
function bars(to, rows) {
  $(to).replaceChildren(...rows.map(([name, part, text]) => {
    const row = make('div', '', 'bar'), track = make('div'), fill = make('i'); fill.style.width = Math.min(100, part) + '%';
    track.append(fill); row.append(make('span', name), track, make('span', text)); return row;
  }));
}
function chart(days) {
  const most = Math.max(4, ...days.map(d => d.new + d.back)), step = [1, 2, 5].flatMap(n => Array.from({length: 7}, (_, i) => n * 10 ** i)).sort((a, b) => a - b).find(n => n * 4 >= most), top = step * 4;
  const plot = $('plot'), tell = d => { $('told').textContent = d ? `${day(d.day)}: ${fmt(d.new + d.back)} ${d.new + d.back === 1 ? 'player' : 'players'}, ${fmt(d.back)} returning and ${fmt(d.new)} new` : ''; };
  const every = Math.ceil(days.length / (innerWidth < 600 ? 5 : 10));
  plot.replaceChildren(...[4, 3, 2, 1, 0].map(n => { const line = make('div', fmt(n * step), 'line'); line.style.bottom = n * 25 + '%'; return line; }), ...days.map((d, i) => {
    const col = make('button', '', i > 3 && i === days.length - 1 ? 'col end' : 'col'), stack = make('span', '', 'stack'); col.type = 'button'; col.setAttribute('aria-label', `${day(d.day)}, ${d.back} returning, ${d.new} new`);
    for (const [cls, n] of [['new', d.new], ['back', d.back]]) if (n) { const part = make('i', '', cls); part.style.height = 100 * n / top + '%'; stack.append(part); }
    col.append(stack); if ((days.length - 1 - i) % every === 0) col.append(make('small', day(d.day)));
    for (const e of ['pointerenter', 'focus', 'click']) col.addEventListener(e, () => tell(d));
    return col;
  }));
  tell(days.at(-1));
}
function draw({totals, days, daily, modes, later}) {
  for (const k in totals) $('n-' + k).textContent = fmt(totals[k]);
  chart(days);
  bars('daily', daily.map((n, i) => [i === 8 ? 'Finished' : `Question ${i + 1}`, share(n, daily[0]), `${fmt(n)} (${share(n, daily[0])}%)`]));
  bars('later', later.map(({of, came}, i) => [i ? `${i + 1} days` : '1 day', share(came, of), of ? `${share(came, of)}% of ${fmt(of)}` : 'Too early']));
  $('modes').replaceChildren(...modes.map(m => { const tr = make('tr'); tr.append(make('td', called(m.mode)), make('td', fmt(m.started)), make('td', fmt(m.finished)), make('td', share(m.finished, m.started) + '%')); return tr; }));
  $('no-modes').hidden = modes.length > 0; $('table').hidden = !modes.length;
  say(''); $('enter').hidden = true; $('numbers').hidden = false;
}

let connect;
const client = async storageKey => { const {createClient} = await (connect ??= import('./cloud.js')); return createClient(url, key, {auth: {detectSessionInUrl: false, storageKey, autoRefreshToken: false}}); };
// What the database answers this sign-in: the numbers, or null if there is none or it isn't on the list.
async function ask(db) {
  const {data: {session}} = await db.auth.getSession(); if (!session) return null;
  const {data, error} = await db.rpc('numbers'); if (error) throw error; return data;
}
const OFF = 'The numbers didn’t load. Check your connection, then open this page again.';
function enter() { say(''); $('enter').hidden = false; $('email').focus(); }

$('enter').addEventListener('submit', async e => {
  e.preventDefault(); const go = $('go'), email = $('email').value.trim(), password = $('password').value; if (go.disabled) return;
  if (!email || !password) { $('wrong').textContent = 'Type your email and password.'; return; }
  go.disabled = true; $('wrong').textContent = '';
  try {
    const db = await client(OWN), {error} = await db.auth.signInWithPassword({email, password});
    if (error) $('wrong').textContent = error.code === 'invalid_credentials' ? 'That email and password don’t match an account.' : error.code === 'over_request_rate_limit' ? 'Too many tries. Wait a few minutes and try again.' : 'That didn’t work. Please try again.';
    else {
      const all = await ask(db);
      if (all) { $('password').value = ''; $('out').hidden = false; draw(all); } else { await db.auth.signOut({scope: 'local'}); $('wrong').textContent = 'This account can’t see the numbers.'; }
    }
  } catch { $('wrong').textContent = 'That didn’t work. Check your connection and try again.'; }
  go.disabled = false;
});
$('out').addEventListener('click', async () => { await (await client(OWN)).auth.signOut({scope: 'local'}).catch(() => {}); location.reload(); });

let failed = false;
for (const from of [GAME, OWN]) {
  let kept = null; try { kept = localStorage.getItem(from); } catch {}
  if (!kept) continue;
  try { const all = await ask(await client(from)); if (all) { $('out').hidden = from === GAME; return draw(all); } } catch { failed = true; }
}
failed ? say(OFF) : enter();
})();
