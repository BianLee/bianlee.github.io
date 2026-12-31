/* Draws the start page as the page is read, so it appears complete instead of in pieces. game.js needs all the question files, so it
   takes over later: until then START remembers the last button pressed, and START.ready() presses it. Loaded in the head, after map.js and symbols.js. */
// The Practice cards: {key in MODES: [title, note]}. A new one needs a card here, a place in GROUPS and a symbol in symbols.js.
const CARDS = {
  find: ['Find it on the map', 'Tap each state'],
  caps: ['State capitals', 'Type each capital'],
  mystery: ['Mystery state', 'Guess it from clues'],
  list: ['Lists', 'Name all you can'],
  all: ['All 50 states', 'Type every one'],
  flags: ['State flags', 'Whose flag is it?'],
  shapes: ['State outlines', 'Name it by its shape'],
  skylines: ['Skylines', 'Which city is it?'],
  sights: ['State photos', 'Which state is it?'],
  parks: ['National parks', 'Which state is it in?'],
  cities: ['Cities', 'Which state is it in?'],
  pins: ['Pin the city', 'Tap where it is'],
  near: ['Closest city', 'Which is nearest?'],
  ranks: ['Biggest to smallest', 'Put cities in order'],
  airports: ['Airports', 'Match codes to cities'],
  area: ['Area codes', 'Which city has it?'],
  drives: ['Driving distance', 'Guess the miles'],
  roads: ['Interstates', 'Which one gets you there?'],
  // This or that: the topics in versus.js, each easy or hard.
  'vs-mix': ['A bit of everything', 'All nine topics'],
  'vs-people': ['City population', 'Which is bigger'],
  'vs-growth': ['Growth since 2020', 'Which grew faster'],
  'vs-prices': ['Cost of living', 'Which costs more'],
  'vs-income': ['Household income', 'Which earns more'],
  'vs-weather': ['Snow, heat and rain', 'Which gets more'],
  'vs-place': ['Farther north or west', 'Which is farther'],
  'vs-land': ['State size and age', 'Bigger or older'],
  'vs-states': ['2024 vote by state', 'More red or more blue'],
  'vs-counties': ['2024 vote by county', 'More red or more blue'],
  schools: ['College mascots', 'Match them to schools'],
  teams: ['Pro teams', 'Match them to cities'],
  quick: ['Quick questions', '10 on anything'],
  trivia: ['Trivia', 'Places, food, TV, history'],
  missed: ['Missed questions', '']
};
// The cards sit in groups, by what they are about: {key: [title, note, keys in CARDS]}. Each has a photo, photos/tile-<key>, .avif and .webp.
// Phones show the photos, with a group's cards one tap away; wider screens show every card under its group's photo. The photos are cut from public domain or CC0 pictures:
// Devils Tower, Seattle, Mount Rainier, Mauna Loa, bison in Yellowstone and Bierstadt's Oregon Trail (credited in pictures.js),
// and the University of Alabama stadium by Carol M. Highsmith, Library of Congress LCCN2011646779.
const GROUPS = {
  states: ['States', 'Map, capitals, lists', ['find', 'all', 'caps', 'mystery', 'list']],
  photos: ['Identify', 'Flags, shapes, skylines, parks', ['flags', 'shapes', 'skylines', 'sights', 'parks']],
  cities: ['Cities and roads', 'Airports, drives, interstates', ['cities', 'pins', 'near', 'ranks', 'airports', 'area', 'drives', 'roads']],
  duels: ['This or that', 'Bigger or hotter?', Object.keys(CARDS).filter(k => k.startsWith('vs-'))],
  teams: ['Sports', 'Mascots and team names', ['schools', 'teams']],
  trivia: ['Trivia', 'Questions on anything', ['quick', 'trivia', 'missed']]
};
const START = (() => {
  const $ = id => document.getElementById(id), EPOCH = Date.UTC(2026, 11, 27) / 864e5;   // daily game number 1
  const load = (k, or) => { try { return JSON.parse(localStorage.getItem('fifty-fast-' + k)) ?? or; } catch { return or; } };
  const today = () => { const d = new Date(); return Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) / 864e5 - EPOCH + 1; };
  const button = (id, title, note) => `<button id="${id}">${symbol(id.replace('mode-', ''))}${title}<small>${note}</small></button>`;

  const root = document.documentElement, phone = matchMedia('(max-width:600px)');
  // The button beside the light and dark switch: "Sign in", or a profile icon once signed in.
  const FACE = '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="9"/><circle cx="12" cy="9.8" r="3"/><path d="M6.2 18.7a6.8 6.8 0 0 1 11.6 0"/></svg>';
  function who(on) {
    const b = $('login'); if (b.classList.contains('face') === on && b.hasAttribute('aria-label')) return;
    b.classList.toggle('face', on); b.setAttribute('aria-label', on ? 'Account' : 'Sign in'); b.title = on ? 'Account' : '';
    if (on) b.innerHTML = FACE; else b.textContent = 'Sign in';
  }
  // Everything on the start page that depends on the player. left: how many missed questions there are to retry.
  function player(left) {
    const d = load('daily', null), s = load('streak', {n: 0, last: 0}), live = s.last >= today() - 1 ? s.n : 0;
    // "Today's game" is written beside the button, so it needs only the verb. Screen readers get both.
    const [full, short] = d?.day !== today() ? ['Play today’s game', 'Play'] : d.i >= d.set.length ? ['See today’s result', 'See result'] : ['Finish today’s game', 'Finish'];
    $('daily').textContent = short; $('daily').setAttribute('aria-label', full);
    $('today-note').textContent = [live ? `${live}-day streak` : '', short === 'See result' ? `${live ? 'n' : 'N'}ext one tomorrow` : live ? '' : '7 questions and a list'].filter(Boolean).join(', ');
    $('mode-missed').lastChild.textContent = left ? `${left} to retry` : 'None to retry'; $('mode-missed').disabled = !left;
    $('step').textContent = `Game ${today()}`;
    $('score').textContent = live ? `${live}-day streak` : '';
    const a = load('account', null); who(!!a && !a.out);
    $('login').hidden = !!window.FiftyFastApp && !window.FiftyFastApp.accounts;   // a copy of the app without accounts
    welcome.draw();
  }

  let pressed = '', wanted = false, account = null;
  const press = e => { const b = e.target.closest('button'); if (b?.id && b.id !== 'login' && b.id !== 'group-back') pressed = b.id; };
  // account.js loads last and says here what the Sign in button does. A press before that is kept for it.
  const login = f => { account = f; if (wanted) f(); };

  function open(g) {
    for (const e of $('practice').children) e.classList.toggle('in', e.dataset.in === g);
    $('group-name').textContent = GROUPS[g][0]; root.dataset.group = g; scrollTo(0, 0); $('group-name').focus({preventScroll: true});
  }
  let at = 0;   // how far down the start page the open group was
  let from = '', last = 'home';   // the group that the round on screen was opened from, and the screen before this one
  const close = () => { delete root.dataset.group; };
  // The tabs press buttons that are always hidden, so a press before game.js is ready is kept in the same way.
  const TABS = {home: ['Play', 'quick', 'menu'], learn: ['Learn', 'learn', 'learn'], places: ['Places', 'places', 'places-open'], stats: ['Stats', 'stats', 'stats-open']};
  // game.js says which screen is up.
  function view(name) {
    // An answer's Learn card, opened from a result, leads back to that result, so the group is remembered meanwhile.
    const same = ['ask', 'end'].includes(last) && ['ask', 'end', 'learn'].includes(name) || last === 'learn' && ['learn', 'end'].includes(name);
    if (name !== 'home') { welcome.left(); if (!same) from = root.dataset.group || ''; close(); }
    last = name;
    for (const b of $('tabs').querySelectorAll('button')) b.dataset.tab === name ? b.setAttribute('aria-current', 'page') : b.removeAttribute('aria-current');
  }
  // Going back from a round, or from its result, returns to its group, or on wider screens to the same place on the page.
  let y = 0; addEventListener('click', () => { if (document.body.classList.contains('home')) y = scrollY; }, true);
  const reopen = () => { if (!phone.matches) scrollTo(0, y); else if (from) open(from); };
  const cover = ([title, note]) => `<img alt="" decoding="sync"><span>${title}<small>${note}</small></span>`;
  // The game's files come before the photos: on a slow phone the page shows in half the time that way, and answers taps sooner. Then
  // the photos on the screen, and after those the ones further down. From the second visit on they are saved (sw.js) and show at once.
  let shown;
  const cards = () => [...$(phone.matches ? 'groups' : 'practice').children].filter(e => !e.querySelector('img').src), near = e => e.getBoundingClientRect().top < innerHeight;
  const photo = e => { const img = e.querySelector('img'); img.src = `photos/tile-${e.dataset.open || e.dataset.in}.${PHOTO_TYPE}`; return img.decode().catch(() => {}); };
  const photos = () => { shown = Promise.all(cards().filter(near).map(photo)); shown.then(() => cards().forEach(photo)); };
  function drawGroups() {
    $('groups').innerHTML = Object.entries(GROUPS).map(([g, group]) => `<button data-open="${g}">${cover(group)}</button>`).join('');
    $('practice').innerHTML = Object.entries(GROUPS).map(([g, group]) => `<section data-in="${g}"><h3 aria-level="2">${cover(group)}</h3><div>${group[2].map(k => button('mode-' + k, ...CARDS[k])).join('')}</div></section>`).join('');
    if (navigator.serviceWorker?.controller) photos();
    $('tabs').innerHTML = '<b>KnowMy50</b>' + Object.entries(TABS).map(([k, [title, sym]]) => `<button data-tab="${k}">${symbol(sym)}${title}</button>`).join('');
    $('groups').addEventListener('click', e => { const b = e.target.closest('button'); if (b) { at = scrollY; open(b.dataset.open); } });
    $('tabs').addEventListener('click', e => {
      const k = e.target.closest('button')?.dataset.tab || (e.target.closest('b') && 'home'); if (!k) return;
      if (k === 'home' && document.body.classList.contains('home')) { close(); pressed = ''; scrollTo(0, 0); } else $(TABS[k][2]).click();
    });
    $('group-back').addEventListener('click', () => { close(); scrollTo(0, at); });
    phone.addEventListener('change', () => { close(); photos(); if (document.body.classList.contains('home')) player(load('missed-left', 0)); });   // a phone turned on its side has room for every card
    view('home');
  }
  function draw() {
    $('map').insertAdjacentHTML('afterbegin', PATTERNS);
    $('land').innerHTML = STATES.map(s => `<path d="${s.d}" class="k${s.k}" data-st="${s.id}"/>`).join('');
    drawGroups(); player(load('missed-left', 0));
    if (location.hash.startsWith('#vs=')) {   // a challenge link: its text needs the questions, so only the map shows until then
      document.body.className = 'dare'; $('home').hidden = $('modes').hidden = true;
      $('dare').hidden = false; $('dare').style.visibility = 'hidden';
      $('step').textContent = 'Challenge'; $('score').textContent = '';
    }
    // A link such as #play=schools, from the pages in ../knowmy50/, opens that mode, or #play=daily today's game. game.js's home() takes it out of the address.
    const asked = location.hash.match(/^#play=([\w-]+)$/)?.[1];
    if (asked === 'daily' || CARDS[asked]) pressed = asked === 'daily' ? asked : 'mode-' + asked;
    addEventListener('click', press);
    $('login').addEventListener('click', () => account ? account() : wanted = true);
  }
  function ready() {
    photos();
    removeEventListener('click', press); $('dare').style.visibility = '';
    if (pressed) $(pressed)?.click();
  }
  // The red x at the top right of every box that opens over the page. It goes last, so the box's own first button gets the focus.
  function closer(box, id = '') {
    const x = document.createElement('button');
    x.type = 'button'; x.className = 'x'; x.id = id; x.setAttribute('aria-label', 'Close');
    x.innerHTML = '<svg viewBox="0 0 20 20" aria-hidden="true"><path d="M3 3 17 17M17 3 3 17"/></svg>';
    x.addEventListener('click', () => box.close()); box.append(x);
    // A browser would mark the first button with a black line as the box opens. The box itself takes the focus instead, and Tab goes on to the buttons.
    box.tabIndex = -1;
    box.showModal = () => { HTMLDialogElement.prototype.showModal.call(box); if (!document.activeElement.matches('input')) box.focus(); };
    return x;
  }
  return {today, player, draw, ready, shown: () => shown, login, who, view, reopen, closer};
})();
