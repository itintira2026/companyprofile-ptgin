import { fail } from '@sveltejs/kit';
import type { Actions, PageServerLoad } from './$types';
import { branchSchema, zodFieldErrors } from '#lib/schemas/cms.js';
import { recordAuditLog, requireAdmin, uploadMediaToStorage } from '#lib/services/cms.server.js';
import type { BranchRecord } from '#lib/types/cms.js';
import { normalizeWhatsApp, slugify } from '#lib/utils/format.js';

export const load: PageServerLoad = async ({ locals }) => {
	const { supabase } = await requireAdmin(locals, '/admin/cabang');

	const { data } = await supabase
		.from('branches')
		.select('*')
		.order('sort_order', { ascending: true })
		.order('name', { ascending: true });

	return {
		branches: (data ?? []) as BranchRecord[]
	};
};

export const actions: Actions = {
	save: async ({ request, locals }) => {
		const { supabase, user } = await requireAdmin(locals, '/admin/cabang');
		const formData = await request.formData();

		let imageUrl = String(formData.get('image_url') ?? '').trim();
		const imageFile = formData.get('image_file');
		if (imageFile instanceof File && imageFile.size > 0) {
			const uploaded = await uploadMediaToStorage(supabase, imageFile, 'branches', user.id);
			if (!uploaded.ok || !uploaded.media) {
				return fail(400, {
					error: uploaded.error || 'Gagal mengunggah foto cabang.',
					fieldErrors: {} as Record<string, string>
				});
			}
			imageUrl = uploaded.media.public_url;
		}

		const rawName = String(formData.get('name') ?? '').trim();
		const rawShortName = String(formData.get('short_name') ?? '').trim();
		const rawSlug = String(formData.get('slug') ?? '').trim() || slugify(rawShortName || rawName);
		const rawPhone = String(formData.get('phone') ?? '').trim();
		const rawWhatsapp =
			String(formData.get('whatsapp') ?? '').trim() || normalizeWhatsApp(rawPhone);

		const parsed = branchSchema.safeParse({
			id: String(formData.get('id') ?? ''),
			short_name: rawShortName,
			name: rawName,
			slug: rawSlug,
			address: String(formData.get('address') ?? ''),
			city: String(formData.get('city') ?? 'Banjarmasin & Sekitarnya'),
			latitude: formData.get('latitude'),
			longitude: formData.get('longitude'),
			maps_url: String(formData.get('maps_url') ?? ''),
			phone: rawPhone,
			whatsapp: rawWhatsapp,
			operating_hours: String(formData.get('operating_hours') ?? ''),
			image_url: imageUrl,
			is_published: formData.get('is_published') === 'on',
			sort_order: formData.get('sort_order') || 0
		});

		if (!parsed.success) {
			return fail(400, {
				error: 'Data cabang belum valid. Periksa kolom yang ditandai.',
				fieldErrors: zodFieldErrors(parsed.error)
			});
		}

		const { id, ...payload } = parsed.data;
		if (id) {
			const { error: updateError } = await supabase.from('branches').update(payload).eq('id', id);
			if (updateError) {
				return fail(500, {
					error: `Gagal memperbarui cabang: ${updateError.message}`,
					fieldErrors: {} as Record<string, string>
				});
			}

			await recordAuditLog(supabase, {
				actorId: user.id,
				actorEmail: user.email ?? null,
				action: 'update',
				entityType: 'branches',
				entityId: id,
				summary: `Memperbarui cabang ${payload.name}`
			});

			return { success: `Cabang "${payload.name}" berhasil diperbarui.` };
		}

		const { data: inserted, error: insertError } = await supabase
			.from('branches')
			.insert(payload)
			.select('id')
			.single();

		if (insertError) {
			return fail(500, {
				error: `Gagal menambahkan cabang: ${insertError.message}`,
				fieldErrors: {} as Record<string, string>
			});
		}

		await recordAuditLog(supabase, {
			actorId: user.id,
			actorEmail: user.email ?? null,
			action: 'create',
			entityType: 'branches',
			entityId: (inserted as { id: string }).id,
			summary: `Menambahkan cabang baru ${payload.name}`
		});

		return { success: `Cabang "${payload.name}" berhasil ditambahkan.` };
	},

	delete: async ({ request, locals }) => {
		const { supabase, user } = await requireAdmin(locals, '/admin/cabang');
		const formData = await request.formData();
		const id = String(formData.get('id') ?? '').trim();
		const name = String(formData.get('name') ?? 'Cabang').trim();

		if (!id) {
			return fail(400, { error: 'ID cabang tidak ditemukan.' });
		}

		const { error: deleteError } = await supabase.from('branches').delete().eq('id', id);
		if (deleteError) {
			return fail(500, { error: `Gagal menghapus cabang: ${deleteError.message}` });
		}

		await recordAuditLog(supabase, {
			actorId: user.id,
			actorEmail: user.email ?? null,
			action: 'delete',
			entityType: 'branches',
			entityId: id,
			summary: `Menghapus cabang ${name}`
		});

		return { success: `Cabang "${name}" berhasil dihapus.` };
	}
};
