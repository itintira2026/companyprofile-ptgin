import { branches as staticBranches } from '#lib/data/branches.js';
import type {
	ArticleRecord,
	BranchRecord,
	CategoryRecord,
	CompanyProfileRecord,
	CompanyValueRecord,
	FaqRecord,
	ManagementRecord,
	MilestoneRecord,
	OrganizationUnitRecord,
	SeoMetadataRecord,
	ServiceRecord,
	SimulationConfigRecord,
	SiteSettingsRecord,
	TestimonialRecord
} from '#lib/types/cms.js';

export function mapStaticBranchesToRecords(): BranchRecord[] {
	return staticBranches.map((b, index) => ({
		id: `static-${index + 1}`,
		short_name: b.shortName,
		name: b.name,
		slug: b.shortName.toLowerCase().replace(/[^a-z0-9]+/g, '-'),
		address: null,
		city: 'Banjarmasin & Sekitarnya',
		latitude: b.lat,
		longitude: b.lng,
		maps_url: b.mapsUrl,
		phone: b.phone,
		whatsapp: b.whatsapp,
		operating_hours: null,
		image_url: b.image,
		is_published: true,
		sort_order: index + 1
	}));
}

export const verifiedCompanyProfile: CompanyProfileRecord = {
	id: 'default-profile',
	company_name: 'Gadai Intira Nusantara',
	short_name: 'GIN',
	legal_entities: 'PT Gadai Intira Nusantara',
	tagline: 'Solusi Dana Cepat, Lebih Dekat dengan Anda.',
	short_description:
		'GIN adalah identitas dari PT Solusi Intira Sejahtera dan PT Gadai Intira Nusantara yang melayani kebutuhan gadai barang elektronik dan kendaraan melalui jaringan cabang di Banjarmasin dan sekitarnya. Setiap barang melalui pemeriksaan fisik, dan penerimaan serta penilaian akhir mengikuti kebijakan perusahaan.',
	history:
		'PT Gadai Intira Nusantara (GIN) didirikan di Banjarmasin sebagai wujud komitmen menghadirkan layanan pergadaian swasta yang aman, transparan, dan mudah diakses oleh masyarakat. Berawal dari layanan gadai barang elektronik dan kendaraan bermotor dengan pemeriksaan fisik langsung, GIN terus bertumbuh membangun kepercayaan nasabah melalui prosedur yang cepat, jelas, dan diawasi sesuai ketentuan yang berlaku.\n\nDengan semangat "Tumbuh bersama, belajar bersama, sejahtera bersama", GIN memperluas jaringan hingga 10 cabang resmi di Banjarmasin dan sekitarnya serta menghadirkan inovasi layanan digital melalui aplikasi GASPOL dan Simulasi Gadai Online.',
	establishment_year: 2023,
	establishment_date: '2023-05-15',
	vision:
		'Menjadi Perusahaan Pergadaian Swasta Yang Unggul, Terpercaya, Berkelanjutan Dan Berbasis Teknologi Digital Dalam Memberikan Solusi Keuangan, Serta Berperan Aktif Dalam Mendorong Peningkatan Kapasitas, Pertumbuhan Dan Kesejahteraan Bersama Bagi Seluruh Lapisan Masyarakat.',
	missions: [
		'Menyediakan Layanan Gadai Yang Aman, Transparan dan Mudah Di Akses Oleh Seluruh Lapisan Masyarakat Sesuai Dengan Peraturan Yang Berlaku.',
		'Mendorong Literasi Keuangan Dengan Memberikan Edukasi Kepada Nasabah Agar Semakin Bijak Dalam Mengelola Keuangan.',
		'Membangun Hubungan Jangka Panjang Dengan Nasabah Berdasarkan Kepercayaan dan Nilai Kebersamaan.',
		'Mengembangkan Sumber Daya Manusia Yang Kompeten, Berintegritas dan Berorientasi Pada Pertumbuhan Berkelanjutan.',
		'Berkontribusi Pada Peningkatan Kesejahteraan Ekonomi Masyarakat Melalui Solusi Keuangan Yang Inklusif.'
	],
	about_image_url: '/foto-cabang/perdagangan.jpg',
	about_video_url: null,
	org_chart_image_url: null
};

