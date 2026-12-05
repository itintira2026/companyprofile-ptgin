-- ============================================================================
-- GIN (Gadai Intira Nusantara) CMS — All-in-One Supabase Setup Script
-- Jalankan SELURUH skrip ini SEKALI di Supabase Dashboard -> SQL Editor.
-- Idempoten & aman: tidak menghapus data yang sudah ada.
-- ============================================================================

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
	org_chart_image_url text,
	created_at timestamptz not null default now(),
	updated_at timestamptz not null default now()
);

alter table public.company_profiles
	add column if not exists org_chart_image_url text;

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
	show_on_home boolean not null default false,
	published_at timestamptz,
	seo_title text,
	seo_description text,
	created_at timestamptz not null default now(),
	updated_at timestamptz not null default now()
);

alter table public.articles
	add column if not exists show_on_home boolean not null default false;

create unique index if not exists articles_single_show_on_home_idx
	on public.articles ((show_on_home))
	where show_on_home = true;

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

-- ============================================================================
-- RLS & Storage Policies
-- ============================================================================

create or replace function public.is_admin()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
	select exists (
		select 1
		from public.profiles
		where id = auth.uid()
			and role = 'admin'
	);
$$;

alter table public.profiles enable row level security;
alter table public.branches enable row level security;
alter table public.company_profiles enable row level security;
alter table public.company_milestones enable row level security;
alter table public.company_values enable row level security;
alter table public.organization_units enable row level security;
alter table public.management enable row level security;
alter table public.services enable row level security;
alter table public.categories enable row level security;
alter table public.articles enable row level security;
alter table public.simulation_configs enable row level security;
alter table public.media enable row level security;
alter table public.site_settings enable row level security;
alter table public.seo_metadata enable row level security;
alter table public.audit_logs enable row level security;

drop policy if exists "profiles_self_select" on public.profiles;
create policy "profiles_self_select" on public.profiles
	for select using (auth.uid() = id or public.is_admin());

drop policy if exists "profiles_admin_update" on public.profiles;
create policy "profiles_admin_update" on public.profiles
	for update using (public.is_admin()) with check (public.is_admin());

drop policy if exists "branches_public_read" on public.branches;
create policy "branches_public_read" on public.branches
	for select using (is_published = true or public.is_admin());

drop policy if exists "branches_admin_write" on public.branches;
create policy "branches_admin_write" on public.branches
	for all using (public.is_admin()) with check (public.is_admin());

drop policy if exists "company_profiles_public_read" on public.company_profiles;
create policy "company_profiles_public_read" on public.company_profiles
	for select using (true);

drop policy if exists "company_profiles_admin_write" on public.company_profiles;
create policy "company_profiles_admin_write" on public.company_profiles
	for all using (public.is_admin()) with check (public.is_admin());

drop policy if exists "company_milestones_public_read" on public.company_milestones;
create policy "company_milestones_public_read" on public.company_milestones
	for select using (is_published = true or public.is_admin());

drop policy if exists "company_milestones_admin_write" on public.company_milestones;
create policy "company_milestones_admin_write" on public.company_milestones
	for all using (public.is_admin()) with check (public.is_admin());

drop policy if exists "company_values_public_read" on public.company_values;
create policy "company_values_public_read" on public.company_values
	for select using (is_published = true or public.is_admin());

drop policy if exists "company_values_admin_write" on public.company_values;
create policy "company_values_admin_write" on public.company_values
	for all using (public.is_admin()) with check (public.is_admin());

drop policy if exists "organization_units_public_read" on public.organization_units;
create policy "organization_units_public_read" on public.organization_units
	for select using (is_published = true or public.is_admin());

drop policy if exists "organization_units_admin_write" on public.organization_units;
create policy "organization_units_admin_write" on public.organization_units
	for all using (public.is_admin()) with check (public.is_admin());

drop policy if exists "management_public_read" on public.management;
create policy "management_public_read" on public.management
	for select using (is_published = true or public.is_admin());

drop policy if exists "management_admin_write" on public.management;
create policy "management_admin_write" on public.management
	for all using (public.is_admin()) with check (public.is_admin());

drop policy if exists "services_public_read" on public.services;
create policy "services_public_read" on public.services
	for select using (is_published = true or public.is_admin());

drop policy if exists "services_admin_write" on public.services;
create policy "services_admin_write" on public.services
	for all using (public.is_admin()) with check (public.is_admin());

drop policy if exists "categories_public_read" on public.categories;
create policy "categories_public_read" on public.categories
	for select using (true);

