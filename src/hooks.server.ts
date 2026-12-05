import { redirect } from '@sveltejs/kit';
import type { Handle } from '@sveltejs/kit/hooks';
import { createSupabaseServerClient, getSupabaseServerConfig } from '#lib/supabase/server.js';
import type { AdminProfile } from '#lib/types/cms.js';

export const handle: Handle = async ({ event, resolve }) => {
	const config = getSupabaseServerConfig();
	const supabase = createSupabaseServerClient(event);

	event.locals.supabase = supabase;
	event.locals.supabaseUrl = config.url;
	event.locals.supabasePublishableKey = config.publishableKey;
	event.locals.isSupabaseConfigured = config.isConfigured;

	let cachedSession: Awaited<ReturnType<App.Locals['safeGetSession']>> | null = null;
	let cachedAdminProfile: AdminProfile | null | undefined = undefined;

	event.locals.safeGetSession = async () => {
		if (cachedSession) return cachedSession;
		if (!supabase) {
			cachedSession = { session: null, user: null };
			return cachedSession;
		}

		const {
			data: { session }
		} = await supabase.auth.getSession();

		if (!session) {
			cachedSession = { session: null, user: null };
			return cachedSession;
		}

		const {
			data: { user },
			error
		} = await supabase.auth.getUser();

		if (error || !user) {
			cachedSession = { session: null, user: null };
			return cachedSession;
		}

		cachedSession = { session, user };
		return cachedSession;
	};

	event.locals.getAdminProfile = async () => {
		if (cachedAdminProfile !== undefined) return cachedAdminProfile;
		if (!supabase) {
			cachedAdminProfile = null;
			return null;
		}

		const { user } = await event.locals.safeGetSession();
		if (!user) {
			cachedAdminProfile = null;
			return null;
		}

		const { data, error } = await supabase
			.from('profiles')
			.select('id, email, full_name, role, created_at, updated_at')
			.eq('id', user.id)
			.maybeSingle();

		if (error || !data || data.role !== 'admin') {
			cachedAdminProfile = null;
			return null;
		}

		cachedAdminProfile = data;
		return cachedAdminProfile;
	};

	const pathname = event.url.pathname;
	const isAdminRoute = pathname === '/admin' || pathname.startsWith('/admin/');
	const isAdminAuthExempt = pathname === '/admin/login' || pathname.startsWith('/admin/logout');

	if (isAdminRoute && !isAdminAuthExempt) {
		const { user } = await event.locals.safeGetSession();
		if (!user) {
			const nextParam = encodeURIComponent(pathname + event.url.search);
			redirect(303, `/admin/login?next=${nextParam}`);
		}

		const profile = await event.locals.getAdminProfile();
		if (!profile) {
			redirect(303, '/admin/login?error=forbidden');
		}
	}

	const response = await resolve(event, {
		filterSerializedResponseHeaders(name) {
			return name === 'content-range' || name === 'x-supabase-api-version';
		}
	});

	response.headers.set('X-Content-Type-Options', 'nosniff');
	response.headers.set('X-Frame-Options', 'SAMEORIGIN');
	response.headers.set('Referrer-Policy', 'strict-origin-when-cross-origin');

	return response;
};
