import { error, redirect } from '@sveltejs/kit';
import type { SupabaseClient, User } from '@supabase/supabase-js';
import {
	mapStaticBranchesToRecords,
	verifiedArticles,
	verifiedCategories,
	verifiedCompanyProfile,
	verifiedCompanyValues,
	verifiedFaqs,
	verifiedManagement,
	verifiedMilestones,
	verifiedOrganizationUnits,
	verifiedServices,
	verifiedSiteSettings,
	verifiedTestimonials
} from '#lib/data/verified-defaults.js';
import { validateMediaFile } from '#lib/schemas/cms.js';
import type {
	AdminProfile,
	ArticleRecord,
	AuditLogRecord,
	BranchRecord,
	CategoryRecord,
	CompanyProfileRecord,
	CompanyValueRecord,
	FaqRecord,
	ManagementRecord,
	MediaRecord,
	MilestoneRecord,
	OrganizationUnitRecord,
	SeoMetadataRecord,
	ServiceRecord,
	SimulationConfigRecord,
	SiteSettingsRecord,
	TestimonialRecord
} from '#lib/types/cms.js';

export const MEDIA_BUCKET = 'gin-media';

export function isMissingRelationError(err: unknown): boolean {
	if (!err || typeof err !== 'object') return false;
	const candidate = err as { code?: string; message?: string; status?: number };
	const code = candidate.code ?? '';
	const message = (candidate.message ?? '').toLowerCase();
	return (
		code === '42P01' ||
		code === 'PGRST205' ||
		message.includes('does not exist') ||
		message.includes('schema cache') ||
		message.includes('fetch failed')
	);
}

export async function checkDatabaseReady(supabase: SupabaseClient | null): Promise<boolean> {
	if (!supabase) return false;
	const { error: probeError } = await supabase.from('branches').select('id').limit(1);
	return !probeError;
}

export async function getPublishedBranches(
	supabase: SupabaseClient | null
): Promise<BranchRecord[]> {
	if (!supabase) return mapStaticBranchesToRecords();

	const { data, error: dbError } = await supabase
		.from('branches')
		.select('*')
		.eq('is_published', true)
		.order('sort_order', { ascending: true })
		.order('name', { ascending: true });

	if (dbError || !data || data.length === 0) {
		return mapStaticBranchesToRecords();
	}

	return data as BranchRecord[];
}

export async function getLatestPublishedArticles(
	supabase: SupabaseClient | null,
	limit = 5
): Promise<ArticleRecord[]> {
	const safeLimit = Math.min(Math.max(limit, 1), 5);
	if (!supabase) return verifiedArticles.slice(0, safeLimit);

	const { data, error: dbError } = await supabase
		.from('articles')
		.select('*, category:categories(*)')
		.eq('status', 'published')
		.order('published_at', { ascending: false, nullsFirst: false })
		.order('created_at', { ascending: false })
		.limit(safeLimit);

	if (dbError || !data || data.length === 0) {
		return verifiedArticles.slice(0, safeLimit);
	}

	return data as ArticleRecord[];
}

export async function getCategories(supabase: SupabaseClient | null): Promise<CategoryRecord[]> {
	if (!supabase) return verifiedCategories;
	const { data, error: dbError } = await supabase
		.from('categories')
		.select('*')
		.order('name', { ascending: true });
	if (dbError || !data || data.length === 0) return verifiedCategories;
	return data as CategoryRecord[];
}

function filterVerifiedArticles(options: {
	categorySlug?: string;
	search?: string;
	page: number;
	pageSize: number;
}) {
	let list = [...verifiedArticles];
	if (options.categorySlug) {
		list = list.filter((a) => a.category?.slug === options.categorySlug);
	}
	const q = options.search?.trim().toLowerCase();
	if (q) {
		list = list.filter(
			(a) => a.title.toLowerCase().includes(q) || a.excerpt.toLowerCase().includes(q)
		);
	}
	const total = list.length;
	const from = (options.page - 1) * options.pageSize;
	const paged = list.slice(from, from + options.pageSize);
	return {
		articles: paged,
		total,
		page: options.page,
		pageSize: options.pageSize,
		totalPages: Math.max(1, Math.ceil(total / options.pageSize))
	};
}

