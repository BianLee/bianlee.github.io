// Poker rules, starting-hand charts, bot behaviour and the coach's maths. No page code in here.
// A card is 0..51: rank = c >> 2 (0 = two ... 12 = ace), suit = c & 3 (spades, hearts, diamonds, clubs).
const RANKS = '23456789TJQKA', SUITS = ['spades', 'hearts', 'diamonds', 'clubs'];
const ONE = ['two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten', 'jack', 'queen', 'king', 'ace'];
const MANY = ONE.map(w => w === 'six' ? 'sixes' : w + 's');
const CATS = ['High card', 'One pair', 'Two pair', 'Three of a kind', 'Straight', 'Flush', 'Full house', 'Four of a kind', 'Straight flush', 'Royal flush'];
const card = s => RANKS.indexOf(s[0]) * 4 + 'shdc'.indexOf(s[1]);
const cards = s => s.split(' ').map(card);
const cardName = c => ONE[c >> 2] + ' of ' + SUITS[c & 3];

function shuffle(a) { for (let i = a.length - 1; i > 0; i--) { const j = Math.random() * (i + 1) | 0; [a[i], a[j]] = [a[j], a[i]]; } return a; }
const deckWithout = (...used) => { const u = new Set(used.flat()); return [...Array(52).keys()].filter(c => !u.has(c)); };
const pick = a => a[Math.random() * a.length | 0];

/* ---------- hand evaluation ---------- */
const STR = new Int8Array(8192).fill(-1); // rank bitmask -> top rank of the best straight, -1 if none
for (let m = 0; m < 8192; m++) {
  if ((m & 0x100f) === 0x100f) STR[m] = 3; // A2345
  for (let h = 4; h < 13; h++) if ((m >> (h - 4) & 31) === 31) STR[m] = h;
}
const cnt = new Int8Array(13), sc = new Int8Array(4), sm = new Int32Array(4);
// Best five-card hand from 5 to 7 cards, as one number: bigger wins, equal splits. Top digit is the category.
function evalHand(cs) {
  cnt.fill(0); sc.fill(0); sm.fill(0);
  let mask = 0;
  for (let i = 0; i < cs.length; i++) { const r = cs[i] >> 2, s = cs[i] & 3; cnt[r]++; sc[s]++; sm[s] |= 1 << r; mask |= 1 << r; }
  let fl = 0;
  for (let s = 0; s < 4; s++) if (sc[s] > 4) fl = sm[s];
  if (fl && STR[fl] >= 0) return pack(STR[fl] === 12 ? 9 : 8, STR[fl]);
  let q = -1, t = -1, t2 = -1, p = -1, p2 = -1;
  for (let r = 12; r >= 0; r--) {
    const n = cnt[r];
    if (n === 4) q = r;
    else if (n === 3) { if (t < 0) t = r; else if (t2 < 0) t2 = r; }
    else if (n === 2) { if (p < 0) p = r; else if (p2 < 0) p2 = r; }
  }
  if (q >= 0) return pack(7, q, ...tops(mask & ~(1 << q), 1));
  if (t >= 0 && (t2 >= 0 || p >= 0)) return pack(6, t, Math.max(t2, p));
  if (fl) return pack(5, ...tops(fl, 5));
  if (STR[mask] >= 0) return pack(4, STR[mask]);
  if (t >= 0) return pack(3, t, ...tops(mask & ~(1 << t), 2));
  if (p2 >= 0) return pack(2, p, p2, ...tops(mask & ~(1 << p) & ~(1 << p2), 1));
  if (p >= 0) return pack(1, p, ...tops(mask & ~(1 << p), 3));
  return pack(0, ...tops(mask, 5));
}
function tops(m, n) { const o = []; for (let r = 12; r >= 0 && o.length < n; r--) if (m >> r & 1) o.push(r); return o; }
function pack(c, a = 0, b = 0, d = 0, e = 0, f = 0) { return ((((c * 16 + a) * 16 + b) * 16 + d) * 16 + e) * 16 + f; }
const catOf = v => Math.floor(v / 1048576);
const digit = (v, i) => Math.floor(v / 16 ** (4 - i)) % 16; // i-th rank stored after the category

