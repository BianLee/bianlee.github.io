// Copies the web game into www/ and adds the parts only the app has. The game itself is never edited here,
// so every change to ../fifty-fast reaches the app the next time this runs.
import {cpSync, readFileSync, rmSync, writeFileSync} from 'node:fs';
import {fileURLToPath} from 'node:url';
import {build} from 'esbuild';

const here = p => fileURLToPath(new URL(p, import.meta.url));
rmSync(here('www'), {recursive: true, force: true});
cpSync(here('../fifty-fast'), here('www'), {recursive: true});
for (const f of ['sw.js', 'manifest.webmanifest']) rmSync(here('www/' + f));   // the app is already offline and already installed

await build({entryPoints: [here('src/native.js')], outfile: here('www/native.js'), bundle: true, minify: true, format: 'iife', target: 'safari16'});
cpSync(here('src/native.css'), here('www/native.css'));

// native.js goes before the game's own scripts, because the game looks for FiftyFastApp as it runs.
let html = readFileSync(here('www/index.html'), 'utf8');
const swap = (from, to) => { if (!html.includes(from)) throw new Error('index.html no longer has ' + from); html = html.replace(from, () => to); };
swap('<link rel="manifest" href="manifest.webmanifest">', '');
swap('</head>', '<link rel="stylesheet" href="native.css"></head>');
swap('<script src="data.js', '<script src="native.js"></script><script src="data.js');   // map.js and start.js are in the head, before there is a page for native.js to use
writeFileSync(here('www/index.html'), html);