export async function getPublishedArticles(
	supabase: SupabaseClient | null,
	options: { categorySlug?: string; search?: string; page?: number; pageSize?: number } = {}
): Promise<{
	articles: ArticleRecord[];
	total: number;
	page: number;
	pageSize: number;
	totalPages: number;
}> {
	const page = Math.max(1, options.page ?? 1);
	const pageSize = Math.min(Math.max(options.pageSize ?? 9, 1), 24);

	if (!supabase) {
		return filterVerifiedArticles({ ...options, page, pageSize });
	}

	// Check if any published articles exist in DB; if none, serve verified dummy articles
	const { count: anyPublishedCount, error: probeErr } = await supabase
		.from('articles')
		.select('id', { count: 'exact', head: true })
		.eq('status', 'published');

	if (probeErr || !anyPublishedCount) {
		return filterVerifiedArticles({ ...options, page, pageSize });
	}

	let categoryId: string | null = null;
	if (options.categorySlug) {
		const { data: cat } = await supabase
			.from('categories')
			.select('id')
			.eq('slug', options.categorySlug)
			.maybeSingle();
		if (!cat) {
			return { articles: [], total: 0, page, pageSize, totalPages: 1 };
		}
		categoryId = (cat as { id: string }).id;
	}

	let query = supabase
		.from('articles')
		.select('*, category:categories(*)', { count: 'exact' })
		.eq('status', 'published');

	if (categoryId) {
		query = query.eq('category_id', categoryId);
	}

	const searchTerm = options.search?.trim();
	if (searchTerm) {
		const escaped = searchTerm.replace(/[%_]/g, '');
		query = query.or(`title.ilike.%${escaped}%,excerpt.ilike.%${escaped}%`);
	}

	const from = (page - 1) * pageSize;
	const to = from + pageSize - 1;

	const {
		data,
		count,
		error: dbError
	} = await query
		.order('published_at', { ascending: false, nullsFirst: false })
		.order('created_at', { ascending: false })
		.range(from, to);

	if (dbError || !data) {
		return { articles: [], total: 0, page, pageSize, totalPages: 1 };
	}

	const total = count ?? data.length;
	return {
		articles: data as ArticleRecord[],
		total,
		page,
		pageSize,
		totalPages: Math.max(1, Math.ceil(total / pageSize))
	};
}

export async function getPublishedArticleBySlug(
	supabase: SupabaseClient | null,
	slug: string
): Promise<ArticleRecord | null> {
	if (!slug) return null;
	if (!supabase) {
		return verifiedArticles.find((a) => a.slug === slug) ?? null;
	}

	const { data, error: dbError } = await supabase
		.from('articles')
		.select('*, category:categories(*)')
		.eq('slug', slug)
		.eq('status', 'published')
		.maybeSingle();

	if (dbError || !data) {
		return verifiedArticles.find((a) => a.slug === slug) ?? null;
	}
	return data as ArticleRecord;
}

export async function getFeaturedHomeArticle(
	supabase: SupabaseClient | null
): Promise<ArticleRecord | null> {
	const fallbackFeatured =
		verifiedArticles.find((a) => a.status === 'published' && a.show_on_home) ?? null;

	if (!supabase) {
		return fallbackFeatured;
	}

	const { count: anyPublishedCount, error: probeErr } = await supabase
		.from('articles')
		.select('id', { count: 'exact', head: true })
		.eq('status', 'published');

	if (probeErr || !anyPublishedCount) {
		return fallbackFeatured;
	}

	const { data, error: dbError } = await supabase
		.from('articles')
		.select('*, category:categories(*)')
		.eq('status', 'published')
		.eq('show_on_home', true)
		.order('updated_at', { ascending: false })
		.limit(1)
		.maybeSingle();

	if (dbError) {
		return fallbackFeatured;
	}

	return (data as ArticleRecord | null) ?? null;
}

export async function getRelatedPublishedArticles(
	supabase: SupabaseClient | null,
	excludeArticleId: string,
	categoryId: string | null,
	limit = 3
): Promise<ArticleRecord[]> {
	if (!supabase) {
		return verifiedArticles.filter((a) => a.id !== excludeArticleId).slice(0, limit);
	}

	let query = supabase
		.from('articles')
		.select('*, category:categories(*)')
		.eq('status', 'published')
		.neq('id', excludeArticleId);

	if (categoryId) {
		query = query.eq('category_id', categoryId);
	}

	const { data, error: dbError } = await query
		.order('published_at', { ascending: false, nullsFirst: false })
		.limit(limit);

	if (dbError || !data) return [];
	return data as ArticleRecord[];
}

