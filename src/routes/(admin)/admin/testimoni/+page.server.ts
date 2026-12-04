import { fail } from '@sveltejs/kit';
import type { Actions, PageServerLoad } from './$types';
import { recordAuditLog, requireAdmin } from '#lib/services/cms.server.js';
import type { TestimonialRecord } from '#lib/types/cms.js';

export const load: PageServerLoad = async ({ locals }) => {
	const { supabase } = await requireAdmin(locals, '/admin/testimoni');

	const { data } = await supabase
		.from('testimonials')
		.select('*')
		.order('is_published', { ascending: true })
		.order('created_at', { ascending: false });

	return {
		testimonials: (data ?? []) as TestimonialRecord[]
	};
};

export const actions: Actions = {
	setPublished: async ({ request, locals }) => {
		const { supabase, user } = await requireAdmin(locals, '/admin/testimoni');
		const formData = await request.formData();
		const id = String(formData.get('id') ?? '').trim();
		const publish = String(formData.get('is_published') ?? '') === 'true';

		if (!id) {
			return fail(400, { error: 'ID testimoni tidak ditemukan.' });
		}

		const { error: updateError } = await supabase
			.from('testimonials')
			.update({ is_published: publish })
			.eq('id', id);

		if (updateError) {
			return fail(500, {
				error: `Gagal memperbarui status testimoni: ${updateError.message}`
			});
		}

		await recordAuditLog(supabase, {
			actorId: user.id,
			actorEmail: user.email ?? null,
			action: publish ? 'approve' : 'unpublish',
			entityType: 'testimonials',
			entityId: id,
			summary: publish
				? `Menyetujui testimoni (${id}) untuk tampil di marquee beranda`
				: `Mengeluarkan testimoni (${id}) dari marquee beranda`
		});

		return {
			success: publish
				? 'Testimoni disetujui dan otomatis masuk ke marquee berjalan di halaman utama.'
				: 'Testimoni dikeluarkan dari marquee halaman utama.'
		};
	},

	delete: async ({ request, locals }) => {
		const { supabase, user } = await requireAdmin(locals, '/admin/testimoni');
		const formData = await request.formData();
		const id = String(formData.get('id') ?? '').trim();

		if (!id) {
			return fail(400, { error: 'ID testimoni tidak ditemukan.' });
		}

		const { error: deleteError } = await supabase.from('testimonials').delete().eq('id', id);
		if (deleteError) {
			return fail(500, { error: `Gagal menghapus testimoni: ${deleteError.message}` });
		}

		await recordAuditLog(supabase, {
			actorId: user.id,
			actorEmail: user.email ?? null,
			action: 'delete',
			entityType: 'testimonials',
			entityId: id,
			summary: `Menghapus testimoni (${id})`
		});

		return { success: 'Testimoni berhasil dihapus permanen.' };
	}
};
