# Accounts for KnowMy50

Accounts and saved progress are kept in [Supabase](https://supabase.com).

- `schema.sql` is the database: one row of progress for each player, which only they can read or change, and `delete_account()`. Run it once in a new project's SQL editor. Later changes go in new files, since this one has already run.
- `sdk.js` is Supabase's library. After changing it: `npm ci && npm run build`, which writes `fifty-fast/cloud.js`.
- `fifty-fast/cloud-config.js` turns sign-in on. While it is null, nothing about accounts shows.

## Tests

`node test/merge.cjs` checks how progress from several devices is put together.

`test/account.sh` runs Supabase's real sign-in service and data API against a throwaway Postgres 16, then plays through signing in, syncing, lost connections and deleting an account in a browser, and tries to get at other players' data. It needs Docker, Postgres 16 and Playwright, on Linux:

    test/account.sh "$(npm root -g)/playwright"

Google itself is replaced by a stand-in, so a real Google sign-in has to be tried by hand.
