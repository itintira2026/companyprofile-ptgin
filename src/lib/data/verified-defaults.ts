import { branches as staticBranches } from '#lib/data/branches.js';
import type {
	BranchRecord,
	CompanyProfileRecord,
	CompanyValueRecord,
	FaqRecord,
	ManagementRecord,
	ServiceRecord,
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
	history: null,
	establishment_year: null,
	establishment_date: null,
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
		bio: null,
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
			'Sudah beberapa kali transaksi gadai BPKB motor di GIN. Amanah, jelas aturannya, dan perpanjangan tenor sangat fleksibel.',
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
