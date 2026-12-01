import type { PageServerLoad } from './$types';
import {
	getPublishedBranches,
	getPublishedSimulationConfigs,
	getSeoMetadata
} from '#lib/services/cms.server.js';

export const load: PageServerLoad = async ({ locals, url }) => {
	const requestedCategory = url.searchParams.get('kategori');
	const initialCategory: 'elektronik' | 'kendaraan' =
		requestedCategory === 'kendaraan' ? 'kendaraan' : 'elektronik';

	const [configs, branches, seo] = await Promise.all([
		getPublishedSimulationConfigs(locals.supabase),
		getPublishedBranches(locals.supabase),
		getSeoMetadata(locals.supabase, '/simulasi')
	]);

	return {
		configs,
		branches,
		initialCategory,
		seo
	};
};
