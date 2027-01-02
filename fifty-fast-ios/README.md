# KnowMy50 for iPhone

The web game in `../fifty-fast`, wrapped as an iPhone app with [Capacitor](https://capacitorjs.com). The game's code and questions are copied in at build time, so change them there, not here.

- `build-www.mjs` copies the game to `www/` and adds the app-only parts.
- `src/native.js` holds those parts: the share sheet for text and the story picture, accounts, vibration and a second copy of saved progress.
- `src/motion.js` and `src/native.css` slide the screens and ease the pop-ups. Only the app does that; the website changes screens at once.
- The loading screen is `LaunchScreen.storyboard`. `CapacitorView.swift` keeps it on top until `native.js` says that the start page is drawn.
- `ios/` is the Xcode project. The icon is in `ios/App/App/Assets.xcassets`.
- `test/` opens the app and plays a game on a simulated iPhone. GitHub builds and opens the app when the "KnowMy50 iPhone app" workflow is started by hand, and runs these tests only if "play" is ticked. Read each job's own result, because a failed job does not fail the run.

## Put it on your iPhone

Needs Node 24 or later and Xcode 27 or later.

1. In this folder run `npm ci`, then `npm run open`. Xcode opens.
2. In Xcode, pick App in the sidebar, then Signing & Capabilities, and choose your Apple account as the team.
3. Plug in the iPhone, pick it at the top of the window and press the play button.

After a change to the game, run `npm run sync` and press play again.

## Send it to TestFlight

Start the "KnowMy50 to TestFlight" workflow on GitHub. It builds the app, signs it and sends it to Apple. It needs four repository secrets: `APPLE_API_KEY` (the whole text of an App Store Connect team key with Admin access, which signing in the cloud requires), `APPLE_API_KEY_ID`, `APPLE_API_ISSUER_ID` and `APPLE_TEAM_ID`. Each build's number is made from the time, so it is always higher than the last. For a new version, change `MARKETING_VERSION` in the Xcode project.

GitHub's Macs are often busy. `codemagic.yaml` does the same on [Codemagic](https://codemagic.io), whose free plan has 250 minutes a month, by running `send.sh`. Its variable group `apple` holds the same four values as `KEY`, `KEY_ID`, `ISSUER` and `TEAM`. Push `main` to the `testflight` branch to send a build.
