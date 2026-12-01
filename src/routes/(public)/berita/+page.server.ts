import type { PageServerLoad } from './$types';
import { getCategories, getPublishedArticles, getSeoMetadata } from '#lib/services/cms.server.js';

export const load: PageServerLoad = async ({ locals, url }) => {
	const categorySlug = url.searchParams.get('kategori')?.trim() || undefined;
	const search = url.searchParams.get('q')?.trim() || undefined;
	const pageParam = Number(url.searchParams.get('page') || '1');
	const page = Number.isInteger(pageParam) && pageParam > 0 ? pageParam : 1;

	const [listing, categories, seo] = await Promise.all([
		getPublishedArticles(locals.supabase, {
			categorySlug,
			search,
			page,
			pageSize: 9
		}),
		getCategories(locals.supabase),
		getSeoMetadata(locals.supabase, '/berita')
	]);

	return {
		...listing,
		categories,
		activeCategory: categorySlug ?? '',
		searchQuery: search ?? '',
		seo
	};
};