function describe(v) {
  const a = digit(v, 0), b = digit(v, 1);
  switch (catOf(v)) {
    case 9: return 'a royal flush';
    case 8: return `a straight flush, ${ONE[a]} high`;
    case 7: return `four ${MANY[a]}`;
    case 6: return `a full house, ${MANY[a]} full of ${MANY[b]}`;
    case 5: return `a flush, ${ONE[a]} high`;
    case 4: return `a straight, ${ONE[a]} high`;
    case 3: return `three ${MANY[a]}`;
    case 2: return `two pair, ${MANY[a]} and ${MANY[b]}`;
    case 1: return `a pair of ${MANY[a]}`;
    default: return `${ONE[a]} high`;
  }
}
// The five cards that make the hand, for highlighting.
function bestFive(cs) {
  const v = evalHand(cs);
  if (cs.length <= 5) return cs.slice();
  for (let i = 0; i < cs.length; i++) {
    const rest = cs.filter((_, k) => k !== i);
    if (evalHand(rest) === v) return bestFive(rest);
  }
  return cs.slice();
}

/* ---------- starting hands ---------- */
// "AKs" = suited, "AKo" = offsuit, "77" = pair.
const handKey = (a, b) => { const h = Math.max(a >> 2, b >> 2), l = Math.min(a >> 2, b >> 2); return RANKS[h] + RANKS[l] + (h === l ? '' : (a & 3) === (b & 3) ? 's' : 'o'); };
function parseRange(txt) {
  const out = new Set();
  for (const tok of txt.split(' ').filter(Boolean)) {
    const h = RANKS.indexOf(tok[0]), l = RANKS.indexOf(tok[1]);
    if (tok.includes('-')) { for (let r = h; r <= RANKS.indexOf(tok[3]); r++) out.add(RANKS[r] + RANKS[r]); }
    else if (h === l) { for (let r = h; r <= (tok[2] === '+' ? 12 : h); r++) out.add(RANKS[r] + RANKS[r]); }
    else for (let r = l; r <= (tok[3] === '+' ? h - 1 : l); r++) out.add(RANKS[h] + RANKS[r] + tok[2]);
  }
  return out;
}
const comboCount = k => k.length === 2 ? 6 : k[2] === 's' ? 4 : 12;
const rangePct = set => [...set].reduce((n, k) => n + comboCount(k), 0) / 1326;
const POS = ['UTG', 'HJ', 'CO', 'BTN', 'SB', 'BB'];
const POSNAME = { UTG: 'Under the gun', HJ: 'Hijack', CO: 'Cutoff', BTN: 'Button', SB: 'Small blind', BB: 'Big blind' };
const OPEN = {
  UTG: '55+ A3s+ K9s+ QTs+ JTs T9s 98s 87s 76s ATo+ KJo+',
  HJ: '44+ A2s+ K8s+ Q9s+ J9s+ T9s 98s 87s 76s 65s ATo+ KJo+ QJo',
  CO: '22+ A2s+ K5s+ Q8s+ J8s+ T8s+ 97s+ 86s+ 75s+ 65s 54s A8o+ KTo+ QTo+ JTo',
  BTN: '22+ A2s+ K2s+ Q3s+ J5s+ T6s+ 96s+ 85s+ 74s+ 64s+ 53s+ 43s A2o+ K8o+ Q9o+ J9o+ T8o+ 98o',
  SB: '22+ A2s+ K3s+ Q5s+ J7s+ T7s+ 96s+ 86s+ 75s+ 64s+ 54s A2o+ K9o+ Q9o+ J9o+ T9o',
};
for (const p in OPEN) OPEN[p] = parseRange(OPEN[p]);
OPEN.BB = OPEN.CO; // big blind raising over a limp
const chart = (r, c) => { r = parseRange(r); c = parseRange(c); for (const k of r) c.delete(k); return { raise: r, call: c }; };
const VS = {
  early: chart('QQ+ AKs AKo A5s', '77-JJ ATs+ KJs+ QJs JTs T9s AQo'),
  late: chart('TT+ AJs+ KQs AQo+ A5s A4s', '44-99 A9s+ KTs+ QTs+ JTs T9s 98s 87s AJo KQo'),
  bbEarly: chart('QQ+ AKs AKo A5s', '22-JJ A2s+ K9s+ QTs+ J9s+ T8s+ 98s 87s 76s 65s 54s AJo+ KQo'),
  bbLate: chart('TT+ AJs+ KQs AQo+ A5s A4s', '22-99 A2s+ K4s+ Q7s+ J7s+ T7s+ 96s+ 85s+ 75s+ 64s+ 53s+ 43s A5o+ K9o+ Q9o+ J9o+ T9o 98o'),
  threeBet: chart('KK+ AKs', 'TT-QQ AJs+ KQs AKo'),
  huge: chart('KK+', 'QQ AKs AKo'),
};
const vsChart = (me, opener) => { const e = opener === 'UTG' || opener === 'HJ'; return me === 'BB' ? (e ? 'bbEarly' : 'bbLate') : e ? 'early' : 'late'; };

