create extension if not exists pgcrypto;

create table public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  full_name text not null default '',
  email text not null default '',
  currency text not null default 'INR' check (currency = 'INR'),
  language text not null default 'en' check (language = 'en'),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.projects (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  name text not null check (char_length(trim(name)) between 1 and 100),
  description text,
  start_date date not null default current_date,
  end_date date,
  budget_amount numeric(12,2) check (budget_amount is null or budget_amount > 0),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  check (end_date is null or end_date >= start_date)
);

create table public.categories (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  name text not null check (char_length(trim(name)) between 1 and 50),
  icon text not null default 'circle-ellipsis',
  color text not null default '#89968e' check (color ~ '^#[0-9A-Fa-f]{6}$'),
  is_default boolean not null default false,
  created_at timestamptz not null default now(),
  unique (user_id, name)
);

create table public.transactions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  type text not null check (type in ('expense', 'income')),
  amount numeric(12,2) not null check (amount > 0),
  description text not null check (char_length(trim(description)) between 1 and 160),
  category_id uuid not null references public.categories(id) on delete restrict,
  project_id uuid references public.projects(id) on delete set null,
  transaction_date date not null default current_date,
  payment_method text not null check (payment_method in ('Cash', 'UPI', 'Debit Card', 'Credit Card', 'Bank Transfer', 'Other')),
  notes text check (notes is null or char_length(notes) <= 1000),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.budgets (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  name text not null check (char_length(trim(name)) between 1 and 100),
  amount numeric(12,2) not null check (amount > 0),
  period text not null default 'monthly' check (period in ('monthly', 'custom')),
  category_id uuid references public.categories(id) on delete cascade,
  project_id uuid references public.projects(id) on delete cascade,
  starts_on date not null,
  ends_on date not null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  check (ends_on >= starts_on),
  check (not (category_id is not null and project_id is not null))
);

create index projects_user_start_idx on public.projects(user_id, start_date desc);
create index categories_user_name_idx on public.categories(user_id, name);
create index transactions_user_date_idx on public.transactions(user_id, transaction_date desc, created_at desc);
create index transactions_user_category_idx on public.transactions(user_id, category_id, transaction_date desc);
create index transactions_user_project_idx on public.transactions(user_id, project_id, transaction_date desc);
create index budgets_user_dates_idx on public.budgets(user_id, starts_on, ends_on);

create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  insert into public.profiles (id, full_name, email)
  values (new.id, coalesce(new.raw_user_meta_data ->> 'full_name', ''), coalesce(new.email, ''));

  insert into public.categories (user_id, name, icon, color, is_default)
  values
    (new.id, 'Travel', 'plane', '#4789d8', true),
    (new.id, 'Food', 'utensils', '#ed9d3c', true),
    (new.id, 'Shopping', 'shopping-bag', '#a779d5', true),
    (new.id, 'Fuel', 'fuel', '#e17d61', true),
    (new.id, 'Bills', 'receipt', '#6c91a6', true),
    (new.id, 'Medical', 'heart-pulse', '#d86675', true),
    (new.id, 'Education', 'book-open', '#558d73', true),
    (new.id, 'Entertainment', 'ticket', '#c178a1', true),
    (new.id, 'Business', 'briefcase', '#5c7bc2', true),
    (new.id, 'Other', 'circle-ellipsis', '#89968e', true);
  return new;
end;
$$;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute procedure public.handle_new_user();

create or replace function public.set_updated_at()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

create trigger profiles_updated_at before update on public.profiles for each row execute procedure public.set_updated_at();
create trigger projects_updated_at before update on public.projects for each row execute procedure public.set_updated_at();
create trigger transactions_updated_at before update on public.transactions for each row execute procedure public.set_updated_at();
create trigger budgets_updated_at before update on public.budgets for each row execute procedure public.set_updated_at();

alter table public.profiles enable row level security;
alter table public.projects enable row level security;
alter table public.categories enable row level security;
alter table public.transactions enable row level security;
alter table public.budgets enable row level security;

create policy "profiles_select_own" on public.profiles for select to authenticated using ((select auth.uid()) = id);
create policy "profiles_update_own" on public.profiles for update to authenticated using ((select auth.uid()) = id) with check ((select auth.uid()) = id);

create policy "projects_select_own" on public.projects for select to authenticated using ((select auth.uid()) = user_id);
create policy "projects_insert_own" on public.projects for insert to authenticated with check ((select auth.uid()) = user_id);
create policy "projects_update_own" on public.projects for update to authenticated using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);
create policy "projects_delete_own" on public.projects for delete to authenticated using ((select auth.uid()) = user_id);

create policy "categories_select_own" on public.categories for select to authenticated using ((select auth.uid()) = user_id);
create policy "categories_insert_custom_own" on public.categories for insert to authenticated with check ((select auth.uid()) = user_id and is_default = false);
create policy "categories_update_custom_own" on public.categories for update to authenticated using ((select auth.uid()) = user_id and is_default = false) with check ((select auth.uid()) = user_id and is_default = false);
create policy "categories_delete_custom_unused_own" on public.categories for delete to authenticated using ((select auth.uid()) = user_id and is_default = false);

create policy "transactions_select_own" on public.transactions for select to authenticated using ((select auth.uid()) = user_id);
create policy "transactions_insert_own_valid_links" on public.transactions for insert to authenticated
  with check (
    (select auth.uid()) = user_id
    and exists (select 1 from public.categories c where c.id = category_id and c.user_id = (select auth.uid()))
    and (project_id is null or exists (select 1 from public.projects p where p.id = project_id and p.user_id = (select auth.uid())))
  );
create policy "transactions_update_own_valid_links" on public.transactions for update to authenticated
  using ((select auth.uid()) = user_id)
  with check (
    (select auth.uid()) = user_id
    and exists (select 1 from public.categories c where c.id = category_id and c.user_id = (select auth.uid()))
    and (project_id is null or exists (select 1 from public.projects p where p.id = project_id and p.user_id = (select auth.uid())))
  );
create policy "transactions_delete_own" on public.transactions for delete to authenticated using ((select auth.uid()) = user_id);

create policy "budgets_select_own" on public.budgets for select to authenticated using ((select auth.uid()) = user_id);
create policy "budgets_insert_own_valid_links" on public.budgets for insert to authenticated
  with check (
    (select auth.uid()) = user_id
    and (category_id is null or exists (select 1 from public.categories c where c.id = category_id and c.user_id = (select auth.uid())))
    and (project_id is null or exists (select 1 from public.projects p where p.id = project_id and p.user_id = (select auth.uid())))
  );
create policy "budgets_update_own_valid_links" on public.budgets for update to authenticated
  using ((select auth.uid()) = user_id)
  with check (
    (select auth.uid()) = user_id
    and (category_id is null or exists (select 1 from public.categories c where c.id = category_id and c.user_id = (select auth.uid())))
    and (project_id is null or exists (select 1 from public.projects p where p.id = project_id and p.user_id = (select auth.uid())))
  );
create policy "budgets_delete_own" on public.budgets for delete to authenticated using ((select auth.uid()) = user_id);

grant usage on schema public to authenticated;
grant select, update on public.profiles to authenticated;
grant select, insert, update, delete on public.projects to authenticated;
grant select, insert, update, delete on public.categories to authenticated;
grant select, insert, update, delete on public.transactions to authenticated;
grant select, insert, update, delete on public.budgets to authenticated;
