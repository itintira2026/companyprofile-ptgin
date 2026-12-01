import { createServerClient } from '@supabase/ssr';
import type { RequestEvent } from '@sveltejs/kit';
import { env as privateEnv } from '$env/dynamic/private';
import { env as publicEnv } from '$env/dynamic/public';

export interface SupabaseConfig {
	url: string;
	publishableKey: string;
	isConfigured: boolean;
}

export function getSupabaseServerConfig(): SupabaseConfig {
	const url = (privateEnv.SUPABASE_URL || publicEnv.PUBLIC_SUPABASE_URL || '').trim();
	const publishableKey = (
		publicEnv.PUBLIC_SUPABASE_PUBLISHABLE_KEY ||
		publicEnv.PUBLIC_SUPABASE_ANON_KEY ||
		privateEnv.SUPABASE_ANON_KEY ||
		''
	).trim();

	return {
		url,
		publishableKey,
		isConfigured: Boolean(url && publishableKey)
	};
}

export function createSupabaseServerClient(event: RequestEvent) {
	const { url, publishableKey, isConfigured } = getSupabaseServerConfig();
	if (!isConfigured) {
		return null;
	}

	return createServerClient(url, publishableKey, {
		cookies: {
			getAll: () => event.cookies.getAll(),
			setAll: (cookiesToSet) => {
				for (const { name, value, options } of cookiesToSet) {
					try {
						event.cookies.set(name, value, {
							...options,
							path: '/'
						});
					} catch {
						// Ignore cookie writes after response headers are committed.
					}
				}
			}
		}
	});
}
