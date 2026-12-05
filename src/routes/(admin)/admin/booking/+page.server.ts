import { fail } from '@sveltejs/kit';
import { z } from 'zod';
import type { Actions, PageServerLoad } from './$types';
import { recordAuditLog, requireAdmin } from '#lib/services/cms.server.js';
import type { BookingSubmissionRecord } from '#lib/types/cms.js';

const updateBookingSchema = z.object({
	id: z.string().uuid('ID booking tidak valid.'),
	status: z.enum(['pending', 'confirmed', 'completed', 'cancelled']),
	admin_notes: z
		.string()
		.trim()
		.max(1000, 'Catatan admin maksimal 1000 karakter.')
		.optional()
		.transform((v) => (v && v.length > 0 ? v : null))
});

export const load: PageServerLoad = async ({ locals }) => {
	const { supabase } = await requireAdmin(locals, '/admin/booking');

	const { data, error } = await supabase
		.from('booking_submissions')
		.select('*')
		.order('created_at', { ascending: false })
		.limit(200);

	return {
		bookings: (error || !data ? [] : data) as BookingSubmissionRecord[],
		tableMissing: Boolean(error && error.message.toLowerCase().includes('booking_submissions'))
	};
};

export const actions: Actions = {
	updateStatus: async ({ request, locals }) => {
		const { supabase, user } = await requireAdmin(locals, '/admin/booking');
		const formData = await request.formData();

		const parsed = updateBookingSchema.safeParse({
			id: String(formData.get('id') ?? '').trim(),
			status: String(formData.get('status') ?? '').trim(),
			admin_notes: String(formData.get('admin_notes') ?? '')
		});

		if (!parsed.success) {
			return fail(400, { error: 'Data pembaruan status booking tidak valid.' });
		}

		const { error: updateError } = await supabase
			.from('booking_submissions')
			.update({
				status: parsed.data.status,
				admin_notes: parsed.data.admin_notes
			})
			.eq('id', parsed.data.id);

		if (updateError) {
			return fail(500, { error: `Gagal memperbarui booking: ${updateError.message}` });
		}

		await recordAuditLog(supabase, {
			actorId: user.id,
			actorEmail: user.email ?? null,
			action: 'update',
			entityType: 'booking_submissions',
			entityId: parsed.data.id,
			summary: `Memperbarui status booking (${parsed.data.id}) menjadi ${parsed.data.status}`
		});

		return { success: 'Status dan catatan booking berhasil diperbarui.' };
	},

	delete: async ({ request, locals }) => {
		const { supabase, user } = await requireAdmin(locals, '/admin/booking');
		const formData = await request.formData();
		const id = String(formData.get('id') ?? '').trim();

		if (!id) {
			return fail(400, { error: 'ID booking tidak ditemukan.' });
		}

		const { error: deleteError } = await supabase.from('booking_submissions').delete().eq('id', id);

		if (deleteError) {
			return fail(500, { error: `Gagal menghapus booking: ${deleteError.message}` });
		}

		await recordAuditLog(supabase, {
			actorId: user.id,
			actorEmail: user.email ?? null,
			action: 'delete',
			entityType: 'booking_submissions',
			entityId: id,
			summary: `Menghapus data booking (${id})`
		});

		return { success: 'Data booking berhasil dihapus.' };
	}
};
