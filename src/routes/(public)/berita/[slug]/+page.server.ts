import { error } from '@sveltejs/kit';
import type { PageServerLoad } from './$types';
import {
	getPublishedArticleBySlug,
	getRelatedPublishedArticles
} from '#lib/services/cms.server.js';

export const load: PageServerLoad = async ({ locals, params }) => {
	const article = await getPublishedArticleBySlug(locals.supabase, params.slug);

	if (!article) {
		error(404, 'Berita tidak tersedia');
	}

	const relatedArticles = await getRelatedPublishedArticles(
		locals.supabase,
		article.id,
		article.category_id,
		3
	);

	return {
		article,
		relatedArticles
	};
};
