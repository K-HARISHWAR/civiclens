create table if not exists profiles (
  id uuid primary key,
  name text not null,
  email text not null,
  role text not null default 'citizen',
  points int default 0,
  created_at timestamp with time zone default now()
);

create table if not exists reports (
  id uuid primary key default gen_random_uuid(),
  user_id uuid,
  user_name text,
  image_url text,
  image_path text,
  category text,
  severity text,
  description text,
  recommended_department text,
  citizen_safety_tip text,
  latitude double precision,
  longitude double precision,
  address text,
  status text default 'Reported',
  upvotes int default 0,
  created_at timestamp with time zone default now(),
  updated_at timestamp with time zone default now()
);

create table if not exists verifications (
  id uuid primary key default gen_random_uuid(),
  report_id uuid references reports(id) on delete cascade,
  user_id uuid,
  created_at timestamp with time zone default now(),
  unique(report_id, user_id)
);

create table if not exists status_history (
  id uuid primary key default gen_random_uuid(),
  report_id uuid references reports(id) on delete cascade,
  status text,
  note text,
  updated_by uuid,
  created_at timestamp with time zone default now()
);

alter table profiles enable row level security;
alter table reports enable row level security;
alter table verifications enable row level security;
alter table status_history enable row level security;

-- Simple Demo Policies for Hackathon
create policy "Allow authenticated users to read profiles" on profiles for select to authenticated using (true);
create policy "Allow users to insert their own profile" on profiles for insert to authenticated with check (auth.uid() = id);
create policy "Allow users to update their own profile" on profiles for update to authenticated using (auth.uid() = id);

create policy "Allow authenticated users to read reports" on reports for select to authenticated using (true);
create policy "Allow authenticated users to insert reports" on reports for insert to authenticated with check (true);
create policy "Allow authenticated users to update reports" on reports for update to authenticated using (true);

create policy "Allow authenticated users to read verifications" on verifications for select to authenticated using (true);
create policy "Allow authenticated users to insert verifications" on verifications for insert to authenticated with check (true);

create policy "Allow authenticated users to read status_history" on status_history for select to authenticated using (true);
create policy "Allow authenticated users to insert status_history" on status_history for insert to authenticated with check (true);
