import { fail } from '@sveltejs/kit';
import type { Actions, PageServerLoad } from './$types';
import {
	MEDIA_BUCKET,
	recordAuditLog,
	requireAdmin,
	uploadMediaToStorage
} from '#lib/services/cms.server.js';
import type { MediaRecord } from '#lib/types/cms.js';

export const load: PageServerLoad = async ({ locals }) => {
	const { supabase } = await requireAdmin(locals, '/admin/media');

	const { data } = await supabase
		.from('media')
		.select('*')
		.order('created_at', { ascending: false });

	return {
		items: (data ?? []) as MediaRecord[]
	};
};

export const actions: Actions = {
	upload: async ({ request, locals }) => {
		const { supabase, user } = await requireAdmin(locals, '/admin/media');
		const formData = await request.formData();

		const file = formData.get('file');
		const folder = String(formData.get('folder') ?? 'uploads').trim();
		const altText = String(formData.get('alt_text') ?? '').trim();

		if (!(file instanceof File)) {
			return fail(400, { error: 'Pilih berkas gambar yang valid.' });
		}

		const result = await uploadMediaToStorage(supabase, file, folder, user.id, altText);
		if (!result.ok || !result.media) {
			return fail(400, { error: result.error || 'Gagal mengunggah gambar.' });
		}

		await recordAuditLog(supabase, {
			actorId: user.id,
			actorEmail: user.email ?? null,
			action: 'upload',
			entityType: 'media',
			entityId: result.media.id,
			summary: `Mengunggah media ${result.media.file_name}`
		});

		return { success: `Berkas "${result.media.file_name}" berhasil diunggah.` };
	},

	delete: async ({ request, locals }) => {
		const { supabase, user } = await requireAdmin(locals, '/admin/media');
		const formData = await request.formData();
		const id = String(formData.get('id') ?? '').trim();
		const storagePath = String(formData.get('storage_path') ?? '').trim();
		const fileName = String(formData.get('file_name') ?? 'berkas').trim();

		if (!id || !storagePath) {
			return fail(400, { error: 'Data berkas media tidak lengkap.' });
		}

		const { error: storageErr } = await supabase.storage.from(MEDIA_BUCKET).remove([storagePath]);
		if (storageErr) {
			return fail(500, { error: `Gagal menghapus dari Storage: ${storageErr.message}` });
		}

		const { error: dbErr } = await supabase.from('media').delete().eq('id', id);
		if (dbErr) {
			return fail(500, { error: `Gagal menghapus metadata: ${dbErr.message}` });
		}

		await recordAuditLog(supabase, {
			actorId: user.id,
			actorEmail: user.email ?? null,
			action: 'delete',
			entityType: 'media',
			entityId: id,
			summary: `Menghapus media ${fileName}`
		});

		return { success: `Media "${fileName}" berhasil dihapus.` };
	}
};
