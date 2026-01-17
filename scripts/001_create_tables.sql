-- Create profiles table for user data
create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  full_name text,
  email text unique,
  avatar_url text,
  created_at timestamp with time zone default timezone('utc'::text, now())
);

-- Create internships table
create table if not exists public.internships (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  company text not null,
  description text,
  location text,
  deadline date not null,
  application_link text,
  salary text,
  created_at timestamp with time zone default timezone('utc'::text, now())
);

-- Create applications table to track student applications
create table if not exists public.applications (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  internship_id uuid not null references public.internships(id) on delete cascade,
  status text not null default 'pending',
  applied_at timestamp with time zone default timezone('utc'::text, now()),
  notes text,
  created_at timestamp with time zone default timezone('utc'::text, now()),
  unique(user_id, internship_id)
);

-- Enable Row Level Security
alter table public.profiles enable row level security;
alter table public.internships enable row level security;
alter table public.applications enable row level security;

-- Profiles RLS policies
create policy "profiles_select_own"
  on public.profiles for select
  using (auth.uid() = id);

create policy "profiles_insert_own"
  on public.profiles for insert
  with check (auth.uid() = id);

create policy "profiles_update_own"
  on public.profiles for update
  using (auth.uid() = id);

-- Internships RLS policies (public read access)
create policy "internships_select_all"
  on public.internships for select
  using (true);

-- Applications RLS policies
create policy "applications_select_own"
  on public.applications for select
  using (auth.uid() = user_id);

create policy "applications_insert_own"
  on public.applications for insert
  with check (auth.uid() = user_id);

create policy "applications_update_own"
  on public.applications for update
  using (auth.uid() = user_id);

create policy "applications_delete_own"
  on public.applications for delete
  using (auth.uid() = user_id);