drop policy if exists "categories_admin_write" on public.categories;
create policy "categories_admin_write" on public.categories
	for all using (public.is_admin()) with check (public.is_admin());

drop policy if exists "articles_public_read" on public.articles;
create policy "articles_public_read" on public.articles
	for select using (status = 'published' or public.is_admin());

drop policy if exists "articles_admin_write" on public.articles;
create policy "articles_admin_write" on public.articles
	for all using (public.is_admin()) with check (public.is_admin());

drop policy if exists "simulation_configs_public_read" on public.simulation_configs;
create policy "simulation_configs_public_read" on public.simulation_configs
	for select using (is_published = true or public.is_admin());

drop policy if exists "simulation_configs_admin_write" on public.simulation_configs;
create policy "simulation_configs_admin_write" on public.simulation_configs
	for all using (public.is_admin()) with check (public.is_admin());

drop policy if exists "media_public_read" on public.media;
create policy "media_public_read" on public.media
	for select using (true);

drop policy if exists "media_admin_write" on public.media;
create policy "media_admin_write" on public.media
	for all using (public.is_admin()) with check (public.is_admin());

drop policy if exists "site_settings_public_read" on public.site_settings;
create policy "site_settings_public_read" on public.site_settings
	for select using (true);

drop policy if exists "site_settings_admin_write" on public.site_settings;
create policy "site_settings_admin_write" on public.site_settings
	for all using (public.is_admin()) with check (public.is_admin());

drop policy if exists "seo_metadata_public_read" on public.seo_metadata;
create policy "seo_metadata_public_read" on public.seo_metadata
	for select using (true);

drop policy if exists "seo_metadata_admin_write" on public.seo_metadata;
create policy "seo_metadata_admin_write" on public.seo_metadata
	for all using (public.is_admin()) with check (public.is_admin());

drop policy if exists "audit_logs_admin_read" on public.audit_logs;
create policy "audit_logs_admin_read" on public.audit_logs
	for select using (public.is_admin());

drop policy if exists "audit_logs_admin_insert" on public.audit_logs;
create policy "audit_logs_admin_insert" on public.audit_logs
	for insert with check (public.is_admin());

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
	'gin-media',
	'gin-media',
	true,
	5242880,
	array['image/jpeg', 'image/png', 'image/webp', 'image/avif']
)
on conflict (id) do update
set
	public = excluded.public,
	file_size_limit = excluded.file_size_limit,
	allowed_mime_types = excluded.allowed_mime_types;

drop policy if exists "gin_media_public_read" on storage.objects;
create policy "gin_media_public_read" on storage.objects
	for select using (bucket_id = 'gin-media');

drop policy if exists "gin_media_admin_insert" on storage.objects;
create policy "gin_media_admin_insert" on storage.objects
	for insert with check (bucket_id = 'gin-media' and public.is_admin());

drop policy if exists "gin_media_admin_update" on storage.objects;
create policy "gin_media_admin_update" on storage.objects
	for update using (bucket_id = 'gin-media' and public.is_admin());

drop policy if exists "gin_media_admin_delete" on storage.objects;
create policy "gin_media_admin_delete" on storage.objects
	for delete using (bucket_id = 'gin-media' and public.is_admin());

-- ============================================================================
-- Seed Data Resmi GIN (Terverifikasi)
-- ============================================================================

