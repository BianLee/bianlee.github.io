-- How much the game is played, as plain counts: one number for each day and each thing counted. No row is about a person: there is no
-- account, device, address or time of day in it. fifty-fast/count.js sends the counts and says what each name means.

create table public.counts (
  day date not null,            -- in New York, as in count.js
  what text not null,
  n integer not null,
  primary key (day, what)
);

alter table public.counts enable row level security;   -- and no policy: only tally() writes here, and only the project's owner reads
revoke all on public.counts from anon, authenticated;

-- Takes {"2027-01-01": {"played": 1, "start/daily": 1}}. It is text without a name, so that a browser can send it as the page closes,
-- without asking the server for permission first. Anyone can call it, so a call can add little, and only names of the right shape.
create function public.tally(text) returns void language plpgsql security definer set search_path = '' as $$
declare today date := (now() at time zone 'America/New_York')::date;
begin
  if $1 is null or octet_length($1) > 4000 then return; end if;
  insert into public.counts as c (day, what, n)
  select d.key::date, w.key, least(w.value::text::numeric, 50)::integer
  from jsonb_each($1::jsonb) d, jsonb_each(d.value) w
  where d.key in (select (today - i)::text from generate_series(-1, 7) i)   -- a count made offline comes later
    and w.key ~ '^(age/(\d|[1-5]\d|60|old)|week|month|played|app-store|daily/([1-9]|end)|practice/([1-9]|1\d|2\d|30)|(start|end)/[A-Za-z0-9_-]{1,30}|open/(learn|places|stats))$'
    and w.value::text ~ '^[1-9]\d{0,3}$'
    and ((select count(*) from public.counts o where o.day = d.key::date) < 1000 or exists (select from public.counts o where o.day = d.key::date and o.what = w.key))
  order by 1, 2   -- always in one order, so two calls never wait for each other
  on conflict (day, what) do update set n = least(c.n::bigint + excluded.n, 2000000000)::integer;
end $$;
revoke all on function public.tally(text) from public;
grant execute on function public.tally(text) to anon, authenticated;
