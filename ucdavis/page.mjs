/* Makes index.html, the directory people see, from sites.json. Run: node ucdavis/page.mjs */
import {readFileSync, writeFileSync} from 'node:fs';

const here = new URL('./', import.meta.url), sites = JSON.parse(readFileSync(new URL('sites.json', here), 'utf8'));
const esc = s => s.replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);
const shown = u => { const x = new URL(u); return (x.hostname.replace(/^www\./, '') + decodeURI(x.pathname).replace(/\/(index\.html?)?$/, '')); };
const issue = (title, body) => esc(`https://github.com/BianLee/bianlee.github.io/issues/new?title=${encodeURIComponent(title)}&body=${encodeURIComponent(body)}`);
const ADD = issue('Add my site to the UC Davis list', 'My name:\nMy website:\nWhat I study or studied at UC Davis:\n');
const REMOVE = issue('Take my site off the UC Davis list', 'The website to take off:\n');
const COUNT = sites.length.toLocaleString('en');
const ABOUT = `Personal websites of ${COUNT} UC Davis students and alumni, in one list you can search.`;

writeFileSync(new URL('index.html', here), `<!DOCTYPE html>
<!-- Made by ucdavis/page.mjs. Change that file, not this one. -->
<html lang="en">
<head>
<meta charset="utf-8">
<title>UC Davis personal websites: students and alumni</title>
<meta name="description" content="${ABOUT}">
<link rel="canonical" href="https://bianlee.github.io/ucdavis/">
<meta property="og:title" content="UC Davis personal websites">
<meta property="og:description" content="${ABOUT}">
<meta property="og:url" content="https://bianlee.github.io/ucdavis/">
<meta name="viewport" content="width=device-width,initial-scale=1">
<link rel="icon" href="icon.svg">
<style>
@font-face{font-family:Overpass;src:url(../fifty-fast/fonts/overpass.woff2) format("woff2");font-weight:100 900;font-display:swap}
*{box-sizing:border-box;min-width:0}
body{margin:0 auto;max-width:1280px;padding:clamp(24px,6vw,64px) clamp(16px,4vw,32px);background:#f1f1f2;color:#000;font:400 15px/1.35 Overpass,"Segoe UI",sans-serif}
h1{margin:0 0 4px;font-size:26px;line-height:1.1;font-weight:700}
p{margin:0;color:#55555c}
p a{color:#000}
input{display:block;width:100%;margin:20px 0 12px;padding:14px;border:0;border-radius:14px;background:#fff;color:inherit;font:inherit;font-size:16px}
input::placeholder{color:#6b6b73;opacity:1}
ul{display:grid;grid-template-columns:repeat(auto-fill,minmax(min(100%,230px),1fr));gap:8px;margin:0;padding:0;list-style:none}
li a{display:block;height:100%;padding:10px 12px;border-radius:12px;background:#fff;color:inherit;text-decoration:none}
li a:hover{background:#e4e4e7}
a:focus-visible,input:focus-visible{outline:3px solid #000;outline-offset:2px}
h2{margin:0;font-size:16px;line-height:1.2;font-weight:600;overflow-wrap:anywhere}
li span{display:block;font-size:14px;color:#022851;overflow-wrap:anywhere}
li p{margin-top:4px;font-size:14px;display:-webkit-box;-webkit-box-orient:vertical;-webkit-line-clamp:2;overflow:hidden}
[hidden]{display:none!important}
footer{margin-top:32px;max-width:640px}
footer p+p{margin-top:8px}
</style>
</head>
<body>
<h1><span id="count" role="status">${COUNT}</span> UC Davis personal websites</h1>
<p>By students and alumni, found by a program that keeps looking every week. <a href="${ADD}">Add yours</a></p>
<main>
<input id="find" type="search" placeholder="Search names, sites and descriptions" aria-label="Search" autocomplete="off" hidden>
<ul>
${sites.map(s => `<li><a href="${esc(s.url)}" rel="noopener"><h2 dir="auto">${esc(s.name)}</h2><span>${esc(shown(s.url))}</span>${s.about ? `<p dir="auto">${esc(s.about)}</p>` : ''}</a></li>`).join('\n')}
</ul>
<p id="none" hidden>No site matches. <a href="${ADD}">Add yours</a></p>
</main>
<footer>
<p>The program lists people who say in public, on GitHub or on their own site, that they study or studied at UC Davis.</p>
<p>On the list and don't want to be? <a href="${REMOVE}">Ask to be taken off</a>.</p>
<p>Not run by or connected to UC Davis. Made by <a href="../">Bian Lee</a>.</p>
</footer>
<script>
const box = document.getElementById('find'), count = document.getElementById('count'), none = document.getElementById('none');
const plain = s => s.normalize('NFD').replace(/[\\u0300-\\u036f]/g, '').toLowerCase();
const rows = [...document.querySelectorAll('li')].map(li => [li, plain([...li.firstChild.children].map(x => x.textContent).join(' '))]);
const show = () => {
  const words = plain(box.value).split(/\\s+/).filter(Boolean);
  let n = 0;
  for (const [li, t] of rows) { const yes = words.every(w => t.includes(w)); li.hidden = !yes; n += yes; }
  count.textContent = n.toLocaleString('en');
  none.hidden = n > 0;
};
box.hidden = false; box.oninput = show; show();
</script>
</body>
</html>
`);
console.log(`${sites.length} sites on the page`);
