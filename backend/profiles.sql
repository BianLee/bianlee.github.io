-- Profiles other players can open: the map of places a player has been, their hometown and up to five favorite cities. Run after safety.sql,
-- before or after totals.sql; running it again changes nothing that players saved. To take it back: drop function public.profile(uuid);
-- drop trigger keep_profile on public.progress; drop function public.keep_profile(), public.been(jsonb, text, integer); drop table public.profiles;
--
-- A profile is private until its player turns it on in the game, which saves progress.profile.open = [1, when]. Only then is what others can
-- see copied here, each time progress is saved, and it is deleted as soon as it is turned off. So nothing in this table is private, and
-- everything that isn't here can't be seen. Older copies of the game leave progress.profile as it is.
begin;

create table if not exists public.profiles (
  player uuid primary key references auth.users on delete cascade,
  card jsonb not null check (octet_length(card::text) < 200000)
);
alter table public.profiles enable row level security;
revoke all on public.profiles from anon, authenticated;
-- No policies on purpose: only the functions here use it.

-- The places in one part of a log that the player has been to, without when they were logged or the ones taken back.
create or replace function public.been(list jsonb, shape text, most integer) returns jsonb language sql immutable set search_path = '' as $$
  select coalesce(jsonb_agg(l.key order by l.key), '[]') from (select e.key from jsonb_each(list) e where e.value->>0 = '1' and e.key ~ shape limit most) l;
$$;
revoke all on function public.been(jsonb, text, integer) from public, anon, authenticated;

create or replace function public.keep_profile() returns trigger language plpgsql security definer set search_path = '' as $$
declare
  p jsonb := new.data->'progress'; town text := '^[^<>[:cntrl:]]{1,70}, [A-Z]{2}$'; made jsonb;
begin
  if p #>> '{profile,open,0}' is distinct from '1' then delete from public.profiles f where f.player = new.player; return null; end if;
  made := jsonb_build_object(
    'states', public.been(p #> '{places,states}', '^[A-Z]{2}$', 60),
    'cities', public.been(p #> '{places,cities}', town, 2000),
    'airports', public.been(p #> '{places,airports}', '^[A-Z0-9]{3,4}$', 800),
    'parks', public.been(p->'parks', '^[^<>[:cntrl:]]{1,60}$', 100),
    'home', (select h from (select p #>> '{profile,home,0}' as h) x where h ~ town),
    'top', (select coalesce(jsonb_agg(t.city order by t.n), '[]') from (select c.city, c.n from jsonb_array_elements_text(p #> '{profile,top,0}') with ordinality c(city, n) where c.city ~ town order by c.n limit 5) t));
  insert into public.profiles as f (player, card) values (new.player, made) on conflict (player) do update set card = excluded.card where f.card is distinct from excluded.card;
  return null;
exception when others then   -- whatever is wrong with it, the progress is still saved, and nothing out of date stays visible
  delete from public.profiles f where f.player = new.player; return null;
end $$;
revoke all on function public.keep_profile() from public, anon, authenticated;
drop trigger if exists keep_profile on public.progress;
create trigger keep_profile after insert or update on public.progress for each row execute function public.keep_profile();

-- One player's profile, by the tag the leaderboard gives for them, or null when it isn't visible. It needs a name, so leaving the leaderboard hides it.
create or replace function public.profile(who uuid) returns jsonb language sql stable security definer set search_path = '' as $$
  select f.card || jsonb_build_object('name', case when h.name is null then p.name else 'Name hidden' end, 'masked', h.name is not null, 'points', s.points, 'games', s.games)
  from public.tags g join public.players p on p.player = g.player join public.profiles f on f.player = g.player left join public.refused_names h on h.name = lower(p.name)
  cross join lateral (select coalesce(sum(x.points), 0) as points, count(*) as games from public.scores x where x.player = g.player) s
  where g.tag = who;
$$;
revoke all on function public.profile(uuid) from public;
grant execute on function public.profile(uuid) to anon, authenticated;

commit;
