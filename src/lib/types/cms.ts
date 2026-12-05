export type UserRole = 'admin' | 'editor' | 'viewer';

export interface AdminProfile {
	id: string;
	email: string;
	full_name: string | null;
	role: UserRole;
	created_at: string;
	updated_at: string;
}

export interface BranchRecord {
	id: string;
	short_name: string;
	name: string;
	slug: string;
	address: string | null;
	city: string;
	latitude: number | null;
	longitude: number | null;
	maps_url: string;
	phone: string;
	whatsapp: string;
	operating_hours: string | null;
	image_url: string;
	is_published: boolean;
	sort_order: number;
	created_at?: string;
	updated_at?: string;
}

export interface CompanyProfileRecord {
	id: string;
	company_name: string;
	short_name: string;
	legal_entities: string;
	tagline: string;
	short_description: string;
	history: string | null;
	establishment_year: number | null;
	establishment_date: string | null;
	vision: string;
	missions: string[];
	about_image_url: string | null;
	about_video_url: string | null;
	org_chart_image_url?: string | null;
	updated_at?: string;
}

export interface MilestoneRecord {
	id: string;
	year: string;
	title: string;
	description: string;
	sort_order: number;
	is_published: boolean;
}

export interface CompanyValueRecord {
	id: string;
	title: string;
	description: string;
	is_primary: boolean;
	sort_order: number;
	is_published: boolean;
}

export interface OrganizationUnitRecord {
	id: string;
	unit_name: string;
	parent_unit: string | null;
	description: string | null;
	sort_order: number;
	is_published: boolean;
}

export interface ManagementRecord {
	id: string;
	name: string;
	role: string;
	bio: string | null;
	photo_url: string | null;
	sort_order: number;
	is_published: boolean;
}

export interface ServiceRecord {
	id: string;
	slug: string;
	title: string;
	short_description: string;
	full_description: string;
	notes: string | null;
	image_url: string | null;
	cta_label: string;
	cta_href: string;
	sort_order: number;
	is_published: boolean;
}

export interface CategoryRecord {
	id: string;
	name: string;
	slug: string;
	description: string | null;
	created_at?: string;
}

export interface ArticleRecord {
	id: string;
	title: string;
	slug: string;
	category_id: string | null;
	category?: CategoryRecord | null;
	excerpt: string;
	content: string;
	featured_image_url: string | null;
	author_name: string;
	status: 'draft' | 'published';
	show_on_home?: boolean;
	published_at: string | null;
	seo_title: string | null;
	seo_description: string | null;
	created_at: string;
	updated_at: string;
}

export interface SimulationConfigRecord {
	id: string;
	category: 'elektronik' | 'kendaraan';
	title: string;
	description: string;
	min_estimated_value: number;
	max_estimated_value: number;
	ltv_percent: number;
	service_fee_percent: number;
	tenor_options_days: number[];
	disclaimer: string;
	notes: string | null;
	is_published: boolean;
	updated_at: string;
}

export interface MediaRecord {
	id: string;
	file_name: string;
	storage_path: string;
	public_url: string;
	mime_type: string;
	size_bytes: number;
	alt_text: string | null;
	folder: string;
	uploaded_by: string | null;
	created_at: string;
}

export interface SiteSettingsRecord {
	id: string;
	site_name: string;
	brand_short_name: string;
	tagline: string;
	service_region: string;
	cs_phone: string | null;
	cs_whatsapp: string | null;
	cs_email: string | null;
	head_office_address: string | null;
	gaspol_playstore_url: string | null;
	gaspol_appstore_url: string | null;
	instagram_url: string | null;
	facebook_url: string | null;
	youtube_url: string | null;
	tiktok_url: string | null;
	updated_at?: string;
}

export interface SeoMetadataRecord {
	id: string;
	route_path: string;
	title: string;
	description: string;
	og_image_url: string | null;
	canonical_path: string | null;
	updated_at?: string;
}

export interface AuditLogRecord {
	id: string;
	actor_id: string | null;
	actor_email: string | null;
	action: string;
	entity_type: string;
	entity_id: string | null;
	summary: string;
	metadata: Record<string, unknown> | null;
	created_at: string;
}

export interface FaqRecord {
	id: string;
	question: string;
	answer: string;
	sort_order: number;
	is_published: boolean;
	created_at?: string;
	updated_at?: string;
}

export interface TestimonialRecord {
	id: string;
	author_name: string;
	role_or_branch: string | null;
	rating: number;
	message: string;
	is_published: boolean;
	created_at?: string;
	updated_at?: string;
}

export type BookingStatus = 'pending' | 'confirmed' | 'completed' | 'cancelled';

export interface BookingSubmissionRecord {
	id: string;
	request_code: string;
	customer_name: string;
	customer_phone: string;
	customer_email: string | null;
	collateral_category_id: number | null;
	loan_product_id: number | null;
	collateral_name: string;
	collateral_description: string | null;
	estimated_value: number;
	requested_loan_amount: number;
	preferred_branch_id: number | null;
	branch_name: string | null;
	branch_address: string | null;
	branch_phone: string | null;
	visit_date: string | null;
	visit_time_slot: string | null;
	customer_notes: string | null;
	photo_urls: string[];
	status: BookingStatus;
	admin_notes: string | null;
	created_at: string;
	updated_at?: string;
}
