import { fail } from '@sveltejs/kit';
import type { Actions, PageServerLoad } from './$types';
import { verifiedSiteSettings } from '#lib/data/verified-defaults.js';
import { seoMetadataSchema, siteSettingsSchema, zodFieldErrors } from '#lib/schemas/cms.js';
import { recordAuditLog, requireAdmin } from '#lib/services/cms.server.js';
import type { SeoMetadataRecord, SiteSettingsRecord } from '#lib/types/cms.js';

export const load: PageServerLoad = async ({ locals }) => {
	const { supabase } = await requireAdmin(locals, '/admin/pengaturan');

	const [settingsRes, seoRes] = await Promise.all([
		supabase.from('site_settings').select('*').limit(1).maybeSingle(),
		supabase.from('seo_metadata').select('*').order('route_path', { ascending: true })
	]);

	return {
		settings: (settingsRes.data as SiteSettingsRecord | null) ?? verifiedSiteSettings,
		seoRows: (seoRes.data ?? []) as SeoMetadataRecord[]
	};
};

export const actions: Actions = {
	saveSettings: async ({ request, locals }) => {
		const { supabase, user } = await requireAdmin(locals, '/admin/pengaturan');
		const formData = await request.formData();

		const parsed = siteSettingsSchema.safeParse({
			site_name: String(formData.get('site_name') ?? ''),
			brand_short_name: String(formData.get('brand_short_name') ?? 'GIN'),
			tagline: String(formData.get('tagline') ?? ''),
			service_region: String(formData.get('service_region') ?? ''),
			cs_phone: String(formData.get('cs_phone') ?? ''),
			cs_whatsapp: String(formData.get('cs_whatsapp') ?? ''),
			cs_email: String(formData.get('cs_email') ?? ''),
			head_office_address: String(formData.get('head_office_address') ?? ''),
			gaspol_playstore_url: String(formData.get('gaspol_playstore_url') ?? ''),
			gaspol_appstore_url: String(formData.get('gaspol_appstore_url') ?? ''),
			instagram_url: String(formData.get('instagram_url') ?? ''),
			facebook_url: String(formData.get('facebook_url') ?? ''),
			youtube_url: String(formData.get('youtube_url') ?? ''),
			tiktok_url: String(formData.get('tiktok_url') ?? '')
		});

		if (!parsed.success) {
			return fail(400, {
				error: 'Data pengaturan situs belum valid.',
				fieldErrors: zodFieldErrors(parsed.error)
			});
		}

		const id = String(formData.get('id') ?? '').trim();
		const res =
			id && id !== 'default-settings'
				? await supabase.from('site_settings').update(parsed.data).eq('id', id)
				: await supabase.from('site_settings').insert(parsed.data);

		if (res.error) {
			return fail(500, { error: `Gagal menyimpan pengaturan: ${res.error.message}` });
		}

		await recordAuditLog(supabase, {
			actorId: user.id,
			actorEmail: user.email ?? null,
			action: 'update',
			entityType: 'site_settings',
			summary: 'Memperbarui pengaturan kontak, aplikasi GASPOL, dan media sosial situs'
		});

		return { success: 'Pengaturan situs berhasil disimpan.' };
	},

	saveSeo: async ({ request, locals }) => {
		const { supabase, user } = await requireAdmin(locals, '/admin/pengaturan');
		const formData = await request.formData();

		const parsed = seoMetadataSchema.safeParse({
			route_path: String(formData.get('route_path') ?? ''),
			title: String(formData.get('title') ?? ''),
			description: String(formData.get('description') ?? ''),
			og_image_url: String(formData.get('og_image_url') ?? ''),
			canonical_path: String(formData.get('canonical_path') ?? '')
		});

		if (!parsed.success) {
			return fail(400, {
				error: 'Metadata SEO belum valid.',
				fieldErrors: zodFieldErrors(parsed.error)
			});
		}

		const { error: upsertErr } = await supabase
			.from('seo_metadata')
			.upsert(parsed.data, { onConflict: 'route_path' });

		if (upsertErr) {
			return fail(500, { error: `Gagal menyimpan metadata SEO: ${upsertErr.message}` });
		}

		await recordAuditLog(supabase, {
			actorId: user.id,
			actorEmail: user.email ?? null,
			action: 'upsert',
			entityType: 'seo_metadata',
			summary: `Memperbarui SEO untuk rute ${parsed.data.route_path}`
		});

		return { success: `Metadata SEO untuk "${parsed.data.route_path}" berhasil disimpan.` };
	}
};
