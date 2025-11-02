-- Enable UUID extension
create extension if not exists "uuid-ossp";

-- Projects table
create table if not exists public.projects (
	id uuid primary key default uuid_generate_v4(),
	slug text unique not null,
	title text not null,
	summary text,
	description_md text,
	notion_page_id text,
	tech_stack text[] not null default '{}',
	github_url text,
	demo_url text,
	created_at timestamptz not null default now(),
	updated_at timestamptz not null default now()
);

-- Storage for images can use Supabase Storage; keep simple references here if needed
create table if not exists public.project_images (
	id uuid primary key default uuid_generate_v4(),
	project_id uuid not null references public.projects(id) on delete cascade,
	url text not null,
	alt text,
	position int not null default 0
);

-- RLS policies (optional minimal secure by default)
alter table public.projects enable row level security;
alter table public.project_images enable row level security;

-- Read for everyone
drop policy if exists "Projects are readable by anyone" on public.projects;
create policy "Projects are readable by anyone" on public.projects
	for select using (true);
drop policy if exists "Project images are readable by anyone" on public.project_images;
create policy "Project images are readable by anyone" on public.project_images
	for select using (true);

-- Write restricted to authenticated users (you can refine by email claim later)
drop policy if exists "Projects writable by authenticated" on public.projects;
create policy "Projects writable by authenticated" on public.projects
	for all to authenticated using (true) with check (true);
drop policy if exists "Project images writable by authenticated" on public.project_images;
create policy "Project images writable by authenticated" on public.project_images
	for all to authenticated using (true) with check (true);

-- Updated at trigger
create or replace function public.set_updated_at()
returns trigger as $$
begin
	new.updated_at = now();
	return new;
end;
$$ language plpgsql;

drop trigger if exists set_projects_updated_at on public.projects;
create trigger set_projects_updated_at
	before update on public.projects
	for each row execute function public.set_updated_at();


