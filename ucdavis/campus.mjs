/* Reads the graduate student lists on the university's department websites, which often link to each student's own site. Used by find.mjs. */
const DEPARTMENTS = ('economics are polisci ps sociology history philosophy psychology linguistics anthropology communication english french german spanish classics religions asa chi aas nas gsws performingarts music arts arthistory complit humanities ' +
  'cs ece mae bme che cee mse bae engineering statistics math appliedmath physics chemistry eps geology ' +
  'ecology evolution eve mcb nutrition entomology plantsciences plantpathology plantbiology animalscience wfcb esp desp lawr foodscience wineserver ent humanecology humandevelopment hcd gdg ggg bmb microbiology mmi npb neuroscience pph epidemiology biostat biostats publichealth ' +
  'its education law gsm caes biology lettersandscience socialsciences cogsci cmb mind datalab ucd4ids morganlab cogcommscience culturalstudies sts hydscigrad hydrology soils grad gradgroup iad horticulture agronomy geography ggcp transportation energy tenergy').split(' ');
const LISTS = ['people/graduate-students', 'people/grad-students', 'people/grads', 'people/phd-students', 'people/students', 'people/on-the-job-market', 'person-type/student', 'person-type/students', 'person-type/graduate-student', 'person-type/graduate-students', 'person-type/phd-student', 'tags/graduate-student', 'tags/job-market', 'graduate-students', 'directory-of-people?classification=grad-students', 'people?classification=grad-students', 'people/graduate'];
const PERSON = /^\/(?:[\w-]+\/)*(?:people|person|directory|student|students|student-profile|profile|profiles|grads|graduate-students|grad-students)\/[\w.-]+\/?$/i;
const LISTED = new RegExp(`^/(?:${LISTS.map(l => l.split('?')[0]).join('|')})/?$`, 'i');

/* load: opens a page, or gives null. address: a website's address when it can be a personal site. plain: text without tags. welcome: what robots.txt says. */
export async function campus({load, address, plain, welcome}) {
  const out = [], put = (name, url) => { if (name && /\S\s+\S/.test(name) && name.length < 60) out.push({name, url, login: '', bio: 'graduate student at UC Davis', from: 'department'}); };
  const links = (html, base) => [...html.matchAll(/<a\b[^>]*?href\s*=\s*["']([^"']+)["'][^>]*>([\s\S]*?)<\/a>/gi)].map(m => { try { return {url: new URL(m[1].replace(/&amp;/g, '&'), base), text: plain(m[2].replace(/<[^>]+>/g, ' '))}; } catch { return null; } }).filter(Boolean);
  const outside = u => /(^|\.)ucdavis\.edu$/i.test(u.hostname) ? (/^\/~\w+/.test(u.pathname) ? address(u.href) : null) : address(u.href);
  let lists = 0, pages = 0; const stop = Date.now() + 6e5, read = [];
  const one = async dept => {
    const root = `https://${dept}.ucdavis.edu/`;
    if (!await welcome(root)) return;
    const seen = new Set(), people = new Map();
    for (const path of LISTS) for (let n = 0; n < 12; n++) {
      if (Date.now() > stop) return;
      const url = root + path + (n ? (path.includes('?') ? '&' : '?') + 'page=' + n : ''), page = await load(url, 1);
      if (!page || new URL(page.url).hostname !== new URL(root).hostname || !/grad|student|ph\.?d|job.market/i.test(page.url + (page.html.match(/<title[^>]*>([^<]*)/i) || [])[1])) break;
      const all = links(page.html, page.url); let who = '', added = 0;
      for (const {url: u, text} of all) {
        if (u.hostname === new URL(page.url).hostname && PERSON.test(u.pathname) && !LISTED.test(u.pathname)) {
          const key = u.origin + u.pathname;
          if (/\S\s+\S/.test(text)) who = text;
          if (!people.has(key)) { people.set(key, {name: '', site: false}); added++; }
          if (/\S\s+\S/.test(text)) people.get(key).name = text;
          continue;
        }
        const site = outside(u);
        if (site && !seen.has(site + who)) { seen.add(site + who); put(who, site); if (people.size) [...people.values()].at(-1).site = true; }
      }
      if (!n) { lists++; read.push(dept + '/' + path); }
      if (!added || !/[?&]page=/.test(page.html)) break;
    }
    const todo = [...people].filter(([, p]) => !p.site).slice(0, 300);
    await Promise.all([1, 2, 3].map(async () => {
      while (todo.length && Date.now() < stop) {
        const [url, p] = todo.pop(), page = await load(url, 1);
        if (!page) continue;
        pages++;
        const name = p.name || plain((page.html.match(/<h1[^>]*>([\s\S]*?)<\/h1>/i) || [])[1]?.replace(/<[^>]+>/g, ' ') || '');
        for (const {url: u} of links(page.html, page.url)) { const site = outside(u); if (site) put(name, site); }
      }
    }));
  };
  const queue = [...new Set(DEPARTMENTS)];
  await Promise.all(Array.from({length: 20}, async () => { while (queue.length) await one(queue.shift()).catch(() => {}); }));
  console.log(`${lists} student lists and ${pages} profiles read on campus, ${out.length} links: ${read.join(' ')}`);
  return out;
}