insert into public.branches (
	short_name, name, slug, city, latitude, longitude, maps_url, phone, whatsapp, image_url, is_published, sort_order
) values
	('Perdagangan', 'KCK Perdagangan', 'perdagangan', 'Banjarmasin & Sekitarnya', -3.2847476, 114.5819753, 'https://maps.app.goo.gl/ea16ceBrnW8HxQDX7', '082152128998', '6282152128998', '/foto-cabang/perdagangan.jpg', true, 1),
	('Antasari', 'KCP Antasari', 'antasari', 'Banjarmasin & Sekitarnya', -3.3287142, 114.6024497, 'https://maps.app.goo.gl/sgUhaz1YK7guLTaW8', '082351470880', '6282351470880', '/foto-cabang/antasari.jpg', true, 2),
	('Sungai Lulut', 'KCK Sungai Lulut', 'sungai-lulut', 'Banjarmasin & Sekitarnya', -3.3198734, 114.6220278, 'https://maps.app.goo.gl/vUt1KQ86GVPtpKij7', '081348878553', '6281348878553', '/foto-cabang/sungai-lulut.jpg', true, 3),
	('Kayutangi', 'KCK Kayutangi', 'kayutangi', 'Banjarmasin & Sekitarnya', -3.3020166, 114.5892494, 'https://maps.app.goo.gl/uHKvDsjRRvvqWw9a8', '082154589068', '6282154589068', '/foto-cabang/kayutangi.jpg', true, 4),
	('Sungai Andai', 'KCK Sungai Andai', 'sungai-andai', 'Banjarmasin & Sekitarnya', -3.2928772, 114.6104962, 'https://www.google.com/maps/search/?api=1&query=Gadai+Intira+Nusantara+KCK+Sungai+Andai+Banjarmasin', '085245568818', '6285245568818', '/foto-cabang/sungai-andai.jpg', true, 5),
	('Benua Anyar', 'KC Benua Anyar', 'benua-anyar', 'Banjarmasin & Sekitarnya', -3.3070881, 114.6116710, 'https://www.google.com/maps/search/?api=1&query=Gadai+Intira+Nusantara+KC+Benua+Anyar+Banjarmasin', '082191962650', '6282191962650', '/foto-cabang/benua-anyar.jpg', true, 6),
	('Gerilya', 'KC Gerilya', 'gerilya', 'Banjarmasin & Sekitarnya', -3.3542157, 114.5977904, 'https://www.google.com/maps/search/?api=1&query=Gadai+Intira+Nusantara+KC+Gerilya+Banjarmasin', '085250545058', '6285250545058', '/foto-cabang/gerilya.jpg', true, 7),
	('Cempaka Raya', 'KCK Cempaka Raya', 'cempaka-raya', 'Banjarmasin & Sekitarnya', -3.3299548, 114.5688274, 'https://www.google.com/maps/search/?api=1&query=Gadai+Intira+Nusantara+KCK+Cempaka+Raya+Banjarmasin', '083861259298', '6283861259298', '/foto-cabang/cempaka-raya.jpg', true, 8),
	('Teluk Dalam BJM', 'KC Teluk Dalam BJM', 'teluk-dalam-bjm', 'Banjarmasin & Sekitarnya', -3.3202618, 114.5783251, 'https://www.google.com/maps/search/?api=1&query=Gadai+Intira+Nusantara+KC+Teluk+Dalam+BJM+Banjarmasin', '082189749005', '6282189749005', '/foto-cabang/teluk-dalam.jpg', true, 9),
	('Pemurus', 'KCK Pemurus', 'pemurus', 'Banjarmasin & Sekitarnya', -3.3518937, 114.6186072, 'https://www.google.com/maps/search/?api=1&query=Gadai+Intira+Nusantara+KCK+Pemurus+Banjarmasin', '082254096964', '6282254096964', '/foto-cabang/pemurus.jpg', true, 10)
on conflict (slug) do nothing;

update public.branches set latitude = -3.2847476, longitude = 114.5819753 where slug = 'perdagangan' and latitude is null;
update public.branches set latitude = -3.3287142, longitude = 114.6024497 where slug = 'antasari' and latitude is null;
update public.branches set latitude = -3.3198734, longitude = 114.6220278 where slug = 'sungai-lulut' and latitude is null;
update public.branches set latitude = -3.3020166, longitude = 114.5892494 where slug = 'kayutangi' and latitude is null;
update public.branches set latitude = -3.2928772, longitude = 114.6104962 where slug = 'sungai-andai' and latitude is null;
update public.branches set latitude = -3.3070881, longitude = 114.6116710 where slug = 'benua-anyar' and latitude is null;
update public.branches set latitude = -3.3542157, longitude = 114.5977904 where slug = 'gerilya' and latitude is null;
update public.branches set latitude = -3.3299548, longitude = 114.5688274 where slug = 'cempaka-raya' and latitude is null;
update public.branches set latitude = -3.3202618, longitude = 114.5783251 where slug = 'teluk-dalam-bjm' and latitude is null;
update public.branches set latitude = -3.3518937, longitude = 114.6186072 where slug = 'pemurus' and latitude is null;

