/* Draws the start page as the page is read, so it appears complete instead of in pieces. game.js needs all the question files, so it
   takes over later: until then START remembers the last button pressed, and START.ready() presses it. Loaded in the head, after map.js and symbols.js. */
// The Practice cards in order: {key in MODES: [title, note]}. A new round needs a card here and a symbol in symbols.js.
const CARDS = {
  quick: ['Quick questions', '10 random questions'],
  cities: ['Cities', '20 cities to place'],
  skylines: ['Skylines', '20 photos of cities'],
  sights: ['State photos', '20 photos of states'],
  airports: ['Airports', 'Easy or hard'],
  duels: ['This or that', 'Pick one of two'],
  find: ['Find it on the map', '25 states to tap'],
  mystery: ['Mystery state', '5 states from clues'],
  shapes: ['State outlines', '25 states by shape'],
  drives: ['Driving distance', '10 drives to guess'],
  roads: ['Interstates', 'Easy or hard'],
  ranks: ['Biggest to smallest', 'Easy or hard'],
  caps: ['State capitals', 'All 50 in a row'],
  flags: ['State flags', 'All 50 in a row'],
  schools: ['College mascots', 'Easy or hard'],
  teams: ['Pro teams', '25 from 8 leagues'],
  trivia: ['Trivia', '20 mixed questions'],
  list: ['List round', 'Name all you can'],
  all: ['All 50 states', 'Three minutes'],
  missed: ['Missed questions', '']
};
// On phones the cards sit in groups, one tap away: {key: [title, note, symbol, keys in CARDS]}. A card in no group joins the first.
const GROUPS = {
  mixed: ['Mixed', 'Quick, trivia, this or that', 'quick', ['quick', 'duels', 'trivia', 'list', 'missed']],
  states: ['States', 'Capitals, flags, outlines, map', 'shapes', ['find', 'mystery', 'shapes', 'caps', 'flags', 'all']],
  cities: ['Cities and roads', 'Cities, airports, driving distance', 'cities', ['cities', 'airports', 'drives', 'roads', 'ranks']],
  photos: ['Photos', 'Skylines, state photos', 'sights', ['skylines', 'sights']],
  teams: ['Teams', 'College mascots, pro teams', 'teams', ['schools', 'teams']]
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
    $('mode-missed').lastChild.textContent = left ? `${left} to retry` : 'None to retry'; $('mode-missed').disabled = !left;
    $('step').textContent = `Game ${today()}`;
    $('score').textContent = live ? `${live}-day streak` : '';
    const a = load('account', null); $('login').textContent = a && !a.out ? 'Account' : 'Sign in';
    $('login').hidden = !!window.FiftyFastApp && !window.FiftyFastApp.accounts;   // the iPhone app has no accounts yet
  }

  let pressed = '', wanted = false, account = null;
  const press = e => { const b = e.target.closest('button'); if (b?.id && b.id !== 'login' && b.id !== 'group-back') pressed = b.id; };
  // account.js loads last and says here what the Sign in button does. A press before that is kept for it.
  const login = f => { account = f; if (wanted) f(); };

  const root = document.documentElement, phone = matchMedia('(max-width:600px)');
  const groupOf = k => Object.keys(GROUPS).find(g => GROUPS[g][3].includes(k)) || Object.keys(GROUPS)[0];
  function open(g) {
    for (const k in CARDS) $('mode-' + k)?.classList.toggle('in', groupOf(k) === g);
    $('group-name').textContent = GROUPS[g][0]; root.dataset.group = g; scrollTo(0, 0); $('group-name').focus({preventScroll: true});
  }
  const close = () => { delete root.dataset.group; };
  // The tabs press the buttons that wider screens show, so a press before game.js is ready is kept in the same way.
  const TABS = {home: ['Play', 'quick', 'menu'], learn: ['Learn', 'learn', 'learn'], places: ['Places', 'places', 'places-open'], stats: ['Stats', 'stats', 'stats-open']};
  // game.js says which screen is up.
  function view(name) {
    if (name !== 'home') close();
    for (const b of $('tabs').children) b.dataset.tab === name ? b.setAttribute('aria-current', 'page') : b.removeAttribute('aria-current');
  }
  function drawPhone() {
    $('groups').innerHTML = Object.entries(GROUPS).map(([g, [title, note, sym]]) => `<button data-open="${g}">${symbol(sym)}${title}<small>${note}</small></button>`).join('');
    $('tabs').innerHTML = Object.entries(TABS).map(([k, [title, sym]]) => `<button data-tab="${k}">${symbol(sym)}${title}</button>`).join('');
    $('groups').addEventListener('click', e => { const b = e.target.closest('button'); if (b) open(b.dataset.open); });
    $('tabs').addEventListener('click', e => {
      const k = e.target.closest('button')?.dataset.tab; if (!k) return;
      if (k === 'home' && document.body.classList.contains('home')) { close(); pressed = ''; scrollTo(0, 0); } else $(TABS[k][2]).click();
    });
    $('group-back').addEventListener('click', () => { close(); scrollTo(0, 0); });
    phone.addEventListener('change', close);   // a phone turned on its side has room for every card
    view('home');
  }
  function draw() {
    $('map').insertAdjacentHTML('afterbegin', PATTERNS);
    $('land').innerHTML = STATES.map(s => `<path d="${s.d}" class="k${s.k}"/>`).join('');
    $('practice').innerHTML = Object.entries(CARDS).map(([k, card]) => button('mode-' + k, ...card)).join('');
    for (const [id, key] of [['learn', 'learn'], ['places-open', 'places'], ['stats-open', 'stats']]) $(id).insertAdjacentHTML('afterbegin', symbol(key));
    drawPhone(); player(load('missed-left', 0));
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
  return {today, button, player, draw, ready, login, view};
})();
