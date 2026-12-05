import { fail } from '@sveltejs/kit';
import type { Actions, PageServerLoad } from './$types';
import { verifiedServices } from '#lib/data/verified-defaults.js';
import { serviceSchema, zodFieldErrors } from '#lib/schemas/cms.js';
import { recordAuditLog, requireAdmin, uploadMediaToStorage } from '#lib/services/cms.server.js';
import type { ServiceRecord } from '#lib/types/cms.js';
import { slugify } from '#lib/utils/format.js';

export const load: PageServerLoad = async ({ locals }) => {
	const { supabase } = await requireAdmin(locals, '/admin/layanan');

	const { data, error: dbError } = await supabase
		.from('services')
		.select('*')
		.order('sort_order', { ascending: true })
		.order('title', { ascending: true });

	return {
		services: (data ?? []) as ServiceRecord[],
		dbError: dbError ? dbError.message : null
	};
};

export const actions: Actions = {
	save: async ({ request, locals }) => {
		const { supabase, user } = await requireAdmin(locals, '/admin/layanan');
		const formData = await request.formData();

		let imageUrl = String(formData.get('image_url') ?? '').trim();
		const imageFile = formData.get('image_file');
		if (imageFile instanceof File && imageFile.size > 0) {
			const uploaded = await uploadMediaToStorage(supabase, imageFile, 'services', user.id);
			if (!uploaded.ok || !uploaded.media) {
				return fail(400, {
					error: uploaded.error || 'Gagal mengunggah gambar layanan.',
					fieldErrors: {} as Record<string, string>
				});
			}
			imageUrl = uploaded.media.public_url;
		}

		const rawTitle = String(formData.get('title') ?? '').trim();
		const rawSlug = String(formData.get('slug') ?? '').trim() || slugify(rawTitle);

		const parsed = serviceSchema.safeParse({
			id: String(formData.get('id') ?? ''),
			slug: rawSlug,
			title: rawTitle,
			short_description: String(formData.get('short_description') ?? ''),
			full_description: String(formData.get('full_description') ?? ''),
			notes: String(formData.get('notes') ?? ''),
			image_url: imageUrl,
			cta_label: String(formData.get('cta_label') ?? 'Pelajari Selengkapnya'),
			cta_href: String(formData.get('cta_href') ?? '/simulasi'),
			sort_order: formData.get('sort_order') || 0,
			is_published: formData.get('is_published') === 'on'
		});

		if (!parsed.success) {
			return fail(400, {
				error: 'Data layanan belum valid. Periksa kembali kolom yang diisi.',
				fieldErrors: zodFieldErrors(parsed.error)
			});
		}

		const { id, ...payload } = parsed.data;
		if (id) {
			const { error: updateErr } = await supabase.from('services').update(payload).eq('id', id);
			if (updateErr) {
				return fail(500, {
					error: `Gagal memperbarui layanan: ${updateErr.message}`,
					fieldErrors: {} as Record<string, string>
				});
			}

			await recordAuditLog(supabase, {
				actorId: user.id,
				actorEmail: user.email ?? null,
				action: 'update',
				entityType: 'services',
				entityId: id,
				summary: `Memperbarui layanan "${payload.title}"`
			});

			return { success: `Layanan "${payload.title}" berhasil diperbarui.` };
		}

		const { data: inserted, error: insertErr } = await supabase
			.from('services')
			.insert(payload)
			.select('id')
			.single();

		if (insertErr) {
			return fail(500, {
				error: `Gagal menambahkan layanan: ${insertErr.message}`,
				fieldErrors: {} as Record<string, string>
			});
		}

		await recordAuditLog(supabase, {
			actorId: user.id,
			actorEmail: user.email ?? null,
			action: 'create',
			entityType: 'services',
			entityId: (inserted as { id: string }).id,
			summary: `Menambahkan layanan baru "${payload.title}"`
		});

		return { success: `Layanan "${payload.title}" berhasil ditambahkan.` };
	},

	delete: async ({ request, locals }) => {
		const { supabase, user } = await requireAdmin(locals, '/admin/layanan');
		const formData = await request.formData();
		const id = String(formData.get('id') ?? '').trim();
		const title = String(formData.get('title') ?? 'Layanan').trim();

		if (!id) {
			return fail(400, { error: 'ID layanan tidak ditemukan.' });
		}

		const { error: delErr } = await supabase.from('services').delete().eq('id', id);
		if (delErr) {
			return fail(500, { error: `Gagal menghapus layanan: ${delErr.message}` });
		}

		await recordAuditLog(supabase, {
			actorId: user.id,
			actorEmail: user.email ?? null,
			action: 'delete',
			entityType: 'services',
			entityId: id,
			summary: `Menghapus layanan "${title}"`
		});

		return { success: `Layanan "${title}" berhasil dihapus.` };
	},

	seedVerifiedServices: async ({ locals }) => {
		const { supabase, user } = await requireAdmin(locals, '/admin/layanan');

		const payloads = verifiedServices.map((svc) => ({
			slug: svc.slug,
			title: svc.title,
			short_description: svc.short_description,
			full_description: svc.full_description,
			notes: svc.notes,
			image_url: svc.image_url,
			cta_label: svc.cta_label,
			cta_href: svc.cta_href,
			sort_order: svc.sort_order,
			is_published: svc.is_published
		}));

		const { error: upsertErr } = await supabase
			.from('services')
			.upsert(payloads, { onConflict: 'slug' });

		if (upsertErr) {
			return fail(500, { error: `Gagal menyinkronkan layanan resmi: ${upsertErr.message}` });
		}

		await recordAuditLog(supabase, {
			actorId: user.id,
			actorEmail: user.email ?? null,
			action: 'upsert',
			entityType: 'services',
			summary: 'Menyinkronkan 2 layanan resmi GIN (Gadai Elektronik & Gadai Kendaraan)'
		});

		return { success: 'Data layanan resmi GIN beserta gambar lokal berhasil disinkronkan.' };
	}
};
