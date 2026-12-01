import type { PageServerLoad } from './$types';
import { getAdminDashboardStats, requireAdmin } from '#lib/services/cms.server.js';

export const load: PageServerLoad = async ({ locals }) => {
	const { supabase } = await requireAdmin(locals, '/admin/dashboard');
	const stats = await getAdminDashboardStats(supabase);

	return {
		stats
	};
};