insert into public.company_profiles (
	company_name, short_name, legal_entities, tagline, short_description, vision, missions, about_image_url
)
select
	'Gadai Intira Nusantara',
	'GIN',
	'PT Gadai Intira Nusantara dan PT Solusi Intira Sejahtera',
	'Solusi Dana Cepat, Lebih Dekat dengan Anda.',
	'GIN adalah identitas dari PT Solusi Intira Sejahtera dan PT Gadai Intira Nusantara yang melayani kebutuhan gadai barang elektronik dan kendaraan melalui jaringan cabang di Banjarmasin dan sekitarnya. Setiap barang melalui pemeriksaan fisik, dan penerimaan serta penilaian akhir mengikuti kebijakan perusahaan.',
	'Menjadi perusahaan gadai terpercaya dan terdepan di Indonesia yang memberikan solusi keuangan cepat, mudah, aman, dan berorientasi pada kesejahteraan masyarakat.',
	jsonb_build_array(
		'Memberikan pelayanan terbaik. Menghadirkan layanan gadai yang cepat, mudah, transparan, dan profesional.',
		'Menjaga keamanan barang serta memberikan pelayanan yang jujur dan bertanggung jawab.',
		'Mengembangkan jaringan cabang agar layanan GIN semakin dekat dan mudah dijangkau masyarakat.',
		'Meningkatkan kompetensi, integritas, dan kesejahteraan karyawan melalui pelatihan serta pengembangan karier.',
		'Membangun perusahaan yang berkelanjutan dan memberikan manfaat bagi pelanggan, karyawan, serta lingkungan sekitar.'
	),
	'/foto-cabang/perdagangan.jpg'
where not exists (select 1 from public.company_profiles);

insert into public.company_values (title, description, is_primary, sort_order, is_published)
select
	'Tumbuh bersama, belajar bersama, sejahtera bersama.',
	'Komitmen nilai inti Gadai Intira Nusantara dalam melayani nasabah, mengembangkan tim, dan berkontribusi bagi masyarakat sekitar.',
	true,
	1,
	true
where not exists (select 1 from public.company_values);

insert into public.management (name, role, bio, photo_url, sort_order, is_published)
select v.name, v.role, v.bio, v.photo_url, v.sort_order, true
from (
	values
		('M Yusuf, M.M', 'Pemegang Saham Pengendali', null, '/foto-anggota/yusu.png', 1),
		('M Yusuf, S.T.M.M', 'Komisaris', null, '/foto-anggota/yusu.png', 2),
		('Azhar Ali', 'Director', null, '/foto-anggota/azhar.png', 3),
		('Laela Jauhara S.TP', 'PLT General Manager', null, '/foto-anggota/caca.png', 4),
		('Ghina Ashfia S.H', 'SPI', null, '/foto-anggota/gina.jpeg', 5),
		('Vacant', 'Operational', 'Posisi Tersedia', null, 6),
		('Razib Iqbal Effendi S.E', 'Marketing', null, '/foto-anggota/rajib.png', 7),
		('Rinjani S.E', 'HRGA', null, '/foto-anggota/rinjani.png', 8),
		('Aryani S.M', 'Finance', null, null, 9),
		('Total 10 Branch', 'All Branches', null, '/foto-cabang/teluk-dalam.jpg', 10)
) as v(name, role, bio, photo_url, sort_order)
where not exists (select 1 from public.management);

insert into public.services (
	slug, title, short_description, full_description, notes, image_url, cta_label, cta_href, sort_order, is_published
) values
	(
		'gadai-elektronik',
		'Gadai Elektronik',
		'Layanan gadai barang elektronik seperti smartphone, laptop, dan perangkat pendukung melalui cabang resmi GIN.',
		'Setiap barang elektronik melalui pemeriksaan fisik langsung di cabang GIN. Penerimaan dan penilaian akhir mengikuti kebijakan perusahaan.',
		'Emas tidak diterima.',
		'/gadgetgin.png',
		'Pelajari Selengkapnya',
		'/simulasi?kategori=elektronik',
		1,
		true
	),
	(
		'gadai-kendaraan',
		'Gadai Kendaraan',
		'Layanan gadai kendaraan roda dua dan roda empat dengan proses pemeriksaan langsung di jaringan cabang GIN.',
		'Penerimaan kendaraan serta nilai taksiran akhir ditentukan setelah pemeriksaan fisik dan kelengkapan dokumen sesuai kebijakan perusahaan.',
		'Emas tidak diterima.',
		'/mobildanmotor.png',
		'Pelajari Selengkapnya',
		'/simulasi?kategori=kendaraan',
		2,
		true
	)
on conflict (slug) do nothing;

insert into public.categories (name, slug, description) values
	('Berita Perusahaan', 'berita-perusahaan', 'Kabar resmi, ekspansi cabang, dan pengumuman Gadai Intira Nusantara.'),
	('Edukasi Keuangan', 'edukasi-keuangan', 'Informasi seputar layanan gadai elektronik dan kendaraan secara bijak.'),
	('Promo & Program', 'promo-program', 'Informasi program resmi GIN dan aplikasi GASPOL.')
