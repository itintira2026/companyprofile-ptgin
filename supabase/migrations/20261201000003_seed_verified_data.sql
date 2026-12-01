-- Verified Initial Seed Data for Gadai Intira Nusantara (GIN)
-- Strictly contains ONLY verified information from the existing repository.
-- Does NOT seed fake articles, fake addresses, fake coordinates, or unverified simulation formulas.

-- 1. Verified 10 Branches in Banjarmasin & Sekitarnya
insert into public.branches (
	short_name, name, slug, city, maps_url, phone, whatsapp, image_url, is_published, sort_order
) values
	('Perdagangan', 'KCK Perdagangan', 'perdagangan', 'Banjarmasin & Sekitarnya', 'https://maps.app.goo.gl/ea16ceBrnW8HxQDX7', '082152128998', '6282152128998', '/foto-cabang/perdagangan.jpg', true, 1),
	('Antasari', 'KCP Antasari', 'antasari', 'Banjarmasin & Sekitarnya', 'https://maps.app.goo.gl/sgUhaz1YK7guLTaW8', '082351470880', '6282351470880', '/foto-cabang/antasari.jpg', true, 2),
	('Sungai Lulut', 'KCK Sungai Lulut', 'sungai-lulut', 'Banjarmasin & Sekitarnya', 'https://maps.app.goo.gl/vUt1KQ86GVPtpKij7', '081348878553', '6281348878553', '/foto-cabang/sungai-lulut.jpg', true, 3),
	('Kayutangi', 'KCK Kayutangi', 'kayutangi', 'Banjarmasin & Sekitarnya', 'https://maps.app.goo.gl/uHKvDsjRRvvqWw9a8', '082154589068', '6282154589068', '/foto-cabang/kayutangi.jpg', true, 4),
	('Sungai Andai', 'KCK Sungai Andai', 'sungai-andai', 'Banjarmasin & Sekitarnya', 'https://www.google.com/maps/search/?api=1&query=Gadai+Intira+Nusantara+KCK+Sungai+Andai+Banjarmasin', '085245568818', '6285245568818', '/foto-cabang/sungai-andai.jpg', true, 5),
	('Benua Anyar', 'KC Benua Anyar', 'benua-anyar', 'Banjarmasin & Sekitarnya', 'https://www.google.com/maps/search/?api=1&query=Gadai+Intira+Nusantara+KC+Benua+Anyar+Banjarmasin', '082191962650', '6282191962650', '/foto-cabang/benua-anyar.jpg', true, 6),
	('Gerilya', 'KC Gerilya', 'gerilya', 'Banjarmasin & Sekitarnya', 'https://www.google.com/maps/search/?api=1&query=Gadai+Intira+Nusantara+KC+Gerilya+Banjarmasin', '085250545058', '6285250545058', '/foto-cabang/gerilya.jpg', true, 7),
	('Cempaka Raya', 'KCK Cempaka Raya', 'cempaka-raya', 'Banjarmasin & Sekitarnya', 'https://www.google.com/maps/search/?api=1&query=Gadai+Intira+Nusantara+KCK+Cempaka+Raya+Banjarmasin', '083861259298', '6283861259298', '/foto-cabang/cempaka-raya.jpg', true, 8),
	('Teluk Dalam BJM', 'KC Teluk Dalam BJM', 'teluk-dalam-bjm', 'Banjarmasin & Sekitarnya', 'https://www.google.com/maps/search/?api=1&query=Gadai+Intira+Nusantara+KC+Teluk+Dalam+BJM+Banjarmasin', '082189749005', '6282189749005', '/foto-cabang/teluk-dalam.jpg', true, 9),
	('Pemurus', 'KCK Pemurus', 'pemurus', 'Banjarmasin & Sekitarnya', 'https://www.google.com/maps/search/?api=1&query=Gadai+Intira+Nusantara+KCK+Pemurus+Banjarmasin', '082254096964', '6282254096964', '/foto-cabang/pemurus.jpg', true, 10)
on conflict (slug) do nothing;

-- 2. Verified Company Profile (single baseline record if empty)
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

-- 3. Verified Company Value
insert into public.company_values (title, description, is_primary, sort_order, is_published)
select
	'Tumbuh bersama, belajar bersama, sejahtera bersama.',
	'Komitmen nilai inti Gadai Intira Nusantara dalam melayani nasabah, mengembangkan tim, dan berkontribusi bagi masyarakat sekitar.',
	true,
	1,
	true
where not exists (select 1 from public.company_values);

-- 4. Verified Management Profiles
insert into public.management (name, role, photo_url, sort_order, is_published)
select v.name, v.role, v.photo_url, v.sort_order, true
from (
	values
		('Azhar Ali', 'Direktur Utama', 'https://gadaiintira.web.id/struktur-organisasi/direktur.png', 1),
		('Muhammad Fuady', 'General Manager', 'https://gadaiintira.web.id/struktur-organisasi/gm.png', 2),
		('Razib Iqbal Effendi', 'Kepala Divisi Marketing', 'https://gadaiintira.web.id/struktur-organisasi/marketing.png', 3),
		('Rinjani', 'HRGA', 'https://gadaiintira.web.id/struktur-organisasi/hrga.png', 4),
		('Laeela Jauhara', 'Satuan Pengawas Internal (SPI)', 'https://gadaiintira.web.id/struktur-organisasi/spi.png', 5)
) as v(name, role, photo_url, sort_order)
where not exists (select 1 from public.management);

-- 5. Verified Pawn Services (Elektronik & Kendaraan only)
insert into public.services (
	slug, title, short_description, full_description, notes, cta_label, cta_href, sort_order, is_published
) values
	(
		'gadai-elektronik',
		'Gadai Elektronik',
		'Layanan gadai barang elektronik seperti smartphone, laptop, dan perangkat pendukung melalui cabang resmi GIN.',
		'Setiap barang elektronik melalui pemeriksaan fisik langsung di cabang GIN. Penerimaan dan penilaian akhir mengikuti kebijakan perusahaan.',
		'Emas tidak diterima.',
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
		'Pelajari Selengkapnya',
		'/simulasi?kategori=kendaraan',
		2,
		true
	)
on conflict (slug) do nothing;

-- 6. Default News Categories
insert into public.categories (name, slug, description) values
	('Berita Perusahaan', 'berita-perusahaan', 'Kabar resmi, ekspansi cabang, dan pengumuman Gadai Intira Nusantara.'),
	('Edukasi Keuangan', 'edukasi-keuangan', 'Informasi seputar layanan gadai elektronik dan kendaraan secara bijak.'),
	('Promo & Program', 'promo-program', 'Informasi program resmi GIN dan aplikasi GASPOL.')
on conflict (slug) do nothing;

-- 7. Base Site Settings
insert into public.site_settings (
	site_name, brand_short_name, tagline, service_region
)
select
	'Gadai Intira Nusantara',
	'GIN',
	'Solusi Dana Cepat, Lebih Dekat dengan Anda.',
	'Banjarmasin & Sekitarnya'
where not exists (select 1 from public.site_settings);
