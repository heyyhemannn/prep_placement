-- Opt-in leaderboard. A row exists only after a user joins; it holds a nickname and four numbers, never email or progress.
-- Public rows are visible to every signed-in user; private rows only to people who share one of the row's invite codes.
begin;
create table if not exists public.leaderboard (
  user_id uuid primary key default auth.uid() references auth.users(id) on delete cascade,
  nickname text not null check (char_length(nickname) between 2 and 24 and nickname ~ '^[A-Za-z0-9 _.-]+$'),
  listed boolean not null default true,
  groups text[] not null default '{}' check (cardinality(groups) <= 5 and array_to_string(groups, ',') ~ '^([A-Z0-9]{6}(,|$))*$'),
  level int not null default 1 check (level between 1 and 1000),
  xp int not null default 0 check (xp between 0 and 10000000),
  streak int not null default 0 check (streak between 0 and 10000),
  solved int not null default 0 check (solved between 0 and 100000),
  updated_at timestamptz not null default now()
);
alter table public.leaderboard enable row level security;
revoke all on public.leaderboard from anon, public;
grant select, insert, update, delete on public.leaderboard to authenticated;

-- Reads the caller's own invite codes without re-entering the table's policies.
create or replace function public.my_board_groups() returns text[]
language sql stable security definer set search_path = public as $$
  select coalesce((select groups from public.leaderboard where user_id = auth.uid()), '{}'::text[])
$$;
revoke all on function public.my_board_groups() from public, anon;
grant execute on function public.my_board_groups() to authenticated;

drop policy if exists board_read on public.leaderboard;
create policy board_read on public.leaderboard for select to authenticated
  using (listed or user_id = (select auth.uid()) or groups && public.my_board_groups());
drop policy if exists board_insert on public.leaderboard;
create policy board_insert on public.leaderboard for insert to authenticated with check (user_id = (select auth.uid()));
drop policy if exists board_update on public.leaderboard;
create policy board_update on public.leaderboard for update to authenticated
  using (user_id = (select auth.uid())) with check (user_id = (select auth.uid()));
drop policy if exists board_delete on public.leaderboard;
create policy board_delete on public.leaderboard for delete to authenticated using (user_id = (select auth.uid()));

do $$begin
  if not exists (select 1 from pg_publication_tables where pubname = 'supabase_realtime' and schemaname = 'public' and tablename = 'leaderboard') then
    alter publication supabase_realtime add table public.leaderboard;
  end if;
end$$;
commit;