/* ---------- ranges: every two-card combo with a weight ---------- */
const COMBOS = []; for (let a = 0; a < 52; a++) for (let b = a + 1; b < 52; b++) COMBOS.push([a, b, handKey(a, b)]);
const comboIndex = (a, b) => { if (a > b) [a, b] = [b, a]; return a * (103 - a) / 2 + b - a - 1; };
const fullRange = () => new Array(1326).fill(1);

const inMask = (cs) => cs.reduce((m, c) => m | 1 << (c >> 2), 0);
// Cards still to come that give a straight or flush using at least one hole card. Empty once the river is out.
function drawOuts(hole, board) {
  if (board.length < 3 || board.length > 4) return { flush: [], straight: [], all: [] };
  const seen = hole.concat(board), now = catOf(evalHand(seen)), f = [], s = [];
  for (const c of deckWithout(seen)) {
    const v = catOf(evalHand([...seen, c]));
    if (v <= now || v < 4 || v === 6 || v === 7) continue;
    if (board.length === 4 && catOf(evalHand([...board, c])) >= v) continue; // everybody would have it
    if (v === 4) s.push(c); else f.push(c);
  }
  // a straight flush card sits in the flush pile; a straight card of the flush suit is only counted once
  return { flush: f, straight: s, all: [...f, ...s] };
}
// Fast strength number for a combo on a board: made hand, plus a push upward for strong draws.
function rangeScores(range, board) {
  const dead = new Set(board), list = [];
  const suitN = [0, 0, 0, 0]; board.forEach(c => suitN[c & 3]++);
  const bm = inMask(board);
  for (let i = 0; i < 1326; i++) {
    const w = range[i]; if (!w) continue;
    const [a, b] = COMBOS[i]; if (dead.has(a) || dead.has(b)) continue;
    const v = evalHand([a, b, ...board]); let d = 0;
    if (board.length < 5 && v < 4 * 1048576) {
      for (let s = 0; s < 4; s++) if (suitN[s] + ((a & 3) === s) + ((b & 3) === s) === 4 && ((a & 3) === s || (b & 3) === s)) d = .5;
      const m = bm | 1 << (a >> 2) | 1 << (b >> 2); let ways = 0;
      for (let r = 0; r < 13; r++) if (!(m >> r & 1) && STR[m | 1 << r] >= 0 && STR[bm | 1 << r] < 0) ways++;
      d = Math.max(d, ways > 1 ? .45 : ways ? .2 : 0);
      if (board.length === 4) d *= .6;
    }
    list.push({ i, w, v, d });
  }
  list.sort((x, y) => x.v - y.v);
  const rankIt = key => { // weighted percentile, ties share the middle
    let tot = 0; for (const o of list) tot += o.w;
    let acc = 0;
    for (let k = 0; k < list.length;) { let e = k, w = 0; while (e < list.length && list[e][key] === list[k][key]) w += list[e++].w; for (; k < e; k++) list[k].q = (acc + w / 2) / tot; acc += w; }
  };
  rankIt('v');
  for (const o of list) o.s = o.q + (1 - o.q) * o.d;
  list.sort((x, y) => x.s - y.s); rankIt('s');
  return list;
}