export const verifiedCompanyValues: CompanyValueRecord[] = [
	{
		id: 'val-1',
		title: 'Tumbuh bersama, belajar bersama, sejahtera bersama.',
		description:
			'Komitmen nilai inti Gadai Intira Nusantara dalam melayani nasabah, mengembangkan tim, dan berkontribusi bagi masyarakat sekitar.',
		is_primary: true,
		sort_order: 1,
		is_published: true
	}
];

export const verifiedMilestones: MilestoneRecord[] = [
	{
		id: 'ms-2023',
		year: '2023',
		title: 'Pendirian PT Gadai Intira Nusantara',
		description:
			'GIN resmi berdiri di Banjarmasin untuk menyediakan layanan gadai elektronik dan kendaraan yang aman, cepat, dan transparan bagi masyarakat.',
		sort_order: 1,
		is_published: true
	},
	{
		id: 'ms-2024',
		year: '2024',
		title: 'Ekspansi Jaringan Cabang Banjarmasin & Sekitarnya',
		description:
			'Memperluas jangkauan layanan dengan membuka cabang-cabang strategis agar nasabah dapat melakukan pemeriksaan fisik langsung lebih dekat dari rumah.',
		sort_order: 2,
		is_published: true
	},
	{
		id: 'ms-2025',
		year: '2025',
		title: 'Transformasi Digital & Aplikasi GASPOL',
		description:
			'Meluncurkan aplikasi GASPOL serta sistem taksiran terintegrasi guna mempercepat proses pelayanan dan literasi keuangan nasabah.',
		sort_order: 3,
		is_published: true
	},
	{
		id: 'ms-2026',
		year: '2026',
		title: '10 Cabang Resmi & Simulasi Gadai Online',
		description:
			'Mengoperasikan 10 cabang resmi di Banjarmasin dan sekitarnya dilengkapi fitur Simulasi Gadai Online serta booking kunjungan cabang secara real-time.',
		sort_order: 4,
		is_published: true
	}
];

export const verifiedManagement: ManagementRecord[] = [
	{
		id: 'mgmt-1',
		name: 'M Yusuf, M.M',
		role: 'Pemegang Saham Pengendali',
		bio: null,
		photo_url: '/foto-anggota/yusu.png',
		sort_order: 1,
		is_published: true
	},
	{
		id: 'mgmt-2',
		name: 'M Yusuf, S.T.M.M',
		role: 'Komisaris',
		bio: null,
		photo_url: '/foto-anggota/yusu.png',
		sort_order: 2,
		is_published: true
	},
	{
		id: 'mgmt-3',
		name: 'Azhar Ali',
		role: 'Director',
		bio: null,
		photo_url: '/foto-anggota/azhar.png',
		sort_order: 3,
		is_published: true
	},
	{
		id: 'mgmt-4',
		name: 'Laela Jauhara S.TP',
		role: 'PLT General Manager',
		bio: null,
		photo_url: '/foto-anggota/caca.png',
		sort_order: 4,
		is_published: true
	},
	{
		id: 'mgmt-5',
		name: 'Ghina Ashfia S.H',
		role: 'SPI',
		bio: null,
		photo_url: '/foto-anggota/gina.jpeg',
		sort_order: 5,
		is_published: true
	},
	{
		id: 'mgmt-6',
		name: 'Vacant',
		role: 'Operational',
		bio: 'Posisi Tersedia',
		photo_url: null,
		sort_order: 6,
		is_published: true
	},
	{
		id: 'mgmt-7',
		name: 'Razib Iqbal Effendi S.E',
		role: 'Marketing',
		bio: null,
		photo_url: '/foto-anggota/rajib.png',
		sort_order: 7,
		is_published: true
	},
	{
		id: 'mgmt-8',
		name: 'Rinjani S.E',
		role: 'HRGA',
		bio: null,
		photo_url: '/foto-anggota/rinjani.png',
		sort_order: 8,
		is_published: true
	},
	{
		id: 'mgmt-9',
		name: 'Aryani S.M',
		role: 'Finance',
		bio: null,
		photo_url: null,
		sort_order: 9,
		is_published: true
	},
	{
		id: 'mgmt-10',
		name: 'Total 10 Branch',
		role: 'All Branches',
		bio: null,
		photo_url: '/foto-cabang/teluk-dalam.jpg',
		sort_order: 10,
		is_published: true
	}
];