export function deduplicateOrgUnits(units: OrganizationUnitRecord[]): OrganizationUnitRecord[] {
	const seen = new Set<string>();
	const unique: OrganizationUnitRecord[] = [];
	for (const unit of units) {
		const key = unit.unit_name.trim().toLowerCase();
		if (!seen.has(key)) {
			seen.add(key);
			unique.push(unit);
		}
	}
	return unique;
}

export async function getCompanyAboutData(supabase: SupabaseClient | null): Promise<{
	profile: CompanyProfileRecord;
	milestones: MilestoneRecord[];
	values: CompanyValueRecord[];
	organizationUnits: OrganizationUnitRecord[];
	management: ManagementRecord[];
}> {
	if (!supabase) {
		return {
			profile: verifiedCompanyProfile,
			milestones: verifiedMilestones,
			values: verifiedCompanyValues,
			organizationUnits: verifiedOrganizationUnits,
			management: verifiedManagement
		};
	}

	const [profileRes, milestonesRes, valuesRes, orgRes, mgmtRes] = await Promise.all([
		supabase.from('company_profiles').select('*').limit(1).maybeSingle(),
		supabase
			.from('company_milestones')
			.select('*')
			.eq('is_published', true)
			.order('sort_order', { ascending: true }),
		supabase
			.from('company_values')
			.select('*')
			.eq('is_published', true)
			.order('sort_order', { ascending: true }),
		supabase
			.from('organization_units')
			.select('*')
			.eq('is_published', true)
			.order('sort_order', { ascending: true }),
		supabase
			.from('management')
			.select('*')
			.eq('is_published', true)
			.order('sort_order', { ascending: true })
	]);

	const profile =
		!profileRes.error && profileRes.data
			? {
					...(profileRes.data as CompanyProfileRecord),
					missions: Array.isArray((profileRes.data as CompanyProfileRecord).missions)
						? (profileRes.data as CompanyProfileRecord).missions
						: verifiedCompanyProfile.missions
				}
			: verifiedCompanyProfile;

	const milestones =
		!milestonesRes.error && milestonesRes.data && milestonesRes.data.length > 0
			? (milestonesRes.data as MilestoneRecord[])
			: verifiedMilestones;
	const values =
		!valuesRes.error && valuesRes.data && valuesRes.data.length > 0
			? (valuesRes.data as CompanyValueRecord[])
			: verifiedCompanyValues;
	const organizationUnits =
		!orgRes.error && orgRes.data && orgRes.data.length > 0
			? deduplicateOrgUnits(orgRes.data as OrganizationUnitRecord[])
			: verifiedOrganizationUnits;
	const management =
		!mgmtRes.error && mgmtRes.data && mgmtRes.data.length > 0
			? (mgmtRes.data as ManagementRecord[])
			: verifiedManagement;

	return { profile, milestones, values, organizationUnits, management };
}

export async function getPublishedServices(
	supabase: SupabaseClient | null
): Promise<ServiceRecord[]> {
	if (!supabase) return verifiedServices;

	const { data, error: dbError } = await supabase
		.from('services')
		.select('*')
		.eq('is_published', true)
		.order('sort_order', { ascending: true });

	if (dbError || !data || data.length === 0) {
		return verifiedServices;
	}

	return data as ServiceRecord[];
}

export async function getPublishedServiceBySlug(
	supabase: SupabaseClient | null,
	slug: string
): Promise<ServiceRecord | null> {
	const fallback = verifiedServices.find((s) => s.slug === slug) ?? null;
	if (!supabase) return fallback;

	const { data, error: dbError } = await supabase
		.from('services')
		.select('*')
		.eq('slug', slug)
		.eq('is_published', true)
		.maybeSingle();

	if (dbError || !data) return fallback;
	return data as ServiceRecord;
}