/* ---------- how the bots play ---------- */
const STYLES = {
  solid: { label: 'Solid', fold: .95, agg: 1, shift: 0, note: 'plays the charts' },
  tight: { label: 'Tight', fold: 1.15, agg: .8, shift: -1, note: 'few hands, folds a lot' },
  caller: { label: 'Calls a lot', fold: .55, agg: .5, shift: 0, note: 'hates folding, so bluff less' },
  wild: { label: 'Aggressive', fold: .9, agg: 1.6, shift: 1, note: 'bets and bluffs often' },
};
const soft = (q, at, w = .06) => Math.min(1, Math.max(0, (q - at + w) / (2 * w))); // blurred step
// Chance of each action for a hand at percentile q of the bot's own range. Used both to pick the
// bot's move and to update what the coach believes the bot holds, so the coach never peeks.
function policy(q, x, style) {
  const st = STYLES[style];
  if (x.toCall > 0) {
    const f = Math.min(.97, x.toCall / (x.pot) * st.fold * (x.opps > 1 ? 1.12 : 1));
    const stay = soft(q, f);
    let r = x.canRaise ? soft(q, 1 - .09 * st.agg, .03) * .75 : 0;
    if (x.canRaise && q < f && q > f - .1) r += .1 * st.agg;
    const raise = q < f ? Math.min(r, 1) : r * stay;
    return { fold: Math.max(0, 1 - Math.max(stay, raise)), raise, call: Math.max(0, stay - raise) };
  }
  const k = (x.lead ? 1 : .3) / Math.sqrt(x.opps);
  const value = soft(q, 1 - .42 * Math.min(1.3, st.agg)) * .8;
  const bluff = q < .3 ? .28 * st.agg : 0;
  const raise = Math.min(.95, (value + bluff) * k);
  return { fold: 0, call: 1 - raise, raise };
}
function narrow(range, board, x, style, act) {
  const out = new Array(1326).fill(0);
  let sum = 0;
  for (const o of rangeScores(range, board)) { out[o.i] = o.w * policy(o.q, x, style)[act]; sum += out[o.i]; }
  return sum > 1e-6 ? out : range;
}
function preflopChart(style, pos, x) {
  if (x.raises === 0) {
    const i = Math.max(0, Math.min(3, POS.indexOf(pos) + STYLES[style].shift));
    return { raise: pos === 'SB' || pos === 'BB' ? OPEN[pos] : OPEN[POS[i]], call: new Set() };
  }
  if (x.toCall > 70 || x.raises > 2) return VS.huge;
  if (x.raises === 2) return VS.threeBet;
  const c = VS[vsChart(pos, x.opener)];
  if (style === 'caller') return { raise: VS.early.raise, call: new Set([...VS.bbLate.call, ...c.call, ...c.raise].filter(k => !VS.early.raise.has(k))) };
  return c;
}

/* ---------- equity ---------- */
// Share of the pot the hero wins on average. ranges = one weight array per opponent.
function equity(hole, board, ranges, n = 3000) {
  const dead = new Set([...hole, ...board]);
  const tables = ranges.map(r => {
    const id = [], cum = []; let t = 0;
    for (let i = 0; i < 1326; i++) if (r[i] > 0 && !dead.has(COMBOS[i][0]) && !dead.has(COMBOS[i][1])) { id.push(i); cum.push(t += r[i]); }
    return { id, cum, t };
  });
  if (tables.some(t => !t.id.length)) return .5;
  const base = deckWithout(hole, board), used = new Uint8Array(52), need = 5 - board.length;
  let got = 0, runs = 0;
  for (let k = 0; k < n; k++) {
    used.fill(0); const opp = []; let ok = true;
    for (const t of tables) {
      let lo = 0, hi = t.id.length - 1; const u = Math.random() * t.t;
      while (lo < hi) { const m = lo + hi >> 1; if (t.cum[m] > u) hi = m; else lo = m + 1; }
      const [a, b] = COMBOS[t.id[lo]];
      if (used[a] || used[b]) { ok = false; break; }
      used[a] = used[b] = 1; opp.push([a, b]);
    }
    if (!ok) continue;
    const bd = board.slice();
    while (bd.length < 5) { const c = base[Math.random() * base.length | 0]; if (!used[c]) { used[c] = 1; bd.push(c); } }
    const me = evalHand([...hole, ...bd]); let same = 1, win = true;
    for (const o of opp) { const v = evalHand([...o, ...bd]); if (v > me) { win = false; break; } if (v === me) same++; }
    if (win) got += 1 / same; runs++;
  }
  return runs ? got / runs : .5;
}
const RANDOM_RANGE = fullRange();

