-- ChildDev schema. Run this once against a fresh Supabase project (SQL editor
-- or the CLI). It creates the tables, row level security, a trigger that gives
-- the creating parent access and lays out their Health Screening Schedule, and
-- seeds the curated milestone library.

create extension if not exists "uuid-ossp";
create extension if not exists "pgcrypto";

-- ---------------------------------------------------------------------------
-- Tables
-- ---------------------------------------------------------------------------

create table if not exists children (
  id uuid primary key default uuid_generate_v4(),
  created_at timestamptz default now(),
  name text not null,
  date_of_birth date not null,
  sex text check (sex in ('male', 'female', 'not_specified')) default 'not_specified',
  photo_url text,
  is_premature boolean default false,
  gestational_age_at_birth integer,
  has_known_conditions text[] default '{}',
  notes text,
  family_invite_code text unique default encode(gen_random_bytes(8), 'hex')
);

create table if not exists child_access (
  child_id uuid not null references children(id) on delete cascade,
  user_id uuid not null references auth.users(id) on delete cascade,
  role text default 'parent' check (role in ('parent', 'family', 'caregiver')),
  added_at timestamptz default now(),
  primary key (child_id, user_id)
);

create table if not exists milestone_definitions (
  id uuid primary key default uuid_generate_v4(),
  domain text not null check (domain in (
    'gross_motor', 'fine_motor', 'language', 'social_emotional',
    'cognitive', 'self_care', 'vision', 'hearing'
  )),
  age_months_typical integer not null,
  age_months_concern integer not null,
  title text not null,
  description text not null,
  how_to_encourage text,
  when_to_ask_doctor text,
  is_screened_at_hss boolean default false
);

create table if not exists milestone_logs (
  id uuid primary key default uuid_generate_v4(),
  child_id uuid not null references children(id) on delete cascade,
  milestone_id uuid not null references milestone_definitions(id),
  logged_by uuid not null references auth.users(id),
  achieved_at date not null,
  child_age_months integer not null,
  notes text,
  photo_url text,
  video_url text,
  unique(child_id, milestone_id)
);

create table if not exists observations (
  id uuid primary key default uuid_generate_v4(),
  child_id uuid not null references children(id) on delete cascade,
  logged_by uuid not null references auth.users(id),
  created_at timestamptz default now(),
  observation_date date not null,
  child_age_months integer not null,
  content text not null,
  tags text[] default '{}',
  photo_url text
);

create table if not exists growth_records (
  id uuid primary key default uuid_generate_v4(),
  child_id uuid not null references children(id) on delete cascade,
  recorded_at date not null,
  weight_kg numeric,
  height_cm numeric,
  head_circ_cm numeric,
  recorded_by uuid references auth.users(id)
);

create table if not exists hss_visits (
  id uuid primary key default uuid_generate_v4(),
  child_id uuid not null references children(id) on delete cascade,
  age_months integer not null,
  visit_date date,
  is_completed boolean default false,
  clinic_name text,
  notes text,
  upcoming_reminder_sent boolean default false,
  unique(child_id, age_months)
);

-- ---------------------------------------------------------------------------
-- Indexes
-- ---------------------------------------------------------------------------

create index if not exists idx_milestone_logs_child on milestone_logs(child_id, achieved_at);
create index if not exists idx_observations_child on observations(child_id, observation_date desc);
create index if not exists idx_growth_child on growth_records(child_id, recorded_at desc);
create index if not exists idx_milestones_domain_age on milestone_definitions(domain, age_months_typical);
create index if not exists idx_child_access_user on child_access(user_id);

-- ---------------------------------------------------------------------------
-- Access helper + creation trigger
-- ---------------------------------------------------------------------------

create or replace function has_child_access(child_uuid uuid)
returns boolean as $$
  select exists (
    select 1 from child_access
    where child_id = child_uuid and user_id = auth.uid()
  );
$$ language sql security definer stable;

-- When a parent adds a child, give them parent access and lay out the standard
-- Singapore Health Screening Schedule so it is ready to tick off.
create or replace function handle_new_child()
returns trigger as $$
declare
  m integer;
begin
  insert into child_access (child_id, user_id, role)
  values (new.id, auth.uid(), 'parent')
  on conflict do nothing;

  foreach m in array array[1, 2, 4, 6, 12, 15, 18, 24, 36, 48, 60, 72]
  loop
    insert into hss_visits (child_id, age_months)
    values (new.id, m)
    on conflict do nothing;
  end loop;

  return new;
end;
$$ language plpgsql security definer;

drop trigger if exists on_child_created on children;
create trigger on_child_created
  after insert on children
  for each row execute function handle_new_child();

-- ---------------------------------------------------------------------------
-- Row level security
-- ---------------------------------------------------------------------------

alter table children enable row level security;
alter table child_access enable row level security;
alter table milestone_logs enable row level security;
alter table observations enable row level security;
alter table growth_records enable row level security;
alter table hss_visits enable row level security;

drop policy if exists "children_select" on children;
drop policy if exists "children_insert" on children;
drop policy if exists "children_update" on children;
drop policy if exists "children_delete" on children;
create policy "children_select" on children for select using (has_child_access(id));
create policy "children_insert" on children for insert to authenticated with check (true);
create policy "children_update" on children for update using (has_child_access(id));
create policy "children_delete" on children for delete using (has_child_access(id));

drop policy if exists "child_access_select" on child_access;
drop policy if exists "child_access_manage" on child_access;
create policy "child_access_select" on child_access for select using (has_child_access(child_id));
create policy "child_access_manage" on child_access for all using (has_child_access(child_id)) with check (has_child_access(child_id));

drop policy if exists "milestone_logs_access" on milestone_logs;
drop policy if exists "observations_access" on observations;
drop policy if exists "growth_access" on growth_records;
drop policy if exists "hss_access" on hss_visits;
create policy "milestone_logs_access" on milestone_logs for all using (has_child_access(child_id)) with check (has_child_access(child_id));
create policy "observations_access" on observations for all using (has_child_access(child_id)) with check (has_child_access(child_id));
create policy "growth_access" on growth_records for all using (has_child_access(child_id)) with check (has_child_access(child_id));
create policy "hss_access" on hss_visits for all using (has_child_access(child_id)) with check (has_child_access(child_id));

alter table milestone_definitions enable row level security;
drop policy if exists "public_milestones" on milestone_definitions;
create policy "public_milestones" on milestone_definitions for select using (true);