export const verifiedOrganizationUnits: OrganizationUnitRecord[] = [
	{
		id: 'org-1',
		unit_name: 'Pemegang Saham Pengendali',
		parent_unit: null,
		description: 'M Yusuf, M.M — Pemegang Saham Pengendali PT Gadai Intira Nusantara',
		sort_order: 1,
		is_published: true
	},
	{
		id: 'org-2',
		unit_name: 'Komisaris',
		parent_unit: 'Pemegang Saham Pengendali',
		description: 'M Yusuf, S.T.M.M — Pengawasan Tata Kelola Perusahaan',
		sort_order: 2,
		is_published: true
	},
	{
		id: 'org-3',
		unit_name: 'Satuan Pengawas Internal (SPI)',
		parent_unit: 'Komisaris',
		description: 'Ghina Ashfia S.H — Audit & Kepatuhan Internal',
		sort_order: 3,
		is_published: true
	},
	{
		id: 'org-4',
		unit_name: 'Director',
		parent_unit: 'Komisaris',
		description: 'Azhar Ali — Direktur Utama',
		sort_order: 4,
		is_published: true
	},
	{
		id: 'org-5',
		unit_name: 'PLT General Manager',
		parent_unit: 'Director',
		description: 'Laela Jauhara S.TP — Pengelolaan Operasional Harian',
		sort_order: 5,
		is_published: true
	},
	{
		id: 'org-6',
		unit_name: 'Divisi Operational',
		parent_unit: 'PLT General Manager',
		description: 'Vacant — Operasional Cabang & Standar Layanan',
		sort_order: 6,
		is_published: true
	},
	{
		id: 'org-7',
		unit_name: 'Divisi Marketing',
		parent_unit: 'PLT General Manager',
		description: 'Razib Iqbal Effendi S.E — Pemasaran & Kemitraan',
		sort_order: 7,
		is_published: true
	},
	{
		id: 'org-8',
		unit_name: 'Divisi HRGA',
		parent_unit: 'PLT General Manager',
		description: 'Rinjani S.E — Sumber Daya Manusia & Umum',
		sort_order: 8,
		is_published: true
	},
	{
		id: 'org-9',
		unit_name: 'Divisi Finance',
		parent_unit: 'PLT General Manager',
		description: 'Aryani S.M — Keuangan & Akuntansi',
		sort_order: 9,
		is_published: true
	},
	{
		id: 'org-10',
		unit_name: 'All Branches (10 Cabang)',
		parent_unit: 'PLT General Manager',
		description: 'Seluruh Jaringan 10 Cabang Resmi GIN di Banjarmasin & Sekitarnya',
		sort_order: 10,
		is_published: true
	}
];

export const DEFAULT_ELECTRONICS_IMAGE_URL = '/gadgetgin.png';

export const DEFAULT_VEHICLE_IMAGE_URL = '/mobildanmotor.png';

export const verifiedServices: ServiceRecord[] = [
	{
		id: 'svc-elektronik',
		slug: 'gadai-elektronik',
		title: 'Gadai Elektronik',
		short_description:
			'Layanan gadai barang elektronik seperti smartphone, laptop, dan perangkat pendukung melalui cabang resmi GIN.',
		full_description:
			'Setiap barang elektronik melalui pemeriksaan fisik langsung di cabang GIN. Penerimaan dan penilaian akhir mengikuti kebijakan perusahaan.',
		notes: 'Emas tidak diterima.',
		image_url: DEFAULT_ELECTRONICS_IMAGE_URL,
		cta_label: 'Pelajari Selengkapnya',
		cta_href: '/simulasi?kategori=elektronik',
		sort_order: 1,
		is_published: true
	},
	{
		id: 'svc-kendaraan',
		slug: 'gadai-kendaraan',
		title: 'Gadai Kendaraan',
		short_description:
			'Layanan gadai kendaraan roda dua dan roda empat dengan proses pemeriksaan langsung di jaringan cabang GIN.',
		full_description:
			'Penerimaan kendaraan serta nilai taksiran akhir ditentukan setelah pemeriksaan fisik dan kelengkapan dokumen sesuai kebijakan perusahaan.',
		notes: 'Emas tidak diterima.',
		image_url: DEFAULT_VEHICLE_IMAGE_URL,
		cta_label: 'Pelajari Selengkapnya',
		cta_href: '/simulasi?kategori=kendaraan',
		sort_order: 2,
		is_published: true
	}
];

