import { z } from 'zod';

export const ALLOWED_IMAGE_MIME_TYPES = [
	'image/jpeg',
	'image/png',
	'image/webp',
	'image/avif'
] as const;

export const MAX_MEDIA_SIZE_BYTES = 5 * 1024 * 1024; // 5 MB

const optionalTrimmedString = (max = 500) =>
	z
		.string()
		.trim()
		.max(max)
		.optional()
		.transform((val) => (val && val.length > 0 ? val : null));

const optionalUrl = z
	.string()
	.trim()
	.optional()
	.transform((val) => (val && val.length > 0 ? val : null))
	.refine(
		(val) =>
			val === null ||
			val.startsWith('/') ||
			val.startsWith('https://') ||
			val.startsWith('http://'),
		{ message: 'URL harus diawali / atau https://' }
	);

export const loginSchema = z.object({
	email: z.string().trim().email('Masukkan alamat email yang valid.'),
	password: z.string().min(6, 'Kata sandi minimal 6 karakter.')
});

export const branchSchema = z.object({
	id: optionalTrimmedString(80),
	short_name: z.string().trim().min(2, 'Nama singkat minimal 2 karakter.').max(60),
	name: z.string().trim().min(3, 'Nama cabang minimal 3 karakter.').max(120),
	slug: z
		.string()
		.trim()
		.min(2, 'Slug cabang wajib diisi.')
		.max(80)
		.regex(/^[a-z0-9-]+$/, 'Slug hanya boleh berisi huruf kecil, angka, dan tanda hubung.'),
	address: optionalTrimmedString(300),
	city: z.string().trim().min(2, 'Kota wajib diisi.').max(80),
	latitude: z
		.union([z.string(), z.number(), z.null(), z.undefined()])
		.transform((v) => {
			if (v === null || v === undefined || String(v).trim() === '') return null;
			const num = Number(v);
			return Number.isFinite(num) ? num : NaN;
		})
		.refine((v) => v === null || (!Number.isNaN(v) && v >= -90 && v <= 90), {
			message: 'Latitude harus berada di antara -90 dan 90.'
		}),
	longitude: z
		.union([z.string(), z.number(), z.null(), z.undefined()])
		.transform((v) => {
			if (v === null || v === undefined || String(v).trim() === '') return null;
			const num = Number(v);
			return Number.isFinite(num) ? num : NaN;
		})
		.refine((v) => v === null || (!Number.isNaN(v) && v >= -180 && v <= 180), {
			message: 'Longitude harus berada di antara -180 dan 180.'
		}),
	maps_url: z.string().trim().url('Tautan Google Maps harus berupa URL yang valid.').max(500),
	phone: z.string().trim().min(6, 'Nomor telepon minimal 6 digit.').max(30),
	whatsapp: z
		.string()
		.trim()
		.min(8, 'Nomor WhatsApp minimal 8 digit.')
		.max(30)
		.regex(/^[0-9+\s-]+$/, 'Nomor WhatsApp hanya boleh berisi angka.'),
	operating_hours: optionalTrimmedString(150),
	image_url: z.string().trim().min(1, 'Gambar cabang wajib diisi.').max(500),
	is_published: z.boolean().default(true),
	sort_order: z.coerce.number().int().min(0).max(999).default(0)
});

export const companyProfileSchema = z.object({
	company_name: z.string().trim().min(3, 'Nama perusahaan wajib diisi.').max(150),
	short_name: z.string().trim().min(2).max(20),
	legal_entities: z.string().trim().min(3, 'Entitas hukum wajib diisi.').max(250),
	tagline: z.string().trim().min(3, 'Tagline wajib diisi.').max(200),
	short_description: z.string().trim().min(10, 'Deskripsi singkat minimal 10 karakter.').max(1000),
	history: optionalTrimmedString(4000),
	establishment_year: z
		.union([z.string(), z.number(), z.null(), z.undefined()])
		.transform((v) => {
			if (v === null || v === undefined || String(v).trim() === '') return null;
			const num = Number(v);
			return Number.isInteger(num) ? num : NaN;
		})
		.refine((v) => v === null || (!Number.isNaN(v) && v >= 1900 && v <= 2100), {
			message: 'Tahun berdiri tidak valid.'
		}),
	establishment_date: optionalTrimmedString(30),
	vision: z.string().trim().min(10, 'Visi perusahaan wajib diisi.').max(1000),
	missions: z.array(z.string().trim().min(3)).min(1, 'Minimal 1 misi harus diisi.'),
	about_image_url: optionalUrl,
	about_video_url: optionalUrl,
	org_chart_image_url: optionalUrl
});

