/* Finds personal websites of UC Davis students and alumni and writes them to sites.json. page.mjs makes the page from that.
   GitHub runs this every week (.github/workflows/ucdavis.yml). By hand: GITHUB_TOKEN=... node ucdavis/find.mjs

   It looks at: people on GitHub who mention UC Davis or live in Davis, people whose projects there mention UC Davis or its
   classes and the teammates on those projects, people whom several listed people follow or are followed by, the address that
   someone's name would have (anasmith.com), the members of clubs and labs on GitHub, code there that mentions UC Davis, people
   who are new or changed in ORCID, researchers in DBLP, profiles on Bluesky, the addresses in own.json, and the sites that listed people link to. Most departments' own pages turn programs
   away, so their student lists aren't read here.

   A site is listed when all of this is true:
   - Its owner says in public that they study or studied at UC Davis, in their GitHub bio or
     profile or on the site itself, or their department lists them as a student.
   - They don't say they are staff or faculty, unless the site says that they have a degree from UC Davis.
   - The site opens, carries its owner's name, and doesn't ask search engines to stay away.

   own.json is the list kept by hand: "add" is always listed, "look" are addresses to check like any other
   ("listed" means that a department's student list names the person), and "hide" (an address such as example.com) never is. */
import {readFileSync, writeFileSync} from 'node:fs';
import {resolve4} from 'node:dns/promises';
import {tags} from './tags.mjs';

const here = new URL('./', import.meta.url), read = f => JSON.parse(readFileSync(new URL(f, here), 'utf8'));
const own = read('own.json');
/* People who list UC Davis as their school in ORCID or Wikidata, with the website they give there. */
let registers = []; try { registers = read('people.json'); } catch {}
own.look.push(...registers.map(x => ({...x, register: true})));
let old = []; try { old = read('sites.json'); } catch {}

