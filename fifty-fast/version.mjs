/* Gives every file the pages load a ?v= made from what is in it. Run before publishing: node fifty-fast/version.mjs
   A file that didn't change keeps its address, so returning players download only the ones that did. sw.js reads these too.
   It also makes spots.txt, trips.txt, cards.js and cards-more.js out of other files, so never edit those four.
   With --check it changes nothing, lists what is out of date, and exits with 1 if there is any. */
import {createHash} from 'node:crypto';
import {existsSync, readFileSync, readdirSync, writeFileSync} from 'node:fs';
import {fileURLToPath} from 'node:url';
import {runInNewContext} from 'node:vm';

const PAGES = ['index.html', 'privacy.html', 'help.html', 'numbers.html', '../index.html',
  ...readdirSync(new URL('../knowmy50/', import.meta.url), {withFileTypes: true}).filter(d => d.isDirectory()).map(d => `../knowmy50/${d.name}/index.html`)], check = process.argv.includes('--check'), old = new Set();
const stamp = url => createHash('sha256').update(readFileSync(url)).digest('hex').slice(0, 8);
const text = file => readFileSync(new URL(file, import.meta.url), 'utf8');
const make = (file, made) => { const at = new URL(file, import.meta.url); if (!existsSync(at) || text(file) !== made) check ? old.add(file) : writeFileSync(at, made); };
// spots.txt is the part of places.txt that the questions need for the dots on the map: every city they name. The whole list is
// ten times as big, and only Places you've been uses it.
{
  const same = name => name.trim().replace(/\b(Saint|St\.) /, 'St ');
  const lists = ['cities.txt', 'airports.txt', 'populations.txt', 'counties.txt'].map(text).join('\n'), code = ['data.js', 'questions.js', 'pictures.js', 'versus.js'].map(text).join('\n');
  const pairs = new Set([...lists.matchAll(/([^\n|,;]+), (\w\w)\b/g)].map(m => `${same(m[1])}|${m[2]}`));
  const named = new Set([...code.matchAll(/['"]([^'"\n]+)['"]/g)].map(m => same(m[1]))).add('New York').add('Jackson').add('Grapevine');   // CALLED in game.js
  const needs = (name, st) => named.has(same(name)) || pairs.has(`${same(name)}|${st}`);
  const spots = '# Made from places.txt by version.mjs: where the cities in questions are on the map. From GeoNames (geonames.org), CC BY 4.0.\n' +
    text('places.txt').split('[Airports]')[0].split('\n').filter(l => l[0] !== '#' && l.includes('|') && needs(...l.split('|'))).join('\n') + '\n';
  make('spots.txt', spots);
}
// The page doesn't load learn-map.js, learn.js, pictures.js and drives.txt themselves. cards.js has what the questions and the topics need of them as the
// game opens. The rest, about half, is what shows only once a card or a photo is open: cards-more.js puts it in place right after the start.
{
  const FILES = ['learn-map.js', 'learn.js', 'pictures.js'], AT_ONCE = ['ask', 'answers', 'photo', 'flags', 'pins', 'part', 'list'];   // the fields of a card that bank.js reads
  const names = FILES.flatMap(f => [...text(f).matchAll(/^const (\w+) = (?!\w+ =>)/gm)].map(m => m[1]));
  const all = JSON.parse(runInNewContext(`${['data.js', 'questions.js', ...FILES].map(text).join('\n')};JSON.stringify({${names}})`));
  const {LINES, DECKS, PHOTOS, SKYLINES, ...rest} = all, json = JSON.stringify, lines = list => '[\n' + list.map(x => json(x)).join(',\n') + ']';
  const part = (card, now) => Object.fromEntries(Object.entries(card).filter(([k]) => AT_ONCE.includes(k) === now));
  const note = '// Made by version.mjs from learn-map.js, learn.js and pictures.js. Edit those, then run it.\n';
  // trips.txt is drives.txt without the way each drive takes on the map, which is most of it. That is in cards-more.js, by where the drive goes.
  const drives = text('drives.txt').split('\n').filter(l => l && l[0] !== '#'), ways = Object.fromEntries(drives.filter(l => l.includes('|')).map(l => [l.split(' | ')[0], l.split('|').at(-1).trim()]));
  make('trips.txt', '# Made from drives.txt by version.mjs\n' + drives.map(l => l.includes('|') ? l.slice(0, l.lastIndexOf('|')).trim() : l).join('\n') + '\n');
  const of = createHash('sha256').update(json([all, ways])).digest('hex').slice(0, 8);   // the two files have to be of one version
  make('cards.js', note + `window.CARDS_OF = '${of}';\nconst WAYS = {};\n` + Object.entries(rest).map(([k, v]) => `const ${k} = ${json(v)};\n`).join('') + `const LINES = {}, PHOTOS = Object.fromEntries(${json(Object.keys(PHOTOS).join(' '))}.split(' ').map(k => [k, []]));\n`
    + `const SKYLINES = ${lines(SKYLINES.map(row => row.slice(0, 5)))};\nconst DECKS = {\n${Object.entries(DECKS).map(([k, {cards, ...d}]) => `${k}: {...${json(d)}, cards: ${cards ? lines(cards.map(c => part(c, true))) : 'undefined'}}`).join(',\n')}};\n`);
  make('cards-more.js', note + `if (window.CARDS_OF !== '${of}') { LOST(); throw new Error('Two versions of the cards'); }\nObject.assign(WAYS, ${json(ways)});\nObject.assign(LINES, ${json(LINES)});\nObject.assign(PHOTOS, {\n${Object.entries(PHOTOS).map(([k, v]) => `${json(k)}: ${json(v)}`).join(',\n')}});\n`
    + `${lines(SKYLINES.map(row => row[5]))}.forEach((t, i) => SKYLINES[i][5] = t);\n`
    + Object.entries(DECKS).filter(([, d]) => d.cards).map(([k, d]) => `${lines(d.cards.map(c => part(c, false)))}.forEach((c, i) => Object.assign(DECKS.${k}.cards[i], c));\n`).join('')
    + "window.CARDS_IN = true; document.dispatchEvent(new Event('cards-in'));\n");
}
for (const page of PAGES) {
  const at = new URL(page, import.meta.url), text = readFileSync(at, 'utf8');
  const next = text.replace(/((?:src|href)=")([^"?]+)\?v=(\w+)"/g, (all, attr, file, v) => {
    const now = stamp(new URL(file, at)); if (now !== v) old.add(file);
    return `${attr}${file}?v=${now}"`;
  });
  if (next !== text && !check) writeFileSync(fileURLToPath(at), next);
}
make('../knowmy50/index.html', text('index.html'));   // the address people play at. Edit the one here
const list = [...old].join(', ');
console.log(!old.size ? 'Versions are up to date' : check ? `Out of date: ${list}. Run node fifty-fast/version.mjs` : `New versions: ${list}`);
process.exitCode = check && old.size ? 1 : 0;
