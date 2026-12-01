import type { PageServerLoad } from './$types';
import { getCompanyAboutData, getSeoMetadata } from '#lib/services/cms.server.js';

export const load: PageServerLoad = async ({ locals }) => {
	const [aboutData, seo] = await Promise.all([
		getCompanyAboutData(locals.supabase),
		getSeoMetadata(locals.supabase, '/tentang-kami')
	]);

	return {
		...aboutData,
		seo
	};
};
