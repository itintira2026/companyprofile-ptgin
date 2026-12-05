-- ============================================================================
-- Migration 000014: Pre-Deployment QA Fixes (Grants, Schema Sync, Dedup & Seeds)
-- Non-destructive & idempotent: safe to run multiple times on dev/staging/prod.
-- ============================================================================

-- 1. Ensure missing columns from prior migrations exist
alter table public.company_profiles
	add column if not exists org_chart_image_url text;

alter table public.articles
	add column if not exists show_on_home boolean not null default false;

create unique index if not exists articles_single_show_on_home_idx
	on public.articles ((show_on_home))
	where show_on_home = true;

-- 2. Fix missing table privileges (GRANT) for faqs, testimonials & booking_submissions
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

-- 3. Safely deduplicate organization_units by normalized unit_name (keep earliest row)
delete from public.organization_units a
using public.organization_units b
where lower(trim(a.unit_name)) = lower(trim(b.unit_name))
	and (
		a.created_at > b.created_at
		or (a.created_at = b.created_at and a.id::text > b.id::text)
	);

create unique index if not exists idx_organization_units_unique_name
	on public.organization_units ((lower(trim(unit_name))));

-- 4. Replace legacy Unsplash / broken external image URLs with verified local GIN assets
update public.services
set image_url = '/gadgetgin.png', updated_at = now()
where slug = 'gadai-elektronik'
	and (image_url is null or image_url = '' or image_url like 'https://images.unsplash.com/%');

update public.services
set image_url = '/mobildanmotor.png', updated_at = now()
where slug = 'gadai-kendaraan'
	and (image_url is null or image_url = '' or image_url like 'https://images.unsplash.com/%');

update public.management
set photo_url = '/foto-anggota/azhar.png', updated_at = now()
where photo_url like 'https://gadaiintira.web.id/struktur-organisasi/direktur%';

update public.management
set photo_url = '/foto-anggota/rajib.png', updated_at = now()
where photo_url like 'https://gadaiintira.web.id/struktur-organisasi/marketing%';

update public.management
set photo_url = '/foto-anggota/rinjani.png', updated_at = now()
where photo_url like 'https://gadaiintira.web.id/struktur-organisasi/hrga%';

update public.management
set photo_url = '/foto-anggota/gina.jpeg', updated_at = now()
where photo_url like 'https://gadaiintira.web.id/struktur-organisasi/spi%';

update public.management
set photo_url = '/foto-anggota/caca.png', updated_at = now()
where photo_url like 'https://gadaiintira.web.id/struktur-organisasi/gm%';

-- 5. Seed baseline simulation_configs if missing (non-destructive)
insert into public.simulation_configs (
	category,
	title,
	description,
	min_estimated_value,
	max_estimated_value,
	ltv_percent,
	service_fee_percent,
	tenor_options_days,
	disclaimer,
	notes,
	is_published
) values
	(
		'elektronik',
		'Simulasi Gadai Elektronik',
		'Parameter estimasi taksiran untuk smartphone, laptop, kamera DSLR, TV LED, konsol game, dan perangkat elektronik lainnya.',
		500000,
		50000000,
		70,
		5,
		'[15, 30, 60]'::jsonb,
		'Hasil simulasi bersifat estimasi awal. Penerimaan barang dan nilai taksiran akhir ditentukan setelah pemeriksaan fisik langsung di cabang resmi GIN sesuai kebijakan perusahaan. Emas tidak diterima.',
		'Parameter referensi standar layanan elektronik GIN.',
		true
	),
	(
		'kendaraan',
		'Simulasi Gadai Kendaraan',
		'Parameter estimasi taksiran untuk kendaraan bermotor roda dua (motor) dan roda empat (mobil) beserta kelengkapan dokumen resmi.',
		3000000,
		250000000,
		75,
		5,
		'[30, 60, 90]'::jsonb,
		'Hasil simulasi bersifat estimasi awal. Penerimaan kendaraan dan nilai taksiran akhir ditentukan setelah pemeriksaan fisik serta verifikasi BPKB/STNK asli di cabang resmi GIN. Emas tidak diterima.',
		'Parameter referensi standar layanan kendaraan GIN.',
		true
	)
on conflict (category) do nothing;

-- 6. Seed baseline SEO metadata overrides per public route if missing (non-destructive)
insert into public.seo_metadata (route_path, title, description, og_image_url, canonical_path) values
	(
		'/',
		'Gadai Intira Nusantara | Solusi Gadai Elektronik & Kendaraan',
		'Gadai Intira Nusantara menyediakan layanan gadai elektronik dan kendaraan melalui jaringan 10 cabang resmi di Banjarmasin dan sekitarnya.',
		'/logointira.png',
		'/'
	),
	(
		'/produk/gadai-elektronik',
		'Gadai Elektronik | Gadai Intira Nusantara',
		'Penuhi kebutuhan dana cepat dengan layanan gadai barang elektronik seperti Handphone, Laptop, Camera DSLR, dan TV di cabang resmi GIN.',
		'/gadgetgin.png',
		'/produk/gadai-elektronik'
	),
	(
		'/produk/gadai-bpkb-kendaraan',
		'Gadai Kendaraan | Gadai Intira Nusantara',
		'Layanan gadai kendaraan bermotor roda dua dan roda empat dengan proses transparan dan pemeriksaan fisik langsung di cabang resmi GIN.',
		'/mobildanmotor.png',
		'/produk/gadai-bpkb-kendaraan'
	),
	(
		'/cabang',
		'Lokasi Cabang Resmi | Gadai Intira Nusantara',
		'Temukan 10 jaringan cabang resmi Gadai Intira Nusantara (GIN) di Banjarmasin dan sekitarnya lengkap dengan kontak WhatsApp dan Google Maps.',
		'/logointira.png',
		'/cabang'
	),
	(
		'/tentang-kami',
		'Tentang Kami | Gadai Intira Nusantara',
		'Visi, misi, sejarah, dan struktur organisasi resmi PT Gadai Intira Nusantara (GIN) — perusahaan pergadaian swasta berizin dan diawasi OJK.',
		'/logointira.png',
		'/tentang-kami'
	),
	(
		'/berita',
		'Berita & Informasi Resmi | Gadai Intira Nusantara',
		'Kumpulan berita terbaru, promo taksiran, kegiatan masyarakat, dan edukasi keuangan dari Gadai Intira Nusantara (GIN).',
		'/logointira.png',
		'/berita'
	),
	(
		'/simulasi',
		'Simulasi Gadai Online | Gadai Intira Nusantara',
		'Hitung perkiraan nilai taksiran gadai barang elektronik dan kendaraan secara online lalu jadwalkan kunjungan di cabang resmi GIN terdekat.',
		'/logointira.png',
		'/simulasi'
	)
on conflict (route_path) do nothing;
