import type { PageServerLoad } from './$types';
import { getPublishedServiceBySlug, getSeoMetadata } from '#lib/services/cms.server.js';

export const load: PageServerLoad = async ({ locals }) => {
	const [service, seo] = await Promise.all([
		getPublishedServiceBySlug(locals.supabase, 'gadai-kendaraan'),
		getSeoMetadata(locals.supabase, '/produk/gadai-bpkb-kendaraan')
	]);

	return {
		service,
		seo
	};
};
