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
// On phones the cards sit in groups, one tap away: {key: [title, keys in CARDS]}. Each has a photo, photos/tile-<key>.webp. A card in no group joins the first.
// The photos are cut from public domain or CC0 pictures: Seven Mile Bridge, Devils Tower, Seattle and Mount Rainier (credited in pictures.js),
// and the University of Alabama stadium by Carol M. Highsmith, Library of Congress LCCN2011646779.
const GROUPS = {
  mixed: ['Mixed', ['quick', 'duels', 'trivia', 'list', 'missed']],
  states: ['States', ['find', 'mystery', 'shapes', 'caps', 'flags', 'all']],
  cities: ['Cities and roads', ['cities', 'airports', 'drives', 'roads', 'ranks']],
  photos: ['Identify', ['skylines', 'sights']],
  teams: ['Sports', ['schools', 'teams']]
};
const START = (() => {
  const $ = id => document.getElementById(id), EPOCH = Date.UTC(2026, 11, 27) / 864e5;   // daily game number 1
  const load = (k, or) => { try { return JSON.parse(localStorage.getItem('fifty-fast-' + k)) ?? or; } catch { return or; } };
  const today = () => { const d = new Date(); return Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) / 864e5 - EPOCH + 1; };
  const button = (id, title, note) => `<button id="${id}">${symbol(id.replace('mode-', ''))}${title}<small>${note}</small></button>`;

  const root = document.documentElement, phone = matchMedia('(max-width:600px)');
  // The button beside the light and dark switch: "Sign in", or a profile icon once signed in.
  const FACE = '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="9"/><circle class="f" cx="12" cy="9.8" r="3"/><path class="f" d="M5.6 18.3a7.2 7.2 0 0 1 12.8 0A9 9 0 0 1 5.6 18.3z"/></svg>';
  function who(on) {
    const b = $('login'); if (b.classList.contains('face') === on && b.hasAttribute('aria-label')) return;
    b.classList.toggle('face', on); b.setAttribute('aria-label', on ? 'Account' : 'Sign in'); b.title = on ? 'Account' : '';
    if (on) b.innerHTML = FACE; else b.textContent = 'Sign in';
  }
  // Everything on the start page that depends on the player. left: how many missed questions there are to retry.
  function player(left) {
    const d = load('daily', null), s = load('streak', {n: 0, last: 0}), live = s.last >= today() - 1 ? s.n : 0;
    // Phones have "Today's game" beside the button, so there it needs only the verb.
    const [full, short] = d?.day !== today() ? ['Play today’s game', 'Play'] : d.i >= d.set.length ? ['See today’s result', 'See result'] : ['Finish today’s game', 'Finish'];
    $('daily').textContent = phone.matches ? short : full; $('daily').setAttribute('aria-label', full);
    $('today-note').textContent = live ? `${live}-day streak` : '7 questions and a list';
    $('mode-missed').lastChild.textContent = left ? `${left} to retry` : 'None to retry'; $('mode-missed').disabled = !left;
    $('step').textContent = `Game ${today()}`;
    $('score').textContent = live ? `${live}-day streak` : '';
    const a = load('account', null); who(!!a && !a.out);
    $('login').hidden = !!window.FiftyFastApp && !window.FiftyFastApp.accounts;   // the iPhone app has no accounts yet
  }

  let pressed = '', wanted = false, account = null;
  const press = e => { const b = e.target.closest('button'); if (b?.id && b.id !== 'login' && b.id !== 'group-back') pressed = b.id; };
  // account.js loads last and says here what the Sign in button does. A press before that is kept for it.
  const login = f => { account = f; if (wanted) f(); };

  const groupOf = k => Object.keys(GROUPS).find(g => GROUPS[g][1].includes(k)) || Object.keys(GROUPS)[0];
  function open(g) {
    for (const k in CARDS) $('mode-' + k)?.classList.toggle('in', groupOf(k) === g);
    $('group-name').textContent = GROUPS[g][0]; root.dataset.group = g; scrollTo(0, 0); $('group-name').focus({preventScroll: true});
  }
  let from = '', last = 'home';   // the group that the round on screen was opened from, and the screen before this one
  const close = () => { delete root.dataset.group; };
  // The tabs press the buttons that wider screens show, so a press before game.js is ready is kept in the same way.
  const TABS = {home: ['Play', 'quick', 'menu'], learn: ['Learn', 'learn', 'learn'], places: ['Places', 'places', 'places-open'], stats: ['Stats', 'stats', 'stats-open']};
  // game.js says which screen is up.
  function view(name) {
    if (name !== 'home') { if (last === 'home' || !['ask', 'end'].includes(name)) from = root.dataset.group || ''; close(); }
    last = name;
    for (const b of $('tabs').children) b.dataset.tab === name ? b.setAttribute('aria-current', 'page') : b.removeAttribute('aria-current');
  }
  // Going back from a round, or from its result, returns to its group.
  const reopen = () => { if (from && phone.matches) open(from); };
  function drawPhone() {
    $('groups').innerHTML = Object.entries(GROUPS).map(([g, [title]]) => `<button data-open="${g}"><img alt="" decoding="sync" fetchpriority="high"><span>${title}<small>${Object.keys(CARDS).filter(k => groupOf(k) === g).length} rounds</small></span></button>`).join('');
    const photos = () => { if (phone.matches) for (const b of $('groups').children) b.firstChild.src ||= `photos/tile-${b.dataset.open}.webp?color=2`; };   // wider screens don't need them
    photos();
    $('tabs').innerHTML = Object.entries(TABS).map(([k, [title, sym]]) => `<button data-tab="${k}">${symbol(sym)}${title}</button>`).join('');
    $('groups').addEventListener('click', e => { const b = e.target.closest('button'); if (b) open(b.dataset.open); });
    $('tabs').addEventListener('click', e => {
      const k = e.target.closest('button')?.dataset.tab; if (!k) return;
      if (k === 'home' && document.body.classList.contains('home')) { close(); pressed = ''; scrollTo(0, 0); } else $(TABS[k][2]).click();
    });
    $('group-back').addEventListener('click', () => { close(); scrollTo(0, 0); });
    phone.addEventListener('change', () => { close(); photos(); if (document.body.classList.contains('home')) player(load('missed-left', 0)); });   // a phone turned on its side has room for every card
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
  return {today, button, player, draw, ready, login, who, view, reopen};
})();
