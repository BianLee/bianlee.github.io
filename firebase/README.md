# Accounts for Fifty Fast

- `sdk.js` lists the parts of Google's Firebase library the game uses. After changing it: `npm ci && npm run build`, which writes `fifty-fast/firebase.js`.
- `firestore.rules` lets each player reach only their own progress. Changes here do nothing until they are pasted into the Firebase console (Firestore, Rules) or deployed.
- `fifty-fast/firebase-config.js` turns sign-in on. While it is null, nothing about accounts shows.

## Tests

`node test/merge.cjs` checks how progress from several devices is put together.

`test/account.cjs` signs in, syncs, loses connections and deletes accounts in a browser, and checks the rules. It needs Java 25 and Playwright:

1. `npx firebase-tools emulators:start --only auth,firestore --project demo-fifty` in this folder
2. `python3 -m http.server 8123` in the folder above
3. `node test/account.cjs "$(npm root -g)/playwright"`

It uses a stand-in for the Google window, so sign-in with a real Google account has to be tried by hand.