on conflict (slug) do nothing;

insert into public.site_settings (
	site_name, brand_short_name, tagline, service_region
)
select
	'Gadai Intira Nusantara',
	'GIN',
	'Solusi Dana Cepat, Lebih Dekat dengan Anda.',
	'Banjarmasin & Sekitarnya'
where not exists (select 1 from public.site_settings);

-- ============================================================================
-- 16. FAQs & Testimonials (Landing Page + Admin CRUD)
-- ============================================================================
create table if not exists public.faqs (
	id uuid primary key default gen_random_uuid(),
	question text not null,
	answer text not null,
	sort_order integer not null default 0,
	is_published boolean not null default true,
	created_at timestamptz not null default now(),
	updated_at timestamptz not null default now()
);

create index if not exists idx_faqs_published_sort
	on public.faqs (is_published, sort_order, created_at);

drop trigger if exists trg_faqs_updated_at on public.faqs;
create trigger trg_faqs_updated_at
before update on public.faqs
for each row execute function public.set_updated_at();

alter table public.faqs enable row level security;

drop policy if exists "faqs_public_read" on public.faqs;
create policy "faqs_public_read" on public.faqs
	for select using (is_published = true or public.is_admin());

drop policy if exists "faqs_admin_write" on public.faqs;
create policy "faqs_admin_write" on public.faqs
	for all using (public.is_admin()) with check (public.is_admin());

create table if not exists public.testimonials (
	id uuid primary key default gen_random_uuid(),
	author_name text not null,
	role_or_branch text,
	rating integer not null default 5 check (rating >= 1 and rating <= 5),
	message text not null,
	is_published boolean not null default false,
	created_at timestamptz not null default now(),
	updated_at timestamptz not null default now()
);

create index if not exists idx_testimonials_published_created
	on public.testimonials (is_published, created_at desc);

drop trigger if exists trg_testimonials_updated_at on public.testimonials;
create trigger trg_testimonials_updated_at
before update on public.testimonials
for each row execute function public.set_updated_at();

alter table public.testimonials enable row level security;

drop policy if exists "testimonials_public_read" on public.testimonials;
create policy "testimonials_public_read" on public.testimonials
	for select using (is_published = true or public.is_admin());

drop policy if exists "testimonials_public_insert" on public.testimonials;
create policy "testimonials_public_insert" on public.testimonials
	for insert with check (true);

drop policy if exists "testimonials_admin_write" on public.testimonials;
create policy "testimonials_admin_write" on public.testimonials
	for all using (public.is_admin()) with check (public.is_admin());

insert into public.faqs (question, answer, sort_order, is_published)
select v.question, v.answer, v.sort_order, true
from (
	values
		(
			'Barang apa saja yang dapat digadaikan di Gadai Intira Nusantara?',
			'Gadai Intira Nusantara (GIN) melayani gadai barang elektronik (seperti smartphone, laptop, kamera, dan perangkat pendukung) serta kendaraan bermotor roda dua dan roda empat. Perlu diperhatikan bahwa GIN tidak menerima gadai emas.',
			1
		),
		(
			'Bagaimana prosedur dan syarat pengajuan gadai di cabang GIN?',
			'Anda cukup membawa barang jaminan beserta kelengkapan standar dan kartu identitas resmi (KTP/SIM) yang masih berlaku ke salah satu dari 10 cabang resmi GIN. Petugas kami akan melakukan pemeriksaan fisik secara transparan dan memberikan penawaran taksiran langsung di tempat.',
			2
		),
		(
			'Apakah barang jaminan saya aman selama masa gadai?',
			'Ya. Setiap barang elektronik maupun kendaraan yang diterima dicatat kondisi fisiknya, disegel dengan aman, dan disimpan di fasilitas penyimpanan resmi masing-masing cabang dengan pengawasan ketat hingga masa pelunasan selesai.',
			3
		)
) as v(question, answer, sort_order)
where not exists (select 1 from public.faqs);

