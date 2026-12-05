-- ============================================================================
-- Migration: Add FAQs & Testimonials tables + RLS + Seed Data
-- ============================================================================

-- 1. faqs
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

-- 2. testimonials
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

-- 3. Seed 3 Dummy FAQs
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

-- 4. Seed Default Testimonials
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

-- 5. Update default services image_url if currently null or old Unsplash placeholder
update public.services
set image_url = '/gadgetgin.png'
where slug = 'gadai-elektronik' and (image_url is null or image_url = '' or image_url like 'https://images.unsplash.com/%');

update public.services
set image_url = '/mobildanmotor.png'
where slug = 'gadai-kendaraan' and (image_url is null or image_url = '' or image_url like 'https://images.unsplash.com/%');

-- 6. Grant table permissions so RLS policies work for anon & authenticated
grant select on public.faqs, public.testimonials to anon;
grant insert on public.testimonials to anon;
grant select, insert, update, delete on public.faqs, public.testimonials to authenticated;