/* ---------- the coach ---------- */
// s: { hole, board, pot (everything in the middle, bets included), toCall, stack, opps:[{range, style}], inPosition, bet (hero's chips in this street) }
function analyse(s) {
  const eq = equity(s.hole, s.board, s.opps.map(o => o.range), 5000);
  const draws = drawOuts(s.hole, s.board), last = s.board.length === 5 || s.toCall >= s.stack;
  const real = last ? 1 : draws.all.length >= 8 ? 1.08 : s.inPosition ? 1 : .88;
  const need = s.toCall ? s.toCall / (s.pot + s.toCall) : 0;
  const a = { eq, need, draws, now: s.board.length ? evalHand([...s.hole, ...s.board]) : null, ev: {} };
  if (s.toCall) { a.ev.fold = 0; a.ev.call = Math.min(1, eq * real) * (s.pot + s.toCall) - s.toCall; }
  else a.ev.check = eq * real * s.pot;
  // Worth of putting in `put` more chips: they all fold, or the likeliest caller continues with the better part of their range.
  a.evPut = put => {
    put = Math.min(put, s.stack);
    const extra = put - s.toCall; if (extra <= 0) return -Infinity;
    let allFold = 1, best = null;
    for (const o of s.opps) {
      let f = 0, t = 0; const cont = new Array(1326).fill(0);
      const x = { toCall: extra, pot: s.pot + put, opps: s.opps.length, canRaise: false };
      const dead = new Set(s.hole);
      for (const e of rangeScores(o.range, s.board)) {
        if (dead.has(COMBOS[e.i][0]) || dead.has(COMBOS[e.i][1])) continue;
        const p = policy(e.q, x, o.style).fold; f += e.w * p; t += e.w; cont[e.i] = e.w * (1 - p);
      }
      const fr = t ? f / t : 1; allFold *= fr;
      if (!best || fr < best.fr) best = { fr, cont };
    }
    const eqc = equity(s.hole, s.board, [best.cont], 2500);
    const r2 = s.board.length === 5 || put >= s.stack ? 1 : s.inPosition ? 1 : .93;
    return allFold * s.pot + (1 - allFold) * (Math.min(1, eqc * r2) * (s.pot + put + extra) - put);
  };
  const base = s.pot + s.toCall, sizes = s.toCall ? [s.toCall + base * .75] : [s.pot * .33, s.pot * .66, s.pot];
  let top = null;
  if (s.stack > s.toCall && s.canRaise !== false) for (const z of sizes) {
    const put = Math.min(s.stack, Math.max(Math.round(z), s.minPut || 0)), ev = a.evPut(put);
    if (!top || ev > top.ev) top = { put, ev };
  }
  if (top) { a.ev.raise = top.ev; a.raisePut = top.put; }
  // Betting has to win by a clear margin, since the estimate ignores being raised.
  const order = Object.entries(a.ev).map(([k, v]) => [k, v - (k === 'raise' ? .03 * s.pot : 0)]).sort((x, y) => y[1] - x[1]);
  a.best = order[0][0]; a.bestEv = order[0][1];
  return a;
}
// How good was the move? lost = estimated chips given up, as a share of the pot.
function gradeLoss(lost) { return lost < .05 ? 'good' : lost < .15 ? 'close' : 'bad'; }

