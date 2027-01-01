// Shows or fills in KnowMy50's App Store page. node store.mjs show, or fill <build> <folder of pictures>, or update <build> <folder> <version>, or withdraw <build>, or submit <build>, or release <build>. Needs KEY, KEY_ID and ISSUER, as send.sh does.
// Only submit sends anything to review. The log is public, so contact details and the reviewer's test account are only ever "set" or "empty".
import {createHash, createPrivateKey, sign} from 'node:crypto';
import {readdirSync, readFileSync} from 'node:fs';
import * as want from './store-text.mjs';
const {KEY, KEY_ID, ISSUER} = process.env, APP = 'io.github.bianlee.knowmy50';
const b64 = x => Buffer.from(x).toString('base64url'), id = KEY_ID.trim(), key = createPrivateKey(KEY);
const token = () => {
  const now = Math.floor(Date.now() / 1000), body = b64(JSON.stringify({alg: 'ES256', kid: id, typ: 'JWT'})) + '.' + b64(JSON.stringify({iss: ISSUER.trim(), iat: now, exp: now + 600, aud: 'appstoreconnect-v1'}));
  return body + '.' + sign('sha256', Buffer.from(body), {key, dsaEncoding: 'ieee-p1363'}).toString('base64url');
};
async function api(path, method = 'GET', data, included) {
  const r = await fetch('https://api.appstoreconnect.apple.com' + path, {method, headers: {Authorization: 'Bearer ' + token(), 'Content-Type': 'application/json'}, body: data && JSON.stringify({data, included})});
  const said = await r.json().catch(() => ({}));
  const more = Object.values(said.errors?.[0]?.meta?.associatedErrors ?? {}).flat().map(e => e.detail);
  if (more.length) console.log('Apple is missing:\n- ' + [...new Set(more)].join('\n- '));
  if (!r.ok) throw new Error(`${method} ${path.split('?')[0]} ${r.status}: ${said.errors?.map(e => e.detail + ' ' + (e.source?.pointer ?? '')).join(' | ').slice(0, 600)}`);
  return said;
}
const show = (what, x) => console.log(what, JSON.stringify(x, null, 1));
const maybe = async (what, path) => { try { return await api(path); } catch (e) { console.log(what, 'not available:', e.message); return {}; } };

async function look() {
  const app = (await api('/v1/apps?filter[bundleId]=' + APP)).data[0];
  show('app', app.attributes);
  const infos = (await api(`/v1/apps/${app.id}/appInfos?include=primaryCategory,primarySubcategoryOne,primarySubcategoryTwo,secondaryCategory`)).data, info = infos.find(i => i.attributes.state !== 'READY_FOR_DISTRIBUTION') ?? infos[0];
  show('info', info.attributes);
  show('categories', Object.fromEntries(Object.entries(info.relationships).filter(([k]) => /ategory/.test(k)).map(([k, v]) => [k, v.data?.id ?? null])));
  const names = (await api(`/v1/appInfos/${info.id}/appInfoLocalizations`)).data;
  for (const n of names) show('name', n.attributes);
  const age = (await maybe('age', `/v1/appInfos/${info.id}/ageRatingDeclaration`)).data;
  show('age', age?.attributes ?? null);
  const versions = (await api(`/v1/apps/${app.id}/appStoreVersions`)).data, version = versions.find(v => !/^(READY_FOR_DISTRIBUTION|REPLACED_WITH_NEW_VERSION|REMOVED_FROM_SALE)$/.test(v.attributes.appVersionState)) ?? versions[0];   // the one being prepared, if there is one
  show('versions', versions.map(v => v.attributes));
  if (!version) return {app, info, names, age};
  const texts = (await api(`/v1/appStoreVersions/${version.id}/appStoreVersionLocalizations`)).data, pictures = {};
  for (const t of texts) {
    show('text', t.attributes);
    const sets = (await api(`/v1/appStoreVersionLocalizations/${t.id}/appScreenshotSets`)).data;
    for (const s of sets) {
      const shots = (await api(`/v1/appScreenshotSets/${s.id}/appScreenshots`)).data;
      show('pictures ' + s.attributes.screenshotDisplayType, shots.map(x => [x.attributes.fileName, x.attributes.assetDeliveryState?.state]));
      pictures[s.attributes.screenshotDisplayType] = {set: s, shots};
    }
  }
  const build = (await maybe('build', `/v1/appStoreVersions/${version.id}/build`)).data, review = (await maybe('review', `/v1/appStoreVersions/${version.id}/appStoreReviewDetail`)).data;
  show('build', build?.attributes.version ?? null);
  show('review', review ? Object.fromEntries(Object.entries(review.attributes).map(([k, v]) => [k, k === 'notes' || typeof v === 'boolean' ? v : v ? 'set' : 'empty'])) : null);
  const builds = (await api(`/v1/builds?filter[app]=${app.id}&sort=-uploadedDate&limit=4`)).data;
  show('builds', builds.map(b => [b.attributes.version, b.attributes.processingState, b.attributes.usesNonExemptEncryption]));
  const price = (await maybe('price', `/v1/apps/${app.id}/appPriceSchedule?include=baseTerritory,manualPrices`));
  show('price', price.included?.map(x => [x.type, x.id.slice(0, 3), x.attributes]) ?? null);
  const places = await maybe('countries', `/v1/apps/${app.id}/appAvailabilityV2`);
  show('countries', places.data?.attributes ?? null);
  return {app, info, names, age, version, texts, pictures, build, review, builds, price, places};
}