export const milestoneSchema = z.object({
	id: optionalTrimmedString(80),
	year: z.string().trim().min(2, 'Tahun wajib diisi.').max(20),
	title: z.string().trim().min(3, 'Judul tonggak wajib diisi.').max(150),
	description: z.string().trim().min(5, 'Deskripsi wajib diisi.').max(1000),
	sort_order: z.coerce.number().int().min(0).max(999).default(0),
	is_published: z.boolean().default(true)
});

export const companyValueSchema = z.object({
	id: optionalTrimmedString(80),
	title: z.string().trim().min(2, 'Judul nilai wajib diisi.').max(150),
	description: z.string().trim().min(5, 'Deskripsi nilai wajib diisi.').max(600),
	is_primary: z.boolean().default(false),
	sort_order: z.coerce.number().int().min(0).max(999).default(0),
	is_published: z.boolean().default(true)
});

export const organizationUnitSchema = z.object({
	id: optionalTrimmedString(80),
	unit_name: z.string().trim().min(2, 'Nama unit wajib diisi.').max(150),
	parent_unit: optionalTrimmedString(150),
	description: optionalTrimmedString(500),
	sort_order: z.coerce.number().int().min(0).max(999).default(0),
	is_published: z.boolean().default(true)
});

export const managementSchema = z.object({
	id: optionalTrimmedString(80),
	name: z.string().trim().min(2, 'Nama wajib diisi.').max(120),
	role: z.string().trim().min(2, 'Jabatan wajib diisi.').max(120),
	bio: optionalTrimmedString(800),
	photo_url: optionalUrl,
	sort_order: z.coerce.number().int().min(0).max(999).default(0),
	is_published: z.boolean().default(true)
});

export const serviceSchema = z.object({
	id: optionalTrimmedString(80),
	slug: z
		.string()
		.trim()
		.min(2, 'Slug layanan wajib diisi.')
		.max(80)
		.regex(/^[a-z0-9-]+$/, 'Slug layanan hanya boleh huruf kecil, angka, dan tanda hubung.'),
	title: z.string().trim().min(3, 'Nama layanan minimal 3 karakter.').max(120),
	short_description: z.string().trim().min(10, 'Deskripsi singkat minimal 10 karakter.').max(400),
	full_description: z.string().trim().min(15, 'Deskripsi lengkap minimal 15 karakter.').max(3000),
	notes: optionalTrimmedString(300),
	image_url: optionalUrl,
	cta_label: z.string().trim().min(2, 'Label tombol CTA wajib diisi.').max(80),
	cta_href: z
		.string()
		.trim()
		.min(1, 'Tautan CTA wajib diisi.')
		.max(250)
		.refine(
			(val) => val.startsWith('/') || val.startsWith('https://') || val.startsWith('http://'),
			{ message: 'Tautan CTA harus diawali / atau https://' }
		),
	sort_order: z.coerce.number().int().min(0).max(999).default(0),
	is_published: z.boolean().default(true)
});

export const categorySchema = z.object({
	id: optionalTrimmedString(80),
	name: z.string().trim().min(2, 'Nama kategori wajib diisi.').max(80),
	slug: z
		.string()
		.trim()
		.min(2, 'Slug kategori wajib diisi.')
		.max(80)
		.regex(/^[a-z0-9-]+$/, 'Slug kategori hanya boleh huruf kecil, angka, dan tanda hubung.'),
	description: optionalTrimmedString(300)
});

export const articleSchema = z.object({
	id: optionalTrimmedString(80),
	title: z.string().trim().min(5, 'Judul artikel minimal 5 karakter.').max(200),
	slug: z
		.string()
		.trim()
		.min(3, 'Slug artikel minimal 3 karakter.')
		.max(160)
		.regex(/^[a-z0-9-]+$/, 'Slug hanya boleh huruf kecil, angka, dan tanda hubung.'),
	category_id: optionalTrimmedString(80),
	excerpt: z.string().trim().min(10, 'Ringkasan minimal 10 karakter.').max(500),
	content: z.string().trim().min(20, 'Isi artikel minimal 20 karakter.').max(50000),
	featured_image_url: optionalUrl,
	author_name: z.string().trim().min(2, 'Nama penulis wajib diisi.').max(120),
	status: z.enum(['draft', 'published']).default('draft'),
	show_on_home: z.boolean().default(false),
	published_at: optionalTrimmedString(40),
	seo_title: optionalTrimmedString(160),
	seo_description: optionalTrimmedString(320)
});

