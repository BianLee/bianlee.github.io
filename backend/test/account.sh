#!/bin/bash
# Starts everything account.cjs needs, runs it, and cleans up. Usage: test/account.sh PATH_TO_PLAYWRIGHT
cd "$(dirname "$0")"; PW=$1; T=$(mktemp -d); B=/usr/lib/postgresql/16/bin; S=a-secret-used-only-in-this-test-0123456789
as() { if [ "$(id -u)" = 0 ]; then chown -R postgres "$T"; su postgres -c "$1"; else bash -c "$1"; fi; }
end() { docker rm -f km50-auth km50-rest >/dev/null 2>&1; kill $GATE $WEB 2>/dev/null; as "$B/pg_ctl -D $T/db -m immediate stop" >/dev/null 2>&1; rm -rf "$T"; }
trap end EXIT
as "$B/initdb -D $T/db -A trust -U postgres >/dev/null && $B/pg_ctl -D $T/db -w -l $T/log -o '-p 55432 -k $T' start >/dev/null" || exit 1
sql() { psql -qX -v ON_ERROR_STOP=1 -h 127.0.0.1 -p 55432 -U postgres "$@"; }
sql -c "create role anon nologin; create role authenticated nologin; create role authenticator login noinherit; grant anon, authenticated to authenticator;
  create role supabase_auth_admin login createrole superuser; create schema auth authorization supabase_auth_admin; alter role supabase_auth_admin set search_path = auth; grant usage on schema public, auth to anon, authenticated;
  alter default privileges in schema public grant all on tables to anon, authenticated; alter default privileges in schema public grant all on sequences to anon, authenticated; alter default privileges in schema public grant all on functions to anon, authenticated;"   # as Supabase does: whatever a new file forgets to close is open
node gateway.cjs & GATE=$!
(cd ../..; exec python3 -m http.server 8123 >/dev/null 2>&1) & WEB=$!
docker run -d --name km50-auth --network host -e GOTRUE_API_HOST=127.0.0.1 -e GOTRUE_API_PORT=9999 -e PORT=9999 -e API_EXTERNAL_URL=http://localhost:54321/auth/v1 -e GOTRUE_DB_DRIVER=postgres \
  -e DATABASE_URL="postgres://supabase_auth_admin@127.0.0.1:55432/postgres?sslmode=disable" -e GOTRUE_SITE_URL=http://localhost:8123/fifty-fast/ -e GOTRUE_URI_ALLOW_LIST='http://localhost:8123/**' \
  -e GOTRUE_JWT_SECRET=$S -e GOTRUE_JWT_AUD=authenticated -e GOTRUE_JWT_DEFAULT_GROUP_NAME=authenticated -e GOTRUE_JWT_EXP=3600 -e GOTRUE_EXTERNAL_EMAIL_ENABLED=true -e GOTRUE_MAILER_AUTOCONFIRM=true -e GOTRUE_AUDIT_LOG_DISABLE_POSTGRES=true supabase/gotrue:v2.184.0 >/dev/null || exit 1
for i in $(seq 30); do curl -s --noproxy '127.0.0.1' http://127.0.0.1:9999/health >/dev/null && break; sleep 1; done
curl -s --noproxy '127.0.0.1' http://127.0.0.1:9999/health >/dev/null || { docker logs km50-auth 2>&1 | tail -5; exit 1; }
sql -c 'set client_min_messages = warning' -f ../schema.sql -f ../leaderboard.sql -f ../safety.sql -f ../profiles.sql -f ../totals.sql -f ../totals.sql -f ../profiles.sql -f ../counts.sql -f ../numbers.sql || exit 1   # twice, since it may be run again
docker run -d --name km50-rest --network host -e PGRST_DB_URI="postgres://authenticator@127.0.0.1:55432/postgres" -e PGRST_DB_SCHEMAS=public -e PGRST_DB_ANON_ROLE=anon -e PGRST_JWT_SECRET=$S postgrest/postgrest:v14.1 >/dev/null || exit 1
for i in $(seq 20); do curl -s --noproxy localhost http://localhost:54321/rest/v1/ >/dev/null && break; sleep .5; done; sleep 1
[ -z "$ONLY" ] || { timeout 110 node $ONLY.cjs "$PW" $S; exit; }   # ONLY=board, account, safe, places or profile runs one of them
timeout 110 node board.cjs "$PW" $S; A=$?   # first, while there are no other players
timeout 110 node account.cjs "$PW" $S || A=1
timeout 110 node places.cjs "$PW" $S || A=1
timeout 110 node profile.cjs "$PW" $S || A=1
timeout 110 node safe.cjs "$PW" $S && exit $A
