-- Keeps the leaderboard safe: reporting names, a limit on changing them, and checks on the points. Run after leaderboard.sql. Running it again
-- changes nothing that players saved. safety-undo.sql takes it back.
-- Older copies of the game keep working: they save the same progress and call the same functions.

-- What a player is known by to others, so a player they hid stays hidden under a new name. It is random and says nothing about the account.
create table if not exists public.tags (
  player uuid primary key references auth.users on delete cascade,
  tag uuid not null unique default gen_random_uuid()
);
insert into public.tags (player) select player from public.players on conflict do nothing;

-- The names each player has chosen, to limit how often they change.
create table if not exists public.names_used (
  player uuid not null references auth.users on delete cascade,
  name text not null,
  at timestamptz not null default now()
);
create index if not exists names_used_player on public.names_used (player, at desc);
insert into public.names_used (player, name) select p.player, p.name from public.players p where not exists (select from public.names_used u where u.player = p.player);

create table if not exists public.reports (
  reporter uuid not null references auth.users on delete cascade,
  player uuid not null references auth.users on delete cascade,
  name text not null,
  at timestamptz not null default now(),
  primary key (reporter, player, name)
);
create index if not exists reports_player on public.reports (player, name);

-- Names nobody can use. A player who has one is listed as "Name hidden" and keeps their points. Three reports put a name here;
-- add a row by hand to refuse one, or delete a row to bring one back.
create table if not exists public.refused_names (
  name text primary key check (name = lower(name)),
  why text not null default 'by hand',
  at timestamptz not null default now()
);

alter table public.tags enable row level security;
alter table public.names_used enable row level security;
alter table public.reports enable row level security;
alter table public.refused_names enable row level security;
revoke all on public.tags, public.names_used, public.reports, public.refused_names from anon, authenticated;
-- No policies on purpose: only the functions here use these tables.

-- As in leaderboard.sql, plus the refused names and the limit: 3 new names in 7 days. Also answers 'wait'.
create or replace function public.set_name(name text) returns text language plpgsql security definer set search_path = '' as $$
declare
  me uuid := auth.uid();
  want text := regexp_replace(btrim(coalesce(set_name.name, '')), '\s+', ' ', 'g');
  spelled text := translate(lower(want), '01345789àáâãäåçèéêëìíîïñòóôõöøùúûüýÿ', 'oieastbgaaaaaaceeeeiiiinoooooouuuuyy');   -- 4dm1n is read as admin
  bare text := regexp_replace(spelled, '[^a-z]', '', 'g');
begin
  if me is null then return 'invalid'; end if;
  if want = '' then delete from public.players p where p.player = me; return 'ok'; end if;
  if bare ~ '(fuck|shit|cunt|nigg|fagg|bitch|whore|retard|rapist|hitler|kike|tranny|asshole|penis|vagina|porn|knowmyso)'
    or spelled ~ '\m(fag|fags|coon|spic|chink|gook|nazi|cock|dick|pussy|slut|cum|admin|moderator|kkk)\M' or lower(want) ~ 'knowmy50'
    or exists (select from public.refused_names r where r.name = lower(want)) then return 'refused'; end if;
  perform pg_advisory_xact_lock(hashtextextended('name ' || me, 0));   -- one change at a time, so the limit can't be outrun
  if want is distinct from (select u.name from public.names_used u where u.player = me order by u.at desc limit 1) then
    if (select count(*) from public.names_used u where u.player = me and u.at > now() - interval '7 days') >= 3 then return 'wait'; end if;
    insert into public.names_used (player, name, at) values (me, want, clock_timestamp());
  end if;
  insert into public.players as p (player, name) values (me, want) on conflict (player) do update set name = excluded.name;
  insert into public.tags (player) values (me) on conflict do nothing;
  return 'ok';
exception when unique_violation then return 'taken'; when check_violation then return 'invalid'; when foreign_key_violation then return 'invalid';
end $$;

-- Reports the name a player has now. Answers 'ok', 'changed' when they no longer have the name that was seen, 'limit', or 'invalid'.
-- Only reports from players with a daily game and an account at least 3 days old count towards hiding a name. Signing up takes a
-- moment and a game can be made up, but nobody can change when an account was made, so a few new accounts can't hide someone's name.
create or replace function public.report_name(tag uuid, seen text) returns text language plpgsql security definer set search_path = '' as $$
declare
  me uuid := auth.uid();
  who uuid; its text;
begin
  select p.player, p.name into who, its from public.tags t join public.players p on p.player = t.player where t.tag = report_name.tag;
  if me is null or who = me then return 'invalid'; end if;
  if who is null or its is distinct from seen then return 'changed'; end if;
  if (select count(*) from public.reports r where r.reporter = me and r.at > now() - interval '1 day') >= 20 then return 'limit'; end if;
  insert into public.reports (reporter, player, name) values (me, who, its) on conflict do nothing;
  if (select count(*) from public.reports r join auth.users u on u.id = r.reporter
      where r.player = who and r.name = its and u.created_at < now() - interval '3 days' and exists (select from public.scores s where s.player = r.reporter)) >= 3 then
    insert into public.refused_names (name, why) values (lower(its), 'reports') on conflict do nothing;
  end if;
  return 'ok';
exception when foreign_key_violation then return 'invalid';
end $$;
revoke all on function public.report_name(uuid, text) from public, anon;
grant execute on function public.report_name(uuid, text) to authenticated;

