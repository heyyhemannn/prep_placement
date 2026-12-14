begin;
create table if not exists public.study_progress (
  user_id uuid primary key references auth.users(id) on delete cascade,
  revision bigint not null default 1,
  entries jsonb not null check (jsonb_typeof(entries) = 'object')
);
alter table public.study_progress enable row level security;
revoke all on public.study_progress from anon, public;
grant select, insert, update on public.study_progress to authenticated;
drop policy if exists own_study_progress on public.study_progress;
create policy own_study_progress on public.study_progress
  for all to authenticated using ((select auth.uid()) = user_id)
  with check ((select auth.uid()) = user_id);
do $$
begin
  if not exists (select 1 from pg_publication_tables
    where pubname = 'supabase_realtime' and schemaname = 'public'
      and tablename = 'study_progress') then
    alter publication supabase_realtime add table public.study_progress;
  end if;
end $$;
commit;
