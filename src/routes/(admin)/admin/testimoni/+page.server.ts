import { fail } from '@sveltejs/kit';
import type { Actions, PageServerLoad } from './$types';
import { verifiedTestimonials } from '#lib/data/verified-defaults.js';
import { testimonialPublicSchema, zodFieldErrors } from '#lib/schemas/cms.js';
import { recordAuditLog, requireAdmin } from '#lib/services/cms.server.js';
import type { TestimonialRecord } from '#lib/types/cms.js';

export const load: PageServerLoad = async ({ locals }) => {
	const { supabase } = await requireAdmin(locals, '/admin/testimoni');

	const { data, error: dbErr } = await supabase
		.from('testimonials')
		.select('*')
		.order('is_published', { ascending: true })
		.order('created_at', { ascending: false });

	const permissionDenied = Boolean(dbErr && dbErr.code === '42501');

	return {
		testimonials: (dbErr ? verifiedTestimonials : (data ?? [])) as TestimonialRecord[],
		isFallbackPreview: Boolean(dbErr),
		dbError: dbErr
			? permissionDenied
				? 'Izin tabel public.testimonials (GRANT SELECT/INSERT/UPDATE/DELETE) belum diterapkan di Supabase. Jalankan migrasi supabase/migrations/20261204000014_qa_grants_dedup_and_seeds.sql di Supabase SQL Editor. Data di bawah ini adalah pratinjau 6 testimoni dummy bawaan.'
				: `Gagal membaca tabel testimonials: ${dbErr.message}`
			: null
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
	},

	save: async ({ request, locals }) => {
		const { supabase, user } = await requireAdmin(locals, '/admin/testimoni');
		const formData = await request.formData();
		const id = String(formData.get('id') ?? '').trim();
		const isPublished = formData.get('is_published') === 'on';

		const parsed = testimonialPublicSchema.safeParse({
			author_name: String(formData.get('author_name') ?? ''),
			role_or_branch: String(formData.get('role_or_branch') ?? ''),
			rating: formData.get('rating') ?? 5,
			message: String(formData.get('message') ?? '')
		});

		if (!parsed.success) {
			return fail(400, {
				error: 'Data testimoni belum valid.',
				fieldErrors: zodFieldErrors(parsed.error)
			});
		}

		const payload = {
			...parsed.data,
			is_published: isPublished
		};

		const res = id
			? await supabase.from('testimonials').update(payload).eq('id', id)
			: await supabase.from('testimonials').insert(payload);

		if (res.error) {
			return fail(500, { error: `Gagal menyimpan testimoni: ${res.error.message}` });
		}

		await recordAuditLog(supabase, {
			actorId: user.id,
			actorEmail: user.email ?? null,
			action: id ? 'update' : 'create',
			entityType: 'testimonials',
			entityId: id || null,
			summary: `${id ? 'Memperbarui' : 'Menambahkan'} testimoni dari ${payload.author_name}`
		});

		return { success: `Testimoni dari "${payload.author_name}" berhasil disimpan.` };
	},

	seedDummyTestimonials: async ({ locals }) => {
		const { supabase, user } = await requireAdmin(locals, '/admin/testimoni');

		const { data: existing, error: readErr } = await supabase
			.from('testimonials')
			.select('author_name');
		if (readErr) {
			return fail(500, {
				error: `Gagal mengakses tabel testimonials: ${readErr.message}. Pastikan migrasi GRANT 20261204000014 sudah dijalankan.`
			});
		}

		const existingNames = new Set(
			(existing ?? []).map((t) =>
				String((t as { author_name: string }).author_name)
					.trim()
					.toLowerCase()
			)
		);
		const missing = verifiedTestimonials
			.filter((t) => !existingNames.has(t.author_name.trim().toLowerCase()))
			.map((t) => ({
				author_name: t.author_name,
				role_or_branch: t.role_or_branch,
				rating: t.rating,
				message: t.message,
				is_published: t.is_published
			}));

		if (missing.length > 0) {
			const { error: insErr } = await supabase.from('testimonials').insert(missing);
			if (insErr) {
				return fail(500, { error: `Gagal memuat testimoni dummy: ${insErr.message}` });
			}
		}

		await recordAuditLog(supabase, {
			actorId: user.id,
			actorEmail: user.email ?? null,
			action: 'create',
			entityType: 'testimonials',
			summary: `Memuat ${missing.length} testimoni dummy ke database`
		});

		return {
			success:
				missing.length === 0
					? 'Seluruh 6 testimoni dummy sudah tersedia di database.'
					: `${missing.length} testimoni dummy berhasil dimuat ke database.`
		};
	}
};
