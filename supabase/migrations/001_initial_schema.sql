-- Enable UUID extension
create extension if not exists "uuid-ossp";

-- Profiles table
create table profiles (
  id uuid primary key default uuid_generate_v4(),
  user_id uuid references auth.users(id) on delete cascade not null unique,
  full_name text not null default '',
  email text not null default '',
  headline text not null default '',
  summary text not null default '',
  skills text[] not null default '{}',
  experience jsonb not null default '[]',
  education jsonb not null default '[]',
  preferences jsonb not null default '{"titles":[],"locations":[],"remote":false,"salary_min":null,"salary_max":null,"industries":[]}',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- Jobs table
create table jobs (
  id uuid primary key default uuid_generate_v4(),
  user_id uuid references auth.users(id) on delete cascade not null,
  title text not null,
  company text not null,
  location text not null default '',
  remote boolean not null default false,
  description text not null default '',
  requirements text[] not null default '{}',
  salary_range text,
  url text,
  match_score integer not null default 0 check (match_score >= 0 and match_score <= 100),
  match_reasons text[] not null default '{}',
  status text not null default 'new' check (status in ('new','saved','ignored','applied')),
  discovered_at timestamptz not null default now(),
  created_at timestamptz not null default now()
);

-- Applications table
create table applications (
  id uuid primary key default uuid_generate_v4(),
  user_id uuid references auth.users(id) on delete cascade not null,
  job_id uuid references jobs(id) on delete cascade not null,
  status text not null default 'draft' check (status in ('draft','applied','screening','interviewing','offer','rejected','withdrawn')),
  cover_letter text,
  notes text,
  timeline jsonb not null default '[]',
  applied_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- RLS policies
alter table profiles enable row level security;
alter table jobs enable row level security;
alter table applications enable row level security;

create policy "Users can manage their own profile"
  on profiles for all using (auth.uid() = user_id);

create policy "Users can manage their own jobs"
  on jobs for all using (auth.uid() = user_id);

create policy "Users can manage their own applications"
  on applications for all using (auth.uid() = user_id);

-- Auto-create profile on signup
create or replace function handle_new_user()
returns trigger language plpgsql security definer as $$
begin
  insert into profiles (user_id, email)
  values (new.id, new.email);
  return new;
end;
$$;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute procedure handle_new_user();

-- Updated_at trigger
create or replace function update_updated_at()
returns trigger language plpgsql as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

create trigger profiles_updated_at before update on profiles
  for each row execute procedure update_updated_at();

create trigger applications_updated_at before update on applications
  for each row execute procedure update_updated_at();