export const verifiedFaqs: FaqRecord[] = [
	{
		id: 'faq-dummy-1',
		question: 'Barang apa saja yang dapat digadaikan di Gadai Intira Nusantara?',
		answer:
			'Gadai Intira Nusantara (GIN) melayani gadai barang elektronik (seperti smartphone, laptop, kamera, dan perangkat pendukung) serta kendaraan bermotor roda dua dan roda empat. Perlu diperhatikan bahwa GIN tidak menerima gadai emas.',
		sort_order: 1,
		is_published: true
	},
	{
		id: 'faq-dummy-2',
		question: 'Bagaimana prosedur dan syarat pengajuan gadai di cabang GIN?',
		answer:
			'Anda cukup membawa barang jaminan beserta kelengkapan standar dan kartu identitas resmi (KTP/SIM) yang masih berlaku ke salah satu dari 10 cabang resmi GIN. Petugas kami akan melakukan pemeriksaan fisik secara transparan dan memberikan penawaran taksiran langsung di tempat.',
		sort_order: 2,
		is_published: true
	},
	{
		id: 'faq-dummy-3',
		question: 'Apakah barang jaminan saya aman selama masa gadai?',
		answer:
			'Ya. Setiap barang elektronik maupun kendaraan yang diterima dicatat kondisi fisiknya, disegel dengan aman, dan disimpan di fasilitas penyimpanan resmi masing-masing cabang dengan pengawasan ketat hingga masa pelunasan selesai.',
		sort_order: 3,
		is_published: true
	}
];

export const verifiedTestimonials: TestimonialRecord[] = [
	{
		id: 'testi-default-1',
		author_name: 'Hendra Wijaya',
		role_or_branch: 'Nasabah KC Teluk Dalam BJM',
		rating: 5,
		message:
			'Proses pemeriksaan laptop sangat cepat dan transparan. Petugas menjelaskan biaya serta tenor dengan jelas tanpa ada biaya tersembunyi.',
		is_published: true
	},
	{
		id: 'testi-default-2',
		author_name: 'Siti Rahmawati',
		role_or_branch: 'Nasabah KCP Antasari',
		rating: 5,
		message:
			'Pelayanannya ramah dan profesional. Saat butuh dana mendadak untuk usaha, gadai kendaraan di GIN cair di hari yang sama.',
		is_published: true
	},
	{
		id: 'testi-default-3',
		author_name: 'M. Rizky Pratama',
		role_or_branch: 'Nasabah KCK Kayutangi',
		rating: 5,
		message:
			'Lokasi cabang mudah dijangkau dan barang elektronik saya terjaga dengan sangat baik sampai waktu penebusan. Sangat direkomendasikan.',
		is_published: true
	},
	{
		id: 'testi-default-4',
		author_name: 'Dewi Anggraini',
		role_or_branch: 'Nasabah KCK Perdagangan',
		rating: 5,
		message:
			'Gadai HP untuk modal tambahan toko prosesnya tidak sampai 15 menit. Taksirannya fair dan adminnya sangat membantu.',
		is_published: true
	},
	{
		id: 'testi-default-5',
		author_name: 'Ahmad Fauzan',
		role_or_branch: 'Nasabah KCK Sungai Lulut',
		rating: 5,
		message:
			'Sudah beberapa kali transaksi gadai motor di GIN. Amanah, jelas aturannya, dan perpanjangan tenor sangat fleksibel.',
		is_published: true
	},
	{
		id: 'testi-default-6',
		author_name: 'Nadia Putri Lestari',
		role_or_branch: 'Nasabah KC Gerilya',
		rating: 5,
		message:
			'Kamera DSLR saya disimpan rapi dan tersegel aman selama masa gadai. Ruang pelayanannya juga nyaman dan bersih.',
		is_published: true
	}
];

export const verifiedSiteSettings: SiteSettingsRecord = {
	id: 'default-settings',
	site_name: 'Gadai Intira Nusantara',
	brand_short_name: 'GIN',
	tagline: 'Solusi Dana Cepat, Lebih Dekat dengan Anda.',
	service_region: 'Banjarmasin & Sekitarnya',
	cs_phone: null,
	cs_whatsapp: null,
	cs_email: null,
	head_office_address: null,
	gaspol_playstore_url: null,
	gaspol_appstore_url: null,
	instagram_url: null,
	facebook_url: null,
	youtube_url: null,
	tiktok_url: null
};