// Share of the pot won against 1 random hand and against 5 random hands, in %, by simulation (60,000 and 40,000 deals each).
const EQ = {'22':[50,15],'33':[54,16],'44':[57,17],'55':[61,19],'66':[64,20],'77':[66,22],'88':[69,24],'99':[72,26],'AA':[85,49],'AKs':[67,31],'AKo':[65,28],'AQs':[66,29],'AQo':[65,26],'AJs':[65,28],'AJo':[64,25],'ATs':[65,27],'ATo':[63,23],'A9s':[63,24],'A9o':[61,20],'A8s':[62,24],'A8o':[60,19],'A7s':[61,22],'A7o':[59,18],'A6s':[60,22],'A6o':[58,17],'A5s':[60,22],'A5o':[58,18],'A4s':[59,22],'A4o':[57,17],'A3s':[58,21],'A3o':[56,17],'A2s':[57,21],'A2o':[55,16],'KK':[83,42],'KQs':[63,28],'KQo':[61,25],'KJs':[63,27],'KJo':[61,24],'KTs':[62,26],'KTo':[60,23],'K9s':[60,24],'K9o':[58,19],'K8s':[59,21],'K8o':[56,17],'K7s':[58,21],'K7o':[55,17],'K6s':[57,20],'K6o':[55,16],'K5s':[56,19],'K5o':[54,15],'K4s':[55,19],'K4o':[52,14],'K3s':[54,19],'K3o':[51,14],'K2s':[53,18],'K2o':[51,14],'QQ':[80,38],'QJs':[60,26],'QJo':[58,23],'QTs':[59,25],'QTo':[57,22],'Q9s':[58,23],'Q9o':[55,19],'Q8s':[56,21],'Q8o':[54,17],'Q7s':[54,19],'Q7o':[52,15],'Q6s':[54,18],'Q6o':[51,14],'Q5s':[53,18],'Q5o':[50,14],'Q4s':[52,18],'Q4o':[49,13],'Q3s':[51,17],'Q3o':[48,13],'Q2s':[50,17],'Q2o':[47,12],'JJ':[77,33],'JTs':[58,25],'JTo':[55,22],'J9s':[55,22],'J9o':[53,18],'J8s':[54,20],'J8o':[52,17],'J7s':[52,19],'J7o':[50,15],'J6s':[50,18],'J6o':[48,14],'J5s':[50,17],'J5o':[47,13],'J4s':[49,16],'J4o':[46,12],'J3s':[48,16],'J3o':[45,12],'J2s':[47,15],'J2o':[44,11],'TT':[75,30],'T9s':[54,22],'T9o':[52,19],'T8s':[52,20],'T8o':[50,17],'T7s':[51,19],'T7o':[48,16],'T6s':[49,18],'T6o':[46,13],'T5s':[47,16],'T5o':[44,12],'T4s':[47,15],'T4o':[43,11],'T3s':[46,15],'T3o':[42,11],'T2s':[45,15],'T2o':[41,11],'98s':[50,20],'98o':[48,17],'97s':[49,19],'97o':[47,15],'96s':[48,17],'96o':[44,14],'95s':[46,16],'95o':[42,12],'94s':[44,14],'94o':[41,11],'93s':[43,14],'93o':[40,10],'92s':[42,14],'92o':[39,10],'87s':[48,19],'87o':[45,15],'86s':[46,18],'86o':[43,14],'85s':[45,16],'85o':[41,12],'84s':[43,15],'84o':[40,11],'83s':[41,14],'83o':[37,10],'82s':[40,13],'82o':[37,9],'76s':[45,18],'76o':[43,14],'75s':[44,17],'75o':[40,13],'74s':[42,15],'74o':[38,11],'73s':[40,14],'73o':[37,10],'72s':[38,13],'72o':[35,8],'65s':[43,17],'65o':[40,13],'64s':[41,16],'64o':[38,12],'63s':[39,15],'63o':[36,11],'62s':[38,14],'62o':[34,9],'54s':[42,17],'54o':[38,13],'53s':[40,15],'53o':[36,12],'52s':[38,14],'52o':[34,10],'43s':[39,15],'43o':[35,10],'42s':[37,14],'42o':[33,9],'32s':[36,13],'32o':[32,9]};

