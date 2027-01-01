// Puts progress from two devices together. account.js uses it; nothing here touches the screen, storage or network.
//
// merge(cloud, here, base) starts from what is in the account and adds what changed on this device since `base`,
// the progress both had when they last matched. Counts add up, so 5 answers here and 3 on a phone make 8.
// Everything else keeps the better or newer of the two. The shapes are described in stats.js, places.js and game.js.
const Progress = (() => {
const KEYS = ['stats', 'streak', 'best', 'learn', 'daily', 'places', 'parks', 'times', 'hidden', 'profile'];
const each = (a = {}, b = {}, f) => Object.fromEntries([...new Set([...Object.keys(a), ...Object.keys(b)])].map(k => [k, f(k)]));
const tidy = n => Math.round(n * 100) / 100;
const added = (cloud = 0, here = 0, base = 0) => tidy(cloud + Math.max(0, here - base));
const least = (a, b) => a && b ? Math.min(a, b) : a || b || 0;   // 0 means there is no time yet
const most = (a, b) => each(a, b, k => Math.max(a?.[k] ?? 0, b?.[k] ?? 0));

const question = (c = [], h = [], b = []) => {
  const [ct = 0, ht = 0] = [c[4], h[4]];
  return [added(c[0], h[0], b[0]), added(c[1], h[1], b[1]), added(c[2], h[2], b[2]), least(c[3], h[3]), Math.max(ct, ht),
    ct === ht ? Math.max(c[5] || 0, h[5] || 0) : (ct > ht ? c : h)[5]];   // still missed or not: the newest answer decides
};
const list = (c = [], h = [], b = []) => [added(c[0], h[0], b[0]), added(c[1], h[1], b[1]), added(c[2], h[2], b[2]), least(c[3], h[3]), Math.max(c[4] || 0, h[4] || 0)];

// A streak is worked out again from every day played on either device, so days split between a phone and a laptop still count.
function streaks(a, b, days) {
  const played = new Set(Object.keys(days).map(Number));
  for (const s of [a, b]) if (s?.n) for (let i = 0; i < s.n; i++) played.add(s.last - i);
  let run = 0, before = NaN, long = 0;
  for (const d of [...played].sort((x, y) => x - y)) { run = d === before + 1 ? run + 1 : 1; before = d; long = Math.max(long, run); }
  return {now: played.size ? {n: run, last: before} : undefined, long};
}

// The saved daily game: the newest day, then the finished one, then the better score or the one further along.
function daily(c, h) {
  if (!c || !h) return c || h;
  const points = d => d.done.reduce((n, r) => n + r.pts, 0), over = d => d.i >= d.set.length;
  const rank = d => [d.day, over(d) ? 1 : 0, over(d) ? points(d) : d.i, over(d) ? 0 : (d.got || []).length];
  const [x, y] = [rank(c), rank(h)], i = x.findIndex((v, n) => v !== y[n]);
  return i >= 0 && y[i] > x[i] ? h : c;
}

// Where Learn was left: the device that moved wins. If both did, the one further along.
const place = (c, h, b) => h === undefined || h === b ? c ?? h : c === undefined || c === b ? h : Math.max(c, h);

// Places the player has been: the later change to each one wins, and taking one back is a change too.
const visit = (c, h) => !c || !h ? c || h : c[1] === h[1] ? [Math.max(c[0], h[0]), c[1]] : c[1] > h[1] ? c : h;
const visits = (c = {}, h = {}) => ({v: 1, ...Object.fromEntries(['states', 'cities', 'airports'].map(kind => [kind, each(c[kind], h[kind], id => visit(c[kind]?.[id], h[kind]?.[id]))]))});

// What the player put on their profile (profile.js): each part is [value, changed], and the later change wins.
const newest = (c, h) => !c || !h ? c || h : c[1] >= h[1] ? c : h;

function merge(cloud, here, base) {
  const [c, h, b] = [cloud, here, base].map(p => p || {}), [cs, hs, bs] = [c, h, b].map(p => p.stats || {});
  const days = most(cs.days, hs.days), {now, long} = streaks(c.streak, h.streak, days);
  const out = Object.fromEntries(Object.entries(c).filter(([k]) => !KEYS.includes(k)));   // saved by a newer copy of the game: kept as it is
  if (c.stats || h.stats) out.stats = {...cs, v: 1,
    q: each(cs.q, hs.q, k => question(cs.q?.[k], hs.q?.[k], bs.q?.[k])),
    lists: each(cs.lists, hs.lists, k => list(cs.lists?.[k], hs.lists?.[k], bs.lists?.[k])),
    days, long: Math.max(cs.long || 0, hs.long || 0, long)};
  if (now) out.streak = now;
  if (c.best || h.best) out.best = most(c.best, h.best);
  if (c.times || h.times) out.times = each(c.times, h.times, k => least(c.times?.[k], h.times?.[k]));
  if (c.learn || h.learn) out.learn = each(c.learn, h.learn, k => place(c.learn?.[k], h.learn?.[k], b.learn?.[k]));
  if (c.places || h.places) out.places = visits(c.places, h.places);
  if (c.parks || h.parks) out.parks = each(c.parks, h.parks, id => visit(c.parks?.[id], h.parks?.[id]));
  if (c.hidden || h.hidden) out.hidden = each(c.hidden, h.hidden, tag => visit(c.hidden?.[tag], h.hidden?.[tag]));   // players hidden on the leaderboard
  if (c.profile || h.profile) out.profile = each(c.profile, h.profile, k => newest(c.profile?.[k], h.profile?.[k]));
  const d = daily(c.daily, h.daily); if (d) out.daily = d;
  return out;
}

// Two copies hold the same progress, whatever order their entries are in: the account gives them back in an order of its own.
function same(a, b) {
  if (a === b) return true;
  if (!a || !b || typeof a !== 'object' || typeof b !== 'object' || Array.isArray(a) !== Array.isArray(b)) return false;
  const filled = o => Object.keys(o).filter(k => o[k] !== undefined), keys = filled(a);   // saving leaves out what is undefined
  return keys.length === filled(b).length && keys.every(k => same(a[k], b[k]));
}
return {KEYS, merge, same};
})();