export async function getPublishedSimulationConfigs(
	supabase: SupabaseClient | null
): Promise<SimulationConfigRecord[]> {
	if (!supabase) return [];

	const { data, error: dbError } = await supabase
		.from('simulation_configs')
		.select('*')
		.eq('is_published', true)
		.order('category', { ascending: true });

	if (dbError || !data) return [];
	return (data as SimulationConfigRecord[]).map((row) => ({
		...row,
		min_estimated_value: Number(row.min_estimated_value),
		max_estimated_value: Number(row.max_estimated_value),
		ltv_percent: Number(row.ltv_percent),
		service_fee_percent: Number(row.service_fee_percent),
		tenor_options_days: Array.isArray(row.tenor_options_days)
			? row.tenor_options_days.map(Number).filter((n) => Number.isFinite(n) && n > 0)
			: []
	}));
}

export async function getSiteSettings(
	supabase: SupabaseClient | null
): Promise<SiteSettingsRecord> {
	if (!supabase) return verifiedSiteSettings;

	const { data, error: dbError } = await supabase
		.from('site_settings')
		.select('*')
		.limit(1)
		.maybeSingle();

	if (dbError || !data) return verifiedSiteSettings;
	return data as SiteSettingsRecord;
}

export async function getSeoMetadata(
	supabase: SupabaseClient | null,
	routePath: string
): Promise<SeoMetadataRecord | null> {
	if (!supabase) return null;

	const { data, error: dbError } = await supabase
		.from('seo_metadata')
		.select('*')
		.eq('route_path', routePath)
		.maybeSingle();

	if (dbError || !data) return null;
	return data as SeoMetadataRecord;
}

export async function getPublishedFaqs(supabase: SupabaseClient | null): Promise<FaqRecord[]> {
	if (!supabase) return verifiedFaqs;

	const { data, error: dbError } = await supabase
		.from('faqs')
		.select('*')
		.eq('is_published', true)
		.order('sort_order', { ascending: true })
		.order('created_at', { ascending: true });

	if (dbError || !data || data.length === 0) {
		return verifiedFaqs;
	}

	return data as FaqRecord[];
}

export async function getPublishedTestimonials(
	supabase: SupabaseClient | null
): Promise<TestimonialRecord[]> {
	if (!supabase) return verifiedTestimonials;

	const { data, error: dbError } = await supabase
		.from('testimonials')
		.select('*')
		.eq('is_published', true)
		.order('created_at', { ascending: false })
		.limit(30);

	if (dbError || !data || data.length === 0) {
		return verifiedTestimonials;
	}

	return data as TestimonialRecord[];
}

export async function requireAdmin(
	locals: App.Locals,
	currentPath = '/admin/dashboard'
): Promise<{
	supabase: SupabaseClient;
	user: User;
	profile: AdminProfile;
}> {
	if (!locals.supabase) {
		error(503, 'Konfigurasi Supabase belum tersedia di server.');
	}

	const { user } = await locals.safeGetSession();
	if (!user) {
		redirect(303, `/admin/login?next=${encodeURIComponent(currentPath)}`);
	}

	const profile = await locals.getAdminProfile();
	if (!profile) {
		error(403, 'Akses ditolak. Akun Anda tidak memiliki peran administrator.');
	}

	return {
		supabase: locals.supabase,
		user,
		profile
	};
}

export async function recordAuditLog(
	supabase: SupabaseClient,
	input: {
		actorId: string;
		actorEmail: string | null;
		action: string;
		entityType: string;
		entityId?: string | null;
		summary: string;
		metadata?: Record<string, unknown>;
	}
): Promise<void> {
	await supabase.from('audit_logs').insert({
		actor_id: input.actorId,
		actor_email: input.actorEmail,
		action: input.action,
		entity_type: input.entityType,
		entity_id: input.entityId ?? null,
		summary: input.summary,
		metadata: input.metadata ?? null
	});
}

