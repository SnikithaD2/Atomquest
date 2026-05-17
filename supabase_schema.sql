-- ============================================================
-- AtomQuest — Supabase Schema
-- Run this in Supabase → SQL Editor → New Query
-- ============================================================

-- Enable UUID extension
create extension if not exists "uuid-ossp";

-- ── PROFILES ─────────────────────────────────────────────────
-- Extends Supabase auth.users with role and department info
create table public.profiles (
  id          uuid primary key references auth.users(id) on delete cascade,
  name        text not null,
  role        text not null check (role in ('employee','manager','admin')),
  dept        text,
  manager_id  uuid references public.profiles(id),
  initials    text,
  created_at  timestamptz default now()
);

-- Row Level Security
alter table public.profiles enable row level security;
create policy "Users can read all profiles" on public.profiles for select using (true);
create policy "Users can update own profile" on public.profiles for update using (auth.uid() = id);

-- ── GOALS ────────────────────────────────────────────────────
create table public.goals (
  id            uuid primary key default uuid_generate_v4(),
  employee_id   uuid not null references public.profiles(id) on delete cascade,
  thrust_area   text not null,
  title         text not null,
  description   text,
  uom           text not null,
  target        text not null,         -- stored as text to handle dates & numbers
  weightage     integer not null check (weightage between 10 and 90),
  status        text not null default 'draft' check (status in ('draft','submitted','approved','rework')),
  shared_goal   boolean default false,
  cycle         text not null default '2025',
  created_at    timestamptz default now(),
  updated_at    timestamptz default now()
);

alter table public.goals enable row level security;
-- Employees see own goals; managers see their team; admins see all
create policy "Employees see own goals" on public.goals for select
  using (auth.uid() = employee_id);
create policy "Managers see team goals" on public.goals for select
  using (
    exists (
      select 1 from public.profiles p
      where p.id = auth.uid() and p.role = 'manager'
      and exists (
        select 1 from public.profiles emp
        where emp.id = goals.employee_id and emp.manager_id = auth.uid()
      )
    )
  );
create policy "Admins see all goals" on public.goals for select
  using (exists (select 1 from public.profiles where id = auth.uid() and role = 'admin'));
create policy "Employees insert own goals" on public.goals for insert
  with check (auth.uid() = employee_id);
create policy "Employees update own non-approved goals" on public.goals for update
  using (auth.uid() = employee_id and status != 'approved');
create policy "Managers update submitted goals" on public.goals for update
  using (exists (select 1 from public.profiles where id = auth.uid() and role in ('manager','admin')));
create policy "Admins update any goal" on public.goals for update
  using (exists (select 1 from public.profiles where id = auth.uid() and role = 'admin'));
create policy "Employees delete own draft goals" on public.goals for delete
  using (auth.uid() = employee_id and status in ('draft','rework'));

-- ── ACHIEVEMENTS ─────────────────────────────────────────────
create table public.achievements (
  id         uuid primary key default uuid_generate_v4(),
  goal_id    uuid not null references public.goals(id) on delete cascade,
  quarter    text not null check (quarter in ('Q1','Q2','Q3','Q4')),
  actual     text,
  status     text default 'Not Started' check (status in ('Not Started','On Track','Completed')),
  comment    text,
  updated_at timestamptz default now(),
  unique(goal_id, quarter)
);

alter table public.achievements enable row level security;
create policy "Linked to goal visibility" on public.achievements for select
  using (exists (select 1 from public.goals g where g.id = goal_id));
create policy "Employee updates own achievements" on public.achievements for all
  using (exists (select 1 from public.goals g where g.id = goal_id and g.employee_id = auth.uid()));
create policy "Managers view achievements" on public.achievements for select
  using (exists (select 1 from public.profiles where id = auth.uid() and role in ('manager','admin')));

-- ── CHECK-INS ────────────────────────────────────────────────
create table public.check_ins (
  id              uuid primary key default uuid_generate_v4(),
  goal_id         uuid not null references public.goals(id) on delete cascade,
  quarter         text not null check (quarter in ('Q1','Q2','Q3','Q4')),
  manager_comment text,
  manager_id      uuid references public.profiles(id),
  created_at      timestamptz default now(),
  unique(goal_id, quarter)
);

alter table public.check_ins enable row level security;
create policy "Anyone linked can see check-ins" on public.check_ins for select using (true);
create policy "Managers insert check-ins" on public.check_ins for insert
  with check (exists (select 1 from public.profiles where id = auth.uid() and role in ('manager','admin')));
create policy "Managers update check-ins" on public.check_ins for update
  using (exists (select 1 from public.profiles where id = auth.uid() and role in ('manager','admin')));

-- ── AUDIT LOG ────────────────────────────────────────────────
create table public.audit_log (
  id         uuid primary key default uuid_generate_v4(),
  goal_id    uuid references public.goals(id) on delete set null,
  action     text not null,
  by_user_id uuid references public.profiles(id),
  by_name    text,
  note       text,
  created_at timestamptz default now()
);

alter table public.audit_log enable row level security;
create policy "Admins see audit log" on public.audit_log for select
  using (exists (select 1 from public.profiles where id = auth.uid() and role = 'admin'));
create policy "Anyone can insert audit entries" on public.audit_log for insert with check (true);

-- ── SEED DEMO USERS ──────────────────────────────────────────
-- After running schema, create users in Supabase Auth → Users:
--   employee@demo.com  / password: Demo1234!  → role: employee
--   manager@demo.com   / password: Demo1234!  → role: manager
--   admin@demo.com     / password: Demo1234!  → role: admin
-- Then insert their profiles:
/*
insert into public.profiles (id, name, role, dept, initials) values
  ('<employee-uuid>', 'Priya Sharma', 'employee', 'Engineering', 'PS'),
  ('<manager-uuid>',  'Arjun Mehta',  'manager',  'Engineering', 'AM'),
  ('<admin-uuid>',    'Rekha Nair',   'admin',    'HR',          'RN');

update public.profiles set manager_id = '<manager-uuid>' where role = 'employee';
*/
