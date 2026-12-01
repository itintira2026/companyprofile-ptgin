import { redirect } from '@sveltejs/kit';
import type { PageServerLoad } from './$types';

export const load: PageServerLoad = async ({ locals }) => {
	const profile = await locals.getAdminProfile();
	if (profile) {
		redirect(303, '/admin/dashboard');
	}
	redirect(303, '/admin/login');
};
