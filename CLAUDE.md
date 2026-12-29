# KnowMy50 (fifty-fast/)

- Text sizes, corners and button padding come from `fifty-fast/sizes.css`; margins and gaps go in its steps. Don't write a pixel size on a screen.
- Before every push that touches `fifty-fast/`, and again after a merge, run `node fifty-fast/version.mjs` and then `node fifty-fast/check-style.mjs`. The second has to say that sizes match and versions are up to date.
- In a project thread, also run `node /mnt/project-files/fifty-fast/tests/check.cjs` before the push. It plays the game on a phone and a computer in about a minute and has to end with ALL OK. If you changed a screen on purpose and a test no longer fits, fix the test too.
- `version.mjs` gives each file a `?v=` made from its contents, so players download only the files that changed. Don't write a `?v=` by hand; a new tag can start with `?v=0`. If a merge conflicts on `?v=` lines, take either side and run it. Forgetting it leaves returning players on the old file.
- Slow lists are built the first time they are needed, not while the game opens (`once()` in `bank.js` and `game.js`, `build()` in `versus.js`). Keep it that way.
