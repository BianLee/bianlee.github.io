// This or That: two places, pick one, then see both figures.
//
// Every question comes from the .txt files, so a newer figure needs a change only there (and to `source` below if the year moved).
// To add a topic, add a file or a column and an entry to the list in topics().
const Versus = (() => {
  const PARTNERS = 3;   // how many others each place meets in one level of one topic. Keeps the list short enough to look through
  const MORE = 5;       // how many more each place meets in topics marked `more`, which have few places and only one way to ask
  const LONG = 20;      // questions in a round
  // Cities added to the files since the round came out. They pick partners after all the others have, so the pairs already in
  // friends' links and players' missed questions stay. Add new ones here as well, as another list at the end
  // of their file's.
  const ADDED = {populations: [['Manchester, NH', 'Wilmington, DE', 'Portland, ME', 'Cheyenne, WY', 'Charleston, WV', 'Burlington, VT']], weather: [['Wilmington, DE']]};
  // The places easy rounds stay with: cities nearly everyone has heard of, and the counties around them.
  const FAMED = new Set(`New York, NY; Los Angeles, CA; Chicago, IL; Houston, TX; Phoenix, AZ; Philadelphia, PA; San Antonio, TX; San Diego, CA; Dallas, TX; Austin, TX; San Francisco, CA; Seattle, WA; Denver, CO; Nashville, TN;
Washington, DC; Las Vegas, NV; Boston, MA; Detroit, MI; Portland, OR; Memphis, TN; Baltimore, MD; Atlanta, GA; Miami, FL; Minneapolis, MN; New Orleans, LA; Cleveland, OH; Honolulu, HI; Orlando, FL; Pittsburgh, PA; St. Louis, MO;
Salt Lake City, UT; Tampa, FL; Charlotte, NC; Kansas City, MO; Milwaukee, WI; Indianapolis, IN; Cincinnati, OH; Columbus, OH; Buffalo, NY; Sacramento, CA; Anchorage, AK; Oklahoma City, OK; Louisville, KY; Jacksonville, FL;
Albuquerque, NM; Charleston, SC; Fort Worth, TX; Manhattan, NY; Brooklyn, NY; Queens, NY; The Bronx, NY; Staten Island, NY; Key West, FL; Daytona Beach, FL; Fort Lauderdale, FL; Santa Barbara, CA; Santa Fe, NM; Boulder, CO;
San Jose, CA; Myrtle Beach, SC; Savannah, GA; Orange, CA; Birmingham, AL`.split(/;\s+/));
  // Cook County, IL (Chicago) goes by Chicago, IL.
  const famed = p => { const [, name, st, city] = p.name.match(/^(.+?)(?: County| Parish| city)?, (\w\w) ?(?:\((.+)\))?$/) || []; return !st || FAMED.has(`${name}, ${st}`) || FAMED.has(`${city}, ${st}`); };
  const n = x => x.toLocaleString('en-US'), one = x => x.toFixed(1), inches = x => x < 1 ? (x ? 'Under 1 inch' : 'None') : Math.round(x) === 1 ? '1 inch' : `${Math.round(x)} inches`;

  // Rows of a file as {name, st, well, v: [figures]}. A figure of ? becomes NaN and is never asked about.
  const rows = (list, file) => list.map(([group, row]) => {
    const [name, ...v] = row.split(' | ');
    return {name, st: name.match(/, (\w\w)\b/)?.[1], well: group === 'well', batch: (ADDED[file] || []).findIndex(l => l.includes(name)) + 1, v: v.map(x => x === '?' ? NaN : +x)};
  });

  // An ask is one way of putting a topic: the question, the figure that decides it (the bigger one wins), how to show it, and how far
  // apart two places must be to count as easy or hard. `gap` measures that, as a plain difference unless told otherwise.
  function topics({populations, states, counties, weather, capitols}) {
    const known = populations.filter(p => p.well), ratio = (a, b) => a / b;
    const census = 'Census Bureau estimate, July 2025', census26 = 'Census Bureau estimate, July 2026', noaa = 'NOAA averages, 1991 to 2020';
    // The same places and gaps are asked about in both directions, so neither party is the answer more often.
    const vote = (what, places, source, digits) => {
      const show = p => `Harris ${p.v[0].toFixed(digits)}%, Trump ${p.v[1].toFixed(digits)}%`;
      const ask = (party, side) => ({q: `Which ${what} voted more ${party} for president in 2024`, source, show, easy: [places, 15], hard: [places, 3, 12],
        by: p => side * (p.v[0] - p.v[1]), not: (a, b) => (a.v[0] - b.v[0]) * (a.v[1] - b.v[1]) >= 0});
      return [ask('Democratic', 1), ask('Republican', -1)];
    };
    const wet = (q, i, show, easy, hard) => ({q, source: noaa, by: p => p.v[i], show: p => show(p.v[i]), easy: [weather, easy], hard: [weather, ...hard]});
    const priced = p => { const d = p.v[2] - 100; return `Prices ${one(Math.abs(d))}% ${d < 0 ? 'below' : 'above'} average`; };
    const crowd = p => p.v[6] / p.v[5];
    const grown = p => (p.v[0] / p.v[1] - 1) * 100;
    const gained = p => p.v[0] - p.v[1];
    const degrees = (x, way) => `${Math.abs(x).toFixed(1)}° ${way}`;
    return {
      people: {name: 'City population', run: 'city', asks: [
        {q: 'Which city has more people', source: census, by: p => p.v[0], show: p => `${n(p.v[0])} people`, gap: ratio, easy: [known, 1.5, 6], hard: [populations, 1.05, 1.35]},
        {q: 'Which city has fewer people', source: census, by: p => -p.v[0], show: p => `${n(p.v[0])} people`, gap: (a, b) => b / a, easy: [known, 1.5, 6], hard: [populations, 1.05, 1.35]}]},
      states: {name: '2024 vote by state', run: 'question', asks: vote('state', states, 'Final 2024 results by state', 1)},
      counties: {name: '2024 vote by county', run: 'question', asks: vote('place', counties, '2024 results by county', 0)},
      place: {name: 'Farther north or west', run: 'question', asks: [
        {q: 'Which city is farther north', source: 'Degrees north of the equator', by: p => p.v[2], show: p => degrees(p.v[2], 'north'), easy: [known, 4], hard: [known, .8, 3]},
        {q: 'Which city is farther west', source: 'Degrees west of London', by: p => -p.v[3], show: p => degrees(p.v[3], 'west'), easy: [known, 6], hard: [known, 1, 5]},
        {q: 'Which city is farther south', source: 'Degrees north of the equator', by: p => -p.v[2], show: p => degrees(p.v[2], 'north'), easy: [known, 4], hard: [known, .8, 3]},
        {q: 'Which city is farther east', source: 'Degrees west of London', by: p => p.v[3], show: p => degrees(p.v[3], 'west'), easy: [known, 6], hard: [known, 1, 5]}]},
      prices: {name: 'Cost of living', run: 'question', asks: [
        {q: 'Which state is more expensive to live in', source: 'Bureau of Economic Analysis, 2025', by: p => p.v[2], easy: [states, 8], hard: [states, 1.5, 6], more: 1, show: priced},
        {q: 'Which state is cheaper to live in', source: 'Bureau of Economic Analysis, 2025', by: p => -p.v[2], easy: [states, 8], hard: [states, 1.5, 6], more: 1, show: priced}]},
      income: {name: 'Household income', run: 'question', asks: [
        {q: 'Which state has the higher typical household income', source: 'Census Bureau, median for 2025', by: p => p.v[3], show: p => `$${n(p.v[3])} a year`, easy: [states, 15000], hard: [states, 2500, 9000], more: 1}]},
      land: {name: 'State size and age', run: 'question', asks: [
        {q: 'Which state is bigger', source: 'Census Bureau, counting water', by: p => p.v[4], show: p => `${n(p.v[4])} square miles`, gap: ratio, easy: [states, 1.8, 8], hard: [states, 1.06, 1.4],
          not: (a, b) => a.v[5] < b.v[5]},   // bigger only because of its water, like Michigan
        {q: 'Which state has more people per square mile', source: 'People per square mile of land, July 2026', by: crowd, show: p => `${crowd(p) < 10 ? one(crowd(p)) : n(Math.round(crowd(p)))} people per square mile`, gap: ratio, easy: [states, 2.5, 20], hard: [states, 1.15, 1.7]},
        {q: 'Which state’s highest point is higher', source: 'Feet above sea level', by: p => p.v[7], show: p => `${n(p.v[7])} feet`, gap: ratio, easy: [states, 2.5], hard: [states, 1.1, 1.8]},
        {q: 'Which state joined the US first', source: 'The year it became a state', by: p => -p.v[8], show: p => `Joined in ${p.v[8]}`, easy: [states, 50], hard: [states, 5, 25]},
        {q: 'Which state has more national parks', source: 'National Park Service, 2026', by: p => p.name === 'Georgia' ? 0 : p.v[9], show: p => p.v[9] === 1 ? '1 national park' : `${p.v[9] || 'No'} national parks`, easy: [states, 2], hard: [states, 1, 1],
          off: (a, b) => a.v[9] === b.v[9]},   // Georgia got its first park at the end of 2026. Pairs are still made as before, so that the daily games stay the same, and those it now ties in are left out
        {q: 'Which state has more people', source: census26, by: p => p.v[6], show: p => `${n(p.v[6])} people`, gap: ratio, easy: [states, 1.6, 12], hard: [states, 1.05, 1.35]}]},
      weather: {name: 'Snow, heat and rain', run: 'question', asks: [
        wet('Which city gets more snow in a typical year', 0, x => `${inches(x)}${x ? ' of snow' : ''}`, 25, [6, 20]),
        wet('Which city has hotter summer days', 1, x => `${Math.round(x)}°F average summer high`, 10, [2.5, 7]),
        wet('Which city gets more rain and snow in a typical year', 2, x => `${inches(x)}, with snow melted`, 18, [4, 12])]},
      growth: {name: 'Growth since 2020', run: 'question', asks: [
        {q: 'Which city has grown faster since 2020', source: 'Census Bureau, April 2020 to July 2025', by: grown, show: p => `${grown(p) < 0 ? 'Down' : 'Up'} ${one(Math.abs(grown(p)))}%`, easy: [known, 7], hard: [populations, 2, 5]},
        {q: 'Which city gained more people since 2020', source: 'Census Bureau, April 2020 to July 2025', by: gained, show: p => `${gained(p) < 0 ? 'Lost' : 'Gained'} ${n(Math.abs(gained(p)))} people`, easy: [known, 30000], hard: [populations, 5000, 15000]}]},
      // The figures are in learn.js.
      capitols: {name: 'Capitol buildings', run: 'question', asks: [
        {q: 'Which state has the taller capitol', source: 'Feet to the top of the building', by: p => p.v[0], show: p => `${n(p.v[0])} feet`, gap: ratio, easy: [capitols, 1.6], hard: [capitols, 1.12, 1.5], more: 1},
        {q: 'Which state has the older capitol', source: 'The year the building was finished', by: p => -p.v[1], show: p => `Finished in ${p.v[1]}`, easy: [capitols, 45], hard: [capitols, 10, 35], more: 1}]}
    };
  }

  // Every pair one ask gives at one level. The same files always give the same pairs, so a friend's link and the stats can find them again.
  function pairs(ask, level, rand, shuffle) {
    const [places, least, widest = Infinity] = ask[level], gap = ask.gap || ((a, b) => a - b), seen = new Set(), out = [];
    const meet = (group, others, most) => { for (const a of group) {
      let met = 0;
      for (const b of shuffle(others, rand)) {
        if (met === most) break;
        const [win, lose] = ask.by(a) > ask.by(b) ? [a, b] : [b, a], g = gap(ask.by(win), ask.by(lose));
        if (a === b || !(g >= least && g <= widest)) continue;
        const key = `${win.name}|${lose.name}`;
        if (seen.has(key) || ask.not?.(win, lose)) continue;
        seen.add(key); met++; out.push([win, lose]);
      }
    } };
    for (let i = 0; places.some(p => p.batch >= i); i++) meet(places.filter(p => p.batch === i), places.filter(p => p.batch <= i), PARTNERS);
    if (ask.more) meet(places, places, MORE);   // last, so the pairs above stay as they were
    return ask.off ? out.filter(two => !ask.off(...two)) : out;
  }

  // Gives {parts: functions that each make one topic's questions, for making them bit by bit, all: every question, of: question's text -> what its screen shows, rounds: {topic: {name, run, easy(), hard()}}}.
  // There are thousands of questions, so they are made the first time any of them is needed, not while the game opens.
  // code(p) is the state's two letters for a place, to mark it on the map.
  function build(files, {seeded, shuffle, fresh, code}) {
    if (!Object.values(files).some(list => list.length)) return {parts: [], all: [], of: new Map(), rounds: {}};
    const list = Object.entries(topics(Object.fromEntries(Object.entries(files).map(([k, list]) => [k, rows(list, k)])))), rounds = {};
    const known = new Set(list.flatMap(([, t]) => t.asks.map(ask => ask.q)));   // tells at once that a question is from another round
    const of = new Map(), all = [], levels = {}, left = [...list];
    const makeOne = () => {   // the questions of the next topic
      const [id, t] = left.shift();
      levels[id] = {};
      const question = ask => ([win, lose]) => {
        // Listed in either order, by a coin toss that always lands the same way for the same pair.
        const two = seeded(ask.q + win.name + lose.name, 1)() < .5 ? [win, lose] : [lose, win];
        const c = {q: `${ask.q}: ${two[0].name} or ${two[1].name}?`, a: win.name, st: [code(win)], pick: 1};
        of.set(c.q, {ask: `${ask.q}?`, source: ask.source, names: two.map(p => p.name), get two() { return two.map(p => [p.name, ask.show(p)]); }});
        return c;
      };
      for (const level of ['easy', 'hard']) levels[id][level] = t.asks.map(ask => pairs(ask, level, seeded(ask.q + level, 1), shuffle).map(question(ask)));
      all.push(...levels[id].easy.flat(), ...levels[id].hard.flat());
      // Easy rounds ask only about famous places, with more pairs of those. The other easy pairs stay in `all`, for friends' links and saved answers.
      levels[id].easy = t.asks.map((ask, i) => {
        const [places, ...gap] = ask.easy, best = places.filter(famed); if (best.length === places.length) return levels[id].easy[i];
        const old = levels[id].easy[i].filter(c => of.get(c.q).names.every(name => famed({name}))), had = new Set(old.map(c => c.q));
        const extra = pairs({...ask, easy: [best.map(p => ({...p, batch: 0})), ...gap], more: 0}, 'easy', seeded(ask.q + 'famed', 1), shuffle).map(question(ask)).filter(c => !had.has(c.q));
        all.push(...extra.filter(c => !levels[id].hard[i].some(x => x.q === c.q)));
        return [...old, ...extra];
      });
    };
    const made = {all, of, levels}, get = () => { while (left.length) makeOne(); return made; };
    for (const [id, t] of list) {
      const round = level => () => { const {levels, of} = get(); return deal(levels[id][level], of, shuffle, fresh); };
      rounds[id] = {name: t.name, run: t.run, easy: round('easy'), hard: round('hard')};
    }
    const mixed = level => () => shuffle(Object.values(rounds).filter(r => r !== rounds.mix).flatMap(r => r[level]().slice(0, 3)), Math.random).slice(0, LONG);
    rounds.mix = {name: 'A bit of everything', run: 'question', easy: mixed('easy'), hard: mixed('hard')};
    const find = q => known.has(q.split(': ')[0]) ? get().of.get(q) : undefined;
    return {parts: list.map(() => () => { if (left.length) makeOne(); }), get all() { return get().all; }, of: {get: find, has: q => !!find(q)}, rounds};
  }

  // A round: as many from each way of asking, with no place coming up more than it has to. It looks through only the first ones in
  // each list, which the player has not had or had longest ago; otherwise a place's old question would win over another's new one.
  function deal(asks, of, shuffle, fresh) {
    const used = {}, out = [], left = asks.map(list => fresh(list)), both = c => of.get(c.q).names, times = c => Math.max(...both(c).map(name => used[name] || 0)), ahead = 2 * Math.ceil(LONG / asks.length);
    for (let i = 0; out.length < LONG && left.some(l => l.length); i++) {
      const list = left[i % left.length]; if (!list.length) continue;
      const c = list.slice(0, ahead).reduce((best, c) => times(c) < times(best) ? c : best);
      list.splice(list.indexOf(c), 1); out.push(c);
      for (const name of both(c)) used[name] = (used[name] || 0) + 1;
    }
    return shuffle(out, Math.random);
  }
  return {build};
})();
