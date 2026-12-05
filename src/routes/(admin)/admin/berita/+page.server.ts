import { fail } from '@sveltejs/kit';
import type { Actions, PageServerLoad } from './$types';
import { articleSchema, categorySchema, zodFieldErrors } from '#lib/schemas/cms.js';
import { verifiedArticles, verifiedCategories } from '#lib/data/verified-defaults.js';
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
		const showOnHomeRequested =
			formData.get('show_on_home') === 'on' || formData.get('show_on_home') === 'true';
		const showOnHome = status === 'published' && showOnHomeRequested;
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
			show_on_home: showOnHome,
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
		if (payload.show_on_home) {
			const { error: clearErr } = await supabase
				.from('articles')
				.update({ show_on_home: false })
				.eq('show_on_home', true);
			if (clearErr) {
				return fail(500, { error: `Gagal mereset artikel utama sebelumnya: ${clearErr.message}` });
			}
		}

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

	toggleHomeFeature: async ({ request, locals }) => {
		const { supabase, user } = await requireAdmin(locals, '/admin/berita');
		const formData = await request.formData();
		const id = String(formData.get('id') ?? '');
		const enable = formData.get('enable') === 'true';
		if (!id) return fail(400, { error: 'ID artikel tidak ditemukan.' });

		const { data: article, error: fetchErr } = await supabase
			.from('articles')
			.select('id, title, status')
			.eq('id', id)
			.maybeSingle();

		if (fetchErr || !article) {
			return fail(404, { error: 'Artikel tidak ditemukan.' });
		}

		if (enable && article.status !== 'published') {
			return fail(400, {
				error: 'Hanya artikel berstatus "Dipublikasikan" yang dapat ditampilkan di halaman utama.'
			});
		}

		if (enable) {
			const { error: clearErr } = await supabase
				.from('articles')
				.update({ show_on_home: false })
				.eq('show_on_home', true);
			if (clearErr) {
				return fail(500, { error: `Gagal mereset artikel utama sebelumnya: ${clearErr.message}` });
			}
		}

		const { error: updErr } = await supabase
			.from('articles')
			.update({ show_on_home: enable })
			.eq('id', id);
		if (updErr) {
			return fail(500, { error: `Gagal memperbarui status beranda: ${updErr.message}` });
		}

		await recordAuditLog(supabase, {
			actorId: user.id,
			actorEmail: user.email ?? null,
			action: 'update',
			entityType: 'articles',
			entityId: id,
			summary: enable
				? `Menampilkan artikel "${article.title}" di halaman utama (What's New)`
				: `Menonaktifkan artikel "${article.title}" dari halaman utama`
		});

		return {
			success: enable
				? `Artikel "${article.title}" sekarang ditampilkan di halaman utama (What's New).`
				: `Artikel "${article.title}" tidak lagi ditampilkan di halaman utama.`
		};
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
	},

	deleteCategory: async ({ request, locals }) => {
		const { supabase, user } = await requireAdmin(locals, '/admin/berita');
		const formData = await request.formData();
		const id = String(formData.get('id') ?? '').trim();
		const name = String(formData.get('name') ?? 'Kategori').trim();
		if (!id) return fail(400, { error: 'ID kategori tidak ditemukan.' });

		const { error: delErr } = await supabase.from('categories').delete().eq('id', id);
		if (delErr) return fail(500, { error: delErr.message });

		await recordAuditLog(supabase, {
			actorId: user.id,
			actorEmail: user.email ?? null,
			action: 'delete',
			entityType: 'categories',
			entityId: id,
			summary: `Menghapus kategori berita "${name}"`
		});
		return { success: `Kategori "${name}" berhasil dihapus.` };
	},

	seedDummyArticles: async ({ locals }) => {
		const { supabase, user } = await requireAdmin(locals, '/admin/berita');

		const categoryPayloads = verifiedCategories.map((c) => ({
			name: c.name,
			slug: c.slug,
			description: c.description
		}));

		const { error: catErr } = await supabase
			.from('categories')
			.upsert(categoryPayloads, { onConflict: 'slug' });
		if (catErr) {
			return fail(500, { error: `Gagal menyiapkan kategori berita: ${catErr.message}` });
		}

		const { data: dbCategories } = await supabase.from('categories').select('id, slug');
		const catIdBySlug = new Map<string, string>();
		for (const cat of dbCategories ?? []) {
			catIdBySlug.set(
				(cat as { id: string; slug: string }).slug,
				(cat as { id: string; slug: string }).id
			);
		}

		const articlePayloadsWithHome = verifiedArticles.map((a) => ({
			title: a.title,
			slug: a.slug,
			category_id: a.category?.slug ? (catIdBySlug.get(a.category.slug) ?? null) : null,
			excerpt: a.excerpt,
			content: a.content,
			featured_image_url: a.featured_image_url,
			author_name: a.author_name,
			status: a.status,
			show_on_home: Boolean(a.show_on_home),
			published_at: a.published_at,
			seo_title: a.seo_title,
			seo_description: a.seo_description
		}));

		const { error: insErr } = await supabase
			.from('articles')
			.upsert(articlePayloadsWithHome, { onConflict: 'slug' });

		if (insErr) {
			if (insErr.message.includes('show_on_home')) {
				const articlePayloadsNoHome = articlePayloadsWithHome.map(
					({ show_on_home: _ignored, ...rest }) => rest
				);
				const { error: retryErr } = await supabase
					.from('articles')
					.upsert(articlePayloadsNoHome, { onConflict: 'slug' });
				if (retryErr) {
					return fail(500, { error: `Gagal memuat berita dummy: ${retryErr.message}` });
				}
				return {
					success:
						'3 berita dummy berhasil dimuat! Catatan: jalankan migrasi 20261204000011_articles_show_on_home.sql di Supabase SQL Editor agar tombol "Tampil di Beranda" aktif.'
				};
			}
			return fail(500, { error: `Gagal memuat berita dummy: ${insErr.message}` });
		}

		await recordAuditLog(supabase, {
			actorId: user.id,
			actorEmail: user.email ?? null,
			action: 'create',
			entityType: 'articles',
			summary: 'Memuat 3 artikel berita dummy ke CMS'
		});

		return { success: '3 berita dummy berhasil dimuat ke daftar artikel.' };
	}
};
