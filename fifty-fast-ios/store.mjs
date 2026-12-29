// Shows or fills in KnowMy50's App Store page. node store.mjs show | fill. Needs KEY, KEY_ID and ISSUER, as send.sh does.
// It never sends anything to review. The log is public, so contact details and the reviewer's test account are only ever "set" or "empty".
import {createPrivateKey, sign} from 'node:crypto';
const {KEY, KEY_ID, ISSUER} = process.env, APP = 'io.github.bianlee.knowmy50';
const b64 = x => Buffer.from(x).toString('base64url'), id = KEY_ID.trim(), key = createPrivateKey(KEY);
const token = () => {
  const now = Math.floor(Date.now() / 1000), body = b64(JSON.stringify({alg: 'ES256', kid: id, typ: 'JWT'})) + '.' + b64(JSON.stringify({iss: ISSUER.trim(), iat: now, exp: now + 600, aud: 'appstoreconnect-v1'}));
  return body + '.' + sign('sha256', Buffer.from(body), {key, dsaEncoding: 'ieee-p1363'}).toString('base64url');
};
export async function api(path, method = 'GET', data) {
  const r = await fetch('https://api.appstoreconnect.apple.com' + path, {method, headers: {Authorization: 'Bearer ' + token(), 'Content-Type': 'application/json'}, body: data && JSON.stringify({data})});
  const said = await r.json().catch(() => ({}));
  if (!r.ok) throw new Error(`${method} ${path.split('?')[0]} ${r.status}: ${said.errors?.map(e => e.detail).join(' ')}`);
  return said;
}
const show = (what, x) => console.log(what, JSON.stringify(x, null, 1));
const maybe = async (what, path) => { try { return await api(path); } catch (e) { console.log(what, 'not available:', e.message); return {}; } };

export async function look() {
  const app = (await api('/v1/apps?filter[bundleId]=' + APP)).data[0];
  show('app', app.attributes);
  const infos = (await api(`/v1/apps/${app.id}/appInfos?include=primaryCategory,primarySubcategoryOne,primarySubcategoryTwo,secondaryCategory`)).data, info = infos.find(i => i.attributes.state !== 'READY_FOR_DISTRIBUTION') ?? infos[0];
  show('info', info.attributes);
  show('categories', Object.fromEntries(Object.entries(info.relationships).filter(([k]) => /ategory/.test(k)).map(([k, v]) => [k, v.data?.id ?? null])));
  const names = (await api(`/v1/appInfos/${info.id}/appInfoLocalizations`)).data;
  for (const n of names) show('name', n.attributes);
  const age = (await maybe('age', `/v1/appInfos/${info.id}/ageRatingDeclaration`)).data;
  show('age', age?.attributes ?? null);
  const versions = (await api(`/v1/apps/${app.id}/appStoreVersions`)).data, version = versions[0];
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
const mode = process.argv[2];
if (mode === 'show') await look();
