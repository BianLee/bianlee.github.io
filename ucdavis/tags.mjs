/* Reads what people say about their time at UC Davis: student or alumni, undergraduate or graduate, field and class year.
   Used by find.mjs. Only words close to "UC Davis", with no other school in between, count, and what isn't said stays empty. */
export const FIELDS = [
  ['Computer Science & Engineering', /\b[Cc]omputer [Ss]cience (?:&|and|\+) [Ee]ngineering\b|\bCSE\b/],
  ['Computer Engineering', /\bcomputer engineering\b/i],
  ['Electrical Engineering', /\b[Ee]lectrical (?:(?:&|and) (?:[Cc]omputer|[Ee]lectronics?) )?[Ee]ngineering\b|\bECE\b|\bEE\b/],
  ['Computer Science', /\bcomputer sciences?\b|\bcomp ?sci\b|\bCS\b|\bMSCS\b|\bBSCS\b/i],
  ['Data Science', /\bdata science\b/i],
  ['Business Analytics', /\bbusiness analytics\b|\bMSBA\b/i],
  ['Biostatistics', /\bbiostatistics\b/i],
  ['Statistics', /\bstatistics\b|\bstatistical data science\b/i],
  ['Mathematics', /\b(?:applied |pure )?math(?:ematics|s)?\b/i],
  ['Physics', /\b(?:applied )?physics\b/i],
  ['Chemical Engineering', /\bchemical engineering\b/i],
  ['Chemistry', /\b(?:bio)?chemistry\b/i],
  ['Mechanical Engineering', /\bmechanical (?:(?:&|and) aerospace )?engineering\b/i],
  ['Aerospace Engineering', /\baerospace (?:(?:science|mechanical) (?:&|and) |(?:&|and) mechanical )?engineering\b/i],
  ['Biomedical Engineering', /\b(?:biomedical|bio) ?engineering\b/i],
  ['Civil & Environmental Engineering', /\b(?:civil|environmental)(?: (?:&|and) environmental)? engineering\b/i],
  ['Materials Science', /\bmaterials? science\b/i],
  ['Biological Systems Engineering', /\bbiological (?:systems|(?:&|and) agricultural) engineering\b/i],
  ['Managerial Economics', /\bmanagerial econ(?:omics)?\b/i],
  ['Agricultural Economics', /\bagricultural (?:(?:&|and) resource )?economics\b/i],
  ['Economics', /\becon(?:omics)?\b/i],
  ['Business', /\bMBA\b|\bbusiness administration\b/i],
  ['Political Science', /\bpolitical science\b|\bpoli ?sci\b/i],
  ['International Relations', /\binternational relations\b/i],
  ['Sociology', /\bsociology\b/i],
  ['Anthropology', /\banthropology\b/i],
  ['Cognitive Science', /\bcognitive sciences?\b|\bcog ?sci\b/i],
  ['Psychology', /\bpsychology\b/i],
  ['Neuroscience', /\bneuroscience\b|\bneurobiology\b/i],
  ['Communication', /\bcommunications?\b(?! (?:skills|systems|engineer))/i],
  ['Linguistics', /\blinguistics\b/i],
  ['Philosophy', /(?<!\bdoctor(?:ate)? (?:of|in) )\bphilosophy\b/i],
  ['History', /\bhistory\b/i],
  ['English', /\b(?:major(?:ing|ed)? in|degree in|BA in|BA,?|PhD in) english\b|\benglish (?:major|literature)\b/i],
  ['Design', /\b(?:interactive |graphic |visual |industrial )?design (?:major|student|undergrad|program)|\b(?:major(?:ing|ed)?|degree|BA|minor|studying|MFA)(?: in|,| of)? (?:interactive |graphic |visual communication |industrial )?design\b/i],
  ['Art', /\b(?:studio art|art studio|fine arts?|art history)\b/i],
  ['Music', /\b(?:major(?:ing|ed)?|degree|BA|PhD)(?: in|,)? music\b/i],
  ['Education', /\b(?:PhD|MA|degree|major(?:ing|ed)?) in education\b|\bschool of education\b/i],
  ['Law', /\bJD\b|\bschool of law\b/],
  ['Medicine', /\bschool of medicine\b|\bmedical student\b/i],
  ['Veterinary Medicine', /\bveterinary\b|\bDVM\b/i],
  ['Ecology', /\becology\b/i],
  ['Evolution & Population Biology', /\bpopulation biology\b|\bevolutionary biology\b/i],
  ['Genetics & Genomics', /\bgenetics\b|\bgenomics\b/i],
  ['Bioinformatics', /\bbioinformatics\b|\bcomputational biology\b/i],
  ['Plant Science', /\bplant (?:biology|sciences?|pathology)\b|\bhorticulture\b|\bagronomy\b|\bviticulture\b/i],
  ['Entomology', /\bentomology\b/i],
  ['Animal Science', /\banimal (?:science|biology|behavior)\b/i],
  ['Microbiology', /\bmicrobiology\b/i],
  ['Biology', /\bbiological sciences?\b|\bbiology\b|\bmolecular\b[^.]{0,20}\bbiology\b/i],
  ['Nutrition & Food Science', /\bnutrition(?:al)?\b|\bfood science\b/i],
  ['Public Health', /\bepidemiology\b|\bpublic health\b/i],
  ['Hydrology', /\bhydrolog(?:y|ic)\b/i],
  ['Atmospheric Science', /\batmospheric sciences?\b/i],
  ['Geology', /\bgeology\b|\bearth (?:&|and) planetary\b|\bearth sciences?\b/i],
  ['Geography', /\bgeography\b/i],
  ['Environmental Science', /\benvironmental (?:science|policy|studies)\b/i],
  ['Transportation', /\btransportation technology\b/i],
];
const DAVIS = /\bUC[\s-]?Davis\b|\bucdavis\b(?!\.edu)|\bUniversity of California\s*[,@–—(-]?\s*(?:at\s+)?Davis\b/gi;
const SCHOOL = /\buniversit(?:y|e|é|at|ies)\b|\bcollege\b(?! of)|\binstitute of\b|\bpolytechnic\b|\bhigh school\b|\bUC (?!Davis)[A-Z]\w+|\b(?:UMich|UIUC|UW|UT Austin|UCLA|UCSD|UCSB|UCSC|UCI|UCB|USC|MIT|CMU|NYU|SJSU|Stanford|Berkeley|Northwestern|Duke|Harvard|Cornell|Columbia|Yale|Princeton|Georgia Tech|Caltech|IIT|NIT|Cal Poly|Purdue|Sac(?:ramento)? State)\b/i;
const GRAD = /\bPh ?D\b|\bdoctora(?:l|te)\b|\bmaster['’]?s?\b(?! (?:the|of ceremonies))|\bMS\b|\bMSc\b|\bMSCS\b|\bMSBA\b|\bMBA\b|\bMFA\b|\bMEng\b|\bMA\b|\bgrad(?:uate)? (?:student|program|researcher|group|degree)\b|\bDVM\b|\bJD\b|\bschool of medicine\b/i;
const UNDER = /\bundergrad(?:uate)?\b(?![- ](?:research|student-run|teaching))|\bBSc?\b|\bBSCS\b|\bBA\b|\bBE\b|\bbachelor['’]?s?\b|\bfreshman\b|\bsophomore\b|\b(?:junior|senior)\b(?= (?:at|@|in|year|studying|majoring|cs|computer|undergrad|data|electrical|mechanical|statistics))|\b(?:1st|2nd|3rd|4th|5th|first|second|third|fourth|fifth|final)[- ]year(?! (?:PhD|MS|master|grad|doctoral|law|medical))|\bmajor(?:ing|ed)?\b/i;
const WORK = /\b(?:assistant|intern|internship|engineer|developer|published|publications?|conference|proceedings|journal|arxiv|hackathon|award|project|projects|ECS ?\d+|copyright|lab|postdoc\w*|scientist|experience|researcher)\b|©/i;
const ALUM = /\balum(?:n[iaeu]s?|ni|na|nus)?\b|\bgraduated\b|\b(?:recent |new[- ]?|post)grad(?:uate)?\b|\bgrad(?:uate)?\b(?![- ](?:student|program|research|studies|group|degree|school|course|level|certificate|division|work))|\bformer(?:ly)?\b|\b(?:received|earned|completed|obtained|have|has|hold|holds|finished|did) (?:my|a|an|his|her|their) (?:BS|BA|MS|MA|PhD|bachelor|master|degree|doctorate|MBA|MFA|BSc|MSc)\b|\b(?:BS|BA|MS|PhD|degree)[^.;|]{0,40} from\b|\bstudied\b|\bmajored\b|\bwas an? (?:[\w-]+ ){0,3}student\b/i;
const NOW = /\bcurrent(?:ly)?\b|\bpursuing\b|\bstudying\b|\bmajoring\b|\bcandidate\b|\bundergrad(?:uate)? (?:student|at|@|in|studying)|\b(?:freshman|sophomore)\b|\b(?:1st|2nd|3rd|4th|5th|first|second|third|fourth|fifth|sixth|final)[- ]year\b|\bstudent\b(?![- ](?:run|led|org|club|team|government|research|assist|success|center|body))|\b(?:junior|senior) (?:at|@)|\bincoming\b|\bexpected\b/i;

/* "Ph.D." and "B.S." would look like the ends of sentences. */
const tidy = s => s.replace(/\bPh\.\s?D\.?/gi, 'PhD').replace(/\b([BM])\.\s?(Sc|S|A|Eng|E)\b\.?/g, '$1$2').replace(/\bM\.B\.A\.?/g, 'MBA').replace(/\bM\.F\.A\.?/g, 'MFA').replace(/\bU\.\s?C\.?\s/g, 'UC ').replace(/\bJ\.D\./g, 'JD').replace(/\bU\.S\./g, 'US').replace(/\s+/g, ' ');

/* The words on one side of a mention, up to another school or the end of the sentence. */
function side(s, from, to, back) {
  let t = s.slice(Math.max(0, from), Math.max(0, to));
  if (back) { let cut = 0; for (const m of t.matchAll(new RegExp(SCHOOL.source + '|;|\\},\\s*\\{|[.!?]\\s+(?=[A-Z])', 'gi'))) cut = m.index + m[0].length; return t.slice(cut); }
  const m = t.match(new RegExp(SCHOOL.source, 'i')), e = t.search(/[.!?]\s+(?=[A-Z]|\d{4}\b)|\},\s*\{/);
  let end = m ? m.index : t.length; if (e >= 0) end = Math.min(end, e);
  return t.slice(0, end);
}
/* Where something is said nearest to the mention, on either side. */
function nearest(re, before, after) {
  const all = new RegExp(re.source, [...new Set(re.flags + 'g')].join('')); let best = null;
  for (const m of before.matchAll(all)) best = {d: before.length - m.index - m[0].length, m, back: true};
  const a = after.match(new RegExp(re.source, re.flags.replace('g', '')));
  if (a && (!best || a.index < best.d)) best = {d: a.index, m: a, back: false};
  return best;
}
/* News, awards and clubs name UC Davis and a year too. */
const NEWS = /\b(?:start(?:ed|ing|s)?|join(?:ed|ing)?|beg(?:a|i)n|since|honou?red|awards?|awarded|attend(?:ed|ing)|admitted|entered|enrolled|presented|serving|served|talk|paper|accepted|contest|organization|student-run|club|hosted|volunteer)\b/i;
const YEAR = new Date().getFullYear() + (new Date().getMonth() > 6 ? 1 : 0);

const degreeIn = s => /\b(?:BSc?|BA|BE|MSc?|MA|MEng|MBA|MFA|MSBA|PhD|DVM|JD|bachelor\S*|master\S*|doctora\w+|degree|major\w*)\b/i.test(s);

const both = (b, a) => { const y = /\b(?:19[6-9]|20[0-4])\d\b/g, x = b.match(y)?.at(-1), z = a.match(y)?.[0]; return !!x && !!z && x !== z; };
function mention(before, after) {
  const all = before + ' · ' + after, r = {fields: []};
  if (/\bstudent[- ](?:run|led|org\w*|club)|\bawards? - |\bclub\b|\bcontest\b|\bhackathon\b/i.test(before.slice(-70) + ' · ' + after.slice(0, 60)) && !/\b(?:i am|i['’]?m|major|BS|BA|MS|PhD|candidate)\b/i.test(all)) return r;
  const g = nearest(GRAD, before, after), u = nearest(UNDER, before, after);
  /* A resume lists the next degree after this one, so the nearest counts, and a little more only when both sit side by side. */
  if (g || u) r.level = g && (!u || g.d <= u.d + 12) ? 'Graduate' : 'Undergraduate';
  /* "MS, Civil Engineering, UC Davis" says it before the name, and what follows is another school's. */
  const own = before.match(/\b(MSc?|MA|MEng|MBA|PhD|BSc?|BA)\b(?:,| in| of)? [^.;|·•]{3,50},\s*$/);
  if (own) r.level = own[1][0] === 'B' ? 'Undergraduate' : 'Graduate';
  /* "CS @ UC Davis '25" has no such word, only a field right beside the name. */
  const beside = FIELDS.some(([, re]) => { const h = nearest(re, before.slice(-40), after.slice(0, 40)); return h && h.d < 6; }) || /^\s*[,(]?\s*['’‘]\d\d\b/.test(after);
  const school = r.level || beside || NOW.test(all) || ALUM.test(all);
  const spot = nearest(r.level === 'Graduate' ? GRAD : UNDER, before, after), range = /\b(?:19|20)\d\d(?:[./]\d\d)?\s*(?:-|–|—|to|until|→)\s*(?:[A-Za-z]{3,9}\.?,?\s*)?((?:19|20)\d\d|present|current|now|today|ongoing)\b/i;
  /* Dates before the name belong to it only when they are close, and not to the job listed above "Education". */
  const clean = x => x && !(x.back && (x.d > 60 || /\beducation\b/i.test(before.slice(x.m.index)))) && !WORK.test(x.back ? before.slice(x.m.index + x.m[0].length) : after.slice(0, x.m.index));
  if (school) {
    const said = nearest(/\b(?:class of|expected(?: graduation)?(?: in| date)?:?|graduat(?:ed|ing|ion)(?: in| date)?:?|anticipated(?: graduation)?:?)\s*(?:in\s+)?(?:[A-Za-z]{3,9}\.?,?\s*)?((?:19|20)\d\d)\b/i, before, after), short = nearest(/(?<=\s|^|\()['’‘](\d\d)\b(?!s)/, before.slice(-30).replace(/^.*\|/, ''), after.slice(0, 30)), pair = nearest(/['’‘]\d\d\s*[-–—]\s*['’‘]?(\d\d)\b/, before.slice(-40), after.slice(0, 40)), span = degreeIn(all) && nearest(range, before, after);
    const plain = degreeIn(all) && spot && !NEWS.test(all) && nearest(/\b((?:19[6-9]|20[0-4])\d)\b/, before.slice(-70), after.slice(0, 70));
    const due = all.match(/\bexpected to (?:complete|graduate|finish)[^.]{0,80}?\b(20\d\d)\b/i);
    /* A resume with dates on both sides doesn't tell which belong to this school. */
    const one = before.slice(-60).match(range), two = after.slice(0, 110).match(range), torn = one && two && one[1] !== two[1] && !/\beducation\b/i.test(before.slice(-60).slice(one.index));
    if (due) r.year = +due[1];
    else if (said && said.d < 110 && clean(said)) r.year = +said.m[1];
    else if (pair) r.year = 2000 + +pair.m[1];
    else if (short) r.year = 2000 + +short.m[1];
    else if (torn) r.torn = true;
    else if (span && span.d < 110 && clean(span)) { if (/\d/.test(span.m[1])) r.year = +span.m[1]; else r.now = true; }
    else if (plain && both(before.slice(-45), after.slice(0, 70))) r.torn = true;
    else if (plain && plain.d < 45 && clean(plain.back ? {...plain, m: {index: plain.m.index + Math.max(0, before.length - 70), 0: plain.m[0]}} : plain)) { r.year = +plain.m[1]; r.weak = true; }
    if (r.year && (r.year < 1965 || r.year > YEAR + 7)) delete r.year;
    /* Fields: the nearest one, and a second that is named right beside it. */
    const hits = [];
    let b = before.slice(-110), a = after.slice(0, 110);
    for (const [name, re] of FIELDS) {
      const h = nearest(re, b, a); if (!h) continue;
      const at = h.back ? h.m.index - b.length : h.m.index, end = at + h.m[0].length;
      if (WORK.test(h.back ? b.slice(h.m.index + h.m[0].length) : a.slice(0, h.m.index))) continue;
      if (hits.some(x => at < x.end && end > x.at && x.name !== name)) continue;
      hits.push({name, at, end, d: h.d});
    }
    hits.sort((x, y) => x.d - y.d);
    if (hits[0]) { r.fields.push(hits[0].name); const two = hits.slice(1).find(x => Math.min(Math.abs(x.at - hits[0].end), Math.abs(hits[0].at - x.end)) < 9 && /^\s*(?:,|&|\+|and|\/|\||·|•)*\s*(?:B[AS]|minor)?\s*(?:in)?\s*$/i.test(between(hits[0], x, b, a))); if (two) r.fields.push(two.name); }
  }
  const al = nearest(ALUM, before, after), no = nearest(NOW, before, after);
  if (r.now) r.status = 'Student'; else if (r.year) r.status = r.year >= YEAR ? 'Student' : 'Alumni';
  else if (/\b(?:received|earned|completed|obtained|graduated)\b/i.test(all) && !/\bcurrently\b|\bcandidate\b/i.test(all)) r.status = 'Alumni';
  else if (al || no) r.status = al && (!no || al.d <= no.d + 8) ? 'Alumni' : 'Student';
  return r;
}
const between = (x, y, b, a) => { const [p, q] = x.at < y.at ? [x, y] : [y, x], t = b + a; return t.slice(p.end + b.length, q.at + b.length); };

export function tags(texts) {
  const found = [];
  for (const [n, raw] of texts.entries()) {
    const s = tidy(raw || ''); let last = -1;
    for (const m of [...s.matchAll(DAVIS)].slice(0, 25)) {
      const end = m.index + m[0].length, before = side(s, Math.max(last, m.index - 150), m.index, true), after = side(s, end, end + 150, false);
      last = end;
      if (/certificat|coursera|speciali[sz]ation/i.test(s.slice(Math.max(0, m.index - 120), end + 120))) continue;
      const r = mention(before, after); r.n = n; r.say = (before + '<<' + m[0] + '>>' + after).slice(0, 320);
      r.score = (r.level ? 3 : 0) + (r.level === 'Graduate' ? 1 : 0) + (r.status ? 1 : 0) + (r.year ? 2 : 0) + 2 * r.fields.length;
      if (r.score) found.push(r);
    }
  }
  if (!found.length) return {};
  /* One mention is the base. Others only fill what it leaves out, and only when they are about the same degree. */
  const top = found.some(r => r.level === 'Graduate') ? 'Graduate' : found.some(r => r.level) ? 'Undergraduate' : '';
  const best = found.filter(r => !top || r.level === top).sort((a, b) => b.score - a.score || a.n - b.n)[0];
  const out = {level: best.level, status: best.status, year: best.year, fields: best.fields, say: best.say};
  for (const r of found) if (!r.level || r.level === out.level) { if (!out.fields.length) out.fields = r.fields; if (!out.year && r.year) { out.year = r.year; out.status = r.status; } out.status ||= r.status; }
  /* "I'm a PhD student at UC Davis" beats a lone past year somewhere else on the site. */
  const dated = found.find(r => r.year === out.year);
  if (out.year && out.year < YEAR && dated.weak && found.some(r => !r.year && r.status === 'Student' && r.level === out.level && /\b(?:student|candidate)\b/i.test(r.say))) { delete out.year; out.status = 'Student'; }
  if (out.year) out.status = out.year >= YEAR ? 'Student' : 'Alumni';
  /* Someone who says they finished isn't a student, whatever an older line says. */
  else if (out.status === 'Student' && found.some(r => r.status === 'Alumni' && r.level === out.level && r.year)) out.status = 'Alumni';
  return out;
}
