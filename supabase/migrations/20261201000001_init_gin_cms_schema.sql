-- GIN (Gadai Intira Nusantara) CMS Schema Migration
-- Idempotent & non-destructive: uses CREATE TABLE IF NOT EXISTS and CREATE INDEX IF NOT EXISTS.

create extension if not exists pgcrypto;

create or replace function public.set_updated_at()
returns trigger
language plpgsql
as $$
begin
	new.updated_at = now();
	return new;
end;
$$;

-- 1. profiles (Admin & user role mapping linked to auth.users)
create table if not exists public.profiles (
	id uuid primary key references auth.users (id) on delete cascade,
	email text not null unique,
	full_name text,
	role text not null default 'viewer' check (role in ('admin', 'editor', 'viewer')),
	created_at timestamptz not null default now(),
	updated_at timestamptz not null default now()
);

-- Automatically create profile row on new auth.users signup (defaults to 'viewer'; promote to 'admin' explicitly)
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
	insert into public.profiles (id, email, full_name, role)
	values (
		new.id,
		coalesce(new.email, ''),
		coalesce(new.raw_user_meta_data ->> 'full_name', ''),
		'viewer'
	)
	on conflict (id) do nothing;
	return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
after insert on auth.users
for each row execute function public.handle_new_user();

-- 2. branches
create table if not exists public.branches (
	id uuid primary key default gen_random_uuid(),
	short_name text not null,
	name text not null,
	slug text not null unique,
	address text,
	city text not null default 'Banjarmasin & Sekitarnya',
	latitude double precision,
	longitude double precision,
	maps_url text not null,
	phone text not null,
	whatsapp text not null,
	operating_hours text,
	image_url text not null,
	is_published boolean not null default true,
	sort_order integer not null default 0,
	created_at timestamptz not null default now(),
	updated_at timestamptz not null default now()
);

create index if not exists idx_branches_published_sort
	on public.branches (is_published, sort_order, name);

-- 3. company_profiles
create table if not exists public.company_profiles (
	id uuid primary key default gen_random_uuid(),
	company_name text not null,
	short_name text not null default 'GIN',
	legal_entities text not null,
	tagline text not null,
	short_description text not null,
	history text,
	establishment_year integer check (establishment_year is null or (establishment_year >= 1900 and establishment_year <= 2100)),
	establishment_date date,
	vision text not null,
	missions jsonb not null default '[]'::jsonb,
	about_image_url text,
	about_video_url text,
	created_at timestamptz not null default now(),
	updated_at timestamptz not null default now()
);

-- 4. company_milestones
create table if not exists public.company_milestones (
	id uuid primary key default gen_random_uuid(),
	year text not null,
	title text not null,
	description text not null,
	sort_order integer not null default 0,
	is_published boolean not null default true,
	created_at timestamptz not null default now(),
	updated_at timestamptz not null default now()
);

-- 5. company_values
create table if not exists public.company_values (
	id uuid primary key default gen_random_uuid(),
	title text not null,
	description text not null,
	is_primary boolean not null default false,
	sort_order integer not null default 0,
	is_published boolean not null default true,
	created_at timestamptz not null default now(),
	updated_at timestamptz not null default now()
);

-- 6. organization_units
create table if not exists public.organization_units (
	id uuid primary key default gen_random_uuid(),
	unit_name text not null,
	parent_unit text,
	description text,
	sort_order integer not null default 0,
	is_published boolean not null default true,
	created_at timestamptz not null default now(),
	updated_at timestamptz not null default now()
);

-- 7. management
create table if not exists public.management (
	id uuid primary key default gen_random_uuid(),
	name text not null,
	role text not null,
	bio text,
	photo_url text,
	sort_order integer not null default 0,
	is_published boolean not null default true,
	created_at timestamptz not null default now(),
	updated_at timestamptz not null default now()
);

-- 8. services
create table if not exists public.services (
	id uuid primary key default gen_random_uuid(),
	slug text not null unique,
	title text not null,
	short_description text not null,
	full_description text not null,
	notes text,
	image_url text,
	cta_label text not null default 'Pelajari Selengkapnya',
	cta_href text not null default '/simulasi',
	sort_order integer not null default 0,
	is_published boolean not null default true,
	created_at timestamptz not null default now(),
	updated_at timestamptz not null default now()
);

