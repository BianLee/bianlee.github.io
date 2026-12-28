// Asks App Store Connect whether the key in KEY, KEY_ID and ISSUER works and can see the app, so a wrong value is named before signing.
import {createPrivateKey, sign} from 'node:crypto';
const {KEY, KEY_ID, ISSUER, APP_ID} = process.env;
const stop = m => { console.log('::error::' + m); process.exit(1); };
const b64 = x => Buffer.from(x).toString('base64url');

if (!/^[A-Z0-9]{10}$/.test(KEY_ID)) stop('APPLE_API_KEY_ID should be 10 capital letters and digits.');
if (!/^[0-9a-f-]{36}$/i.test(ISSUER)) stop('APPLE_API_ISSUER_ID should be 36 characters with dashes.');
if (!/^[A-Z0-9]{10}$/.test(process.env.TEAM)) stop('APPLE_TEAM_ID should be 10 capital letters and digits.');
let key;
try { key = createPrivateKey(KEY); } catch { stop('APPLE_API_KEY is not a whole .p8 file, with its BEGIN and END lines.'); }

const now = Math.floor(Date.now() / 1000);
const body = b64(JSON.stringify({alg: 'ES256', kid: KEY_ID, typ: 'JWT'})) + '.' + b64(JSON.stringify({iss: ISSUER, iat: now, exp: now + 600, aud: 'appstoreconnect-v1'}));
const token = body + '.' + sign('sha256', Buffer.from(body), {key, dsaEncoding: 'ieee-p1363'}).toString('base64url');
const r = await fetch(`https://api.appstoreconnect.apple.com/v1/apps?filter[bundleId]=${APP_ID}`, {headers: {Authorization: 'Bearer ' + token}});
const said = await r.json().catch(() => ({}));
if (!r.ok) stop(`Apple refused the key (${r.status}): ${said.errors?.map(e => e.detail).join(' ')}`);
if (!said.data.some(a => a.attributes.bundleId === APP_ID)) stop(`The key works, but App Store Connect has no app with the id ${APP_ID}.`);
console.log('The key works and the app exists.');
