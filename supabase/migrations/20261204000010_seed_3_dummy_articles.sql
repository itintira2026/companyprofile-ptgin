-- ============================================================================
-- Seed 3 Dummy Blog/News Articles (idempotent by slug)
-- ============================================================================

insert into public.articles (
	title,
	slug,
	category_id,
	excerpt,
	content,
	featured_image_url,
	author_name,
	status,
	published_at,
	seo_title,
	seo_description
)
select
	v.title,
	v.slug,
	(select id from public.categories c where c.slug = v.category_slug limit 1),
	v.excerpt,
	v.content,
	v.featured_image_url,
	v.author_name,
	'published',
	v.published_at::timestamptz,
	v.seo_title,
	v.seo_description
from (
	values
		(
			'Promo Up Taksiran Spesial: Nilai Taksiran Lebih Tinggi untuk Elektronik & Kendaraan',
			'promo-up-taksiran-spesial-elektronik-dan-kendaraan',
			'promo-program',
			'Manfaatkan program Promo Up Taksiran dari Gadai Intira Nusantara untuk mendapatkan taksiran dana lebih optimal pada barang elektronik maupun kendaraan di seluruh cabang resmi.',
			E'Gadai Intira Nusantara (GIN) menghadirkan program **Promo Up Taksiran Spesial** bagi nasabah yang membutuhkan dana cepat untuk keperluan usaha maupun kebutuhan mendesak.\n\nMelalui promo ini, perangkat elektronik pilihan seperti smartphone, laptop, kamera DSLR, hingga kendaraan bermotor roda dua dan roda empat berkesempatan memperoleh nilai taksiran yang lebih kompetitif sesuai kondisi fisik dan kelengkapan unit.\n\n### Keunggulan Promo Up Taksiran GIN\n- **Pemeriksaan fisik langsung dan transparan** di 10 cabang resmi wilayah Banjarmasin dan sekitarnya.\n- **Proses cepat** tanpa biaya tersembunyi, langsung cair setelah verifikasi selesai.\n- **Penyimpanan aman dan tersegel** selama masa gadai berlangsung.\n\nSegera kunjungi cabang GIN terdekat atau hitung perkiraan nilai taksiran terlebih dahulu melalui fitur Simulasi Gadai Online di website resmi GIN. *(Catatan: GIN tidak menerima gadai emas; penerimaan dan penilaian akhir mengikuti kebijakan perusahaan.)*',
			'/berita/promo-up-taksiran.jpg',
			'Tim Redaksi GIN',
			'2026-12-01T09:00:00+08:00',
			'Promo Up Taksiran Spesial | Gadai Intira Nusantara',
			'Dapatkan nilai taksiran lebih optimal lewat Promo Up Taksiran Gadai Intira Nusantara untuk elektronik dan kendaraan di cabang resmi Banjarmasin.'
		),
		(
			'GIN Goes to Siring Menara Pandang: Hadir Lebih Dekat Bersama Masyarakat Banjarmasin',
			'gin-goes-to-siring-menara-pandang-banjarmasin',
			'berita-perusahaan',
			'Tim Gadai Intira Nusantara menyapa langsung warga Banjarmasin di kawasan Siring Menara Pandang dengan layanan konsultasi gadai, simulasi taksiran di tempat, dan edukasi keuangan.',
			E'Sebagai wujud komitmen untuk selalu dekat dengan masyarakat, **Gadai Intira Nusantara (GIN)** menggelar kegiatan **GIN Goes to Siring Menara Pandang** di kawasan wisata tepi sungai ikon Kota Banjarmasin.\n\nDalam kegiatan ini, pengunjung Siring Menara Pandang berkesempatan untuk:\n- **Berkonsultasi langsung** dengan petugas cabang mengenai prosedur gadai elektronik dan kendaraan.\n- **Mencoba simulasi taksiran gratis** secara cepat di booth layanan resmi GIN.\n- **Mengenal lebih dekat jaringan 10 cabang GIN** yang tersebar di Banjarmasin dan sekitarnya.\n\nAntusiasme masyarakat terlihat dari banyaknya pengunjung yang singgah untuk menanyakan kemudahan layanan gadai yang aman, transparan, dan berizin resmi OJK. GIN akan terus menghadirkan kegiatan serupa di berbagai titik keramaian agar akses solusi keuangan semakin mudah dijangkau oleh seluruh lapisan masyarakat.',
			'/berita/gin-goes-to-siring-menara-pandang.jpg',
			'Humas GIN',
			'2026-11-28T15:30:00+08:00',
			'GIN Goes to Siring Menara Pandang | Gadai Intira Nusantara',
			'Liputan kegiatan GIN Goes to Siring Menara Pandang Banjarmasin: konsultasi layanan gadai elektronik dan kendaraan langsung bersama tim resmi GIN.'
		),
		(
			'Panduan Gadai Elektronik & Kendaraan yang Aman, Cepat, dan Transparan di Cabang Resmi',
			'panduan-gadai-elektronik-dan-kendaraan-aman-di-cabang-resmi',
			'edukasi-keuangan',
			'Simak langkah persiapan sebelum menggadaikan smartphone, laptop, kamera, atau kendaraan agar proses pemeriksaan fisik di cabang berjalan lancar dan mendapatkan taksiran terbaik.',
			E'Memilih tempat gadai yang resmi dan transparan adalah langkah penting saat membutuhkan dana cepat. Di **Gadai Intira Nusantara (GIN)**, seluruh transaksi dilakukan di cabang resmi dengan prosedur yang jelas dan diawasi langsung.\n\n### Tips Persiapan Sebelum ke Cabang\n1. **Pastikan kondisi barang bersih dan berfungsi baik** — periksa layar, baterai, kamera, atau kelistrikan kendaraan sebelum dibawa.\n2. **Bawa kelengkapan pendukung** — dus, charger bawaan, atau dokumen kendaraan (BPKB dan STNK asli) membantu meningkatkan akurasi penilaian.\n3. **Siapkan identitas resmi (KTP/SIM)** yang masih berlaku untuk proses pendataan.\n4. **Gunakan Simulasi & Booking Online** — cek estimasi awal melalui halaman Simulasi Gadai dan pilih jadwal kunjungan cabang terdekat agar tidak perlu mengantre lama.\n\nDengan persiapan yang tepat, proses pemeriksaan fisik hingga pencairan dana di cabang GIN dapat berlangsung lebih cepat, aman, dan nyaman.',
			'/berita/tips-gadai-aman-elektronik-kendaraan.jpg',
			'Edukasi Keuangan GIN',
			'2026-11-24T10:00:00+08:00',
			'Panduan Gadai Elektronik & Kendaraan Aman | Gadai Intira Nusantara',
			'Tips persiapan sebelum menggadaikan barang elektronik dan kendaraan di cabang resmi Gadai Intira Nusantara agar proses cepat dan taksiran optimal.'
		)
) as v(
	title,
	slug,
	category_slug,
	excerpt,
	content,
	featured_image_url,
	author_name,
	published_at,
	seo_title,
	seo_description
)
where not exists (
	select 1
	from public.articles a
	where a.slug = v.slug
);