const DAVIS = /\bUC[\s-]?Davis\b|\bucdavis\b|\bUniversity of California\s*[,@–-]?\s*(?:at\s+)?Davis\b/gi;
const STUDENT = /\bstudent|\bundergrad|\bmajor(?:ing|ed)?\b|\bfreshman|\bsophomore|\b(?:junior|senior) (?:at|@|in|year|studying|cs|computer)|\b(?:1st|2nd|3rd|4th|5th|first|second|third|fourth|final)[- ]year|\bclass of\b|['’‘]\d\d\b|\b[BM]\.?(?:S|A|Sc|Eng)\b\.?|\bbachelor|\bmaster['’]?s\b|\bph\.?\s?d\b|\balum|\bgraduat|\bgrad\b|\bdegree\b|\bstud(?:y|ies|ying|ied)\b|\b(?:cs|cse|computer science|computer engineering|statistics|math(?:ematics)?|economics|data science|cognitive science|electrical engineering)\s*(?:@|at|,|\||-|–|•|·)?\s*(?:the\s+)?(?:UC|University)/i;
const STAFF = /\bprofessor|\bfaculty\b|\blecturer|\bpost-?doc|\binstructor\b|\blibrarian|\bstaff\b|\bprincipal investigator|\bsysadmin|\bprogrammer at uc|\bemeritus/i;
const SELFSTAFF = /\b(?:i am|i['’]?m|is|as) (?:currently )?(?:an?|the)?\s*(?:[\w-]+ ){0,3}(?:professor|lecturer|postdoc\w*|post-doc\w*|librarian|instructor|staff)\b|\bresearcher at (?:the )?(?:UC|University of California)/i;
const HERE = /\b(?:professor|lecturer|faculty|instructor|post-?doc\w*|scientist|staff)\b[^.]{0,90}\b(?:UC[\s-]?Davis|University of California\s*[,@–-]?\s*(?:at\s+)?Davis)\b/i;
/* An online course from UC Davis, such as the SQL one on Coursera, doesn't make a student. */
const COURSE = /certificat|certified|coursera|speciali[sz]ation|credential|\bedx\b|\bmooc\b/i;
/* Labs, clubs and shops. */
const GROUP = /\blab(?:oratory)?\s*$|lab\b(?=\s*(?:at|within|is|investigates|explores|uncovers|[|–—-]))|\bgroup at\b|\bwe are (?:a|an|the|in)\b|\bour (?:team|lab|group|research)\b|\b(?:student-run|shuttle)\b/i;
const GROUPNAME = /\b(?:library|club|association|organization|society|department|institute|research group|games)\b/i;
/* Not personal sites: profiles, link pages, shops and files. */
const ELSEWHERE = /(^|\.)(linkedin\.com|lnkd\.in|github\.com|gist\.github\.com|twitter\.com|x\.com|instagram\.com|facebook\.com|fb\.com|youtube\.com|youtu\.be|t\.me|discord\.(gg|com)|medium\.com|linktr\.ee|beacons\.ai|devpost\.com|leetcode\.com|kaggle\.com|scholar\.google\.com|google\.com|goo\.gl|bit\.ly|tinyurl\.com|orcid\.org|researchgate\.net|stackoverflow\.com|soundcloud\.com|spotify\.com|tiktok\.com|twitch\.tv|steamcommunity\.com|dropbox\.com|notion\.so|figma\.com|behance\.net|huggingface\.co|npmjs\.com|dev\.to|codepen\.io|gitlab\.com|wikipedia\.org|apple\.com|amazon\.com|bsky\.app|threads\.net|alphaxiv\.org|redhat\.com|tableau\.com|itch\.io|app\.notion\.com|handshake\.com|joinhandshake\.com|example\.com)$/i;
const PARKED = /domain (?:name )?(?:is |may be )?for sale|buy this domain|domain has expired|parked (?:free|domain)|account suspended|there isn['’]t a github pages site here|deployment_not_found|has not yet uploaded|site not found/i;
const DULL = /recommend this wordpress|first to know when we launch|create[- ]react[- ]app|create next app|generated by|web site created|vite \+|lorem ipsum|awesome description|describe your website|astro description|(?:made|created) (?:with|in) (?:framer|notion|v0)|github pages source|flutter project|your name|@[\w-]+\.\w|\d{3}[-. )]+\d{3}[-. ]\d{4}|ai workspace|short excerpt|under construction|jekyll|hugo|template|theme for|wordpress site/i;
/* Words that say nothing when they stand next to only a name. */
const FILLER = /^(?:an?|the|of|for|and|my|his|her|their|is|this|in|on|to|as|me|by|hi|welcome|here|s|personal|academic|professional|online|portfolio|porfolio|website|web|site|page|homepage|home|blog|resume|cv|about|work|works|projects|data|analytics|showcasing|developer|showcase|i|m)$/i;
const empty = (about, name) => { const n = name.toLowerCase(); return about.split(/[^\p{L}\p{N}]+/u).filter(w => w && !FILLER.test(w) && !n.includes(w.toLowerCase())).length < 2; };

const sleep = ms => new Promise(r => setTimeout(r, ms));
const host = u => new URL(u).hostname.replace(/^www\./, '').toLowerCase();
/* One address per site, however it was typed. */
export const key = u => { const x = new URL(u); return (host(u) + x.pathname.replace(/\/(index\.html?)?$/, '')).toLowerCase(); };
const ENT = {amp: '&', lt: '<', gt: '>', quot: '"', apos: "'", nbsp: ' ', ndash: '–', mdash: '—', rsquo: '’', lsquo: '‘', middot: '·', bull: '•', copy: '©'};
const plain = s => s.replace(/&(#x?[\da-f]+|\w+);/gi, (m, e) => e[0] === '#' ? String.fromCodePoint(Math.min(0x10ffff, /^#x/i.test(e) ? parseInt(e.slice(2), 16) : +e.slice(1)) || 32) : ENT[e.toLowerCase()] ?? m).replace(/[\u0000-\u001f\u007f-\u009f\u200b-\u200f\u2028-\u202f\u2060-\u206f\ufeff\s]+/g, ' ').trim();
const text = html => plain(html.replace(/<(script|style|noscript|svg)\b[\s\S]*?<\/\1>/gi, ' ').replace(/<[^>]+>/g, ' '));

/* Nor does the coding bootcamp that another company runs under the university's name. */
const CAMP = /^(?:['’]s?)?(?:[ :|-]+[\w&-]+){0,5}[ -]+(?:boot ?camp|full[ -]stack web development)/i;
const CLUB = /\bUC[\s-]?Davis\b|\bucdavis\b|\bUniversity of California\s*[,@–-]?\s*(?:at\s+)?Davis\b|\bAggie ?Works\b|\bCode ?Lab\b|\bHack ?Davis\b|\bCattlelog\b|\bCalifornia Aggie\b|\btheaggie\.org\b/i;
/* True when the words next to "UC Davis" are about being a student there. */
export function studies(s) {
  for (const m of s.matchAll(DAVIS)) {
    const near = n => s.slice(Math.max(0, m.index - n), m.index + m[0].length + n);
    if (STUDENT.test(near(90)) && !COURSE.test(near(160)) && !CAMP.test(s.slice(m.index + m[0].length, m.index + 120))) return true;
  }
  return false;
}
export const staff = s => STAFF.test(s);

function address(s) {
  try {
    s = s.trim();
    const u = new URL(/^https?:\/\//i.test(s) ? s : 'https://' + s);
    if (!/^https?:$/.test(u.protocol) || u.username || u.port || !/\.[a-z]{2,}$/i.test(u.hostname) || (ELSEWHERE.test(u.hostname) && u.hostname !== 'sites.google.com') || /\.(pdf|docx?|png|jpe?g)$/i.test(u.pathname)) return null;
    u.hash = ''; u.search = '';
    return u.href;
  } catch { return null; }
}

/* False when robots.txt asks every robot to stay away from the whole site. */
async function welcome(url) {
  try {
    const r = await fetch(new URL('/robots.txt', url), {signal: AbortSignal.timeout(6000), headers: {'user-agent': 'Mozilla/5.0 (compatible; personal-site-finder)'}});
    if (!r.ok || /html/i.test(r.headers.get('content-type') || '')) { await r.body?.cancel(); return true; }
    const all = (await r.text()).slice(0, 20000).replace(/#.*/g, '').match(/user-agent:\s*\*\s*\n([\s\S]*?)(?=user-agent:|$)/i);
    return !all || !/^\s*disallow:\s*\/\s*$/im.test(all[1]) || /^\s*allow:/im.test(all[1]);
  } catch (e) { return /ENOTFOUND|ECONNREFUSED/.test(e.cause?.code) ? null : true; }
}

async function script(url) {
  try {
    const r = await fetch(url, {signal: AbortSignal.timeout(15000), headers: {'user-agent': 'Mozilla/5.0 (compatible; personal-site-finder)'}});
    if (!r.ok || !/javascript/i.test(r.headers.get('content-type') || '') || +r.headers.get('content-length') > 4e6) { await r.body?.cancel(); return ''; }
    return (await r.text()).slice(0, 4e6);
  } catch { return ''; }
}

/* Sites that answered but turned the finder away. They are still there, so a listed one stays listed. */
const refused = new Set();
async function load(url, tries = 2) {
  for (const u of url.startsWith('http:') ? [url.replace('http:', 'https:'), url] : Array(tries).fill(url)) try {
    const r = await fetch(u, {signal: AbortSignal.timeout(15000), headers: {'user-agent': 'Mozilla/5.0 (compatible; personal-site-finder)', accept: 'text/html'}});
    if (!r.ok || !/html/i.test(r.headers.get('content-type') || '') || /noindex/i.test(r.headers.get('x-robots-tag') || '')) { await r.body?.cancel(); if ([401, 403, 429].includes(r.status)) refused.add(host(u)); if (r.ok || (r.status < 500 && url.startsWith('https:'))) return null; continue; }
    const parts = []; let size = 0;
    for await (const c of r.body) { parts.push(c); if ((size += c.length) > 1.5e6) break; }
    return {url: r.url, html: Buffer.concat(parts).toString('utf8')};
  } catch {}
  return null;
}
const meta = (html, name) => {
  for (const t of html.match(/<meta\b[^>]*>/gi) || []) if (new RegExp(`(?:name|property)\\s*=\\s*["']?${name}["'\\s/>]`, 'i').test(t)) { const c = t.match(/content\s*=\s*(?:"([^"]*)"|'([^']*)')/i); if (c) return plain(c[1] ?? c[2]); }
  return '';
};
const short = (s, n) => s.length <= n ? s : s.slice(0, n).replace(/\s+\S*$/, '').replace(/[\s,;:.–-]+$/, '') + '…';

/* The person's name when a page's title is one, such as "Ana Lopez | Portfolio". */
const owner = title => { const t = title.split(/\s+[|–—•·:-]\s+|\s*[|•·]\s*|['’]s\s/)[0].replace(/^(?:hi,? |hello,? )?(?:i['’]?m |home$|welcome.*)/i, '').trim(); return /^\p{Lu}[\p{L}.'’-]+(?: \p{Lu}[\p{L}.'’-]*){1,3}$/u.test(t) && !/\b(?:uc|university|davis lab|portfolio|website|home|page|untitled|news|blog|the)\b/i.test(t) ? t : ''; };
/* A bio that says UC Davis and nothing else. */
const BARE = /^[\W_]*(?:uc ?davis|ucdavis)[\W_]*$/i;
/* Links to other people's sites. */
const around = (html, base) => [...html.matchAll(/<a\b[^>]*?href\s*=\s*["'](https?:\/\/[^"']+)["']/gi)].map(m => address(m[1].replace(/&amp;/g, '&'))).filter(u => u && host(u) !== host(base) && !/\.(?:edu|gov|org)$/i.test(new URL(u).hostname) && new URL(u).pathname.split('/').filter(Boolean).length < 2);

const label = ({level, status, year, fields = []}) => ({...(status && {status}), ...(level && {level}), ...(fields.length && {fields}), ...(year && {year})});

/* An old address that a betting site or shop has taken over. */
const TAKEN = /\bonline casinos?\b|\bcasino (?:experience|games|bonus)\b|\bpokies\b|\bslot (?:gacor|online)\b|\bsitus (?:judi|slot)\b|\bsports?book\b|\bbetting (?:site|odds)\b|\btogel\b/i;
/* What the directory shows for one site, or why it isn't listed. */
async function look({name, login, url, bio, sure, loose, listed, guess, register, club}) {
  const may = sure || await welcome(url);
  if (!may) return {why: may === null ? 'does not open' : 'asks not to be indexed'};
  const page = await load(url);
  if (!page) return {why: 'does not open'};
  const {html} = page, words = text(html), title = plain((html.match(/<title[^>]*>([\s\S]*?)<\/title>/i) || [])[1] || '');
  const final = address(page.url);
  if (!final || /\.(?:gov|mil)$/.test(new URL(final).hostname)) return {why: 'leads elsewhere'};
  if (/noindex/i.test(meta(html, 'robots'))) return {why: 'asks not to be indexed'};
  /* The pages about the person, and the script of a site that is empty until its script writes the page. */
  let found = null;
  const deeper = async () => {
    if (found) return found;
    found = [];
    const {hostname, pathname} = new URL(final);
    const same = (html.match(/href\s*=\s*["'][^"'#]*(?:about|education|resume|bio|experience|cv)[^"'#]*["']/gi) || []).map(x => { try { return new URL(x.replace(/^[^"']*["']|["']$/g, ''), final); } catch { return null; } })
      .filter(x => x && x.hostname === hostname && !/\.\w{2,4}$/.test(x.pathname.replace(/\.html?$/, '')) && x.pathname !== pathname);
    for (const href of [...new Set(same.map(x => x.origin + x.pathname))].slice(0, 2)) { const more = await load(href, 1), t = more && text(more.html); if (t && !SELFSTAFF.test(t.slice(0, 1500))) found.push(t); }
    if (words.length < 1500) {
      const own = (html.match(/<script\b[^>]*\bsrc\s*=\s*["'][^"']+["']/gi) || []).map(x => { try { return new URL(x.replace(/^[\s\S]*\bsrc\s*=\s*["']|["']$/gi, ''), final); } catch { return null; } }).filter(x => x && x.hostname === hostname);
      for (const src of own.slice(-4)) { const js = await script(src.href); if (js && !SELFSTAFF.test(js.slice(0, 200))) found.push(js); }
    }
    return found;
  };
  if (!sure) {
    if (PARKED.test(title + ' ' + meta(html, 'description') + ' ' + words.slice(0, 3000)) || TAKEN.test(title + ' ' + meta(html, 'description') + ' ' + words.slice(0, 1500))) return {why: 'parked'};
    const {hostname, pathname} = new URL(final), about = meta(html, 'description'), lead = `${title} . ${about}`;
    /* Found through a link, so nobody has said whose it is: the title has to be a name that is also in the address. */
    if (loose) { name = owner(title); if (!name) return {why: 'not clearly theirs'}; }
    const mine = [...(name || '').split(/[^\p{L}]+/u).filter(w => w.length > 2), login || ''].filter(Boolean).map(w => w.toLowerCase());
    const inHost = mine.some(w => hostname.toLowerCase().includes(w)), inPath = mine.some(w => pathname.toLowerCase().includes(w));
    const said = new Set((lead + ' ' + words.slice(0, 20000)).toLowerCase().split(/[^\p{L}\p{N}-]+/u));
    if (loose && !inHost && !inPath) return {why: 'not clearly theirs'};
    if (!inHost && !inPath && !mine.some(w => said.has(w))) return {why: 'not clearly theirs'};
    /* A page deep inside someone else's website is a profile, and the university's own pages are the departments'. */
    if (!inHost && hostname !== 'sites.google.com' && (/^\/[^/]+\/[^/]/.test(pathname) || /\/(?:author|person|people|profile|staff)\//i.test(pathname))) return {why: 'not clearly theirs'};
    if (/(^|\.)ucdavis\.edu$/i.test(hostname) && !inHost && !pathname.startsWith('/~')) return {why: 'lab, club or business'};
    if (GROUPNAME.test(`${name} ${title}`) || GROUP.test(name || '') || GROUP.test(title) || GROUP.test(about) || /(?:^|[.-])(?:\w*lab)(?:\.(?:org|com|net)|-|\.github\.io)/i.test(hostname)) return {why: 'lab, club or business'};
    /* An address made from a name can be another person's with the same name, so the site has to say UC Davis itself or link to the profile. */
    if (guess && !login) bio = '';
    else if (guess && !html.toLowerCase().includes('github.com/' + login.toLowerCase())) bio = '';
    /* Many alumni teach somewhere now. They count when the site says what they studied at UC Davis and not that they work there. */
    const was = tags([about, words]), alum = (listed || (was.status === 'Alumni' && was.level)) && !HERE.test(lead + ' . ' + words.slice(0, 1500));
    if (!alum && (staff(bio) || staff(lead) || SELFSTAFF.test(lead + ' ' + words.slice(0, 1500)) || /\bprofessor\b/i.test(words.slice(0, 160)))) return {why: 'staff or faculty'};
    /* Professors have pages on the university's own computers too, and often only say "Professor" under their name. */
    if (/(^|\.)ucdavis\.edu$/i.test(hostname) && staff(words.slice(0, 2500)) && !/\b(?:student|candidate)\b/i.test(words.slice(0, 400))) return {why: 'staff or faculty'};
    /* A member of a student club is a student there ("club" in own.json), so their site only has to show that it is about that person and not a namesake. */
    const ok = t => studies(t) || (club && CLUB.test(t));
    if (!ok(bio) && !ok(about + ' . ' + words) && !(BARE.test(bio) && STUDENT.test(words))) {
      const more = await deeper();
      if (!more.some(ok)) return {why: 'does not say UC Davis'};
    }
  }
  /* The tags: first from the site's first page and the bio, then from its other pages when something is missing. */
  /* A register says that someone studied at UC Davis, and its own tags are added later, so the words that stand for it say nothing here. */
  const told = register ? '' : bio;
  let said = tags([meta(html, 'description'), words, told]);
  if (!said.level || !said.fields.length || !said.year) { const more = await deeper(); if (more.length) said = tags([meta(html, 'description'), words, ...more, told]); }
  const real = name && /\S\s+\S/.test(name.trim()) ? name : '';
  /* A title such as "Museum Exhibit" looks like a name too, so it has to share something with what is known. */
  const titled = owner(title), known = `${name || ''} ${login || ''} ${host(final)}`.toLowerCase();
  const shown = (real || (titled.toLowerCase().split(/\s+/).some(w => w.length > 2 && known.includes(w)) ? titled : name) || '').replace(/^dr\.?\s+(?=\S+\s)|,?\s+(?:ph\.?\s?d|m\.?d|d\.?v\.?m)\.?$/gi, '').replace(/^about\s+|\s*(?:['’]s)?\s*(?:homepage|personal (?:web)?site|的博客)$/gi, '');
  if (!shown || /\d|\b(?:analyst|engineer|developer|designer|portfolio|website|uc davis|courses)\b/i.test(shown)) return {why: 'no name'};
  const clean = plain(plain(shown).replace(/\s*[([].*$/, '').replace(/[^\p{L}\p{N}.'’ -]/gu, '')) || plain(shown);
  const neat = clean === clean.toLowerCase() || (clean === clean.toUpperCase() && clean.length > 4) ? clean.toLowerCase().replace(/(^|[\s-])\p{L}/gu, c => c.toUpperCase()) : clean;
  let about = meta(html, 'description') || meta(html, 'og:description');
  if (DULL.test(about) || empty(about, neat)) about = '';
  /* Without a description on the site, the one on the owner's GitHub profile. */
  if (!about) { about = plain((bio || '').replace(/ \. [^.]*$/, '')); if (login === '' || about.length < 12 || DULL.test(about) || /^graduate student at UC Davis$/.test(about) || empty(about, neat)) about = ''; }
  return {site: {name: short(neat, 48), url: final, about: short(about, 130), ...label(said), ...(login ? {login} : {})}, say: said.say, links: around(html, final)};
}

const TOKEN = process.env.GITHUB_TOKEN;
async function ask(query, variables) {
  for (let i = 0; ; i++) {
    const r = await fetch('https://api.github.com/graphql', {method: 'POST', headers: {authorization: 'Bearer ' + TOKEN, 'content-type': 'application/json', 'user-agent': 'personal-site-finder'}, body: JSON.stringify({query, variables})}).catch(e => ({ok: false, status: e.message}));
    const d = r.ok ? await r.json().catch(() => null) : null;
    if (d?.data?.search) return d.data.search;
    if (i === 4) throw new Error('GitHub search failed: ' + (d ? JSON.stringify(d.errors) : r.status || 'no answer'));
    await sleep(15000 * (i + 1));
  }
}
/* One question to GitHub with many parts. Accounts that are gone come back empty. */
async function graph(query) {
  for (let i = 0; i < 4; i++) {
    const d = await fetch('https://api.github.com/graphql', {method: 'POST', signal: AbortSignal.timeout(60000), headers: {authorization: 'Bearer ' + TOKEN, 'content-type': 'application/json', 'user-agent': 'personal-site-finder'}, body: JSON.stringify({query})}).then(r => r.json()).catch(() => null);
    if (d?.errors && !Object.values(d.data || {}).some(Boolean)) console.log('::warning::GitHub: ' + JSON.stringify(d.errors[0]).slice(0, 200));
    if (d?.data) return d.data;
    await sleep(8000 * (i + 1));
  }
  console.log('::warning::GitHub did not answer a question about ' + query.length + ' characters of names');
  return null;
}
const PAGES = 'repositories(first:20,privacy:PUBLIC,isFork:false,ownerAffiliations:OWNER,orderBy:{field:PUSHED_AT,direction:DESC}){nodes{name homepageUrl}}';
const USERS = `query($q:String!,$after:String){search(type:USER,query:$q,first:50,after:$after){userCount pageInfo{hasNextPage endCursor} nodes{... on User{login name bio company websiteUrl ${PAGES}}}}}`;
const TEAMS = 'query($q:String!,$after:String){search(type:REPOSITORY,query:$q,first:50,after:$after){repositoryCount pageInfo{hasNextPage endCursor} nodes{... on Repository{name homepageUrl owner{login ... on User{name bio company websiteUrl}} mentionableUsers(first:10){nodes{login name bio company websiteUrl}}}}}}';
const REPOS = 'query($q:String!,$after:String){search(type:REPOSITORY,query:$q,first:100,after:$after){repositoryCount pageInfo{hasNextPage endCursor} nodes{... on Repository{name homepageUrl description owner{login ... on User{name bio company websiteUrl}}}}}}';
async function* every(query, q) {
  for (let after = null; ;) {
    const s = await ask(query, {q, after});
    yield* s.nodes;
    if (!s.pageInfo.hasNextPage) return;
    after = s.pageInfo.endCursor;
  }
}

/* The classes and events whose names only UC Davis uses. */
const QUICK = process.argv.includes('quick');
const CLASSES = ['ecs10', 'ecs 36', 'ecs 50', 'ecs 154', 'ecs 162', 'ecs 170', 'ecs 171', 'ecs 189', 'ecs 193', 'eec 172', 'ecs163', 'ecs116', 'ecs111', 'ecs130', 'ecs175', 'ecs178', 'ecs251', 'ecs260', 'ecs289', 'eec170', 'sta141', 'sta 141', 'sta 160', 'sta 137', 'mat 167', 'codelabdavis', 'uc davis', 'ucdavis', 'ecs32', 'ecs36', 'ecs50', 'ecs120', 'ecs122', 'ecs140', 'ecs150', 'ecs152', 'ecs154', 'ecs160', 'ecs162', 'ecs165', 'ecs170', 'ecs171', 'ecs174', 'ecs188', 'ecs189', 'ecs193', 'ecs235', 'eec172', 'eec180', 'hackdavis', 'aggieworks'];

async function main() {
  const found = new Map(), people = new Map();
  const put = (login, name, site, bio, from) => { const url = site && address(site); if (!url) return false; if (!found.has(key(url))) found.set(key(url), {login, name: name || '', url, bio, from}); return true; };
  const say = u => `${u.bio || ''} . ${u.company || ''}`;
  const person = (u, from) => {
    if (!u?.login || !('bio' in u)) return;
    const seen = people.get(u.login) || {login: u.login, name: u.name, bio: say(u), from, site: put(u.login, u.name, u.websiteUrl, say(u), from), pages: false};
    people.set(u.login, seen);
    for (const r of u.repositories?.nodes || []) page(seen, r);
  };
  /* A project that is the person's website: login.github.io, or one called portfolio with an address. */
  const page = (p, r) => {
    if (r.name.toLowerCase() === p.login.toLowerCase() + '.github.io') { p.pages = true; if (!p.site) p.site = put(p.login, p.name, r.homepageUrl, p.bio, p.from) || put(p.login, p.name, 'https://' + r.name, p.bio, p.from); }
    else if (!p.site && r.homepageUrl && /portfolio|personal|website|resume|homepage/i.test(r.name)) p.site = put(p.login, p.name, r.homepageUrl, p.bio, p.from);
  };
  /* One search gives at most 1,000 results, so each is split by date. */
  const year = new Date().getFullYear(), years = ['<2013-01-01'], halves = ['<2016-01-01'];
  for (let y = 2013; y <= year; y++) years.push(`${y}-01-01..${y}-12-31`);
  for (let y = 2016; y <= year; y++) halves.push(`${y}-01-01..${y}-06-30`, `${y}-07-01..${y}-12-31`);
  const searches = [];
  for (const q of ['"UC Davis" in:bio', 'ucdavis in:bio', 'davis in:bio', 'location:Davis', 'location:"UC Davis"']) for (const y of years) searches.push([USERS, `${q} type:user created:${y}`]);
  for (const q of ['"UC Davis" in:readme,description', 'ucdavis in:readme,description,name']) for (const y of halves) searches.push([REPOS, `${q} fork:false created:${y}`]);
  for (const c of CLASSES) searches.push([TEAMS, `${c} in:name,description fork:true`]);
  for (const q of ['hackdavis in:readme', '"hack davis" in:readme,description', '"aggieworks" in:readme', '"codelab" davis in:readme', '"UC Davis" class project in:readme', '"UC Davis" "final project" in:readme', '"UC Davis" team in:readme']) searches.push([TEAMS, `${q} fork:false`]);
  let missed = 0;
  const github = async () => {
    await Promise.all([1, 2, 3].map(async () => {
      while (searches.length) {
        const [query, q] = searches.shift();
        try {
          for await (const r of every(query, q)) if (query === USERS) person(r, 'profile'); else if (r?.owner) {
            person(r.owner, 'project');
            const p = people.get(r.owner.login); if (p) page(p, r);
            for (const u of r.mentionableUsers?.nodes || []) if (u.websiteUrl) person(u, 'teammate');
          }
        } catch (e) { missed++; console.log('::warning::' + q + ' ' + e.message.slice(0, 200)); }
      }
    }));
    /* No website on the profile, but they say they are students: many still have login.github.io. */
    for (const p of people.values()) if (!p.site && studies(p.bio)) put(p.login, p.name, `https://${p.login}.github.io`, p.bio, 'guess');
  };
  /* Students follow each other. Whoever is linked with at least two listed people gets checked too. */
  const friends = async () => {
    const logins = [...new Set(old.map(s => s.login).filter(Boolean))], seen = new Map(), who = '{nodes{login name bio company websiteUrl}}';
    for (let i = 0; i < logins.length; i += 8) {
      const q = '{' + logins.slice(i, i + 8).map((l, n) => `u${n}:user(login:${JSON.stringify(l)}){followers(first:100)${who} following(first:100)${who}}`).join(' ') + '}';
      const d = await fetch('https://api.github.com/graphql', {method: 'POST', signal: AbortSignal.timeout(60000), headers: {authorization: 'Bearer ' + TOKEN, 'content-type': 'application/json', 'user-agent': 'personal-site-finder'}, body: JSON.stringify({query: q})}).then(r => r.json()).catch(() => null);
      if (!d?.data) { console.log('::warning::followers ' + JSON.stringify(d?.errors || 'no answer').slice(0, 150)); continue; }
      for (const u of Object.values(d.data)) for (const login of new Set([...u?.followers.nodes || [], ...u?.following.nodes || []].map(f => f.login))) {
        const f = [...u.followers.nodes, ...u.following.nodes].find(f => f.login === login), s = seen.get(login) || {f, n: 0}; s.n++; seen.set(login, s);
      }
    }
    let n = 0;
    for (const {f, n: times} of seen.values()) if (times > 1 && !people.has(f.login)) { n++; person(f, 'friend'); }
    console.log(`${seen.size} people follow or are followed by listed ones, ${n} new ones by at least two`);
  };
  /* anasmith.com for Ana Smith, when there is such an address. */
  const guesses = async () => {
    const tries = [];
    for (const p of people.values()) {
      const parts = (p.name || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/\(.*?\)/g, '').trim().split(/\s+/);
      if (p.site || parts.length < 2 || parts.length > 3 || !parts.every(w => /^[a-z'.-]+$/i.test(w)) || parts[0].length < 2 || parts.at(-1).length < 2 || !(studies(p.bio) || /davis/i.test(p.bio))) continue;
      const n = (parts[0] + parts.at(-1)).replace(/[^a-z]/gi, '').toLowerCase();
      for (const end of ['com', 'dev', 'me', 'net', 'io']) tries.push([p, `${n}.${end}`]);
    }
    let next = 0, n = 0;
    await Promise.all(Array.from({length: 60}, async () => { while (next < tries.length) { const [p, h] = tries[next++]; if (await Promise.race([resolve4(h).catch(() => null), sleep(5000)]) && !found.has(h)) { found.set(h, {login: p.login, name: p.name, url: 'https://' + h + '/', bio: p.bio, guess: true, from: 'name'}); n++; } } }));
    console.log(`${tries.length} addresses made from names, ${n} exist`);
  };
  /* Clubs, labs and teams have accounts of their own on GitHub. Their members and the people who work on their projects get checked. */
  const teams = async () => {
    const seen = new Set();
    for (const q of ['"UC Davis" type:org', 'ucdavis type:org', 'hackdavis type:org', 'aggieworks type:org', 'codelab davis type:org', 'aggie type:org location:Davis', 'location:"Davis, CA" type:org'])
      for await (const o of every('query($q:String!,$after:String){search(type:USER,query:$q,first:50,after:$after){pageInfo{hasNextPage endCursor} nodes{... on Organization{login}}}}', q)) if (o.login) seen.add(o.login);
    const all = [...seen], who = 'nodes{login name bio company websiteUrl}'; let n = 0;
    for (let i = 0; i < all.length; i += 4) {
      const d = await graph('{' + all.slice(i, i + 4).map((l, k) => `o${k}:organization(login:${JSON.stringify(l)}){repositories(first:20,privacy:PUBLIC,isFork:false,orderBy:{field:PUSHED_AT,direction:DESC}){nodes{mentionableUsers(first:30){${who}}}}}`).join(' ') + '}');
      for (const o of Object.values(d || {})) for (const u of (o?.repositories?.nodes || []).flatMap(x => x.mentionableUsers?.nodes || [])) if (u?.websiteUrl && !people.has(u.login)) { n++; person(u, 'club'); }
    }
    console.log(`${all.length} clubs, labs and teams, ${n} more people with a website`);
  };
  /* Code that mentions UC Davis, in projects that look like someone's website. GitHub allows ten of these searches a minute, so each
     week has its own share of them. */
  const code = async () => {
    const files = ['about.html', 'about.md', 'index.md', 'cv.md', 'resume.json', '_config.yml', 'Hero.tsx', 'About.tsx', 'Hero.jsx', 'About.jsx', 'About.js', 'Education.jsx', 'Education.tsx', 'page.tsx', 'App.jsx', 'App.js', 'App.tsx', 'Home.jsx', 'index.astro', 'data.json', 'constants.ts', 'constants.js', 'data.ts', 'data.js', 'experience.html', 'resume.html', 'cv.html', 'index.tsx', 'index.js', 'App.vue', 'content.ts', 'config.toml', 'site.ts'];
    const some = [...files.map(f => `"UC Davis" filename:${f}`), ...Array.from({length: 24}, (_, i) => `"UC Davis" filename:index.html size:${i * 1500}..${(i + 1) * 1500 - 1}`), '"University of California, Davis" filename:index.md', '"University of California, Davis" filename:about.md'];
    const week = Math.floor(Date.now() / 6048e5) % 4, owners = new Set();
    for (const q of some.filter((_, i) => i % 4 === week)) for (let page = 1; page <= 5; page++) {
      const r = await fetch(`https://api.github.com/search/code?per_page=100&page=${page}&q=${encodeURIComponent(q)}`, {signal: AbortSignal.timeout(30000), headers: {authorization: 'Bearer ' + TOKEN, accept: 'application/vnd.github+json', 'user-agent': 'personal-site-finder'}}).catch(() => null);
      await sleep(6500);
      if (!r?.ok) { await sleep(20000); break; }
      const d = await r.json();
      for (const x of d.items) if (/\.github\.io$|portfolio|personal|website|resume|homepage|^cv$/i.test(x.repository.name)) owners.add(x.repository.owner.login);
      if (d.items.length < 100) break;
    }
    const all = [...owners].filter(l => !people.has(l)); let n = 0;
    for (let i = 0; i < all.length; i += 20) {
      const d = await graph('{' + all.slice(i, i + 20).map((l, k) => `u${k}:user(login:${JSON.stringify(l)}){login name bio company websiteUrl ${PAGES}}`).join(' ') + '}');
      for (const u of Object.values(d || {})) if (u) { n++; person(u, 'code'); }
    }
    console.log(`${owners.size} people with UC Davis in the code of a website, ${n} new`);
  };
  /* People who list UC Davis as their school in ORCID and were added or changed something in the last days. They are kept in people.json. */
  const orcid = async () => {
    const get = async u => { for (let i = 0; i < 3; i++) { const r = await fetch('https://pub.orcid.org/v3.0/' + u, {signal: AbortSignal.timeout(20000), headers: {accept: 'application/json'}}).catch(() => null); if (r?.ok) return r.json(); await sleep(3000); } return null; };
    const have = new Set(registers.map(x => key(x.url))), ids = []; let n = 0;
    for (let start = 0; start < 3000; start += 500) {
      const d = await get(`expanded-search/?rows=500&start=${start}&q=` + encodeURIComponent('affiliation-org-name:"University of California Davis" AND profile-last-modified-date:[NOW-9DAYS TO NOW]')), part = d?.['expanded-result'] || [];
      ids.push(...part.map(x => x['orcid-id'])); if (part.length < 500) break;
    }
    for (let i = 0; i < ids.length; i += 8) await Promise.all(ids.slice(i, i + 8).map(async id => {
      const d = await get(id + '/record'); if (!d) return;
      const schools = (d['activities-summary']?.educations?.['affiliation-group'] || []).flatMap(g => g.summaries.map(x => x['education-summary'])).filter(e => /^University of California,?\s*(?:at )?Davis|^UC Davis/i.test(e.organization?.name || ''));
      if (!schools.length) return;
      const e = schools.sort((a, b) => (+b['end-date']?.year?.value || 9999) - (+a['end-date']?.year?.value || 9999))[0], role = e['role-title'] || '', end = +e['end-date']?.year?.value || 0;
      const name = [d.person?.name?.['given-names']?.value, d.person?.name?.['family-name']?.value].filter(Boolean).join(' ');
      const more = {...(end && {status: end < year ? 'Alumni' : 'Student'}), ...(/ph\.? ?d|doctor|master|\bm\.?[sa]\b|mba|mfa|graduate student/i.test(role) ? {level: 'Graduate'} : /bachelor|\bb\.?[sa]\b|undergrad/i.test(role) ? {level: 'Undergraduate'} : {}), ...(end && {year: end})};
      for (const x of d.person?.['researcher-urls']?.['researcher-url'] || []) {
        const url = address(x.url?.value || ''); if (!name || !url || have.has(key(url))) continue;
        have.add(key(url)); n++; const one = {name, url, listed: true, ...more}; registers.push(one); own.look.push({...one, register: true});
      }
    }));
    console.log(`${ids.length} people changed in ORCID, ${n} new websites`);
  };
  /* Computer scientists in DBLP who are marked as being or having been at UC Davis, with the homepage given there. */
  const dblp = async () => {
    const q = 'PREFIX dblp: <https://dblp.org/rdf/schema#> SELECT DISTINCT ?name ?page WHERE { ?p dblp:affiliation ?a ; dblp:primaryCreatorName ?name ; dblp:primaryHomepage ?page . FILTER(CONTAINS(?a, "University of California, Davis") || CONTAINS(?a, "UC Davis")) } LIMIT 3000';
    const r = await fetch('https://sparql.dblp.org/sparql?query=' + encodeURIComponent(q), {signal: AbortSignal.timeout(60000), headers: {accept: 'application/sparql-results+json', 'user-agent': 'personal-site-finder'}});
    if (!r.ok) throw new Error('status ' + r.status);
    const rows = (await r.json()).results.bindings; let n = 0;
    for (const x of rows) n += put('', x.name.value.replace(/\s+\d{4}$/, ''), x.page.value, '', 'dblp') ? 1 : 0;
    console.log(`${rows.length} homepages in DBLP, ${n} to open`);
  };
  /* Bluesky's own public search, which needs no account. */
  const bluesky = async () => {
    let n = 0;
    for (const q of ['"UC Davis"', 'ucdavis', 'UC Davis PhD', 'UC Davis student', 'UC Davis alum', 'UC Davis grad']) for (let cursor = '', i = 0; i < 10; i++) {
      const r = await fetch(`https://public.api.bsky.app/xrpc/app.bsky.actor.searchActors?limit=100&q=${encodeURIComponent(q)}${cursor && '&cursor=' + encodeURIComponent(cursor)}`, {signal: AbortSignal.timeout(20000), headers: {accept: 'application/json', 'user-agent': 'personal-site-finder'}});
      if (!r.ok) throw new Error('status ' + r.status);
      const d = await r.json();
      for (const a of d.actors) {
        const text = a.description || '', name = (a.displayName || '').replace(/[^\p{L}.'’ -]/gu, '').trim(); if (!/davis/i.test(text) || !name) continue;
        const links = [...text.matchAll(/(?:https?:\/\/)?(?:[\w-]+\.)+[a-z]{2,12}(?:\/[\w~./-]*)?/gi)].map(m => m[0].replace(/[.)]+$/, ''));
        if (!/\.bsky\.(?:social|team)$/.test(a.handle)) links.push(a.handle);
        for (const u of links) n += put('', name, u, text, 'bluesky') ? 1 : 0;
      }
      cursor = d.cursor; if (!cursor) break; await sleep(300);
    }
    console.log(`${n} websites on Bluesky profiles`);
  };
  /* One that fails only costs its own finds. */
  const extra = list => Promise.all(list.map(f => f().catch(e => console.log(`::warning::${f.name}: ${e.message.slice(0, 200)}`))));
  /* "quick" only looks again at the sites already listed, which takes a minute. */
  const known = async () => {
    const of = s => s.login || (/^([\w-]+)\.github\.io$/.exec(host(s.url)) || [])[1] || '', logins = [...new Set(old.map(of).filter(Boolean))], bios = new Map();
    for (let i = 0; i < logins.length; i += 80) {
      const q = '{' + logins.slice(i, i + 80).map((l, n) => `u${n}:user(login:${JSON.stringify(l)}){login name bio company}`).join(' ') + '}';
      const r = await fetch('https://api.github.com/graphql', {method: 'POST', headers: {authorization: 'Bearer ' + TOKEN, 'content-type': 'application/json', 'user-agent': 'personal-site-finder'}, body: JSON.stringify({query: q})});
      for (const u of Object.values((await r.json()).data || {})) if (u) bios.set(u.login.toLowerCase(), u);
    }
    for (const s of old) if (!found.has(key(s.url))) { const u = bios.get(of(s).toLowerCase()); found.set(key(s.url), {login: u?.login || '', name: s.name, url: s.url, bio: u ? say(u) : '', from: 'listed'}); }
  };
  if (QUICK) await known();
  else { const slow = extra([code, orcid, dblp, bluesky]); await github(); await friends(); await extra([teams]); await slow; await guesses(); await known(); writeFileSync(new URL('people.json', here), '[\n' + registers.map(x => JSON.stringify(x)).join(',\n') + '\n]\n'); }
  if (missed > 20) throw new Error('GitHub did not answer ' + missed + ' searches. Nothing was changed.');
  for (const {name, url, listed: student, register, club} of own.look || []) { const k = key(url); if (club && found.has(k)) found.get(k).club = club; if (!found.has(k) || (student && !studies(found.get(k).bio))) found.set(k, {login: '', name: name || '', url, bio: student ? 'graduate student at UC Davis' : '', loose: !name, listed: student, register, club, from: 'by hand'}); }
  console.log(`${people.size} GitHub profiles read, ${found.size} websites to open`);

  const hide = new Set(own.hide.map(h => address(h)).filter(Boolean).map(key)), hidden = u => hide.has(key(u)) || hide.has(host(u));
  const jobs = [...own.add.map(x => ({...x, bio: '', sure: true})), ...found.values()].filter(j => !hidden(j.url));
  const list = new Map(), why = {}, by = {}, before = new Map(old.map(s => [key(s.url), s])), down = new Set(), same = new Set();
  const results = [], started = Date.now();
  /* No site may hold things up, and what isn't reached in 25 minutes waits for next week. */
  const open = async () => {
    let next = results.length;
    await Promise.all(Array.from({length: 160}, async () => {
      while (next < jobs.length) {
        const i = next++;
        if (i % 500 === 0) console.log(`${i} of ${jobs.length} after ${Math.round((Date.now() - started) / 1000)} s`);
        results[i] = Date.now() - started > 15e5 ? {why: 'no time left'} : await Promise.race([look(jobs[i]).catch(() => ({why: 'does not open'})), sleep(45000).then(() => ({why: 'does not open'}))]);
      }
    }));
  };
  await open();
  /* Then the sites that the listed people link to, such as their friends'. */
  const tried = new Set(jobs.map(j => key(j.url))), linked = new Map();
  for (const r of results) for (const u of r.site ? new Set(r.links) : []) if (!tried.has(key(u)) && !hidden(u)) linked.set(key(u), u);
  console.log(`${linked.size} more sites linked from those`);
  if (!QUICK) for (const u of linked.values()) jobs.push({login: '', name: '', url: u, bio: '', loose: true, from: 'link'});
  await open();
  /* Tags that are given by hand win: in "add" and "look", or under "tags" by address. */
  const hand = new Map([...own.add, ...own.look || []].map(x => [key(x.url), label(x)]));
  const names = new Set(), whole = new Map(Object.entries(own.names || {}).map(([u, n]) => [key(u), n]));
  results.forEach((r, i) => {
    const j = jobs[i];
    let s = r.site;
    if (!s) {
      why[r.why] = (why[r.why] || 0) + 1;
      const k = key(j.url);
      if (before.has(k)) {
        /* Someone who is listed only leaves when the site asks for it, was taken over, or stays down for three weeks. Another reading
           of the same page is no reason; those are printed here for a person to look at. */
        if (/^(?:does not open|no time left)$/.test(r.why)) down.add(k);
        else { console.log(`Listed until now: ${j.url}, ${r.why}`); if (!/indexed|parked/.test(r.why)) same.add(k); }
      }
      /* Someone checked by hand who still isn't listed, so that a person can see why. */
      else if (j.listed && QUICK) console.log(`Not listed: ${j.url}, ${r.why}`);
      if (j.sure) s = before.get(k) || {name: j.name, url: j.url, about: ''};
    }
    if (!s && QUICK) s = before.get(key(j.url));
    /* A site that opened at https once keeps that address. */
    const was = s && before.get(key(s.url));
    if (was && was.url === s.url.replace(/^http:/, 'https:')) s.url = was.url;
    /* The whole name, where a site only gives a part of it. */
    if (s && whole.has(key(s.url))) s.name = whole.get(key(s.url));
    if (!s || hidden(s.url) || list.has(key(s.url)) || names.has(s.name.toLowerCase())) return;
    names.add(s.name.toLowerCase()); list.set(key(s.url), s);
    /* A site may lead on to another address of its own, such as /home.html. */
    if (hand.has(key(j.url)) && !hand.has(key(s.url))) hand.set(key(s.url), hand.get(key(j.url)));
    by[j.from || 'by hand'] = (by[j.from || 'by hand'] || 0) + 1;
  });
  /* A site that is down, or that the searches missed this time, stays for three weeks. "down" is the day it was first missed. */
  const today = new Date().toISOString().slice(0, 10), since = d => typeof d === 'string' ? d : today;
  for (const [k, {down: d, ...s}] of before) {
    if (list.has(k) || hidden(s.url) || names.has(s.name.toLowerCase()) || tried.has(k) && !down.has(k) && !same.has(k)) continue;
    if (same.has(k) || refused.has(host(s.url))) list.set(k, s);
    else if (Date.parse(today) - Date.parse(since(d)) < 21 * 864e5) list.set(k, {...s, down: since(d)});
    else console.log(`Gone for three weeks: ${s.url}`);
  }

  const all = [...list.values()].sort((a, b) => a.name.localeCompare(b.name, 'en', {sensitivity: 'base'}));
  console.log(`${all.length} listed:`, by, 'Left out:', why);
  if (all.length < old.length / 2) throw new Error(`Only ${all.length} sites, there were ${old.length}. Nothing was changed.`);
  for (const [u, t] of Object.entries(own.tags || {})) hand.set(key(address(u) || u), t);
  for (const s of all) {
    const t = hand.get(key(s.url)); if (!t || !Object.keys(t).length && !(own.tags || {})[s.url]) continue;
    /* A year from the site stays only when it fits the status given by hand. "year": 0 takes a wrong one off. */
    const fits = s.year && t.status && (s.year > new Date().getFullYear() - 1) === (t.status === 'Student') && (!t.level || t.level === s.level);
    if (!fits || 'year' in t) delete s.year;
    for (const k of ['status', 'level', 'fields']) if (k in t || (own.tags || {})[s.url]) delete s[k];
    Object.assign(s, t);
    if (!s.year) delete s.year;
  }
  const count = k => all.filter(s => s[k]).length;
  console.log(`Tags: status ${count('status')}, level ${count('level')}, field ${count('fields')}, year ${count('year')}`);
  if (process.env.SHOW_TAGS) results.forEach(r => { if (r.site) console.log('TAG ' + JSON.stringify([r.site.name, r.site.status || '', r.site.level || '', (r.site.fields || []).join('+'), r.site.year || '', r.say || ''])); });
  writeFileSync(new URL('sites.json', here), '[\n' + all.map(s => JSON.stringify(s)).join(',\n') + '\n]\n');
}
/* Looks for the members of student clubs, teams and labs in clubs.json, by their names on GitHub and by the addresses their names
   would have. It only prints what it finds ("CLUB" lines in the log), and the right ones go in "look" in own.json by hand, with
   "club". clubs.json is a list such as [{"name": "Ana Smith", "club": "AggieWorks", "handle": "anasmith22"}]. It is made for one
   search on a branch and never goes to main. Run it from the workflow with the mode "clubs". */
async function clubs() {
  const all = read('clubs.json'), jobs = new Map(), flat = s => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z]/g, '');
  const put = (c, site, more = {}) => { const url = site && address(site); if (url && !jobs.has(key(url))) jobs.set(key(url), {name: c.name, login: '', url, bio: '', club: c.club, ...more}); return !!url; };
  /* Some are given by their GitHub account instead of a name. */
  const logins = all.filter(c => c.login), named = all.filter(c => c.name);
  for (let i = 0; i < logins.length; i += 20) {
    const d = await graph('{' + logins.slice(i, i + 20).map((c, n) => `u${n}:user(login:${JSON.stringify(c.login)}){login name bio company location websiteUrl ${PAGES}}`).join(' ') + '}');
    for (const u of Object.values(d || {})) { if (!u) continue;
      const c = {name: u.name || '', club: ''}, more = {login: u.login, bio: `${u.bio || ''} . ${u.company || ''}`}; let any = put(c, u.websiteUrl, more);
      for (const r of u.repositories.nodes) if (r.name.toLowerCase() === u.login.toLowerCase() + '.github.io') { if (!any) any = put(c, r.homepageUrl || 'https://' + r.name, more); } else if (!any && r.homepageUrl && /portfolio|personal|website|resume|homepage/i.test(r.name)) any = put(c, r.homepageUrl, more);
    }
  }
  console.log(`${jobs.size} websites of ${logins.length} accounts`);
  for (let i = 0; i < named.length; i += 5) {
    const part = named.slice(i, i + 5), q = '{' + part.map((c, n) => `s${n}:search(type:USER,first:30,query:${JSON.stringify(`"${c.name}" in:name`)}){nodes{... on User{login name bio company location websiteUrl ${PAGES}}}}`).join(' ') + '}';
    let d = null;
    for (let n = 0; n < 4 && !d?.data; n++) { if (n) await sleep(5000); d = await fetch('https://api.github.com/graphql', {method: 'POST', headers: {authorization: 'Bearer ' + TOKEN, 'content-type': 'application/json', 'user-agent': 'personal-site-finder'}, body: JSON.stringify({query: q})}).then(r => r.json()).catch(() => null); }
    if (!d?.data) { console.log('::warning::' + JSON.stringify(d?.errors || 'no answer').slice(0, 200)); continue; }
    part.forEach((c, n) => { for (const u of d.data['s' + n]?.nodes || []) {
      if (!u.login || flat(u.name || '') !== flat(c.name)) continue;
      const more = {login: u.login, bio: `${u.bio || ''} . ${u.company || ''} . ${/davis/i.test(u.location || '') ? 'UC Davis' : ''}`};
      put(c, u.websiteUrl, more);
      for (const r of u.repositories.nodes) if (r.name.toLowerCase() === u.login.toLowerCase() + '.github.io') put(c, r.homepageUrl || 'https://' + r.name, more); else if (r.homepageUrl && /portfolio|personal|website|resume|homepage/i.test(r.name)) put(c, r.homepageUrl, more);
    } });
  }
  console.log(`${jobs.size} websites on the GitHub profiles of people with those names`);
  const tries = [];
  for (const c of named) {
    const w = c.name.normalize('NFD').replace(/[\u0300-\u036f']/g, '').toLowerCase().split(/[^a-z]+/), names = new Set([w[0] + w.at(-1), w.join('')]);
    if (c.handle) names.add(c.handle.replace(/-/g, ''));
    for (const n of names) for (const end of ['com', 'dev', 'me', 'net', 'io', 'design', 'xyz', 'tech', 'co', 'vercel.app', 'netlify.app', 'github.io', 'framer.website', 'framer.ai', 'webflow.io', 'myportfolio.com', 'wixsite.com']) tries.push([c, `${n}.${end}`]);
    for (const end of ['vercel.app', 'netlify.app', 'webflow.io']) tries.push([c, `${w[0]}-${w.at(-1)}.${end}`]);
  }
  let next = 0;
  await Promise.all(Array.from({length: 60}, async () => { while (next < tries.length) { const [c, h] = tries[next++]; if (/app$|github\.io$|myportfolio/.test(h) || await Promise.race([resolve4(h).catch(() => null), sleep(5000)])) put(c, 'https://' + h + '/', {guess: true}); } }));
  const todo = [...jobs.values()], have = new Set(old.map(s => key(s.url))), why = {}; let i = 0;
  console.log(`${todo.length} websites to open`);
  await Promise.all(Array.from({length: 160}, async () => { while (i < todo.length) {
    const j = todo[i++], r = await Promise.race([look(j).catch(() => ({why: 'does not open'})), sleep(45000).then(() => ({why: 'does not open'}))]);
    if (r.site) console.log('CLUB ' + JSON.stringify([have.has(key(r.site.url)) ? 'listed' : 'new', j.club, j.name, r.site.url, r.site, j.guess ? 'guess' : j.bio])); else { why[r.why] = (why[r.why] || 0) + 1; if (!j.guess && r.why !== 'does not open') console.log('NOT ' + JSON.stringify([j.name, j.url, j.bio, r.why])); }
  } }));
  console.log('Left out:', why);
}
if (process.argv.includes('clubs')) { await clubs(); process.exit(0); }
if (process.argv[1] && import.meta.url.endsWith(process.argv[1].split('/').pop())) { await main(); process.exit(0); }
