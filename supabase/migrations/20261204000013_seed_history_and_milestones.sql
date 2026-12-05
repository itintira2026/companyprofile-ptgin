-- Seed dummy Sejarah, Tahun/Tanggal Berdiri, and Milestones for PT Gadai Intira Nusantara
UPDATE public.company_profiles
SET
	history = COALESCE(
		NULLIF(TRIM(history), ''),
		E'PT Gadai Intira Nusantara (GIN) didirikan di Banjarmasin sebagai wujud komitmen menghadirkan layanan pergadaian swasta yang aman, transparan, dan mudah diakses oleh masyarakat. Berawal dari layanan gadai barang elektronik dan kendaraan bermotor dengan pemeriksaan fisik langsung, GIN terus bertumbuh membangun kepercayaan nasabah melalui prosedur yang cepat, jelas, dan diawasi sesuai ketentuan yang berlaku.\n\nDengan semangat "Tumbuh bersama, belajar bersama, sejahtera bersama", GIN memperluas jaringan hingga 10 cabang resmi di Banjarmasin dan sekitarnya serta menghadirkan inovasi layanan digital melalui aplikasi GASPOL dan Simulasi Gadai Online.'
	),
	establishment_year = COALESCE(establishment_year, 2023),
	establishment_date = COALESCE(establishment_date, DATE '2023-05-15')
WHERE history IS NULL
   OR TRIM(history) = ''
   OR establishment_year IS NULL
   OR establishment_date IS NULL;

INSERT INTO public.company_milestones (year, title, description, sort_order, is_published)
SELECT v.year, v.title, v.description, v.sort_order, v.is_published
FROM (
	VALUES
		('2023', 'Pendirian PT Gadai Intira Nusantara', 'GIN resmi berdiri di Banjarmasin untuk menyediakan layanan gadai elektronik dan kendaraan yang aman, cepat, dan transparan bagi masyarakat.', 1, true),
		('2024', 'Ekspansi Jaringan Cabang Banjarmasin & Sekitarnya', 'Memperluas jangkauan layanan dengan membuka cabang-cabang strategis agar nasabah dapat melakukan pemeriksaan fisik langsung lebih dekat dari rumah.', 2, true),
		('2025', 'Transformasi Digital & Aplikasi GASPOL', 'Meluncurkan aplikasi GASPOL serta sistem taksiran terintegrasi guna mempercepat proses pelayanan dan literasi keuangan nasabah.', 3, true),
		('2026', '10 Cabang Resmi & Simulasi Gadai Online', 'Mengoperasikan 10 cabang resmi di Banjarmasin dan sekitarnya dilengkapi fitur Simulasi Gadai Online serta booking kunjungan cabang secara real-time.', 4, true)
) AS v(year, title, description, sort_order, is_published)
WHERE NOT EXISTS (
	SELECT 1 FROM public.company_milestones m WHERE m.year = v.year AND m.title = v.title
);