export const verifiedCategories: CategoryRecord[] = [
	{
		id: 'cat-promo',
		name: 'Promo & Program',
		slug: 'promo-program',
		description: 'Informasi program resmi GIN dan aplikasi GASPOL.'
	},
	{
		id: 'cat-berita',
		name: 'Berita Perusahaan',
		slug: 'berita-perusahaan',
		description: 'Kabar resmi, ekspansi cabang, dan pengumuman Gadai Intira Nusantara.'
	},
	{
		id: 'cat-edukasi',
		name: 'Edukasi Keuangan',
		slug: 'edukasi-keuangan',
		description: 'Informasi seputar layanan gadai elektronik dan kendaraan secara bijak.'
	}
];

export const verifiedArticles: ArticleRecord[] = [
	{
		id: 'art-promo-up-taksiran',
		title: 'Promo Up Taksiran Spesial: Nilai Taksiran Lebih Tinggi untuk Elektronik & Kendaraan',
		slug: 'promo-up-taksiran-spesial-elektronik-dan-kendaraan',
		category_id: 'cat-promo',
		category: verifiedCategories[0],
		excerpt:
			'Manfaatkan program Promo Up Taksiran dari Gadai Intira Nusantara untuk mendapatkan taksiran dana lebih optimal pada barang elektronik maupun kendaraan di seluruh cabang resmi.',
		content: `Gadai Intira Nusantara (GIN) menghadirkan program **Promo Up Taksiran Spesial** bagi nasabah yang membutuhkan dana cepat untuk keperluan usaha maupun kebutuhan mendesak.\n\nMelalui promo ini, perangkat elektronik pilihan seperti smartphone, laptop, kamera DSLR, hingga kendaraan bermotor roda dua dan roda empat berkesempatan memperoleh nilai taksiran yang lebih kompetitif sesuai kondisi fisik dan kelengkapan unit.\n\n### Keunggulan Promo Up Taksiran GIN\n- **Pemeriksaan fisik langsung dan transparan** di 10 cabang resmi wilayah Banjarmasin dan sekitarnya.\n- **Proses cepat** tanpa biaya tersembunyi, langsung cair setelah verifikasi selesai.\n- **Penyimpanan aman dan tersegel** selama masa gadai berlangsung.\n\nSegera kunjungi cabang GIN terdekat atau hitung perkiraan nilai taksiran terlebih dahulu melalui fitur Simulasi Gadai Online di website resmi GIN. *(Catatan: GIN tidak menerima gadai emas; penerimaan dan penilaian akhir mengikuti kebijakan perusahaan.)*`,
		featured_image_url: '/berita/promo-up-taksiran.jpg',
		author_name: 'Tim Redaksi GIN',
		status: 'published',
		show_on_home: true,
		published_at: '2026-12-01T09:00:00+08:00',
		seo_title: 'Promo Up Taksiran Spesial | Gadai Intira Nusantara',
		seo_description:
			'Dapatkan nilai taksiran lebih optimal lewat Promo Up Taksiran Gadai Intira Nusantara untuk elektronik dan kendaraan di cabang resmi Banjarmasin.',
		created_at: '2026-12-01T09:00:00+08:00',
		updated_at: '2026-12-01T09:00:00+08:00'
	},
	{
		id: 'art-siring-menara-pandang',
		title: 'GIN Goes to Siring Menara Pandang: Hadir Lebih Dekat Bersama Masyarakat Banjarmasin',
		slug: 'gin-goes-to-siring-menara-pandang-banjarmasin',
		category_id: 'cat-berita',
		category: verifiedCategories[1],
		excerpt:
			'Tim Gadai Intira Nusantara menyapa langsung warga Banjarmasin di kawasan Siring Menara Pandang dengan layanan konsultasi gadai, simulasi taksiran di tempat, dan edukasi keuangan.',
		content: `Sebagai wujud komitmen untuk selalu dekat dengan masyarakat, **Gadai Intira Nusantara (GIN)** menggelar kegiatan **GIN Goes to Siring Menara Pandang** di kawasan wisata tepi sungai ikon Kota Banjarmasin.\n\nDalam kegiatan ini, pengunjung Siring Menara Pandang berkesempatan untuk:\n- **Berkonsultasi langsung** dengan petugas cabang mengenai prosedur gadai elektronik dan kendaraan.\n- **Mencoba simulasi taksiran gratis** secara cepat di booth layanan resmi GIN.\n- **Mengenal lebih dekat jaringan 10 cabang GIN** yang tersebar di Banjarmasin dan sekitarnya.\n\nAntusiasme masyarakat terlihat dari banyaknya pengunjung yang singgah untuk menanyakan kemudahan layanan gadai yang aman, transparan, dan berizin resmi OJK. GIN akan terus menghadirkan kegiatan serupa di berbagai titik keramaian agar akses solusi keuangan semakin mudah dijangkau oleh seluruh lapisan masyarakat.`,
		featured_image_url: '/berita/gin-goes-to-siring-menara-pandang.jpg',
		author_name: 'Humas GIN',
		status: 'published',
		published_at: '2026-11-28T15:30:00+08:00',
		seo_title: 'GIN Goes to Siring Menara Pandang | Gadai Intira Nusantara',
		seo_description:
			'Liputan kegiatan GIN Goes to Siring Menara Pandang Banjarmasin: konsultasi layanan gadai elektronik dan kendaraan langsung bersama tim resmi GIN.',
		created_at: '2026-11-28T15:30:00+08:00',
		updated_at: '2026-11-28T15:30:00+08:00'
	},
	{
		id: 'art-panduan-gadai-aman',
		title: 'Panduan Gadai Elektronik & Kendaraan yang Aman, Cepat, dan Transparan di Cabang Resmi',
		slug: 'panduan-gadai-elektronik-dan-kendaraan-aman-di-cabang-resmi',
		category_id: 'cat-edukasi',
		category: verifiedCategories[2],
		excerpt:
			'Simak langkah persiapan sebelum menggadaikan smartphone, laptop, kamera, atau kendaraan agar proses pemeriksaan fisik di cabang berjalan lancar dan mendapatkan taksiran terbaik.',
		content: `Memilih tempat gadai yang resmi dan transparan adalah langkah penting saat membutuhkan dana cepat. Di **Gadai Intira Nusantara (GIN)**, seluruh transaksi dilakukan di cabang resmi dengan prosedur yang jelas dan diawasi langsung.\n\n### Tips Persiapan Sebelum ke Cabang\n1. **Pastikan kondisi barang bersih dan berfungsi baik** — periksa layar, baterai, kamera, atau kelistrikan kendaraan sebelum dibawa.\n2. **Bawa kelengkapan pendukung** — dus, charger bawaan, atau dokumen kendaraan (BPKB dan STNK asli) membantu meningkatkan akurasi penilaian.\n3. **Siapkan identitas resmi (KTP/SIM)** yang masih berlaku untuk proses pendataan.\n4. **Gunakan Simulasi & Booking Online** — cek estimasi awal melalui halaman Simulasi Gadai dan pilih jadwal kunjungan cabang terdekat agar tidak perlu mengantre lama.\n\nDengan persiapan yang tepat, proses pemeriksaan fisik hingga pencairan dana di cabang GIN dapat berlangsung lebih cepat, aman, dan nyaman.`,
		featured_image_url: '/berita/tips-gadai-aman-elektronik-kendaraan.jpg',
		author_name: 'Edukasi Keuangan GIN',
		status: 'published',
		published_at: '2026-11-24T10:00:00+08:00',
		seo_title: 'Panduan Gadai Elektronik & Kendaraan Aman | Gadai Intira Nusantara',
		seo_description:
			'Tips persiapan sebelum menggadaikan barang elektronik dan kendaraan di cabang resmi Gadai Intira Nusantara agar proses cepat dan taksiran optimal.',
		created_at: '2026-11-24T10:00:00+08:00',
		updated_at: '2026-11-24T10:00:00+08:00'
	}
];

