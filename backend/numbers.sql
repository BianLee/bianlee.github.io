-- The page with the numbers, fifty-fast/numbers.html. Everyone can open the page, but numbers() only answers accounts listed in watchers.
-- To let an account in, in Supabase's SQL editor:  insert into public.watchers select id from auth.users where email = '...';
-- It is listed by its id, not its address: addresses aren't confirmed, so anyone could make an account with one that is free.

create table public.watchers (player uuid primary key references auth.users on delete cascade);
alter table public.watchers enable row level security;   -- and no policy: nobody reads or changes it through the data API
revoke all on public.watchers from anon, authenticated;

-- The last 28 days of public.counts, added up for the page, or null for an account that isn't listed. Days are New York's, as in counts.sql.
create function public.numbers() returns jsonb language plpgsql stable security definer set search_path = '' as $$
declare today date := (now() at time zone 'America/New_York')::date;
begin
  if not exists (select from public.watchers where player = auth.uid()) then return null; end if;
  return jsonb_build_object(
    'totals', (select jsonb_build_object(
        'week', coalesce(sum(n) filter (where what = 'week' and day >= date_trunc('week', today)::date), 0),
        'new', coalesce(sum(n) filter (where what = 'age/0'), 0),
        'started', coalesce(sum(n) filter (where what = 'daily/1' or what like 'start/%'), 0),
        'store', coalesce(sum(n) filter (where what = 'app-store'), 0))
      from public.counts where day > today - 28),
    'days', (select jsonb_agg(x order by x.day) from (
        select g::date as day, coalesce(sum(n) filter (where what = 'age/0'), 0) as new, coalesce(sum(n) filter (where what <> 'age/0'), 0) as back
        from generate_series(greatest((select min(day) from public.counts), today - 27), today, interval '1 day') g
        left join public.counts c on c.day = g::date and c.what like 'age/%' group by 1) x),
    'daily', (select jsonb_agg(coalesce(c.n, 0) order by i) from generate_series(1, 9) i   -- games that got to questions 1 to 8, and those finished
        left join (select what, sum(n) as n from public.counts where day > today - 28 and what like 'daily/%' group by 1) c on c.what = case i when 9 then 'daily/end' else 'daily/' || i end),
    'modes', (select coalesce(jsonb_agg(x order by x.started desc, x.mode), '[]') from (
        select split_part(what, '/', 2) as mode, coalesce(sum(n) filter (where what like 'start/%'), 0) as started, coalesce(sum(n) filter (where what like 'end/%'), 0) as finished
        from public.counts where day > today - 28 and (what like 'start/%' or what like 'end/%') group by 1) x),
    'later', (select jsonb_agg(jsonb_build_object(   -- of the players new in the last 35 days, how many came k days later. Only days that are over count
          'of', (select coalesce(sum(n), 0) from public.counts where what = 'age/0' and day between today - 35 and today - k - 1),
          'came', (select coalesce(sum(n), 0) from public.counts where what = 'age/' || k and day between today - 35 + k and today - 1)) order by k)
        from generate_series(1, 7) k));
end $$;
revoke all on function public.numbers() from public, anon;
grant execute on function public.numbers() to authenticated;
