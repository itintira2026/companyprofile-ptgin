import { fail } from '@sveltejs/kit';
import type { Actions, PageServerLoad } from './$types';
import { articleSchema, categorySchema, zodFieldErrors } from '#lib/schemas/cms.js';
import { recordAuditLog, requireAdmin, uploadMediaToStorage } from '#lib/services/cms.server.js';
import type { ArticleRecord, CategoryRecord } from '#lib/types/cms.js';
import { slugify } from '#lib/utils/format.js';

export const load: PageServerLoad = async ({ locals }) => {
	const { supabase } = await requireAdmin(locals, '/admin/berita');

	const [articlesRes, categoriesRes] = await Promise.all([
		supabase
			.from('articles')
			.select('*, category:categories(*)')
			.order('updated_at', { ascending: false }),
		supabase.from('categories').select('*').order('name', { ascending: true })
	]);

	return {
		articles: (articlesRes.data ?? []) as ArticleRecord[],
		categories: (categoriesRes.data ?? []) as CategoryRecord[]
	};
};

export const actions: Actions = {
	saveArticle: async ({ request, locals }) => {
		const { supabase, user } = await requireAdmin(locals, '/admin/berita');
		const formData = await request.formData();

		let featuredImageUrl = String(formData.get('featured_image_url') ?? '').trim();
		const imageFile = formData.get('featured_image_file');
		if (imageFile instanceof File && imageFile.size > 0) {
			const uploaded = await uploadMediaToStorage(supabase, imageFile, 'news', user.id);
			if (!uploaded.ok || !uploaded.media) {
				return fail(400, { error: uploaded.error || 'Gagal mengunggah gambar berita.' });
			}
			featuredImageUrl = uploaded.media.public_url;
		}

		const rawTitle = String(formData.get('title') ?? '').trim();
		const rawSlug = String(formData.get('slug') ?? '').trim() || slugify(rawTitle);
		const status = formData.get('status') === 'published' ? 'published' : 'draft';
		const rawPublishedAt = String(formData.get('published_at') ?? '').trim();
		const publishedAt =
			status === 'published' ? rawPublishedAt || new Date().toISOString() : rawPublishedAt || null;

		const parsed = articleSchema.safeParse({
			id: String(formData.get('id') ?? ''),
			title: rawTitle,
			slug: rawSlug,
			category_id: String(formData.get('category_id') ?? ''),
			excerpt: String(formData.get('excerpt') ?? ''),
			content: String(formData.get('content') ?? ''),
			featured_image_url: featuredImageUrl,
			author_name: String(formData.get('author_name') ?? 'Redaksi GIN'),
			status,
			published_at: publishedAt ?? '',
			seo_title: String(formData.get('seo_title') ?? ''),
			seo_description: String(formData.get('seo_description') ?? '')
		});

		if (!parsed.success) {
			return fail(400, {
				error: 'Data artikel belum valid. Periksa kembali kolom wajib.',
				fieldErrors: zodFieldErrors(parsed.error)
			});
		}

		const { id, ...payload } = parsed.data;
		if (id) {
			const { error: updateErr } = await supabase.from('articles').update(payload).eq('id', id);
			if (updateErr) {
				return fail(500, { error: `Gagal memperbarui berita: ${updateErr.message}` });
			}

			await recordAuditLog(supabase, {
				actorId: user.id,
				actorEmail: user.email ?? null,
				action: 'update',
				entityType: 'articles',
				entityId: id,
				summary: `Memperbarui artikel "${payload.title}" (${payload.status})`
			});
			return { success: `Artikel "${payload.title}" berhasil diperbarui.` };
		}

		const { data: inserted, error: insertErr } = await supabase
			.from('articles')
			.insert(payload)
			.select('id')
			.single();

		if (insertErr) {
			return fail(500, { error: `Gagal menyimpan berita: ${insertErr.message}` });
		}

		await recordAuditLog(supabase, {
			actorId: user.id,
			actorEmail: user.email ?? null,
			action: 'create',
			entityType: 'articles',
			entityId: (inserted as { id: string }).id,
			summary: `Membuat artikel baru "${payload.title}" (${payload.status})`
		});
		return { success: `Artikel "${payload.title}" berhasil disimpan.` };
	},

	deleteArticle: async ({ request, locals }) => {
		const { supabase, user } = await requireAdmin(locals, '/admin/berita');
		const formData = await request.formData();
		const id = String(formData.get('id') ?? '');
		const title = String(formData.get('title') ?? 'Artikel');
		if (!id) return fail(400, { error: 'ID artikel tidak ditemukan.' });

		const { error: delErr } = await supabase.from('articles').delete().eq('id', id);
		if (delErr) return fail(500, { error: delErr.message });

		await recordAuditLog(supabase, {
			actorId: user.id,
			actorEmail: user.email ?? null,
			action: 'delete',
			entityType: 'articles',
			entityId: id,
			summary: `Menghapus artikel "${title}"`
		});
		return { success: `Artikel "${title}" berhasil dihapus.` };
	},

	saveCategory: async ({ request, locals }) => {
		const { supabase, user } = await requireAdmin(locals, '/admin/berita');
		const formData = await request.formData();
		const rawName = String(formData.get('name') ?? '').trim();

		const parsed = categorySchema.safeParse({
			name: rawName,
			slug: String(formData.get('slug') ?? '').trim() || slugify(rawName),
			description: String(formData.get('description') ?? '')
		});

		if (!parsed.success) {
			return fail(400, { error: 'Data kategori tidak valid.' });
		}

		const { id: _unusedId, ...payload } = parsed.data;
		void _unusedId;
		const { error: insErr } = await supabase.from('categories').insert(payload);
		if (insErr) return fail(500, { error: insErr.message });

		await recordAuditLog(supabase, {
			actorId: user.id,
			actorEmail: user.email ?? null,
			action: 'create',
			entityType: 'categories',
			summary: `Menambahkan kategori berita "${payload.name}"`
		});
		return { success: `Kategori "${payload.name}" berhasil ditambahkan.` };
	}
};
