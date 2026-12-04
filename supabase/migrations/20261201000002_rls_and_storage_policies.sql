-- GIN CMS Row Level Security (RLS) & Storage Bucket Policies
-- Public users can ONLY read published public records.
-- Only verified administrators (profiles.role = 'admin') can read drafts, audit logs, or perform CMS writes.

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

-- Enable RLS across all 15 tables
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

-- profiles: users can read their own profile; admins can read/manage all profiles
drop policy if exists "profiles_self_select" on public.profiles;
create policy "profiles_self_select" on public.profiles
	for select using (auth.uid() = id or public.is_admin());

drop policy if exists "profiles_admin_update" on public.profiles;
create policy "profiles_admin_update" on public.profiles
	for update using (public.is_admin()) with check (public.is_admin());

-- branches
drop policy if exists "branches_public_read" on public.branches;
create policy "branches_public_read" on public.branches
	for select using (is_published = true or public.is_admin());

drop policy if exists "branches_admin_write" on public.branches;
create policy "branches_admin_write" on public.branches
	for all using (public.is_admin()) with check (public.is_admin());

-- company_profiles
drop policy if exists "company_profiles_public_read" on public.company_profiles;
create policy "company_profiles_public_read" on public.company_profiles
	for select using (true);

drop policy if exists "company_profiles_admin_write" on public.company_profiles;
create policy "company_profiles_admin_write" on public.company_profiles
	for all using (public.is_admin()) with check (public.is_admin());

-- company_milestones
drop policy if exists "company_milestones_public_read" on public.company_milestones;
create policy "company_milestones_public_read" on public.company_milestones
	for select using (is_published = true or public.is_admin());

drop policy if exists "company_milestones_admin_write" on public.company_milestones;
create policy "company_milestones_admin_write" on public.company_milestones
	for all using (public.is_admin()) with check (public.is_admin());

-- company_values
drop policy if exists "company_values_public_read" on public.company_values;
create policy "company_values_public_read" on public.company_values
	for select using (is_published = true or public.is_admin());

drop policy if exists "company_values_admin_write" on public.company_values;
create policy "company_values_admin_write" on public.company_values
	for all using (public.is_admin()) with check (public.is_admin());

-- organization_units
drop policy if exists "organization_units_public_read" on public.organization_units;
create policy "organization_units_public_read" on public.organization_units
	for select using (is_published = true or public.is_admin());

drop policy if exists "organization_units_admin_write" on public.organization_units;
create policy "organization_units_admin_write" on public.organization_units
	for all using (public.is_admin()) with check (public.is_admin());

-- management
drop policy if exists "management_public_read" on public.management;
create policy "management_public_read" on public.management
	for select using (is_published = true or public.is_admin());

drop policy if exists "management_admin_write" on public.management;
create policy "management_admin_write" on public.management
	for all using (public.is_admin()) with check (public.is_admin());

-- services
drop policy if exists "services_public_read" on public.services;
create policy "services_public_read" on public.services
	for select using (is_published = true or public.is_admin());

drop policy if exists "services_admin_write" on public.services;
create policy "services_admin_write" on public.services
	for all using (public.is_admin()) with check (public.is_admin());

-- categories
drop policy if exists "categories_public_read" on public.categories;
create policy "categories_public_read" on public.categories
	for select using (true);

drop policy if exists "categories_admin_write" on public.categories;
create policy "categories_admin_write" on public.categories
	for all using (public.is_admin()) with check (public.is_admin());

-- articles (public sees ONLY published articles)
drop policy if exists "articles_public_read" on public.articles;
create policy "articles_public_read" on public.articles
	for select using (status = 'published' or public.is_admin());

drop policy if exists "articles_admin_write" on public.articles;
create policy "articles_admin_write" on public.articles
	for all using (public.is_admin()) with check (public.is_admin());

-- simulation_configs (public sees ONLY published configs)
drop policy if exists "simulation_configs_public_read" on public.simulation_configs;
create policy "simulation_configs_public_read" on public.simulation_configs
	for select using (is_published = true or public.is_admin());

drop policy if exists "simulation_configs_admin_write" on public.simulation_configs;
create policy "simulation_configs_admin_write" on public.simulation_configs
	for all using (public.is_admin()) with check (public.is_admin());

-- media (public can view media metadata, only admins upload/delete)
drop policy if exists "media_public_read" on public.media;
create policy "media_public_read" on public.media
	for select using (true);

drop policy if exists "media_admin_write" on public.media;
create policy "media_admin_write" on public.media
	for all using (public.is_admin()) with check (public.is_admin());

-- site_settings
drop policy if exists "site_settings_public_read" on public.site_settings;
create policy "site_settings_public_read" on public.site_settings
	for select using (true);

drop policy if exists "site_settings_admin_write" on public.site_settings;
create policy "site_settings_admin_write" on public.site_settings
	for all using (public.is_admin()) with check (public.is_admin());

-- seo_metadata
drop policy if exists "seo_metadata_public_read" on public.seo_metadata;
create policy "seo_metadata_public_read" on public.seo_metadata
	for select using (true);

drop policy if exists "seo_metadata_admin_write" on public.seo_metadata;
create policy "seo_metadata_admin_write" on public.seo_metadata
	for all using (public.is_admin()) with check (public.is_admin());

-- audit_logs (admin only)
drop policy if exists "audit_logs_admin_read" on public.audit_logs;
create policy "audit_logs_admin_read" on public.audit_logs
	for select using (public.is_admin());

drop policy if exists "audit_logs_admin_insert" on public.audit_logs;
create policy "audit_logs_admin_insert" on public.audit_logs
	for insert with check (public.is_admin());

-- Storage Bucket: gin-media (5MB limit, safe image MIME types)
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

-- Explicit table & schema privileges for anon & authenticated (protected by RLS policies above)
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
	public.seo_metadata
to anon;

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
	public.seo_metadata
to authenticated;