export const verifiedSimulationConfigs: SimulationConfigRecord[] = [
	{
		id: 'sim-default-elektronik',
		category: 'elektronik',
		title: 'Simulasi Gadai Elektronik',
		description:
			'Parameter estimasi taksiran untuk smartphone, laptop, kamera DSLR, TV LED, konsol game, dan perangkat elektronik lainnya.',
		min_estimated_value: 500000,
		max_estimated_value: 50000000,
		ltv_percent: 70,
		service_fee_percent: 5,
		tenor_options_days: [15, 30, 60],
		disclaimer:
			'Hasil simulasi bersifat estimasi awal. Penerimaan barang dan nilai taksiran akhir ditentukan setelah pemeriksaan fisik langsung di cabang resmi GIN sesuai kebijakan perusahaan. Emas tidak diterima.',
		notes: 'Parameter referensi standar layanan elektronik GIN.',
		is_published: true,
		updated_at: '2026-12-01T09:00:00+08:00'
	},
	{
		id: 'sim-default-kendaraan',
		category: 'kendaraan',
		title: 'Simulasi Gadai Kendaraan',
		description:
			'Parameter estimasi taksiran untuk kendaraan bermotor roda dua (motor) dan roda empat (mobil) beserta kelengkapan dokumen resmi.',
		min_estimated_value: 3000000,
		max_estimated_value: 250000000,
		ltv_percent: 75,
		service_fee_percent: 5,
		tenor_options_days: [30, 60, 90],
		disclaimer:
			'Hasil simulasi bersifat estimasi awal. Penerimaan kendaraan dan nilai taksiran akhir ditentukan setelah pemeriksaan fisik serta verifikasi BPKB/STNK asli di cabang resmi GIN. Emas tidak diterima.',
		notes: 'Parameter referensi standar layanan kendaraan GIN.',
		is_published: true,
		updated_at: '2026-12-01T09:00:00+08:00'
	}
];

