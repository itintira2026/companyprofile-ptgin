import type { LayoutServerLoad } from './$types';
import { getPublishedBranches, getSiteSettings } from '#lib/services/cms.server.js';

export const load: LayoutServerLoad = async ({ locals }) => {
	const [siteSettings, branches] = await Promise.all([
		getSiteSettings(locals.supabase),
		getPublishedBranches(locals.supabase)
	]);

	return {
		siteSettings,
		branchCount: branches.length
	};
};
