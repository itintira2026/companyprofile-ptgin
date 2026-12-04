import { fail } from '@sveltejs/kit';
import type { Actions, PageServerLoad } from './$types';
import { faqSchema, zodFieldErrors } from '#lib/schemas/cms.js';
import { recordAuditLog, requireAdmin } from '#lib/services/cms.server.js';
import type { FaqRecord } from '#lib/types/cms.js';

export const load: PageServerLoad = async ({ locals }) => {
	const { supabase } = await requireAdmin(locals, '/admin/faq');

	const { data } = await supabase
		.from('faqs')
		.select('*')
		.order('sort_order', { ascending: true })
		.order('created_at', { ascending: true });

	return {
		faqs: (data ?? []) as FaqRecord[]
	};
};

export const actions: Actions = {
	save: async ({ request, locals }) => {
		const { supabase, user } = await requireAdmin(locals, '/admin/faq');
		const formData = await request.formData();

		const parsed = faqSchema.safeParse({
			id: String(formData.get('id') ?? ''),
			question: String(formData.get('question') ?? ''),
			answer: String(formData.get('answer') ?? ''),
			sort_order: formData.get('sort_order') || 0,
			is_published: formData.get('is_published') === 'on'
		});

		if (!parsed.success) {
			return fail(400, {
				error: 'Data FAQ belum valid. Periksa kembali kolom yang diisi.',
				fieldErrors: zodFieldErrors(parsed.error)
			});
		}

		const { id, ...payload } = parsed.data;
		if (id) {
			const { error: updateError } = await supabase.from('faqs').update(payload).eq('id', id);
			if (updateError) {
				return fail(500, {
					error: `Gagal memperbarui FAQ: ${updateError.message}`,
					fieldErrors: {} as Record<string, string>
				});
			}

			await recordAuditLog(supabase, {
				actorId: user.id,
				actorEmail: user.email ?? null,
				action: 'update',
				entityType: 'faqs',
				entityId: id,
				summary: `Memperbarui FAQ: ${payload.question.slice(0, 80)}`
			});

			return { success: 'FAQ berhasil diperbarui.' };
		}

		const { data: inserted, error: insertError } = await supabase
			.from('faqs')
			.insert(payload)
			.select('id')
			.single();

		if (insertError) {
			return fail(500, {
				error: `Gagal menambahkan FAQ: ${insertError.message}`,
				fieldErrors: {} as Record<string, string>
			});
		}

		await recordAuditLog(supabase, {
			actorId: user.id,
			actorEmail: user.email ?? null,
			action: 'create',
			entityType: 'faqs',
			entityId: (inserted as { id: string }).id,
			summary: `Menambahkan FAQ baru: ${payload.question.slice(0, 80)}`
		});

		return { success: 'FAQ baru berhasil ditambahkan.' };
	},

	delete: async ({ request, locals }) => {
		const { supabase, user } = await requireAdmin(locals, '/admin/faq');
		const formData = await request.formData();
		const id = String(formData.get('id') ?? '').trim();

		if (!id) {
			return fail(400, { error: 'ID FAQ tidak ditemukan.' });
		}

		const { error: deleteError } = await supabase.from('faqs').delete().eq('id', id);
		if (deleteError) {
			return fail(500, { error: `Gagal menghapus FAQ: ${deleteError.message}` });
		}

		await recordAuditLog(supabase, {
			actorId: user.id,
			actorEmail: user.email ?? null,
			action: 'delete',
			entityType: 'faqs',
			entityId: id,
			summary: `Menghapus FAQ (${id})`
		});

		return { success: 'FAQ berhasil dihapus.' };
	}
};