// Only empty fields are filled, so what was typed at Apple by hand stays. The name and subtitle are the exception: Bian picked them after typing others.
const empty = (now, all) => Object.fromEntries(Object.entries(all).filter(([k]) => now?.[k] == null || now[k] === ''));
let wrong = 0;
const step = async (what, f) => { try { console.log(what + ':', await f() ?? 'done'); } catch (e) { wrong++; console.log('::error::' + what + ': ' + e.message); } };
const patch = (x, attributes, relationships) => api(`/v1/${x.type}/${x.id}`, 'PATCH', {type: x.type, id: x.id, attributes, relationships});
const fill = (x, all) => { const a = empty(x.attributes, all), k = Object.keys(a); return k.length ? patch(x, a).then(() => k.join(', ')) : 'nothing to fill'; };
const one = (type, id) => ({data: {type, id}});

async function fillIn(number, folder) {
  const at = await look(), {app, info, version} = at, us = at.names.find(n => n.attributes.locale === 'en-US'), text = at.texts.find(t => t.attributes.locale === 'en-US');
  console.log('\n--- filling in ---');
  await step('name', () => patch(us, want.name).then(() => want.name.name));
  await step('categories', () => info.relationships.primaryCategory.data ? 'already chosen' : patch(info, undefined, {primaryCategory: one('appCategories', 'GAMES'), primarySubcategoryOne: one('appCategories', 'GAMES_TRIVIA'), secondaryCategory: one('appCategories', 'EDUCATION')}).then(() => 'done'));
  await step('content rights', () => fill(app, {contentRightsDeclaration: 'USES_THIRD_PARTY_CONTENT'}));
  for (const [k, v] of Object.entries(empty(at.age.attributes, want.age))) await step('age rating, ' + k, () => patch(at.age, {[k]: v}).then(() => String(v)));
  await step('text', () => fill(text, want.text));
  await step('version', () => patch(version, {...empty(version.attributes, {copyright: want.version.copyright}), releaseType: want.version.releaseType}).then(() => 'done'));
  await step('build', async () => {
    if (at.build?.attributes.version === number) return 'already ' + number;   // the build is named by hand, so it replaces another one
    const b = at.builds.find(b => b.attributes.version === number); if (!b) throw new Error('no build ' + number);
    await api(`/v1/appStoreVersions/${version.id}/relationships/build`, 'PATCH', {type: 'builds', id: b.id}); return number;
  });
  await step('reviewer notes', async () => {
    if (at.review) return fill(at.review, {notes: want.notes});
    await api('/v1/appStoreReviewDetails', 'POST', {type: 'appStoreReviewDetails', attributes: {notes: want.notes}, relationships: {appStoreVersion: one('appStoreVersions', version.id)}});
  });
  await step('price', async () => {
    if (at.price.data) return 'already set';
    const free = (await api(`/v1/apps/${app.id}/appPricePoints?filter[territory]=USA&limit=50`)).data.find(p => +p.attributes.customerPrice === 0); if (!free) throw new Error('no free price');
    await api('/v1/appPriceSchedules', 'POST', {type: 'appPriceSchedules', relationships: {app: one('apps', app.id), baseTerritory: one('territories', 'USA'), manualPrices: {data: [{type: 'appPrices', id: '${free}'}]}}},
      [{type: 'appPrices', id: '${free}', attributes: {startDate: null}, relationships: {appPricePoint: one('appPricePoints', free.id)}}]); return 'free';
  });
  await step('countries', async () => {
    if (at.places.data) return 'already chosen';
const all = (await api('/v1/territories?limit=200')).data.map(t => t.id);   // Apple wants every country named, also the ones left out
    await api('/v2/appAvailabilities', 'POST', {type: 'appAvailabilities', attributes: {availableInNewTerritories: false}, relationships: {app: one('apps', app.id), territoryAvailabilities: {data: all.map(t => ({type: 'territoryAvailabilities', id: '${' + t + '}'}))}}},
      all.map(t => ({type: 'territoryAvailabilities', id: '${' + t + '}', attributes: {available: t === 'USA'}, relationships: {territory: one('territories', t)}}))); return 'United States';
  });
  for (const [kind, start] of [['APP_IPHONE_67', 'iphone-'], ['APP_IPAD_PRO_3GEN_129', 'ipad-']]) await step('pictures ' + kind, async () => {
    const had = at.pictures[kind]; if (had?.shots.length) return 'already there';
    const set = had?.set ?? (await api('/v1/appScreenshotSets', 'POST', {type: 'appScreenshotSets', attributes: {screenshotDisplayType: kind}, relationships: {appStoreVersionLocalization: one('appStoreVersionLocalizations', text.id)}})).data;
    const files = readdirSync(folder).filter(f => f.startsWith(start)).sort();
    for (const f of files) await upload(set, folder, f);
    return files.length + ' sent';
  });
  console.log('\n--- what Apple has now ---'); await look();
  if (wrong) process.exit(1);
}
// Prepares an update: a new version with what's new, this build, the review notes and the pictures in store-text.mjs and the folder. Apple copies the rest from the version before.
async function update(number, folder, name) {
  let at = await look();
  const can = v => v?.attributes.versionString === name && ['PREPARE_FOR_SUBMISSION', 'DEVELOPER_REJECTED', 'REJECTED', 'METADATA_REJECTED'].includes(v.attributes.appVersionState);
  if (!can(at.version)) {
    if (at.version.attributes.appVersionState !== 'READY_FOR_DISTRIBUTION') throw new Error('another version is open: ' + at.version.attributes.versionString + ' ' + at.version.attributes.appVersionState);
    await api('/v1/appStoreVersions', 'POST', {type: 'appStoreVersions', attributes: {platform: 'IOS', versionString: name, ...want.version}, relationships: {app: one('apps', at.app.id)}});
    await new Promise(d => setTimeout(d, 8000)); at = await look(); if (!can(at.version)) throw new Error('the new version is not there');
  }
  console.log('\n--- preparing ' + name + ' ---');
  const text = at.texts.find(t => t.attributes.locale === 'en-US');
  await step('text', () => patch(text, {...want.text, whatsNew: want.news}).then(() => 'done'));
  await step('version', () => patch(at.version, want.version).then(() => want.version.releaseType));
  await step('build', async () => {
    const b = at.builds.find(b => b.attributes.version === number); if (!b) throw new Error('no build ' + number);
    await api(`/v1/appStoreVersions/${at.version.id}/relationships/build`, 'PATCH', {type: 'builds', id: b.id}); return number;
  });
  await step('reviewer notes', () => { if (!at.review) throw new Error('the contact and test account were not copied'); return patch(at.review, {notes: want.notes}).then(() => 'done'); });
  for (const [kind, start] of [['APP_IPHONE_67', 'iphone-'], ['APP_IPAD_PRO_3GEN_129', 'ipad-']]) await step('pictures ' + kind, async () => {
    const files = readdirSync(folder).filter(f => f.startsWith(start)).sort(), md5 = f => createHash('md5').update(readFileSync(folder + '/' + f)).digest('hex'), had = at.pictures[kind];
    if (!files.length) throw new Error('no pictures in the folder');
    if (had?.shots.map(s => s.attributes.sourceFileChecksum).join() === files.map(md5).join()) return 'already these';
    const set = had?.set ?? (await api('/v1/appScreenshotSets', 'POST', {type: 'appScreenshotSets', attributes: {screenshotDisplayType: kind}, relationships: {appStoreVersionLocalization: one('appStoreVersionLocalizations', text.id)}})).data;
    for (const s of had?.shots ?? []) await api('/v1/appScreenshots/' + s.id, 'DELETE');   // this version's copies only; Apple takes ten at most
    for (const f of files) await upload(set, folder, f);
    return files.length + ' sent';
  });
  await new Promise(d => setTimeout(d, 20000));
  console.log('\n--- what Apple has now ---'); await look();
  if (wrong) process.exit(1);
}
async function upload(set, folder, f) {
  const bytes = readFileSync(folder + '/' + f), shot = (await api('/v1/appScreenshots', 'POST', {type: 'appScreenshots', attributes: {fileName: f, fileSize: bytes.length}, relationships: {appScreenshotSet: one('appScreenshotSets', set.id)}})).data;
  for (const o of shot.attributes.uploadOperations) {
    const r = await fetch(o.url, {method: o.method, headers: Object.fromEntries(o.requestHeaders.map(h => [h.name, h.value])), body: bytes.subarray(o.offset, o.offset + o.length)});
    if (!r.ok) throw new Error(`${f} was not uploaded: ${r.status}`);
  }
  await patch(shot, {uploaded: true, sourceFileChecksum: createHash('md5').update(bytes).digest('hex')});
}
// Takes a version that is still waiting back out of review, so that it can be changed and sent again. It loses its place in Apple's line, so only after Bian's yes.
async function withdraw(number) {
  const {app, version, build} = await look(), is = version?.attributes.appVersionState;
  if (is !== 'WAITING_FOR_REVIEW' || !number || build?.attributes.version !== number) { console.log(`NOT WITHDRAWN: the version is ${is}, its build ${build?.attributes.version}, asked for ${number}`); process.exit(1); }
  const open = (await api(`/v1/reviewSubmissions?filter[app]=${app.id}&filter[platform]=IOS&filter[state]=WAITING_FOR_REVIEW`)).data;
  if (open.length !== 1) { console.log('NOT WITHDRAWN: ' + open.length + ' submissions are waiting'); process.exit(1); }
  await patch(open[0], {canceled: true});
  for (let i = 0; i < 20; i++) {
    await new Promise(d => setTimeout(d, 15000));
    const now = (await api(`/v1/appStoreVersions/${version.id}`)).data.attributes.appVersionState; console.log('the version is', now);
    if (['DEVELOPER_REJECTED', 'PREPARE_FOR_SUBMISSION'].includes(now)) { console.log('WITHDRAWN'); return; }
  }
  console.log('Apple has not finished withdrawing it yet. Look again with show.'); process.exit(1);
}
// Sends the version to Apple's review, but only with the build that was named and nothing left empty. Only after Bian's clear yes.
async function submit(number) {
  const {app, version, build, review} = await look();
  console.log('\n--- submitting ---');
  const stop = [];
  if (!['PREPARE_FOR_SUBMISSION', 'DEVELOPER_REJECTED'].includes(version?.attributes.appVersionState)) stop.push('the version is ' + version?.attributes.appVersionState);
  if (!number || build?.attributes.version !== number) stop.push(`the build chosen is ${build?.attributes.version}, not ${number}`);
  const r = review?.attributes ?? {};
  for (const k of ['contactFirstName', 'contactLastName', 'contactPhone', 'contactEmail', ...r.demoAccountRequired ? ['demoAccountName', 'demoAccountPassword'] : []]) if (!r[k]) stop.push(k + ' is empty');
  const open = (await api(`/v1/reviewSubmissions?filter[app]=${app.id}&filter[platform]=IOS&filter[state]=READY_FOR_REVIEW`)).data[0]
    ?? (await api('/v1/reviewSubmissions', 'POST', {type: 'reviewSubmissions', attributes: {platform: 'IOS'}, relationships: {app: one('apps', app.id)}})).data;
  const items = (await api(`/v1/reviewSubmissions/${open.id}/items`)).data;
  if (!items.length) await api('/v1/reviewSubmissionItems', 'POST', {type: 'reviewSubmissionItems', relationships: {reviewSubmission: one('reviewSubmissions', open.id), appStoreVersion: one('appStoreVersions', version.id)}})
    .then(() => console.log('Apple accepts the version for review.'), e => stop.push('Apple says: ' + e.message));
  if (stop.length) { console.log('NOT SUBMITTED\n- ' + stop.join('\n- ')); process.exit(1); }
  const done = await patch(open, {submitted: true}); console.log('SUBMITTED, now', done.data.attributes.state);
}
// Puts an approved version in the App Store, where everyone can get it. Only after Bian's clear yes: it can't be undone, only taken off sale.
async function release(number) {
  const {version, build} = await look();
  const is = version?.attributes.appVersionState;
  if (is !== 'PENDING_DEVELOPER_RELEASE' || !number || build?.attributes.version !== number) { console.log(`NOT RELEASED: the version is ${is}, its build ${build?.attributes.version}, asked for ${number}`); process.exit(1); }
  await api('/v1/appStoreVersionReleaseRequests', 'POST', {type: 'appStoreVersionReleaseRequests', relationships: {appStoreVersion: one('appStoreVersions', version.id)}});
  console.log('RELEASED'); await look();
}
const [mode, number, folder, name] = process.argv.slice(2);
if (mode === 'show') await look(); else if (mode === 'fill') await fillIn(number, folder); else if (mode === 'update') await update(number, folder, name); else if (mode === 'withdraw') await withdraw(number); else if (mode === 'submit') await submit(number); else if (mode === 'release') await release(number);
