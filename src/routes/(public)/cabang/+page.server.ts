import type { PageServerLoad } from './$types';
import { getPublishedBranches, getSeoMetadata, getSiteSettings } from '#lib/services/cms.server.js';

export const load: PageServerLoad = async ({ locals }) => {
	const [branches, siteSettings, seo] = await Promise.all([
		getPublishedBranches(locals.supabase),
		getSiteSettings(locals.supabase),
		getSeoMetadata(locals.supabase, '/cabang')
	]);

	return {
		branches,
		siteSettings,
		seo
	};
};
