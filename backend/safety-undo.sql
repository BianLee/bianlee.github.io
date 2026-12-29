-- Takes safety.sql back: the three functions return to what leaderboard.sql made, and names hidden by reports show again.
-- Points on the leaderboard stay. Reports, refused names and the list of names each player used are deleted, so save them first if they matter.
-- The largest save stays at 2.5 MB: going back to 0.9 MB would stop anyone who has saved more. Run it as one step.
drop function public.leaderboard(integer, integer);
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
create or replace function public.set_name(name text) returns text language plpgsql security definer set search_path = '' as $$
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
create or replace function public.keep_scores() returns trigger language plpgsql security definer set search_path = '' as $$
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
drop function public.report_name(uuid, text);
drop function public.daily_points(jsonb);
drop table public.reports, public.refused_names, public.names_used, public.tags;