/* ---------- the table: six seats, $1/$2 blinds, everyone starts each hand with $200 ---------- */
const STACK = 200, SB = 1, BB = 2;
const PLAYERS = [
  { name: 'You', style: 'solid' }, { name: 'Nell', style: 'tight' }, { name: 'Otis', style: 'caller' },
  { name: 'Vera', style: 'solid' }, { name: 'Dex', style: 'wild' }, { name: 'Sam', style: 'solid' },
];
function newHand(btn) {
  const deck = shuffle([...Array(52).keys()]);
  const g = { btn, deck, board: [], street: 0, cur: BB, minRaise: BB, raises: 0, opener: null, last: null, lead: null, over: null, moves: [] };
  g.seats = PLAYERS.map((p, i) => ({ ...p, i, pos: ['BTN', 'SB', 'BB', 'UTG', 'HJ', 'CO'][(i - btn + 6) % 6], cards: [deck.pop(), deck.pop()], stack: STACK, bet: 0, total: 0, folded: false, acted: false, range: fullRange(), note: '' }));
  const at = p => g.seats.find(s => s.pos === p);
  put(at('SB'), SB); put(at('BB'), BB);
  g.turn = at('UTG').i;
  return g;
}
function put(s, n) { n = Math.min(n, s.stack); s.stack -= n; s.bet += n; s.total += n; }
const potOf = g => g.seats.reduce((n, s) => n + s.total, 0);
const live = g => g.seats.filter(s => !s.folded);
// act: 'fold' | 'call' (also check) | 'raise' with `to` = total chips in this street
function act(g, kind, to) {
  const s = g.seats[g.turn], owe = Math.min(g.cur - s.bet, s.stack);
  if (kind === 'raise' && (s.stack <= owe || (to = Math.min(to, s.bet + s.stack)) <= g.cur)) kind = 'call';
  const bet = g.cur === 0;
  if (kind === 'fold') { s.folded = true; s.note = 'Folds'; }
  else if (kind === 'call') { put(s, owe); s.note = owe ? `Calls $${owe}` : 'Checks'; if (g.street === 0 && g.raises === 0 && owe) s.limped = true; }
  else {
    g.minRaise = Math.max(g.minRaise, to - g.cur); put(s, to - s.bet);
    g.cur = to; g.raises++; g.last = g.lead = s.i; if (g.street === 0 && g.raises === 1) g.opener = s.pos;
    for (const o of g.seats) if (o !== s) o.acted = false;
    s.note = bet ? `Bets $${to}` : `Raises to $${to}`;
  }
  if (s.stack === 0 && kind !== 'fold') s.note += ', all in';
  s.acted = true; g.moves.push({ i: s.i, street: g.street, note: s.note });
  advance(g);
  return kind;
}
function advance(g) {
  const l = live(g);
  if (l.length === 1) return finish(g);
  for (let k = 1; k <= 6; k++) {
    const s = g.seats[(g.turn + k) % 6];
    if (!s.folded && s.stack > 0 && (!s.acted || s.bet < g.cur)) { g.turn = s.i; return; }
  }
  g.turn = null; // betting round over
}
const canBet = g => live(g).filter(s => s.stack > 0).length > 1;
function deal(g) { // next street, or showdown after the river
  if (g.street === 3) return finish(g);
  g.street++; for (let k = g.street === 1 ? 3 : 1; k; k--) g.board.push(g.deck.pop());
  g.cur = 0; g.minRaise = BB; g.raises = 0; g.last = null;
  for (const s of g.seats) { s.bet = 0; s.acted = false; if (!s.folded && s.stack) s.note = ''; }
  if (canBet(g)) { g.turn = g.btn; advance(g); }
}
function finish(g) {
  const l = live(g), pot = potOf(g); g.turn = null;
  let win = l;
  if (l.length > 1) { const v = l.map(s => evalHand([...s.cards, ...g.board])), m = Math.max(...v); win = l.filter((_, i) => v[i] === m); }
  const each = Math.floor(pot / win.length);
  win.forEach((s, k) => { s.won = each + (k < pot - each * win.length ? 1 : 0); s.stack += s.won; });
  g.over = { pot, win: win.map(s => s.i), shown: l.length > 1 };
}
// What a seat faces right now.
function spot(g, s) {
  const l = live(g), after = i => (i - g.btn + 5) % 6, me = after(s.i);
  const lead = g.lead === null || g.seats[g.lead].folded || g.seats[g.lead].stack === 0 ? true : g.lead === s.i || after(g.lead) < me;
  const toCall = Math.min(g.cur - s.bet, s.stack);
  return { toCall, pot: potOf(g), opps: l.length - 1, raises: g.raises, opener: g.opener, lead, canRaise: g.raises < 4 && s.stack > toCall && l.some(o => o !== s && o.stack > 0), inPosition: l.every(o => o === s || after(o.i) < me) };
}
const openSize = g => 5 + 2 * g.seats.filter(s => s.limped).length;
const raiseSize = g => { const t = g.raises === 0 ? openSize(g) : g.raises === 1 ? g.cur * 3 : g.raises === 2 ? Math.round(g.cur * 2.3) : STACK; return t > 120 ? STACK : t; };
function postSize(g, s) {
  const x = spot(g, s), base = x.pot + x.toCall;
  let to = g.cur + Math.max(g.minRaise, Math.round(base * (x.toCall ? .75 : pick([.5, .66, .75]))));
  return to - s.bet > s.stack * .65 ? s.bet + s.stack : to;
}
// One bot move: choose from its policy, then update what the table can infer about its cards.
function botMove(g) {
  const s = g.seats[g.turn], x = spot(g, s);
  let kind, to;
  if (g.street === 0) {
    const c = preflopChart(s.style, s.pos, x), k = handKey(...s.cards);
    kind = c.raise.has(k) ? 'raise' : c.call.has(k) || !x.toCall ? 'call' : 'fold';
    const inSet = kind === 'raise' ? k => c.raise.has(k) : x.toCall ? k => c.call.has(k) : k => !c.raise.has(k);
    if (kind === 'raise' && !x.canRaise) kind = 'call';
    if (kind !== 'fold') s.range = s.range.map((w, i) => w && inSet(COMBOS[i][2]) ? w : 0);
    to = raiseSize(g);
  } else {
    const me = comboIndex(...s.cards), e = rangeScores(s.range, g.board).find(o => o.i === me);
    const p = policy(e ? e.q : .5, x, s.style); let u = Math.random();
    kind = (u -= p.fold) < 0 ? 'fold' : (u -= p.raise) < 0 ? 'raise' : 'call';
    if (kind !== 'fold') s.range = narrow(s.range, g.board, x, s.style, kind);
    to = postSize(g, s);
  }
  return act(g, kind, to);
}