insert into public.testimonials (author_name, role_or_branch, rating, message, is_published)
select v.author_name, v.role_or_branch, v.rating, v.message, true
from (
	values
		(
			'Hendra Wijaya',
			'Nasabah KC Teluk Dalam BJM',
			5,
			'Proses pemeriksaan laptop sangat cepat dan transparan. Petugas menjelaskan biaya serta tenor dengan jelas tanpa ada biaya tersembunyi.'
		),
		(
			'Siti Rahmawati',
			'Nasabah KCP Antasari',
			5,
			'Pelayanannya ramah dan profesional. Saat butuh dana mendadak untuk usaha, gadai kendaraan di GIN cair di hari yang sama.'
		),
		(
			'M. Rizky Pratama',
			'Nasabah KCK Kayutangi',
			5,
			'Lokasi cabang mudah dijangkau dan barang elektronik saya terjaga dengan sangat baik sampai waktu penebusan. Sangat direkomendasikan.'
		)
) as v(author_name, role_or_branch, rating, message)
where not exists (select 1 from public.testimonials);

-- ============================================================================
-- 17. Booking Submissions + Explicit Role Grants (RLS Safe)
-- ============================================================================
create table if not exists public.booking_submissions (
	id uuid primary key default gen_random_uuid(),
	request_code text not null,
	customer_name text not null,
	customer_phone text not null,
	customer_email text,
	collateral_category_id integer,
	loan_product_id integer,
	collateral_name text not null,
	collateral_description text,
	estimated_value numeric(15, 2) not null default 0,
	requested_loan_amount numeric(15, 2) not null default 0,
	preferred_branch_id integer,
	branch_name text,
	branch_address text,
	branch_phone text,
	visit_date date,
	visit_time_slot text,
	customer_notes text,
	photo_urls jsonb not null default '[]'::jsonb,
	status text not null default 'pending' check (status in ('pending', 'confirmed', 'completed', 'cancelled')),
	admin_notes text,
	created_at timestamptz not null default now(),
	updated_at timestamptz not null default now()
);

create index if not exists idx_booking_submissions_status_created
	on public.booking_submissions (status, created_at desc);

create index if not exists idx_booking_submissions_request_code
	on public.booking_submissions (request_code);

drop trigger if exists trg_booking_submissions_updated_at on public.booking_submissions;
create trigger trg_booking_submissions_updated_at
before update on public.booking_submissions
for each row execute function public.set_updated_at();

alter table public.booking_submissions enable row level security;

drop policy if exists "booking_submissions_public_insert" on public.booking_submissions;
create policy "booking_submissions_public_insert" on public.booking_submissions
	for insert with check (true);

drop policy if exists "booking_submissions_admin_read" on public.booking_submissions;
create policy "booking_submissions_admin_read" on public.booking_submissions
	for select using (public.is_admin());

drop policy if exists "booking_submissions_admin_update" on public.booking_submissions;
create policy "booking_submissions_admin_update" on public.booking_submissions
	for update using (public.is_admin()) with check (public.is_admin());

drop policy if exists "booking_submissions_admin_delete" on public.booking_submissions;
create policy "booking_submissions_admin_delete" on public.booking_submissions
	for delete using (public.is_admin());

drop policy if exists "gin_media_booking_insert" on storage.objects;
create policy "gin_media_booking_insert" on storage.objects
	for insert with check (bucket_id = 'gin-media' and name like 'bookings/%');

grant usage on schema public to anon, authenticated;
grant execute on function public.is_admin() to anon, authenticated;

grant select on
	public.branches,
	public.company_profiles,
	public.company_milestones,
	public.company_values,
	public.organization_units,
	public.management,
	public.services,
	public.categories,
	public.articles,
	public.simulation_configs,
	public.media,
	public.site_settings,
	public.seo_metadata,
	public.faqs,
	public.testimonials
to anon;

grant insert on public.testimonials to anon;
grant insert on public.booking_submissions to anon;

grant select, update on public.profiles to authenticated;
grant select, insert on public.audit_logs to authenticated;

grant select, insert, update, delete on
	public.branches,
	public.company_profiles,
	public.company_milestones,
	public.company_values,
	public.organization_units,
	public.management,
	public.services,
	public.categories,
	public.articles,
	public.simulation_configs,
	public.media,
	public.site_settings,
	public.seo_metadata,
	public.faqs,
	public.testimonials,
	public.booking_submissions
to authenticated;

-- ============================================================================
-- Promosikan superadmin@gadaiintira.web.id (jika sudah dibuat di Auth) menjadi admin
-- ============================================================================
insert into public.profiles (id, email, full_name, role)
select id, email, coalesce(raw_user_meta_data ->> 'full_name', 'Super Admin GIN'), 'admin'
from auth.users
where email = 'superadmin@gadaiintira.web.id'
on conflict (id) do update
set role = 'admin', updated_at = now();
