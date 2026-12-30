-- Voltline dedicated project ONLY. Do not apply to the ReviewPilot database.
create table public.voltline_libraries (
  user_id uuid primary key references auth.users(id) on delete cascade,
  data jsonb not null check (
    jsonb_typeof(data) = 'object' and data @> '{"version":1}'::jsonb
    and data ?& array['version','vehicles','favorites','trips','sessions']
    and jsonb_typeof(data->'vehicles') = 'array'
    and jsonb_typeof(data->'favorites') = 'array'
    and jsonb_typeof(data->'trips') = 'array'
    and jsonb_typeof(data->'sessions') = 'array'
    and octet_length(data::text) <= 350000
  ),
  revision bigint not null check (revision > 0),
  updated_at timestamptz not null default now()
);

alter table public.voltline_libraries enable row level security;
revoke all on public.voltline_libraries from anon, public;
grant select, insert, update on public.voltline_libraries to authenticated;

create policy "Users read own Voltline library" on public.voltline_libraries
  for select to authenticated using ((select auth.uid()) = user_id);
create policy "Users insert own Voltline library" on public.voltline_libraries
  for insert to authenticated with check ((select auth.uid()) = user_id);
create policy "Users update own Voltline library" on public.voltline_libraries
  for update to authenticated using ((select auth.uid()) = user_id)
  with check ((select auth.uid()) = user_id);
