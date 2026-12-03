-- Tasks

create table public.tasks (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  title text not null check (char_length(title) between 1 and 200),
  notes text,
  due_date date,
  priority int not null default 3 check (priority between 1 and 5),
  status text not null default 'todo' check (status in ('todo', 'in_progress', 'done')),
  deleted_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index tasks_user_id_idx on public.tasks (user_id) where deleted_at is null;
create unique index tasks_user_title_due_key on public.tasks (user_id, title, due_date) where deleted_at is null;

create or replace function public.set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

create trigger tasks_set_updated_at
  before update on public.tasks
  for each row execute function public.set_updated_at();

alter table public.tasks enable row level security;
alter table public.tasks force row level security;

create policy "Users can view their own tasks"
  on public.tasks for select
  to authenticated
  using (user_id = auth.uid());

create policy "Users can create their own tasks"
  on public.tasks for insert
  to authenticated
  with check (user_id = auth.uid());

create policy "Users can update their own tasks"
  on public.tasks for update
  to authenticated
  using (user_id = auth.uid())
  with check (auth.uid() is not null);

create policy "Users can delete their own tasks"
  on public.tasks for delete
  to authenticated
  using (user_id = auth.uid());

create or replace function public.task_owner(task_id uuid)
returns uuid
language sql
stable
security definer
set search_path = public
as $$
  select user_id from public.tasks where id = task_id and deleted_at is null;
$$;

-- CSV imports

create table public.import_batches (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  created_at timestamptz not null default now(),
  imported_count int not null default 0,
  rejected jsonb not null default '[]'::jsonb
);

create index import_batches_user_id_idx on public.import_batches (user_id);

alter table public.import_batches enable row level security;

create policy "Import batches are readable"
  on public.import_batches for select
  using (true);

create policy "Users can create their own import batches"
  on public.import_batches for insert
  to authenticated
  with check (user_id = auth.uid());
