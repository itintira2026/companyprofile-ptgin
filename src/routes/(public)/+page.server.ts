import type { PageServerLoad } from './$types';
import {
	getCompanyAboutData,
	getLatestPublishedArticles,
	getPublishedBranches,
	getPublishedServices,
	getSeoMetadata,
	getSiteSettings
} from '#lib/services/cms.server.js';

export const load: PageServerLoad = async ({ locals }) => {
	const [branches, articles, aboutData, services, siteSettings, seo] = await Promise.all([
		getPublishedBranches(locals.supabase),
		getLatestPublishedArticles(locals.supabase, 5),
		getCompanyAboutData(locals.supabase),
		getPublishedServices(locals.supabase),
		getSiteSettings(locals.supabase),
		getSeoMetadata(locals.supabase, '/')
	]);

	const primaryValue =
		aboutData.values.find((v) => v.is_primary)?.title ??
		aboutData.values[0]?.title ??
		'Tumbuh bersama, belajar bersama, sejahtera bersama.';

	return {
		branches,
		articles,
		companyProfile: aboutData.profile,
		primaryValue,
		services,
		siteSettings,
		seo
	};
};
