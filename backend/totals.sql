-- Makes the leaderboard cheap for the database however many games have been played. Run once, after safety.sql; running it again is harmless.
-- Until now every look at it added up every game of every player. Now each player's total is kept beside their name and changes when a game
-- is saved, so a look reads the hundred lines it shows. It answers exactly what it did before, so older copies of the game keep working.
-- Nothing players saved changes, and nothing more can be seen. To take it back, run the leaderboard() part of safety.sql again.
begin;

alter table public.players add column if not exists points bigint not null default 0, add column if not exists games bigint not null default 0;

-- Someone who takes a name brings the games they have already played. One player's total is worked out by one save at a time, so a game
-- saved at the same moment as the name isn't missed.
create or replace function public.bring_total() returns trigger language plpgsql security definer set search_path = '' as $$
begin
  perform pg_advisory_xact_lock(hashtextextended('total ' || new.player, 0));
  select coalesce(sum(s.points), 0), count(*) into new.points, new.games from public.scores s where s.player = new.player;
  return new;
end $$;
-- A game that is saved, changed or taken away changes the total. It is added up again, a few hundred games at most, so it can't drift.
create or replace function public.keep_total() returns trigger language plpgsql security definer set search_path = '' as $$
declare who uuid := case when tg_op = 'DELETE' then old.player else new.player end;
begin
  perform pg_advisory_xact_lock(hashtextextended('total ' || who, 0));
  update public.players p set points = t.points, games = t.games
    from (select coalesce(sum(s.points), 0) as points, count(*) as games from public.scores s where s.player = who) t where p.player = who;
  return null;
end $$;
revoke all on function public.bring_total(), public.keep_total() from public, anon, authenticated;
lock table public.scores, public.players in share row exclusive mode;   -- no game is saved while the totals are first added up
create or replace trigger bring_total before insert on public.players for each row execute function public.bring_total();
create or replace trigger keep_total after insert or update or delete on public.scores for each row execute function public.keep_total();
update public.players p set points = t.points, games = t.games
  from (select q.player, coalesce(sum(s.points), 0) as points, count(s.day) as games from public.players q left join public.scores s on s.player = q.player group by q.player) t
  where t.player = p.player and (p.points, p.games) is distinct from (t.points, t.games);

create index if not exists players_points on public.players (points desc, lower(name));

-- The same list as in safety.sql: 100 lines after "skip", best first, and the caller's own line wherever it is.
create or replace function public.leaderboard(day integer default null, skip integer default 0)
returns table (line bigint, place bigint, name text, points bigint, games bigint, you boolean, tag uuid, masked boolean) language plpgsql stable security definer set search_path = '' as $$
#variable_conflict use_column
declare
  me uuid := auth.uid(); down bigint := greatest(coalesce(leaderboard.skip, 0), 0); top bigint;
begin
  if leaderboard.day is null then
    select p.points into top from public.players p order by p.points desc, lower(p.name) offset down limit 1;
    return query
      with page as (select p.player, p.name, p.points, p.games from public.players p order by p.points desc, lower(p.name) offset down limit 100),
      own as (select p.player, p.name, p.points, p.games from public.players p where p.player = me and not exists (select from page g where g.player = me)),
      listed as (
        select down + row_number() over (order by g.points desc, lower(g.name)) as line,
          case when g.points = top then 1 + (select count(*) from public.players a where a.points > top) else down + rank() over (order by g.points desc) end as place, g.* from page g
        union all
        select 1 + (select count(*) from public.players a where a.points > o.points or a.points = o.points and lower(a.name) < lower(o.name)),
          1 + (select count(*) from public.players a where a.points > o.points), o.* from own o)
      select l.line, l.place, case when h.name is null or l.player is not distinct from me then l.name else 'Name hidden' end, l.points, l.games, l.player is not distinct from me, t.tag, h.name is not null
      from listed l left join public.tags t on t.player = l.player left join public.refused_names h on h.name = lower(l.name) order by l.line;
  else
    return query
      with ranked as (
        select row_number() over (order by s.points desc, lower(p.name)) as line, rank() over (order by s.points desc) as place, p.player, p.name, s.points::bigint as points
        from public.scores s join public.players p on p.player = s.player where s.day = leaderboard.day)
      select r.line, r.place, case when h.name is null or r.player is not distinct from me then r.name else 'Name hidden' end, r.points, 1::bigint, r.player is not distinct from me, t.tag, h.name is not null
      from ranked r left join public.tags t on t.player = r.player left join public.refused_names h on h.name = lower(r.name)
      where r.line > down and r.line <= down + 100 or r.player = me order by r.line;
  end if;
end $$;

commit;
