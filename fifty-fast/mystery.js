// Two rounds that hide the map until the answer is in: Mystery state and State outlines.
// bank.js builds their questions and game.js calls the stage below, which stands where the map was.

// Mystery state. The clues go from hard to easy, a new one every CLUE_SECS, and each one lowers what the state is worth.
// Levels 1 and 2 are written in mystery.txt, which the page loads as clues.txt. Levels 3 to 5 are made here from what the game already knows.
// A question carries only which set of clues it uses (1 to 4), so rewording a clue doesn't break a friend's link.
const CLUE_SECS = 10;
const cluePoints = n => 1200 - 200 * n;
function mysteryClues({rows, states, landmarks, most, biggest, nicknames, capitals}) {
  const name = id => states.find(s => s.id === id).n, inside = id => states.find(s => s.id === id).nb.filter(x => x !== 'DC');
  const and = list => list.length < 2 ? list.join('') : `${list.slice(0, -1).join(', ')} and ${list.at(-1)}`;
  const gives = (id, text) => text.toLowerCase().includes(name(id).slice(0, 7).toLowerCase());   // New York City, Indianapolis
  // As few neighbors as it takes to leave one state, or all of them.
  function borders(id) {
    const nb = inside(id); if (!nb.length) return;
    const only = list => states.filter(s => s.id !== 'DC' && list.every(x => s.nb.includes(x))).length === 1;
    if (nb.length > 3) for (const a of nb) for (const b of nb) for (const c of nb) if (a < b && b < c && only([a, b, c])) return `It borders ${and([a, b, c].map(name))}.`;
    return nb.length === 1 ? `The only state it borders is ${name(nb[0])}.` : `The only states it borders are ${and(nb.map(name))}.`;
  }
  const pick = (list, set) => list[(set - 1) % list.length];
  return (id, set) => {
    const mine = rows[id] || {}, others = states.filter(s => s.id !== id && s.id !== 'DC');
    const sights = [...landmarks(id).filter(x => !gives(id, x) && !x.includes(biggest[id]) && !x.includes(capitals[id]) && !others.some(s => x.includes(s.n))).map(x => `It is home to ${x}.`), ...most(id).map(([does, x]) => `It ${does} the most ${x} of any state.`)];
    // Portland is the biggest city in two states, and Kansas City points to the wrong one.
    const clear = c => c && !gives(id, c) && c !== capitals[id] && !others.some(s => biggest[s.id] === c || c.includes(s.n));
    const city = biggest[id], nick = `It is nicknamed ${nicknames[id]}.`;
    const fourth = [borders(id), clear(city) ? `Its biggest city is ${city}.` : gives(id, capitals[id]) ? '' : nick].filter(Boolean);
    return [pick(mine[1] || [], set), pick(mine[2] || [], set), pick([...(mine[3] || []), ...sights], set), pick(fourth, set),
      gives(id, capitals[id]) ? nick : `Its capital is ${capitals[id]}.`].filter(Boolean);
  };
}

// What stands in for the map while one of these questions is up. .stage is on the body then.
function roundStage({map, clues, outline}) {
  const box = document.createElement('div'); box.id = 'stage'; box.hidden = true; map.before(box);
  let list = [], shown = 0;
  const off = () => { box.hidden = true; document.body.classList.remove('stage'); };
  // Puts the newest clue in the heading and the earlier ones below the answer box.
  function show(n) {
    if (n === shown) return false;
    shown = n; document.getElementById('q').textContent = list[n - 1];
    box.innerHTML = '<ol reversed></ol>';
    box.firstChild.replaceChildren(...list.slice(0, n - 1).map((text, i) => { const e = document.createElement('li'); e.value = i + 1; e.textContent = text; return e; }).reverse());
    return true;
  }
  return {
    ask(c) {
      if (!c.clues && !c.shape) return off();
      box.hidden = false; document.body.classList.add('stage');
      if (c.clues) { list = clues(c); shown = 0; box.className = 'clues'; return; }
      const [w, h, d] = outline(c); box.className = 'shape';
      box.innerHTML = `<svg viewBox="-4 -4 ${w + 8} ${h + 8}" preserveAspectRatio="xMidYMid meet" role="img" aria-label="The outline of a state"><path d="${d}"/></svg>`;
    },
    show, off, count: () => list.length, clue: n => list[n - 1]
  };
}
