/* Takes a small picture of each listed site's first screen, into shots/. Needs playwright-core and sharp, which the workflow installs.
   A site gets a picture when it has none, and a new one after half a year. "all" takes every picture again. shots.json holds the day each was taken. */
import {createHash} from 'node:crypto';
import {existsSync, mkdirSync, readFileSync, readdirSync, rmSync, writeFileSync} from 'node:fs';
import {key} from './find.mjs';

const here = new URL('./', import.meta.url), at = f => new URL('shots/' + f, here);
export const shotOf = url => createHash('sha1').update(key(url)).digest('hex').slice(0, 10) + '.webp';

async function main() {
  const {chromium} = await import('playwright-core'), sharp = (await import('sharp')).default;
  const sites = JSON.parse(readFileSync(new URL('sites.json', here), 'utf8')), today = new Date().toISOString().slice(0, 10), old = new Date(Date.now() - 180 * 864e5).toISOString().slice(0, 10);
  let taken = {}; try { taken = JSON.parse(readFileSync(new URL('shots.json', here), 'utf8')); } catch {}
  mkdirSync(at(''), {recursive: true});
  const wanted = new Set(sites.map(s => shotOf(s.url)));
  for (const f of readdirSync(at(''))) if (!wanted.has(f)) rmSync(at(f));
  for (const f of Object.keys(taken)) if (!wanted.has(f)) delete taken[f];
  const all = process.argv.includes('all'), todo = sites.filter(s => { const f = shotOf(s.url), day = (taken[f] || '').slice(0, 10); return all || !day || day < old || !existsSync(at(f)); }), total = todo.length, stop = Date.now() + 27 * 6e4;
  let good = 0; const again = [], bad = [];
  const sleep = ms => new Promise(r => setTimeout(r, ms));
  const save = async (image, f) => { writeFileSync(at(f), image); good++; taken[f] = today; };
  const small = png => sharp(png).resize(560, 350, {fit: 'cover', position: 'top'}).webp({quality: 62, effort: 6}).toBuffer();
  /* Patient: the second try for a site that gave no picture, with one page at a time and much more time. */
  const shoot = async (browser, s, patient) => {
    const f = shotOf(s.url), context = await browser.newContext({viewport: {width: 1280, height: 800}, acceptDownloads: false, serviceWorkers: 'block', reducedMotion: patient ? 'reduce' : 'no-preference'});
    try {
      const page = await context.newPage();
      page.on('dialog', d => d.dismiss().catch(() => {}));
      const r = await page.goto(s.url, {waitUntil: 'load', timeout: patient ? 45000 : 25000}).catch(e => { if (/Timeout/.test(e.message)) return null; throw e; });
      if (r && !r.ok() && r.status() !== 304) throw new Error('status ' + r.status());
      await page.waitForTimeout(patient ? 9000 : 3000);
      /* Some sites send every visitor on to a search engine. That isn't a picture of the site. */
      const end = new URL(page.url()).hostname; if (/^(www\.)?(google|bing|yahoo|duckduckgo)\.com$/.test(end)) { rmSync(at(f), {force: true}); throw new Error('sent on to ' + end); }
      const words = await Promise.race([page.evaluate(() => document.title + ' ' + (document.body?.innerText || '').slice(0, 1500)).catch(() => ''), sleep(8000).then(() => '')]);
      if (/domain (?:name |registration )?(?:is |has |may be )?(?:for sale|expired)|buy this domain|related searches|parked free/i.test(words)) { rmSync(at(f), {force: true}); throw new Error('parked'); }
      if (/^\s*(?:just a moment|attention required|access denied|403 forbidden|404|page not found|site not found)|verify(?:ing)? (?:that )?you are (?:a )?human|checking your browser|request is being verified/i.test(words)) throw new Error('an error or a check for robots: ' + words.slice(0, 40).replace(/\s+/g, ' '));
      const take = async () => { const png = await page.screenshot({timeout: patient ? 60000 : 15000}), {channels} = await sharp(png).stats(); return {flat: Math.max(...channels.slice(0, 3).map(c => c.stdev)) < 4, image: await small(png)}; };
      let pic = await take();
      /* An almost empty picture can be a page that is still opening. */
      if (pic.flat || pic.image.length < 3200) { await page.mouse.move(640, 400).catch(() => {}); await page.waitForTimeout(6000); const later = await take(); if (!later.flat && later.image.length >= pic.image.length) pic = later; }
      if (pic.flat) throw new Error('blank');
      await save(pic.image, f);
    } finally { await Promise.race([context.close().catch(() => {}), sleep(5000)]); }
  };
  /* The picture that a site names for links to it, when it can't be opened in a browser here. */
  const named = async s => {
    const ask = {signal: AbortSignal.timeout(15000), headers: {'user-agent': 'Mozilla/5.0 (compatible; personal-site-finder)'}}, r = await fetch(s.url, ask);
    if (!r.ok) throw new Error('status ' + r.status);
    const html = await r.text(), tag = (html.match(/<meta\b[^>]*(?:property|name)\s*=\s*["'](?:og:image|twitter:image)["'][^>]*>/i) || [])[0], src = (tag?.match(/content\s*=\s*["']([^"']+)["']/i) || [])[1];
    if (!src) throw new Error('names no picture');
    const p = await fetch(new URL(src.replace(/&amp;/g, '&'), r.url), {...ask, signal: AbortSignal.timeout(15000)}), data = Buffer.from(await p.arrayBuffer()), {width, height} = await sharp(data).metadata();
    if (!p.ok || width < 400 || height < 200) throw new Error('names only a small picture');
    await save(await small(data), shotOf(s.url)); console.log('named picture: ' + s.url);
  };
  /* One heavy page can hold up every other page in the same browser, so there are several, and each is replaced often. */
  const crew = (n, list, patient, fail) => Promise.all(Array.from({length: n}, async () => {
    let browser = null, used = 0;
    const shut = async () => { const b = browser; browser = null; used = 0; if (b) await Promise.race([b.close().catch(() => {}), sleep(5000)]); };
    while (list.length && Date.now() < stop) {
      const s = list.pop();
      if (used++ > 25) await shut();
      try { browser ||= await chromium.launch({channel: 'chrome'}); await shoot(browser, s, patient); }
      catch (e) { await fail(s, e.message.split('\n')[0].slice(0, 90)); if (/Timeout|closed/.test(e.message)) await shut(); }
    }
    await shut();
  }));
  await crew(9, todo, false, (s, why) => { again.push(s); if (!/^(?:page\.goto: net::ERR_HTTP|status|blank|page\.screenshot)/.test(why)) console.log(s.url + ' ' + why); });
  if (again.length) { console.log(again.length + ' get a second try'); await sleep(30000); }
  await crew(2, again, true, async (s, why) => {
    if (existsSync(at(shotOf(s.url)))) { bad.push(`${s.url} keeps its old picture: ${why}`); return; }
    if (/^parked|^sent on/.test(why)) { bad.push(`${s.url} ${why}`); return; }
    await named(s).catch(e => bad.push(`${s.url} ${why}, ${e.message.slice(0, 60)}`));
  });
  writeFileSync(new URL('shots.json', here), JSON.stringify(Object.fromEntries(Object.entries(taken).sort()), null, 0).replace(/,/g, ',\n') + '\n');
  console.log(`${good} pictures taken of ${total}, ${todo.length + again.length} left for next time\n${bad.join('\n')}`);
}
if (process.argv[1]?.endsWith('shots.mjs')) { await main(); process.exit(0); }
