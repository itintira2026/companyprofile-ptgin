import type { LayoutServerLoad } from './$types';
import { checkDatabaseReady } from '#lib/services/cms.server.js';

export const load: LayoutServerLoad = async ({ locals, url }) => {
	const isLoginPage = url.pathname === '/admin/login';
	if (isLoginPage) {
		return {
			profile: null,
			dbReady: true,
			isLoginPage: true
		};
	}

	const [profile, dbReady] = await Promise.all([
		locals.getAdminProfile(),
		checkDatabaseReady(locals.supabase)
	]);

	return {
		profile,
		dbReady,
		isLoginPage: false
	};
};
