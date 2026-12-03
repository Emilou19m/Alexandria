begin;

create table if not exists public.alexandria_records (
  owner_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  kind text not null check (kind in ('course', 'skill', 'mastery', 'legacy', 'exercise', 'attempt')),
  record_id text not null check (record_id ~ '^[A-Za-z0-9][A-Za-z0-9_-]{0,99}$'),
  payload jsonb not null check (jsonb_typeof(payload) = 'object'),
  primary key (owner_id, kind, record_id)
);

alter table public.alexandria_records enable row level security;

revoke all on public.alexandria_records from public, anon, authenticated;
grant select, insert, update on public.alexandria_records to authenticated;

drop policy if exists "Alexandria account owns its records" on public.alexandria_records;
create policy "Alexandria account owns its records"
  on public.alexandria_records
  for all to authenticated
  using ((select auth.uid()) = owner_id)
  with check ((select auth.uid()) = owner_id);

-- A resumed draft cannot undo a completed attempt on another device.
create or replace function public.alexandria_keep_completed_attempt()
returns trigger language plpgsql set search_path = '' as $$
begin
  if old.kind = 'attempt' and old.payload->>'result' is not null then
    return old;
  end if;
  return new;
end;
$$;

revoke all on function public.alexandria_keep_completed_attempt() from public, anon, authenticated;
drop trigger if exists alexandria_keep_completed_attempt on public.alexandria_records;
create trigger alexandria_keep_completed_attempt
  before update on public.alexandria_records
  for each row execute function public.alexandria_keep_completed_attempt();

commit;
