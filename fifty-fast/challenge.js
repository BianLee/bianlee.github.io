// Challenge links. A link holds a short code for each question and the points scored on it, so it needs no server:
//   #vs=<1 for the points from before speed counted for this much, or 2>.<daily game number, or 0>.<5 letters of question + 2 of points, repeated><3 letters of checksum>
// Codes come from what a question says, not where it sits in the bank, so adding or reordering questions is safe.
// A question that was since reworded, corrected or removed no longer matches. It is left out, along with the friend's points for it.
const Challenge = (() => {
  const ABC = '0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz', STEP = 7;   // no symbols, which chat apps can cut off a link
  const letters = (n, len) => { let s = ''; while (len--) { s = ABC[n % 62] + s; n = Math.floor(n / 62); } return s; };
  const number = s => [...s].reduce((n, c) => n * 62 + ABC.indexOf(c), 0);
  function hash(text, len) {   // cyrb53
    let a = 0xdeadbeef, b = 0x41c6ce57;
    for (let i = 0; i < text.length; i++) { const c = text.charCodeAt(i); a = Math.imul(a ^ c, 2654435761); b = Math.imul(b ^ c, 1597334677); }
    a = Math.imul(a ^ a >>> 16, 2246822507) ^ Math.imul(b ^ b >>> 13, 3266489909);
    b = Math.imul(b ^ b >>> 16, 2246822507) ^ Math.imul(a ^ a >>> 13, 3266489909);
    return letters((4294967296 * (2097151 & b) + (a >>> 0)) % 62 ** len, len);
  }
  // Other accepted spellings and the states to light up can change without breaking a link. A list is its states, so there they count.
  const code = c => hash(JSON.stringify(Object.keys(c).filter(k => k !== 'also' && (c.list || k !== 'st') && c[k] !== undefined).sort().map(k => [k, c[k]])), 5);
  const max = c => c.list ? 3000 : 1000;

  function write(set, points, day = 0, speedy = true) {
    const body = `${speedy ? 2 : 1}.${day}.${set.map((c, i) => code(c) + letters(points[i], 2)).join('')}`;
    return `#vs=${body}${hash(body, 3)}`;
  }
  // Gives null when this is no challenge link, {broken} when it was cut short or altered, else {old, day, set, points, lost}. old is a link with the old points.
  function read(fragment, bank) {
    if (!fragment.startsWith('#vs=')) return null;
    const [, body, sum] = fragment.match(/^#vs=([12]\.\d{1,6}\.(?:[0-9A-Za-z]{7}){1,200})([0-9A-Za-z]{3})$/) || [];
    if (!body || hash(body, 3) !== sum) return {broken: true};
    const [rules, day, rows] = body.split('.'), known = new Map(bank.map(c => [code(c), c])), out = {old: rules === '1', day: +day, set: [], points: [], lost: 0};
    for (let i = 0; i < rows.length; i += STEP) {
      const c = known.get(rows.slice(i, i + 5));
      if (!c) { out.lost++; continue; }
      out.set.push({...c}); out.points.push(Math.min(max(c), number(rows.slice(i + 5, i + STEP))));
    }
    return out;
  }
  const same = (a, b) => a.length === b.length && a.every((c, i) => code(c) === code(b[i]));
  return {code, write, read, same};
})();
