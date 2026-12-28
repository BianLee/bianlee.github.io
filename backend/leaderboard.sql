-- The leaderboard on the Stats page. Run once, after schema.sql.
--
-- Players rank by their points in the daily game, which asks everyone the same questions. Only players who chose a name are listed.
-- Nobody can read these tables: leaderboard() hands out names, points and games played, and never an email address, an account ID or
-- anything else from progress. Points come from the player's own browser, so the checks below stop impossible scores, not every false one.

create table public.players (
  player uuid primary key references auth.users on delete cascade,
  name text not null check (name ~ '^[A-Za-z0-9À-ÖØ-öø-ÿ]([A-Za-z0-9À-ÖØ-öø-ÿ ._''-]{0,18}[A-Za-z0-9À-ÖØ-öø-ÿ.])$' and name !~ '  ')
);
create unique index players_name on public.players (lower(name));

create table public.scores (
  player uuid not null references auth.users on delete cascade,
  day integer not null,                    -- the daily game's number; game 1 was on December 27, 2026
  points integer not null check (points between 0 and 10000),
  primary key (player, day)
);
create index scores_day on public.scores (day, points desc);

alter table public.players enable row level security;
alter table public.scores enable row level security;
revoke all on public.players, public.scores from anon, authenticated;
grant select on public.players to authenticated;
create policy "Players read their own name" on public.players for select to authenticated using ((select auth.uid()) = player);
-- scores has no policy on purpose: only the functions here use it.

-- Copies the daily games out of each save. Anything malformed is skipped, so it can never stop progress from saving.
create function public.keep_scores() returns trigger language plpgsql security definer set search_path = '' as $$
declare days jsonb := new.data #> '{progress,stats,days}';
begin
  if jsonb_typeof(days) = 'object' then
    insert into public.scores as s (player, day, points)
      select new.player, k::integer, round(v::text::numeric)::integer from jsonb_each(days) as d(k, v)
      where case when k ~ '^[1-9][0-9]{0,4}$' and jsonb_typeof(v) = 'number'
        then v::text::numeric between 0 and 10000 and k::integer <= (now() at time zone 'utc')::date - date '2026-12-26' + 1 else false end   -- tomorrow has begun in some time zones
    on conflict (player, day) do update set points = excluded.points where s.points <> excluded.points;
  end if;
  return null;
end $$;
revoke all on function public.keep_scores() from public, anon, authenticated;
create trigger keep_scores after insert or update of data on public.progress for each row execute function public.keep_scores();
update public.progress set data = data;   -- takes in the games already saved

-- Sets the caller's name, or takes them off the leaderboard when it is empty. Answers 'ok', 'taken', 'invalid' or 'refused'.
create function public.set_name(name text) returns text language plpgsql security definer set search_path = '' as $$
declare
  want text := regexp_replace(btrim(coalesce(set_name.name, '')), '\s+', ' ', 'g');
  bare text := regexp_replace(translate(lower(want), '013457àáâãäåèéêëìíîïòóôõöùúûü', 'oieastaaaaaaeeeeiiiiooooouuuu'), '[^a-z]', '', 'g');
begin
  if auth.uid() is null then return 'invalid'; end if;
  if want = '' then delete from public.players p where p.player = auth.uid(); return 'ok'; end if;
  if bare ~ '(fuck|shit|cunt|nigg|fagg|bitch|whore|retard|rapist|hitler|kike|tranny|asshole|penis|vagina|porn|knowmyso)'
    or lower(want) ~ '\m(fag|fags|coon|spic|chink|gook|nazi|cock|dick|pussy|slut|cum|admin|moderator|kkk)\M' or lower(want) ~ 'knowmy50' then return 'refused'; end if;
  insert into public.players as p (player, name) values (auth.uid(), want) on conflict (player) do update set name = excluded.name;
  return 'ok';
exception when unique_violation then return 'taken'; when check_violation then return 'invalid'; when foreign_key_violation then return 'invalid';
end $$;
revoke all on function public.set_name(text) from public, anon;
grant execute on function public.set_name(text) to authenticated;

-- 100 players at a time, best first, and the caller's own line wherever it is. With a day it ranks that daily game, without one all of them.
-- Equal points share a place. "line" counts every player once, which is what "skip" goes by.
create function public.leaderboard(day integer default null, skip integer default 0)
returns table (line bigint, place bigint, name text, points bigint, games bigint, you boolean) language sql stable security definer set search_path = '' as $$
  with sums as (
    select p.player, p.name, coalesce(sum(s.points), 0)::bigint as points, count(s.day) as games
    from public.players p left join public.scores s on s.player = p.player and (leaderboard.day is null or s.day = leaderboard.day)
    group by p.player having leaderboard.day is null or count(s.day) > 0
  ), ranked as (
    select row_number() over (order by t.points desc, lower(t.name)) as line, rank() over (order by t.points desc) as place, t.name, t.points, t.games, t.player is not distinct from auth.uid() as you from sums t
  )
  select * from ranked r where r.line > greatest(skip, 0) and r.line <= greatest(skip, 0)::bigint + 100 or r.you order by r.line;
$$;
revoke all on function public.leaderboard(integer, integer) from public;
grant execute on function public.leaderboard(integer, integer) to anon, authenticated;
