import { json } from '@sveltejs/kit';
import type { RequestHandler } from './$types';
import { checkDatabaseReady } from '#lib/services/cms.server.js';

export const GET: RequestHandler = async ({ locals }) => {
	const dbReady = await checkDatabaseReady(locals.supabase);
	return json({
		ok: true,
		supabaseConfigured: locals.isSupabaseConfigured,
		dbReady
	});
};
