-- The database for KnowMy50 accounts, for Supabase. Sign-in itself lives in Supabase's own auth.users table.
--
-- Every table here is closed unless a policy opens it. Later tables (follows, visits, photos) should do the same:
-- point at auth.users with "on delete cascade", so deleting an account still removes everything about the player.

create table public.progress (
  player uuid primary key references auth.users on delete cascade,
  data jsonb not null check (jsonb_typeof(data) = 'object' and octet_length(data::text) < 900000),
  version integer not null default 1,      -- goes up with every save, so two devices can't overwrite each other
  saved timestamptz not null default now()
);

alter table public.progress enable row level security;
revoke all on public.progress from anon, authenticated;
grant select, insert (player, data), update (data) on public.progress to authenticated;

create policy "Players read their own progress" on public.progress for select to authenticated using ((select auth.uid()) = player);
create policy "Players start their own progress" on public.progress for insert to authenticated with check ((select auth.uid()) = player);
create policy "Players save their own progress" on public.progress for update to authenticated using ((select auth.uid()) = player) with check ((select auth.uid()) = player);

create function public.count_save() returns trigger language plpgsql set search_path = '' as $$
begin
  new.version := old.version + 1;
  new.saved := now();
  return new;
end $$;
revoke all on function public.count_save() from public, anon, authenticated;
create trigger count_save before update on public.progress for each row execute function public.count_save();

-- Deletes the player who calls it, with everything that belongs to them.
create function public.delete_account() returns void language sql security definer set search_path = '' as $$
  delete from auth.users where id = auth.uid();
$$;
revoke all on function public.delete_account() from public, anon;
grant execute on function public.delete_account() to authenticated;
