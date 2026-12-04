-- ============================================================================
-- Migration: Add org_chart_image_url & update Visi, Misi, and 10 Management/Org rows
-- ============================================================================

alter table public.company_profiles
	add column if not exists org_chart_image_url text;

update public.company_profiles
set
	vision = 'Menjadi Perusahaan Pergadaian Swasta Yang Unggul, Terpercaya, Berkelanjutan Dan Berbasis Teknologi Digital Dalam Memberikan Solusi Keuangan, Serta Berperan Aktif Dalam Mendorong Peningkatan Kapasitas, Pertumbuhan Dan Kesejahteraan Bersama Bagi Seluruh Lapisan Masyarakat.',
	missions = jsonb_build_array(
		'Menyediakan Layanan Gadai Yang Aman, Transparan dan Mudah Di Akses Oleh Seluruh Lapisan Masyarakat Sesuai Dengan Peraturan Yang Berlaku.',
		'Mendorong Literasi Keuangan Dengan Memberikan Edukasi Kepada Nasabah Agar Semakin Bijak Dalam Mengelola Keuangan.',
		'Membangun Hubungan Jangka Panjang Dengan Nasabah Berdasarkan Kepercayaan dan Nilai Kebersamaan.',
		'Mengembangkan Sumber Daya Manusia Yang Kompeten, Berintegritas dan Berorientasi Pada Pertumbuhan Berkelanjutan.',
		'Berkontribusi Pada Peningkatan Kesejahteraan Ekonomi Masyarakat Melalui Solusi Keuangan Yang Inklusif.'
	),
	updated_at = now();

-- Replace legacy management seed rows (that pointed to external URLs) with verified local assets
delete from public.management
where photo_url like 'https://gadaiintira.web.id/struktur-organisasi/%';

insert into public.management (name, role, photo_url, sort_order, is_published)
select v.name, v.role, v.photo_url, v.sort_order, true
from (
	values
		('M Yusuf, M.M', 'Pemegang Saham Pengendali', '/foto-anggota/yusu.png', 1),
		('M Yusuf, S.T.M.M', 'Komisaris', '/foto-anggota/yusu.png', 2),
		('Azhar Ali', 'Director', '/foto-anggota/azhar.png', 3),
		('Laela Jauhara S.TP', 'PLT General Manager', '/foto-anggota/caca.png', 4),
		('Ghina Ashfia S.H', 'SPI', '/foto-anggota/gina.jpeg', 5),
		('Vacant', 'Operational', null, 6),
		('Razib Iqbal Effendi S.E', 'Marketing', '/foto-anggota/rajib.png', 7),
		('Rinjani S.E', 'HRGA', '/foto-anggota/rinjani.png', 8),
		('Aryani S.M', 'Finance', null, 9),
		('Total 10 Branch', 'All Branches', '/foto-cabang/teluk-dalam.jpg', 10)
) as v(name, role, photo_url, sort_order)
where not exists (select 1 from public.management);
