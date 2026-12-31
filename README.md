# bianlee.github.io

The site at https://bianlee.github.io/

- `index.html` is the homepage, a grid of small cards. To add a page, copy one `<li>` and give it a square icon.
- `fifty-fast/` is KnowMy50, a US geography and sports speed game: https://bianlee.github.io/knowmy50/
  - The game was first called Fifty Fast. The folder, the `fifty-fast-` names in browser storage and `FiftyFastApp` keep the old name, because renaming them would lose players' progress and break installed copies.
  - `../knowmy50/` only forwards to this folder, with any challenge in the link. So `fifty-fast/` is the address search engines are told to use (`canonical`).
  - The About section in `index.html` describes the game for new players, search engines and AI assistants. Keep it true when modes change.
  - `../knowmy50/` also has a page for each of three questions people ask, such as a daily US geography game, all styled by `page.css`. Their Play buttons use `#play=` and a mode's name from `start.js`. A new page goes in `version.mjs` and `sitemap.xml`.
  - `data.js` holds the questions, lists, schools and teams.
  - `colleges.js` holds the other NCAA schools.
  - `game.js` holds the rules, scoring and screens.
  - `challenge.js` reads and writes challenge links, which hold the questions and the score to beat.
  - `maptap.js` and `maptap.css` run Find it on the map, where the player taps the state asked for.
  - `pin.js` and `pin.css` run Pin the city, where the player taps where a city is and closer taps earn more. Its cities come from `populations.txt`.
  - `mystery.txt` holds the written clues for Mystery state, with their sources, and `mystery.js` makes the rest and runs that round and State outlines.
  - `outlines.js` holds each state's shape on its own, from the same data as `map.js`.
  - `zoom.js` and `zoom.css` zoom the maps that players tap: pinch, drag, wheel, and the + and − buttons.
  - `learn.js` holds the Learn cards, and `learn-map.js` the rivers, roads and places drawn on them, from Natural Earth.
  - `flags/` holds the state flags, `photos/` the photos (`sky-` for city skylines, `state-` for one place in each state, the rest for Learn cards). `pictures.js` holds their credits and the list of skylines, and `photos.css` lays out the two photo rounds.
  - `story.js` draws the player's map as a picture for an Instagram story and shares or saves it.
  - `places.js` and `places.css` run Places you've been, the player's own log of states, cities and airports. `places.txt` holds the cities (from GeoNames, CC BY 4.0) and airports (from OurAirports) to choose from.
  - `map.js` holds the state shapes, from US Census Bureau data via us-atlas.
  - `account.js` and `account.css` run the optional sign-in, `progress.js` puts progress from two devices together, and `privacy.html` says what is kept. `cloud-config.js` turns it on, and `cloud.js` is Supabase's library, built in `backend/`.
  - `sw.js` saves the game for offline play. It reads the files to save from the `<script>` and `<link>` tags in `index.html`, so there is no list to update.
  - `app.js` and `phone.css` handle the home screen, the phone keyboard and small screens. `manifest.webmanifest` and `icons/` describe the installed app.
  - `fonts/` holds Overpass, under the SIL Open Font License.
- `robots.txt` and `sitemap.xml` tell search engines which pages there are. Add a new page to `sitemap.xml`.
- `fifty-fast-ios/` wraps the same game as an iPhone app. Its own README says how to build it.
- `poker-trainer/` teaches Texas Hold'em: https://bianlee.github.io/poker-trainer/
  - `index.html` is the page.
  - `engine.js` holds the poker rules, charts, bots and the coach's maths.
  - `icon.svg` is its icon on the homepage.

There is no build step, except for `fifty-fast/cloud.js` (see `backend/README.md`). To run it locally: `python3 -m http.server` in this folder, then open http://localhost:8000.