export async function uploadMediaToStorage(
	supabase: SupabaseClient,
	file: File,
	folder: string,
	userId: string,
	altText?: string | null
): Promise<{
	ok: boolean;
	error?: string;
	media?: MediaRecord;
}> {
	const check = validateMediaFile(file);
	if (!check.ok) {
		return { ok: false, error: check.error };
	}

	const safeFolder = folder.replace(/[^a-z0-9_-]/gi, '').toLowerCase() || 'uploads';
	const originalBase = file.name.replace(/\.[^.]+$/, '');
	const ext = (file.name.split('.').pop() || 'jpg').toLowerCase().replace(/[^a-z0-9]/g, '');
	const cleanBase = originalBase
		.toLowerCase()
		.replace(/[^a-z0-9-]+/g, '-')
		.replace(/^-+|-+$/g, '')
		.slice(0, 48);
	const storagePath = `${safeFolder}/${Date.now()}-${cleanBase || 'media'}.${ext}`;

	const fileBuffer = new Uint8Array(await file.arrayBuffer());
	const { error: uploadError } = await supabase.storage
		.from(MEDIA_BUCKET)
		.upload(storagePath, fileBuffer, {
			contentType: file.type,
			upsert: false
		});

	if (uploadError) {
		return {
			ok: false,
			error: `Gagal mengunggah berkas ke Supabase Storage: ${uploadError.message}`
		};
	}

	const {
		data: { publicUrl }
	} = supabase.storage.from(MEDIA_BUCKET).getPublicUrl(storagePath);

	const { data: inserted, error: dbError } = await supabase
		.from('media')
		.insert({
			file_name: file.name,
			storage_path: storagePath,
			public_url: publicUrl,
			mime_type: file.type,
			size_bytes: file.size,
			alt_text: altText || null,
			folder: safeFolder,
			uploaded_by: userId
		})
		.select('*')
		.single();

	if (dbError) {
		return {
			ok: false,
			error: `Berkas terunggah, namun gagal mencatat metadata media: ${dbError.message}`
		};
	}

	return {
		ok: true,
		media: inserted as MediaRecord
	};
}

export async function getAdminDashboardStats(supabase: SupabaseClient): Promise<{
	dbReady: boolean;
	publishedBranches: number;
	totalBranches: number;
	publishedServices: number;
	totalServices: number;
	publishedArticles: number;
	draftArticles: number;
	mediaCount: number;
	publishedSimulations: number;
	pendingBookings: number;
	totalBookings: number;
	recentLogs: AuditLogRecord[];
}> {
	const dbReady = await checkDatabaseReady(supabase);
	if (!dbReady) {
		return {
			dbReady: false,
			publishedBranches: 0,
			totalBranches: 0,
			publishedServices: 0,
			totalServices: 0,
			publishedArticles: 0,
			draftArticles: 0,
			mediaCount: 0,
			publishedSimulations: 0,
			pendingBookings: 0,
			totalBookings: 0,
			recentLogs: []
		};
	}

	const [
		pubBranchRes,
		allBranchRes,
		pubSvcRes,
		allSvcRes,
		pubArtRes,
		draftArtRes,
		mediaRes,
		simRes,
		pendingBookingRes,
		allBookingRes,
		logsRes
	] = await Promise.all([
		supabase.from('branches').select('id', { count: 'exact', head: true }).eq('is_published', true),
		supabase.from('branches').select('id', { count: 'exact', head: true }),
		supabase.from('services').select('id', { count: 'exact', head: true }).eq('is_published', true),
		supabase.from('services').select('id', { count: 'exact', head: true }),
		supabase
			.from('articles')
			.select('id', { count: 'exact', head: true })
			.eq('status', 'published'),
		supabase.from('articles').select('id', { count: 'exact', head: true }).eq('status', 'draft'),
		supabase.from('media').select('id', { count: 'exact', head: true }),
		supabase
			.from('simulation_configs')
			.select('id', { count: 'exact', head: true })
			.eq('is_published', true),
		supabase
			.from('booking_submissions')
			.select('id', { count: 'exact', head: true })
			.eq('status', 'pending'),
		supabase.from('booking_submissions').select('id', { count: 'exact', head: true }),
		supabase.from('audit_logs').select('*').order('created_at', { ascending: false }).limit(10)
	]);

	return {
		dbReady: true,
		publishedBranches: pubBranchRes.count ?? 0,
		totalBranches: allBranchRes.count ?? 0,
		publishedServices: pubSvcRes.count ?? 0,
		totalServices: allSvcRes.count ?? 0,
		publishedArticles: pubArtRes.count ?? 0,
		draftArticles: draftArtRes.count ?? 0,
		mediaCount: mediaRes.count ?? 0,
		publishedSimulations: simRes.count ?? 0,
		pendingBookings: pendingBookingRes.error ? 0 : (pendingBookingRes.count ?? 0),
		totalBookings: allBookingRes.error ? 0 : (allBookingRes.count ?? 0),
		recentLogs: (logsRes.data ?? []) as AuditLogRecord[]
	};
}
