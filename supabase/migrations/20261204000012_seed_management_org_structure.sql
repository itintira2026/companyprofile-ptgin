-- Seed dummy data for Struktur Organisasi & Manajemen (10 posisi resmi GIN)
INSERT INTO public.management (name, role, bio, photo_url, sort_order, is_published)
SELECT v.name, v.role, v.bio, v.photo_url, v.sort_order, v.is_published
FROM (
	VALUES
		('M Yusuf, M.M', 'Pemegang Saham Pengendali', NULL, '/foto-anggota/yusu.png', 1, true),
		('M Yusuf, S.T.M.M', 'Komisaris', NULL, '/foto-anggota/yusu.png', 2, true),
		('Azhar Ali', 'Director', NULL, '/foto-anggota/azhar.png', 3, true),
		('Laela Jauhara S.TP', 'PLT General Manager', NULL, '/foto-anggota/caca.png', 4, true),
		('Ghina Ashfia S.H', 'SPI', NULL, '/foto-anggota/gina.jpeg', 5, true),
		('Vacant', 'Operational', 'Posisi Tersedia', NULL, 6, true),
		('Razib Iqbal Effendi S.E', 'Marketing', NULL, '/foto-anggota/rajib.png', 7, true),
		('Rinjani S.E', 'HRGA', NULL, '/foto-anggota/rinjani.png', 8, true),
		('Aryani S.M', 'Finance', NULL, NULL, 9, true),
		('Total 10 Branch', 'All Branches', NULL, '/foto-cabang/teluk-dalam.jpg', 10, true)
) AS v(name, role, bio, photo_url, sort_order, is_published)
WHERE NOT EXISTS (
	SELECT 1 FROM public.management m WHERE LOWER(m.role) = LOWER(v.role)
);

-- Seed dummy data for organization_units
INSERT INTO public.organization_units (unit_name, parent_unit, description, sort_order, is_published)
SELECT v.unit_name, v.parent_unit, v.description, v.sort_order, v.is_published
FROM (
	VALUES
		('Pemegang Saham Pengendali', NULL, 'M Yusuf, M.M — Pemegang Saham Pengendali PT Gadai Intira Nusantara', 1, true),
		('Komisaris', 'Pemegang Saham Pengendali', 'M Yusuf, S.T.M.M — Pengawasan Tata Kelola Perusahaan', 2, true),
		('Satuan Pengawas Internal (SPI)', 'Komisaris', 'Ghina Ashfia S.H — Audit & Kepatuhan Internal', 3, true),
		('Director', 'Komisaris', 'Azhar Ali — Direktur Utama', 4, true),
		('PLT General Manager', 'Director', 'Laela Jauhara S.TP — Pengelolaan Operasional Harian', 5, true),
		('Divisi Operational', 'PLT General Manager', 'Vacant — Operasional Cabang & Standar Layanan', 6, true),
		('Divisi Marketing', 'PLT General Manager', 'Razib Iqbal Effendi S.E — Pemasaran & Kemitraan', 7, true),
		('Divisi HRGA', 'PLT General Manager', 'Rinjani S.E — Sumber Daya Manusia & Umum', 8, true),
		('Divisi Finance', 'PLT General Manager', 'Aryani S.M — Keuangan & Akuntansi', 9, true),
		('All Branches (10 Cabang)', 'PLT General Manager', 'Seluruh Jaringan 10 Cabang Resmi GIN di Banjarmasin & Sekitarnya', 10, true)
) AS v(unit_name, parent_unit, description, sort_order, is_published)
WHERE NOT EXISTS (
	SELECT 1 FROM public.organization_units u WHERE LOWER(u.unit_name) = LOWER(v.unit_name)
);