export const verifiedSeoMetadata: SeoMetadataRecord[] = [
	{
		id: 'seo-home',
		route_path: '/',
		title: 'Gadai Intira Nusantara | Solusi Gadai Elektronik & Kendaraan',
		description:
			'Gadai Intira Nusantara menyediakan layanan gadai elektronik dan kendaraan melalui jaringan 10 cabang resmi di Banjarmasin dan sekitarnya.',
		og_image_url: '/logointira.png',
		canonical_path: '/'
	},
	{
		id: 'seo-elektronik',
		route_path: '/produk/gadai-elektronik',
		title: 'Gadai Elektronik | Gadai Intira Nusantara',
		description:
			'Penuhi kebutuhan dana cepat dengan layanan gadai barang elektronik seperti Handphone, Laptop, Camera DSLR, dan TV di cabang resmi GIN.',
		og_image_url: '/gadgetgin.png',
		canonical_path: '/produk/gadai-elektronik'
	},
	{
		id: 'seo-kendaraan',
		route_path: '/produk/gadai-bpkb-kendaraan',
		title: 'Gadai Kendaraan | Gadai Intira Nusantara',
		description:
			'Layanan gadai kendaraan bermotor roda dua dan roda empat dengan proses transparan dan pemeriksaan fisik langsung di cabang resmi GIN.',
		og_image_url: '/mobildanmotor.png',
		canonical_path: '/produk/gadai-bpkb-kendaraan'
	},
	{
		id: 'seo-cabang',
		route_path: '/cabang',
		title: 'Lokasi Cabang Resmi | Gadai Intira Nusantara',
		description:
			'Temukan 10 jaringan cabang resmi Gadai Intira Nusantara (GIN) di Banjarmasin dan sekitarnya lengkap dengan kontak WhatsApp dan Google Maps.',
		og_image_url: '/logointira.png',
		canonical_path: '/cabang'
	},
	{
		id: 'seo-about',
		route_path: '/tentang-kami',
		title: 'Tentang Kami | Gadai Intira Nusantara',
		description:
			'Visi, misi, sejarah, dan struktur organisasi resmi PT Gadai Intira Nusantara (GIN) — perusahaan pergadaian swasta berizin dan diawasi OJK.',
		og_image_url: '/logointira.png',
		canonical_path: '/tentang-kami'
	},
	{
		id: 'seo-berita',
		route_path: '/berita',
		title: 'Berita & Informasi Resmi | Gadai Intira Nusantara',
		description:
			'Kumpulan berita terbaru, promo taksiran, kegiatan masyarakat, dan edukasi keuangan dari Gadai Intira Nusantara (GIN).',
		og_image_url: '/logointira.png',
		canonical_path: '/berita'
	},
	{
		id: 'seo-simulasi',
		route_path: '/simulasi',
		title: 'Simulasi Gadai Online | Gadai Intira Nusantara',
		description:
			'Hitung perkiraan nilai taksiran gadai barang elektronik dan kendaraan secara online lalu jadwalkan kunjungan di cabang resmi GIN terdekat.',
		og_image_url: '/logointira.png',
		canonical_path: '/simulasi'
	}
];
