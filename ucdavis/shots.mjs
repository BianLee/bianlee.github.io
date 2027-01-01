/* Takes a small picture of each listed site's first screen, into shots/. Needs playwright-core and sharp, which the workflow installs.
   A site gets a picture when it has none, and a new one after half a year. shots.json holds the day each was taken. */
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
  /* A site that gave no picture isn't tried again for a month. */
  const month = new Date(Date.now() - 30 * 864e5).toISOString().slice(0, 10);
  const todo = sites.filter(s => { const f = shotOf(s.url), day = (taken[f] || '').slice(0, 10); return !day || day < (existsSync(at(f)) ? old : month); }), total = todo.length, stop = Date.now() + 20 * 6e4;
  let good = 0; const bad = [];
  /* One heavy page can hold up every other page in the same browser, so there are several, and each is replaced often. */
  await Promise.all(Array.from({length: 8}, async () => {
    let browser = null, used = 0;
    const shut = async () => { const b = browser; browser = null; used = 0; if (b) await Promise.race([b.close().catch(() => {}), new Promise(r => setTimeout(r, 5000))]); };
    while (todo.length && Date.now() < stop) {
      const s = todo.pop(), f = shotOf(s.url); let slow = false;
      if (used++ > 25) await shut();
      browser ||= await chromium.launch({channel: 'chrome'});
      const context = await browser.newContext({viewport: {width: 1280, height: 800}, acceptDownloads: false, serviceWorkers: 'block'});
      try {
        const page = await context.newPage();
        page.on('dialog', d => d.dismiss().catch(() => {}));
        const r = await page.goto(s.url, {waitUntil: 'load', timeout: 25000}).catch(e => { if (/Timeout/.test(e.message)) return null; throw e; });
        if (r && !r.ok()) throw new Error('status ' + r.status());
        await page.waitForTimeout(3000);
        /* Some sites send every visitor on to a search engine. That isn't a picture of the site. */
        const end = new URL(page.url()).hostname; if (/^(www\.)?(google|bing|yahoo|duckduckgo)\.com$/.test(end)) { rmSync(at(f), {force: true}); throw new Error('sent on to ' + end); }
        const png = await page.screenshot({timeout: 15000}), image = sharp(png), {channels} = await image.stats();
        /* One flat color means that the page didn't draw. */
        if (Math.max(...channels.slice(0, 3).map(c => c.stdev)) < 4) throw new Error('blank');
        await image.resize(560, 350).webp({quality: 62, effort: 6}).toFile(at(f).pathname);
        good++; taken[f] = today;
      } catch (e) { bad.push(`${s.url} ${e.message.split('\n')[0].slice(0, 80)}`); slow = /Timeout|closed/.test(e.message); if (!slow) taken[f] = today; }
      await Promise.race([context.close().catch(() => {}), new Promise(r => setTimeout(r, 5000))]);
      if (slow) await shut();
    }
    await shut();
  }));
  writeFileSync(new URL('shots.json', here), JSON.stringify(Object.fromEntries(Object.entries(taken).sort()), null, 0).replace(/,/g, ',\n') + '\n');
  console.log(`${good} pictures taken of ${total}, ${todo.length} left for next time\n${bad.join('\n')}`);
}
if (process.argv[1]?.endsWith('shots.mjs')) { await main(); process.exit(0); }
