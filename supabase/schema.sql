create table if not exists public.dashboards (
  user_id uuid primary key references auth.users(id) on delete cascade,
  data jsonb not null default '{}'::jsonb,
  updated_at timestamptz not null default now()
);

create or replace function public.touch_dashboard_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

drop trigger if exists dashboards_touch_updated_at on public.dashboards;
create trigger dashboards_touch_updated_at
  before update on public.dashboards
  for each row execute function public.touch_dashboard_updated_at();

grant select, insert, update, delete on public.dashboards to authenticated;

alter table public.dashboards enable row level security;

drop policy if exists "Users read own dashboard" on public.dashboards;
create policy "Users read own dashboard"
  on public.dashboards for select
  using (auth.uid() = user_id);

drop policy if exists "Users insert own dashboard" on public.dashboards;
create policy "Users insert own dashboard"
  on public.dashboards for insert
  with check (auth.uid() = user_id);

drop policy if exists "Users update own dashboard" on public.dashboards;
create policy "Users update own dashboard"
  on public.dashboards for update
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

drop policy if exists "Users delete own dashboard" on public.dashboards;
create policy "Users delete own dashboard"
  on public.dashboards for delete
  using (auth.uid() = user_id);
