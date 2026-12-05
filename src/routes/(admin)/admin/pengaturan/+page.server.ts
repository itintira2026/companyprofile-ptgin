import { fail } from '@sveltejs/kit';
import { z } from 'zod';
import type { Actions, PageServerLoad } from './$types';
import { verifiedSeoMetadata, verifiedSiteSettings } from '#lib/data/verified-defaults.js';
import { seoMetadataSchema, siteSettingsSchema, zodFieldErrors } from '#lib/schemas/cms.js';
import { recordAuditLog, requireAdmin } from '#lib/services/cms.server.js';
import type { SeoMetadataRecord, SiteSettingsRecord } from '#lib/types/cms.js';

const generalSettingsSchema = siteSettingsSchema.pick({
	site_name: true,
	brand_short_name: true,
	tagline: true,
	service_region: true,
	cs_phone: true,
	head_office_address: true,
	gaspol_playstore_url: true,
	gaspol_appstore_url: true
});

const footerSocialsSchema = siteSettingsSchema.pick({
	cs_whatsapp: true,
	instagram_url: true,
	cs_email: true,
	facebook_url: true
});

const socialFieldEnum = z.enum(['cs_whatsapp', 'instagram_url', 'cs_email', 'facebook_url']);

const socialLabels: Record<z.infer<typeof socialFieldEnum>, string> = {
	cs_whatsapp: 'WhatsApp',
	instagram_url: 'Instagram',
	cs_email: 'Email',
	facebook_url: 'Facebook'
};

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

		const parsed = generalSettingsSchema.safeParse({
			site_name: String(formData.get('site_name') ?? ''),
			brand_short_name: String(formData.get('brand_short_name') ?? 'GIN'),
			tagline: String(formData.get('tagline') ?? ''),
			service_region: String(formData.get('service_region') ?? ''),
			cs_phone: String(formData.get('cs_phone') ?? ''),
			head_office_address: String(formData.get('head_office_address') ?? ''),
			gaspol_playstore_url: String(formData.get('gaspol_playstore_url') ?? ''),
			gaspol_appstore_url: String(formData.get('gaspol_appstore_url') ?? '')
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
			summary: 'Memperbarui pengaturan informasi situs dan aplikasi GASPOL'
		});

		return { success: 'Pengaturan situs berhasil disimpan.' };
	},

	saveSocials: async ({ request, locals }) => {
		const { supabase, user } = await requireAdmin(locals, '/admin/pengaturan');
		const formData = await request.formData();

		const parsed = footerSocialsSchema.safeParse({
			cs_whatsapp: String(formData.get('cs_whatsapp') ?? ''),
			instagram_url: String(formData.get('instagram_url') ?? ''),
			cs_email: String(formData.get('cs_email') ?? ''),
			facebook_url: String(formData.get('facebook_url') ?? '')
		});

		if (!parsed.success) {
			return fail(400, {
				error:
					'Format tautan media sosial belum valid. Pastikan URL diawali https:// dan format email benar.',
				fieldErrors: zodFieldErrors(parsed.error)
			});
		}

		const id = String(formData.get('id') ?? '').trim();
		const res =
			id && id !== 'default-settings'
				? await supabase.from('site_settings').update(parsed.data).eq('id', id)
				: await supabase.from('site_settings').insert({
						site_name: verifiedSiteSettings.site_name,
						brand_short_name: verifiedSiteSettings.brand_short_name,
						tagline: verifiedSiteSettings.tagline,
						service_region: verifiedSiteSettings.service_region,
						...parsed.data
					});

		if (res.error) {
			return fail(500, { error: `Gagal menyimpan media sosial: ${res.error.message}` });
		}

		await recordAuditLog(supabase, {
			actorId: user.id,
			actorEmail: user.email ?? null,
			action: 'update',
			entityType: 'site_settings',
			summary: 'Memperbarui tautan social icon footer (WhatsApp, Instagram, Email, Facebook)'
		});

		return { success: 'Tautan social icon footer berhasil disimpan.' };
	},

	deleteSocial: async ({ request, locals }) => {
		const { supabase, user } = await requireAdmin(locals, '/admin/pengaturan');
		const formData = await request.formData();

		const id = String(formData.get('id') ?? '').trim();
		const parsedField = socialFieldEnum.safeParse(String(formData.get('field') ?? ''));
		if (!parsedField.success || !id || id === 'default-settings') {
			return fail(400, { error: 'Data social icon yang akan dihapus tidak ditemukan.' });
		}

		const field = parsedField.data;
		const { error: dbErr } = await supabase
			.from('site_settings')
			.update({ [field]: null })
			.eq('id', id);

		if (dbErr) {
			return fail(500, { error: `Gagal menghapus ${socialLabels[field]}: ${dbErr.message}` });
		}

		await recordAuditLog(supabase, {
			actorId: user.id,
			actorEmail: user.email ?? null,
			action: 'delete',
			entityType: 'site_settings',
			summary: `Menghapus tautan social icon footer: ${socialLabels[field]}`
		});

		return { success: `Tautan ${socialLabels[field]} berhasil dihapus dari footer.` };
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
	},

	deleteSeo: async ({ request, locals }) => {
		const { supabase, user } = await requireAdmin(locals, '/admin/pengaturan');
		const formData = await request.formData();
		const id = String(formData.get('id') ?? '').trim();
		const routePath = String(formData.get('route_path') ?? '').trim();
		if (!id) return fail(400, { error: 'ID metadata SEO tidak ditemukan.' });

		const { error: delErr } = await supabase.from('seo_metadata').delete().eq('id', id);
		if (delErr) return fail(500, { error: `Gagal menghapus SEO: ${delErr.message}` });

		await recordAuditLog(supabase, {
			actorId: user.id,
			actorEmail: user.email ?? null,
			action: 'delete',
			entityType: 'seo_metadata',
			entityId: id,
			summary: `Menghapus override SEO untuk rute ${routePath || id}`
		});

		return { success: `Override SEO untuk "${routePath}" berhasil dihapus.` };
	},

	seedDefaultSeo: async ({ locals }) => {
		const { supabase, user } = await requireAdmin(locals, '/admin/pengaturan');

		const payloads = verifiedSeoMetadata.map((item) => ({
			route_path: item.route_path,
			title: item.title,
			description: item.description,
			og_image_url: item.og_image_url,
			canonical_path: item.canonical_path
		}));

		const { error: upsertErr } = await supabase
			.from('seo_metadata')
			.upsert(payloads, { onConflict: 'route_path' });

		if (upsertErr) {
			return fail(500, { error: `Gagal memuat SEO standar: ${upsertErr.message}` });
		}

		await recordAuditLog(supabase, {
			actorId: user.id,
			actorEmail: user.email ?? null,
			action: 'upsert',
			entityType: 'seo_metadata',
			summary: 'Memuat metadata SEO standar untuk 7 halaman publik'
		});

		return { success: 'Metadata SEO standar untuk 7 halaman publik berhasil dimuat.' };
	}
};
