/* Draws the start page as the page is read, so it appears complete instead of in pieces. game.js needs all the question files, so it
   takes over later: until then START remembers the last button pressed, and START.ready() presses it. Loaded in the head, after map.js and symbols.js. */
// The Practice cards in order: {key in MODES: [title, note]}. A new round needs a card here and a symbol in symbols.js.
const CARDS = {
  quick: ['Quick questions', '10 random questions'],
  cities: ['Cities', 'Pick the state, 20 cities'],
  skylines: ['Skylines', 'Name the city, 20 photos'],
  sights: ['State photos', 'Name the state, 20 photos'],
  airports: ['Airports', 'Easy or hard'],
  duels: ['This or that', 'Pick one of two'],
  find: ['Find it on the map', 'Tap 25 states, fast'],
  mystery: ['Mystery state', 'Five states, clue by clue'],
  shapes: ['State outlines', '25 states by shape alone'],
  drives: ['Driving distance', '10 drives, closer scores more'],
  roads: ['Interstates', 'Easy or hard'],
  ranks: ['Biggest to smallest', 'Easy or hard'],
  caps: ['State capitals', 'All 50, one after another'],
  flags: ['State flags', 'All 50, one after another'],
  schools: ['College mascots', 'Easy or hard'],
  teams: ['Pro teams', '25 from eight leagues'],
  trivia: ['Trivia', '20 on history, food, places'],
  list: ['List round', '45 seconds to name them'],
  all: ['All 50 states', 'Three minutes on the clock'],
  missed: ['Missed questions', '']
};
const START = (() => {
  const $ = id => document.getElementById(id), EPOCH = Date.UTC(2026, 11, 27) / 864e5;   // daily game number 1
  const load = (k, or) => { try { return JSON.parse(localStorage.getItem('fifty-fast-' + k)) ?? or; } catch { return or; } };
  const today = () => { const d = new Date(); return Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) / 864e5 - EPOCH + 1; };
  const button = (id, title, note) => `<button id="${id}">${symbol(id.replace('mode-', ''))}${title}<small>${note}</small></button>`;

  // Everything on the start page that depends on the player. left: how many missed questions there are to retry.
  function player(left) {
    const d = load('daily', null), s = load('streak', {n: 0, last: 0}), live = s.last >= today() - 1 ? s.n : 0;
    $('daily').textContent = d?.day !== today() ? 'Play today’s game' : d.i >= d.set.length ? 'See today’s result' : 'Finish today’s game';
    $('mode-missed').lastChild.textContent = left ? `${left} to retry` : 'None to retry right now'; $('mode-missed').disabled = !left;
    $('step').textContent = `Game ${today()}`;
    $('score').textContent = live ? `${live}-day streak` : '';
    const a = load('account', null); $('login').textContent = a && !a.out ? 'Account' : 'Sign in';
    $('login').hidden = !!window.FiftyFastApp && !window.FiftyFastApp.accounts;   // the iPhone app has no accounts yet
  }

  let pressed = '', wanted = false, account = null;
  const press = e => { const b = e.target.closest('button'); if (b?.id && b.id !== 'login') pressed = b.id; };
  // account.js loads last and says here what the Sign in button does. A press before that is kept for it.
  const login = f => { account = f; if (wanted) f(); };
  function draw() {
    $('map').insertAdjacentHTML('afterbegin', PATTERNS);
    $('land').innerHTML = STATES.map(s => `<path d="${s.d}" class="k${s.k}"/>`).join('');
    $('practice').innerHTML = Object.entries(CARDS).map(([k, card]) => button('mode-' + k, ...card)).join('');
    for (const [id, key] of [['learn', 'learn'], ['places-open', 'places'], ['stats-open', 'stats']]) $(id).insertAdjacentHTML('afterbegin', symbol(key));
    player(load('missed-left', 0));
    if (location.hash.startsWith('#vs=')) {   // a challenge link: its text needs the questions, so only the map shows until then
      document.body.className = 'dare'; $('home').hidden = $('modes').hidden = true;
      $('dare').hidden = false; $('dare').style.visibility = 'hidden';
      $('step').textContent = 'Challenge'; $('score').textContent = '';
    }
    addEventListener('click', press);
    $('login').addEventListener('click', () => account ? account() : wanted = true);
  }
  function ready() {
    removeEventListener('click', press); $('dare').style.visibility = '';
    if (pressed) $(pressed)?.click();
  }
  return {today, button, player, draw, ready, login};
})();