-- The same list as before, plus each player's tag, and whether their name is hidden. Players see their own name either way.
drop function if exists public.leaderboard(integer, integer);
create function public.leaderboard(day integer default null, skip integer default 0)
returns table (line bigint, place bigint, name text, points bigint, games bigint, you boolean, tag uuid, masked boolean) language sql stable security definer set search_path = '' as $$
  with sums as (
    select p.player, p.name, coalesce(sum(s.points), 0)::bigint as points, count(s.day) as games
    from public.players p left join public.scores s on s.player = p.player and (leaderboard.day is null or s.day = leaderboard.day)
    group by p.player having leaderboard.day is null or count(s.day) > 0
  ), ranked as (
    select row_number() over (order by t.points desc, lower(t.name)) as line, rank() over (order by t.points desc) as place, t.player, t.name, t.points, t.games, t.player is not distinct from auth.uid() as you from sums t
  )
  select r.line, r.place, case when h.name is null or r.you then r.name else 'Name hidden' end, r.points, r.games, r.you, g.tag, h.name is not null
  from ranked r left join public.tags g on g.player = r.player left join public.refused_names h on h.name = lower(r.name)
  where r.line > greatest(skip, 0) and r.line <= greatest(skip, 0)::bigint + 100 or r.you order by r.line;
$$;
revoke all on function public.leaderboard(integer, integer) from public;
grant execute on function public.leaderboard(integer, integer) to anon, authenticated;

-- The points a saved daily game is good for, or null when it can't have been played: every answer has to be there, in a possible time.
-- No answer earns more than its time allows. This is worth() in game.js with the longest head start any question gets, so it never
-- lowers a real score. If worth() ever gets more generous, change this too.
create or replace function public.daily_points(game jsonb) returns integer language plpgsql immutable set search_path = '' as $$
declare
  asked jsonb; got jsonb; n integer; t numeric; pts numeric; sum numeric := 0; speedy boolean := (game->>'day')::numeric >= 3;
begin
  if jsonb_array_length(game->'set') <> 8 or jsonb_array_length(game->'done') <> 8 then return null; end if;
  for i in 0..7 loop
    asked := game->'set'->i; t := (game->'done'->i->>'t')::numeric; pts := (game->'done'->i->>'pts')::numeric;
    if t is null or pts is null or t < 0 or t > 600 or pts < 0 or pts > 3000 then return null; end if;   -- 'NaN' counts as more than any number
    if asked ? 'list' then
      got := game->'done'->i->'got';
      if jsonb_array_length(got) > 50 or jsonb_array_length(asked->'st') > 50 then return null; end if;   -- comparing two endless lists would keep the server busy
      select count(distinct x) into n from jsonb_array_elements_text(got) x where asked->'st' ? x;
      if n <> jsonb_array_length(got) or t < .2 * n then return null; end if;
      pts := least(pts, 3000.0 * n / jsonb_array_length(asked->'st') + 1);
    elsif pts > 0 then
      if t < .3 then return null; end if;
      pts := least(pts, 1 + case when speedy then 1000 * greatest(.05, power(.5, greatest(0, t - 5) / 2.5)) else 1000 - 800 * greatest(0, t - 1.5) / 13.5 end);
    end if;
    sum := sum + pts;
  end loop;
  return least(round(sum), 10000);
end $$;
revoke all on function public.daily_points(jsonb) from public, anon, authenticated;

-- Points now come from the saved game itself, checked, instead of the list of past totals. A game counts once, up to a week late,
-- and the first result saved stays, so a better one can't be written over it. Points already on the leaderboard are left alone.
-- The server doesn't know the day's questions, so a made-up game still passes if it looks possible. What it can check is the calendar:
-- a day counts once it has begun somewhere on Earth, and a new account gets one game from before it was made (the one played as a guest),
-- so nobody can sign up and fill in a whole week.
create or replace function public.keep_scores() returns trigger language plpgsql security definer set search_path = '' as $$
declare
  game jsonb := new.data #> '{progress,daily}';
  today integer := (now() at time zone 'utc')::date - date '2026-12-26';
  newest integer := ((now() + interval '14 hours') at time zone 'utc')::date - date '2026-12-26';   -- the first time zones are 14 hours ahead
  made integer; number integer; points integer;
begin
  if game->>'day' ~ '^[1-9][0-9]{0,4}$' and jsonb_array_length(game->'done') = 8 then
    number := (game->>'day')::integer;
    select (u.created_at at time zone 'utc')::date - date '2026-12-26' - 1 into made from auth.users u where u.id = new.player;   -- it may still have been the day before where they are
    if number between today - 7 and newest and not exists (select from public.scores s where s.player = new.player and s.day = number)
      and (number >= made or not exists (select from public.scores s where s.player = new.player and s.day < made)) then
      points := public.daily_points(game);
      if points is not null then insert into public.scores (player, day, points) values (new.player, number, points) on conflict do nothing; end if;
    end if;
  end if;
  return null;
exception when others then return null;   -- whatever is wrong with the game, the progress is still saved
end $$;

-- Room for someone who has answered every question there is (1.7 MB). The old limit, 0.9 MB, would have stopped their saves.
alter table public.progress drop constraint if exists progress_data_check;
alter table public.progress add constraint progress_data_check check (jsonb_typeof(data) = 'object' and octet_length(data::text) < 2500000);
