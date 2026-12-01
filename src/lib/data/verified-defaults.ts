import { branches as staticBranches } from '#lib/data/branches.js';
import type {
	BranchRecord,
	CompanyProfileRecord,
	CompanyValueRecord,
	ManagementRecord,
	ServiceRecord,
	SiteSettingsRecord
} from '#lib/types/cms.js';

export function mapStaticBranchesToRecords(): BranchRecord[] {
	return staticBranches.map((b, index) => ({
		id: `static-${index + 1}`,
		short_name: b.shortName,
		name: b.name,
		slug: b.shortName.toLowerCase().replace(/[^a-z0-9]+/g, '-'),
		address: null,
		city: 'Banjarmasin & Sekitarnya',
		latitude: null,
		longitude: null,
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
	legal_entities: 'PT Gadai Intira Nusantara dan PT Solusi Intira Sejahtera',
	tagline: 'Solusi Dana Cepat, Lebih Dekat dengan Anda.',
	short_description:
		'GIN adalah identitas dari PT Solusi Intira Sejahtera dan PT Gadai Intira Nusantara yang melayani kebutuhan gadai barang elektronik dan kendaraan melalui jaringan cabang di Banjarmasin dan sekitarnya. Setiap barang melalui pemeriksaan fisik, dan penerimaan serta penilaian akhir mengikuti kebijakan perusahaan.',
	history: null,
	establishment_year: null,
	establishment_date: null,
	vision:
		'Menjadi perusahaan gadai terpercaya dan terdepan di Indonesia yang memberikan solusi keuangan cepat, mudah, aman, dan berorientasi pada kesejahteraan masyarakat.',
	missions: [
		'Memberikan pelayanan terbaik. Menghadirkan layanan gadai yang cepat, mudah, transparan, dan profesional.',
		'Membangun kepercayaan. Menjaga keamanan barang serta memberikan pelayanan yang jujur dan bertanggung jawab.',
		'Memperluas jangkauan. Mengembangkan jaringan cabang agar layanan GIN semakin dekat dan mudah dijangkau masyarakat.',
		'Mengembangkan SDM. Meningkatkan kompetensi, integritas, dan kesejahteraan karyawan melalui pelatihan serta pengembangan karier.',
		'Tumbuh bersama masyarakat. Membangun perusahaan yang berkelanjutan dan memberikan manfaat bagi pelanggan, karyawan, serta lingkungan sekitar.'
	],
	about_image_url: '/foto-cabang/perdagangan.jpg',
	about_video_url: null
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
		name: 'Azhar Ali',
		role: 'Direktur Utama',
		bio: null,
		photo_url: 'https://gadaiintira.web.id/struktur-organisasi/direktur.png',
		sort_order: 1,
		is_published: true
	},
	{
		id: 'mgmt-2',
		name: 'Muhammad Fuady',
		role: 'General Manager',
		bio: null,
		photo_url: 'https://gadaiintira.web.id/struktur-organisasi/gm.png',
		sort_order: 2,
		is_published: true
	},
	{
		id: 'mgmt-3',
		name: 'Razib Iqbal Effendi',
		role: 'Kepala Divisi Marketing',
		bio: null,
		photo_url: 'https://gadaiintira.web.id/struktur-organisasi/marketing.png',
		sort_order: 3,
		is_published: true
	},
	{
		id: 'mgmt-4',
		name: 'Rinjani',
		role: 'HRGA',
		bio: null,
		photo_url: 'https://gadaiintira.web.id/struktur-organisasi/hrga.png',
		sort_order: 4,
		is_published: true
	},
	{
		id: 'mgmt-5',
		name: 'Laeela Jauhara',
		role: 'Satuan Pengawas Internal (SPI)',
		bio: null,
		photo_url: 'https://gadaiintira.web.id/struktur-organisasi/spi.png',
		sort_order: 5,
		is_published: true
	}
];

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
		image_url: null,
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
		image_url: null,
		cta_label: 'Pelajari Selengkapnya',
		cta_href: '/simulasi?kategori=kendaraan',
		sort_order: 2,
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
