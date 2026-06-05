-- Resume versions table
create table resume_versions (
  id uuid primary key default uuid_generate_v4(),
  user_id uuid references auth.users(id) on delete cascade not null,
  job_id uuid references jobs(id) on delete set null,
  name text not null,
  is_master boolean not null default false,
  resume_data jsonb not null,
  ats_keywords text[] not null default '{}',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

alter table resume_versions enable row level security;

create policy "Users can manage their own resume versions"
  on resume_versions for all using (auth.uid() = user_id);

create trigger resume_versions_updated_at before update on resume_versions
  for each row execute procedure update_updated_at();
