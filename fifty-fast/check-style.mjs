/* Checks that every screen follows sizes.css, and that version.mjs has been run. Run before publishing: node fifty-fast/check-style.mjs
   Prints each line that doesn't, and exits with 1 if there are any. */
import {spawnSync} from 'node:child_process';
import {readFileSync, readdirSync} from 'node:fs';
import {dirname, join} from 'node:path';
import {fileURLToPath} from 'node:url';

const here = dirname(fileURLToPath(import.meta.url));
const read = f => readFileSync(join(here, f), 'utf8');
const names = new Set([...read('sizes.css').matchAll(/^(--[\w-]+):/gm)].map(m => m[1]));
const STEPS = [0, 1, 2, 4, 8, 12, 16, 24, 32, 48], WEIGHTS = ['400', '500', '600', '800', '100 900'];
const own = (v, kind) => v === 'inherit' || new RegExp(`^var\\(--${kind}-[a-z]+\\)$`).test(v) && names.has(v.slice(4, -1));
const spaced = v => (v.replace(/calc\((?:[^()]|\([^()]*\))*\)/g, '').match(/(?<![\w.-])\d*\.?\d+px/g) || []).every(n => STEPS.includes(parseFloat(n)));   // negative margins and calc() line things up, so they are left alone; 1px is a hairline

const RULES = [
  [/^font-size$/, v => own(v, 't'), 'text size: use a --t- name'],
  [/^font$/, v => v === 'inherit' || /(^|\s)var\(--t-[a-z]+\)/.test(v) && !/^700|\)\/1\./.test(v), 'use a --t- name, an --l- name and never 700'],
  [/^font-weight$/, v => v === 'inherit' || WEIGHTS.includes(v), 'weight: ' + WEIGHTS.slice(0, 4).join(', ')],
  [/^line-height$/, v => v === '1' || v === '48px' || own(v, 'l'), 'line height: 1 or an --l- name'],
  [/^border(-\w+)*-radius$/, v => v === '0' || v === '50%' || own(v, 'r'), 'corner: use an --r- name'],
  [/^border(-top|-right|-bottom|-left)?(-width)?$/, v => !/(?<![\d.])(?!1px|1\.8px)[\d.]+px/.test(v), 'border: none, or 1px of --rule inside a list'],
  [/^(margin(-[\w-]+)?|gap|row-gap|column-gap)$/, spaced, 'space: ' + STEPS.slice(2).join(', ') + 'px']
];

const wrong = [];
let seen = 0;
for (const file of readdirSync(here).filter(f => /\.(css|html)$/.test(f) && f !== 'sizes.css')) {
  const text = read(file).replace(/\/\*[\s\S]*?\*\/|<script[\s\S]*?<\/script>/g, c => c.replace(/[^\n]/g, ' '));
  if (file.endsWith('.html') && !text.includes('sizes.css')) wrong.push(`${file}: doesn't load sizes.css`);
  text.split('\n').forEach((line, i) => {
    for (const [, name, value] of line.matchAll(/(?<=[{;"\s])([a-z-]+)\s*:\s*([^;}"]+)/g)) {
      const rule = RULES.find(r => r[0].test(name)), v = value.replace('!important', '').trim();
      if (!rule) continue;
      seen++;
      if (!rule[1](v)) wrong.push(`${file}:${i + 1}  ${name}:${v}  (${rule[2]})`);
    }
    for (const [, name] of line.matchAll(/var\((--[trplhb]-[\w-]+)\)/g)) if (!names.has(name)) wrong.push(`${file}:${i + 1}  ${name} is not in sizes.css`);
  });
}
for (const file of readdirSync(here).filter(f => f.endsWith('.js')))
  read(file).split('\n').forEach((line, i) => {
    for (const [, size] of line.matchAll(/'font-size': ([^}]+?) \* u/g)) if (size.match(/\b\d+\b(?! *\*)/g).some(n => n !== '13' && n !== '15')) wrong.push(`${file}:${i + 1}  names on a map are 13 or 15`);
    if (/\.style\.(font|margin|padding|gap|borderRadius)|font-size:\s*\d/.test(line)) wrong.push(`${file}:${i + 1}  sizes belong in the stylesheets`);
  });

// Lines git leaves behind when two people changed the same place. Once published by mistake, 28 December 2026.
for (const file of readdirSync(here).filter(f => /\.(css|html|js|mjs)$/.test(f)))
  read(file).split('\n').forEach((line, i) => { if (/^(<{7} |={7}$|>{7} )/.test(line)) wrong.push(`${file}:${i + 1}  unfinished merge`); });

// Every photo needs both kinds: older browsers can't show .avif (PHOTO_TYPE in index.html).
const photos = new Set(readdirSync(join(here, 'photos')));
for (const file of photos) { const twin = file.endsWith('.avif') ? file.replace(/avif$/, 'webp') : file.replace(/webp$/, 'avif'); if (!photos.has(twin)) wrong.push(`photos/${file} has no ${twin}`); }

console.log(wrong.length ? wrong.join('\n') + `\n${wrong.length} to fix` : `Sizes match on all screens (${seen} checked)`);
const old = spawnSync(process.execPath, [join(here, 'version.mjs'), '--check'], {stdio: 'inherit'}).status;
process.exitCode = wrong.length || old ? 1 : 0;