/* ---------- preflop coaching: compare a move with the chart ---------- */
const SOLID_OPEN = parseRange('77+ A9s+ KTs+ QJs AJo+ KQo');
function preflopAdvice(g, s) {
  const x = spot(g, s), k = handKey(...s.cards), i = POS.indexOf(s.pos), open = x.raises === 0;
  const c = open ? { raise: OPEN[s.pos], call: new Set() } : preflopChart('solid', s.pos, x);
  const best = c.raise.has(k) && x.canRaise ? 'raise' : c.raise.has(k) || c.call.has(k) ? 'call' : x.toCall ? 'fold' : 'check';
  const size = raiseSize(g);
  const grade = (kind, to) => {
    if (kind === best) return kind === 'raise' && x.raises < 2 && to > size * 2.2 ? 'close' : 'good';
    if (open) {
      const earlier = s.pos === 'UTG' ? SOLID_OPEN : OPEN[POS[i - 1]], later = OPEN[POS[Math.min(3, i + 1)]];
      if (best === 'raise') return kind === 'call' || !earlier.has(k) ? 'close' : 'bad';
      return kind === 'raise' && later.has(k) ? 'close' : 'bad';
    }
    if (best === 'raise') return kind === 'call' || k === 'A5s' || k === 'A4s' ? 'close' : 'bad';
    if (best === 'call') return kind === 'raise' || EQ[k][0] < 62 ? 'close' : 'bad';
    return kind === 'call' && x.raises === 1 && VS.late.call.has(k) ? 'close' : 'bad';
  };
  return { best, size, k, x, open, grade };
}

if (typeof module !== 'undefined') module.exports = { RANKS, CATS, card, cards, shuffle, deckWithout, pick, evalHand, catOf, describe, bestFive, handKey, parseRange, rangePct, POS, OPEN, VS, COMBOS, comboIndex, fullRange, drawOuts, rangeScores, policy, narrow, preflopChart, equity, analyse, gradeLoss, RANDOM_RANGE, STYLES, EQ, newHand, act, deal, botMove, potOf, live, spot, canBet, preflopAdvice };
