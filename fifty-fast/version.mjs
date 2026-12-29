/* Gives every file the pages load a ?v= made from what is in it. Run before publishing: node fifty-fast/version.mjs
   A file that didn't change keeps its address, so returning players download only the ones that did. sw.js reads these too.
   With --check it changes nothing, lists what is out of date, and exits with 1 if there is any. */
import {createHash} from 'node:crypto';
import {existsSync, readFileSync, writeFileSync} from 'node:fs';
import {fileURLToPath} from 'node:url';

const PAGES = ['index.html', 'privacy.html', 'help.html', '../index.html'], check = process.argv.includes('--check'), old = new Set();
const stamp = url => createHash('sha256').update(readFileSync(url)).digest('hex').slice(0, 8);
// spots.txt is the part of places.txt that the questions need for the dots on the map: every city they name. The whole list is
// ten times as big, and only Places you've been uses it.
{
  const text = file => readFileSync(new URL(file, import.meta.url), 'utf8'), same = name => name.trim().replace(/\b(Saint|St\.) /, 'St ');
  const lists = ['cities.txt', 'airports.txt', 'populations.txt', 'counties.txt'].map(text).join('\n'), code = ['data.js', 'questions.js', 'pictures.js', 'versus.js'].map(text).join('\n');
  const pairs = new Set([...lists.matchAll(/([^\n|,;]+), (\w\w)\b/g)].map(m => `${same(m[1])}|${m[2]}`));
  const named = new Set([...code.matchAll(/['"]([^'"\n]+)['"]/g)].map(m => same(m[1]))).add('New York').add('Jackson').add('Grapevine');   // CALLED in game.js
  const needs = (name, st) => named.has(same(name)) || pairs.has(`${same(name)}|${st}`);
  const spots = '# Made from places.txt by version.mjs: where the cities in questions are on the map. From GeoNames (geonames.org), CC BY 4.0.\n' +
    text('places.txt').split('[Airports]')[0].split('\n').filter(l => l[0] !== '#' && l.includes('|') && needs(...l.split('|'))).join('\n') + '\n';
  if (!existsSync(new URL('spots.txt', import.meta.url)) || text('spots.txt') !== spots) check ? old.add('spots.txt') : writeFileSync(new URL('spots.txt', import.meta.url), spots);
}
for (const page of PAGES) {
  const at = new URL(page, import.meta.url), text = readFileSync(at, 'utf8');
  const next = text.replace(/((?:src|href)=")([^"?]+)\?v=(\w+)"/g, (all, attr, file, v) => {
    const now = stamp(new URL(file, at)); if (now !== v) old.add(file);
    return `${attr}${file}?v=${now}"`;
  });
  if (next !== text && !check) writeFileSync(fileURLToPath(at), next);
}
const list = [...old].join(', ');
console.log(!old.size ? 'Versions are up to date' : check ? `Out of date: ${list}. Run node fifty-fast/version.mjs` : `New versions: ${list}`);
process.exitCode = check && old.size ? 1 : 0;