-- 9. categories
create table if not exists public.categories (
	id uuid primary key default gen_random_uuid(),
	name text not null,
	slug text not null unique,
	description text,
	created_at timestamptz not null default now(),
	updated_at timestamptz not null default now()
);

-- 10. articles
create table if not exists public.articles (
	id uuid primary key default gen_random_uuid(),
	title text not null,
	slug text not null unique,
	category_id uuid references public.categories (id) on delete set null,
	excerpt text not null,
	content text not null,
	featured_image_url text,
	author_name text not null default 'Redaksi GIN',
	status text not null default 'draft' check (status in ('draft', 'published')),
	published_at timestamptz,
	seo_title text,
	seo_description text,
	created_at timestamptz not null default now(),
	updated_at timestamptz not null default now()
);

create index if not exists idx_articles_status_published_at
	on public.articles (status, published_at desc);

create index if not exists idx_articles_category
	on public.articles (category_id);

-- 11. simulation_configs
create table if not exists public.simulation_configs (
	id uuid primary key default gen_random_uuid(),
	category text not null unique check (category in ('elektronik', 'kendaraan')),
	title text not null,
	description text not null,
	min_estimated_value numeric(15, 2) not null default 0 check (min_estimated_value >= 0),
	max_estimated_value numeric(15, 2) not null default 100000000 check (max_estimated_value >= min_estimated_value),
	ltv_percent numeric(5, 2) not null check (ltv_percent > 0 and ltv_percent <= 100),
	service_fee_percent numeric(5, 2) not null check (service_fee_percent >= 0 and service_fee_percent <= 100),
	tenor_options_days jsonb not null default '[15, 30, 60]'::jsonb,
	disclaimer text not null,
	notes text,
	is_published boolean not null default false,
	created_at timestamptz not null default now(),
	updated_at timestamptz not null default now()
);

-- 12. media
create table if not exists public.media (
	id uuid primary key default gen_random_uuid(),
	file_name text not null,
	storage_path text not null unique,
	public_url text not null,
	mime_type text not null,
	size_bytes bigint not null check (size_bytes > 0),
	alt_text text,
	folder text not null default 'uploads',
	uploaded_by uuid references auth.users (id) on delete set null,
	created_at timestamptz not null default now(),
	updated_at timestamptz not null default now()
);

-- 13. site_settings
create table if not exists public.site_settings (
	id uuid primary key default gen_random_uuid(),
	site_name text not null default 'Gadai Intira Nusantara',
	brand_short_name text not null default 'GIN',
	tagline text not null default 'Solusi Dana Cepat, Lebih Dekat dengan Anda.',
	service_region text not null default 'Banjarmasin & Sekitarnya',
	cs_phone text,
	cs_whatsapp text,
	cs_email text,
	head_office_address text,
	gaspol_playstore_url text,
	gaspol_appstore_url text,
	instagram_url text,
	facebook_url text,
	youtube_url text,
	tiktok_url text,
	created_at timestamptz not null default now(),
	updated_at timestamptz not null default now()
);

-- 14. seo_metadata
create table if not exists public.seo_metadata (
	id uuid primary key default gen_random_uuid(),
	route_path text not null unique,
	title text not null,
	description text not null,
	og_image_url text,
	canonical_path text,
	created_at timestamptz not null default now(),
	updated_at timestamptz not null default now()
);

-- 15. audit_logs
create table if not exists public.audit_logs (
	id uuid primary key default gen_random_uuid(),
	actor_id uuid references auth.users (id) on delete set null,
	actor_email text,
	action text not null,
	entity_type text not null,
	entity_id text,
	summary text not null,
	metadata jsonb,
	created_at timestamptz not null default now()
);

create index if not exists idx_audit_logs_created_at
	on public.audit_logs (created_at desc);

create index if not exists idx_audit_logs_entity
	on public.audit_logs (entity_type, created_at desc);

-- Attach updated_at triggers safely
do $$
declare
	tbl text;
begin
	foreach tbl in array array[
		'profiles',
		'branches',
		'company_profiles',
		'company_milestones',
		'company_values',
		'organization_units',
		'management',
		'services',
		'categories',
		'articles',
		'simulation_configs',
		'media',
		'site_settings',
		'seo_metadata'
	]
	loop
		execute format('drop trigger if exists trg_%I_updated_at on public.%I;', tbl, tbl);
		execute format(
			'create trigger trg_%I_updated_at before update on public.%I for each row execute function public.set_updated_at();',
			tbl,
			tbl
		);
	end loop;
end;
$$;
