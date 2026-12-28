# KnowMy50 for iPhone

The web game in `../fifty-fast`, wrapped as an iPhone app with [Capacitor](https://capacitorjs.com). The game's code and questions are copied in at build time, so change them there, not here.

- `build-www.mjs` copies the game to `www/` and adds the app-only parts.
- `src/native.js` holds those parts: the share sheet, vibration, the daily reminder and a second copy of saved progress.
- `ios/` is the Xcode project. The icon is in `ios/App/App/Assets.xcassets`.
- `test/` sets a reminder and plays a game on a simulated iPhone. GitHub builds and opens the app when the "KnowMy50 iPhone app" workflow is started by hand, and runs these tests only if "play" is ticked. Read each job's own result, because a failed job does not fail the run.

## Put it on your iPhone

Needs Node 24 or later and Xcode 27 or later.

1. In this folder run `npm ci`, then `npm run open`. Xcode opens.
2. In Xcode, pick App in the sidebar, then Signing & Capabilities, and choose your Apple account as the team.
3. Plug in the iPhone, pick it at the top of the window and press the play button.

After a change to the game, run `npm run sync` and press play again.
