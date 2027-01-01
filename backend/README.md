# Accounts for KnowMy50

Accounts and saved progress are kept in [Supabase](https://supabase.com).

- `schema.sql` is the database: one row of progress for each player, which only they can read or change, and `delete_account()`. Run it once in a new project's SQL editor. Later changes go in new files, since this one has already run.
- `leaderboard.sql` came next: the names players choose, their daily game points, and `leaderboard()`, the only way to read them.
- `safety.sql` came after that: reporting names, a limit on changing them, and checks on daily game points. Reported names are in the `reports` table, and names nobody can use in `refused_names`.
- `totals.sql` keeps each player's total beside their name, so that a look at the leaderboard costs the database next to nothing, however many games have been played.
- `profiles.sql` is for profiles other players can open: it copies out what a player chose to show, and nothing else.
- `counts.sql` is for seeing how much the website is played: one number a day for each thing counted, and nothing about any player. `fifty-fast/count.js` sends the counts and lists what they mean.
- `numbers.sql` is for `fifty-fast/numbers.html`, the page with those numbers. Only accounts listed in `watchers` get an answer; the file says how to add one.
- `safety-undo.sql` takes `safety.sql` back, except the room for bigger saves.
- `sdk.js` is Supabase's library, without the parts in `unused.js`. After changing it: `npm ci && npm run build`, which writes `fifty-fast/cloud.js`.
- Players sign up with an email and a password. In Supabase, under Authentication, Sign In / Providers, Email, **Confirm email** has to be off, because no email is sent. That also means a forgotten password can't be reset until an email service is set up.
- `fifty-fast/cloud-config.js` turns sign-in on. While it is null, nothing about accounts shows.

## Tests

`node test/merge.cjs` checks how progress from several devices is put together.

`test/account.sh` runs Supabase's real sign-in service and data API against a throwaway Postgres 16, then plays through signing in, syncing, lost connections and deleting an account in a browser, and tries to get at other players' data (`ONLY=safe` runs just the safety checks). As on the live project, the sign-in service's own log isn't kept in the database: it holds email addresses, and deleting an account wouldn't clear it. It needs Docker, Postgres 16 and Playwright, on Linux:

    test/account.sh "$(npm root -g)/playwright"
