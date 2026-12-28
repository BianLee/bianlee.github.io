/* Gives every file the pages load a ?v= made from what is in it. Run before publishing: node fifty-fast/version.mjs
   A file that didn't change keeps its address, so returning players download only the ones that did. sw.js reads these too.
   With --check it changes nothing, lists what is out of date, and exits with 1 if there is any. */
import {createHash} from 'node:crypto';
import {readFileSync, writeFileSync} from 'node:fs';
import {fileURLToPath} from 'node:url';

const PAGES = ['index.html', 'privacy.html', '../index.html'], check = process.argv.includes('--check'), old = new Set();
const stamp = url => createHash('sha256').update(readFileSync(url)).digest('hex').slice(0, 8);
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