export const simulationConfigSchema = z
	.object({
		id: optionalTrimmedString(80),
		category: z.enum(['elektronik', 'kendaraan']),
		title: z.string().trim().min(3, 'Judul konfigurasi wajib diisi.').max(150),
		description: z.string().trim().min(5, 'Deskripsi wajib diisi.').max(600),
		min_estimated_value: z.coerce.number().min(0, 'Nilai minimum tidak boleh negatif.'),
		max_estimated_value: z.coerce.number().positive('Nilai maksimum harus lebih besar dari 0.'),
		ltv_percent: z.coerce
			.number()
			.positive('Persentase taksiran harus > 0.')
			.max(100, 'Persentase taksiran maksimal 100%.'),
		service_fee_percent: z.coerce
			.number()
			.min(0, 'Biaya layanan tidak boleh negatif.')
			.max(100, 'Biaya layanan maksimal 100%.'),
		tenor_options_days: z
			.array(z.coerce.number().int().positive())
			.min(1, 'Minimal 1 pilihan tenor (hari) wajib diisi.'),
		disclaimer: z.string().trim().min(10, 'Disclaimer wajib diisi.').max(1000),
		notes: optionalTrimmedString(600),
		is_published: z.boolean().default(false)
	})
	.refine((data) => data.max_estimated_value >= data.min_estimated_value, {
		message: 'Nilai maksimum harus lebih besar atau sama dengan nilai minimum.',
		path: ['max_estimated_value']
	});

export const simulationPublicInputSchema = z.object({
	category: z.enum(['elektronik', 'kendaraan']),
	itemName: z
		.string()
		.trim()
		.min(2, 'Sebutkan merek/tipe barang yang akan disimulasikan.')
		.max(140),
	estimatedValue: z.coerce
		.number({ message: 'Masukkan estimasi nilai pasar barang dalam angka.' })
		.positive('Estimasi nilai barang harus lebih dari 0.'),
	tenorDays: z.coerce.number().int().positive('Pilih jangka waktu (tenor).')
});

export const siteSettingsSchema = z.object({
	site_name: z.string().trim().min(3, 'Nama situs wajib diisi.').max(150),
	brand_short_name: z.string().trim().min(2).max(20),
	tagline: z.string().trim().min(3).max(200),
	service_region: z.string().trim().min(3).max(150),
	cs_phone: optionalTrimmedString(40),
	cs_whatsapp: optionalTrimmedString(40),
	cs_email: z
		.string()
		.trim()
		.optional()
		.transform((v) => (v && v.length > 0 ? v : null))
		.refine((v) => v === null || /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v), {
			message: 'Format email tidak valid.'
		}),
	head_office_address: optionalTrimmedString(300),
	gaspol_playstore_url: optionalUrl,
	gaspol_appstore_url: optionalUrl,
	instagram_url: optionalUrl,
	facebook_url: optionalUrl,
	youtube_url: optionalUrl,
	tiktok_url: optionalUrl
});

export const seoMetadataSchema = z.object({
	route_path: z
		.string()
		.trim()
		.min(1)
		.max(120)
		.refine((v) => v.startsWith('/'), { message: 'Route path harus diawali /' }),
	title: z.string().trim().min(3, 'SEO Title wajib diisi.').max(160),
	description: z.string().trim().min(10, 'SEO Description minimal 10 karakter.').max(320),
	og_image_url: optionalUrl,
	canonical_path: optionalTrimmedString(160)
});

export const faqSchema = z.object({
	id: optionalTrimmedString(80),
	question: z.string().trim().min(5, 'Pertanyaan minimal 5 karakter.').max(300),
	answer: z.string().trim().min(10, 'Jawaban minimal 10 karakter.').max(3000),
	sort_order: z.coerce.number().int().min(0).max(999).default(0),
	is_published: z.boolean().default(true)
});

export const testimonialPublicSchema = z.object({
	author_name: z.string().trim().min(2, 'Nama lengkap minimal 2 karakter.').max(100),
	role_or_branch: optionalTrimmedString(120),
	rating: z.coerce
		.number()
		.int()
		.min(1, 'Rating minimal 1.')
		.max(5, 'Rating maksimal 5.')
		.default(5),
	message: z.string().trim().min(10, 'Pesan testimoni minimal 10 karakter.').max(1000)
});

export function validateMediaFile(file: File | null | undefined): {
	ok: boolean;
	error?: string;
} {
	if (!file || file.size === 0) {
		return { ok: false, error: 'Pilih berkas gambar terlebih dahulu.' };
	}

	if (!ALLOWED_IMAGE_MIME_TYPES.includes(file.type as (typeof ALLOWED_IMAGE_MIME_TYPES)[number])) {
		return {
			ok: false,
			error: 'Format berkas tidak didukung. Gunakan JPG, PNG, WebP, atau AVIF.'
		};
	}

	if (file.size > MAX_MEDIA_SIZE_BYTES) {
		return { ok: false, error: 'Ukuran gambar maksimal 5 MB.' };
	}

	return { ok: true };
}

export function zodFieldErrors(error: z.ZodError): Record<string, string> {
	const result: Record<string, string> = {};
	for (const issue of error.issues) {
		const key = issue.path.join('.') || '_form';
		if (!result[key]) {
			result[key] = issue.message;
		}
	}
	return result;
}
