import { createServerClient } from '@supabase/ssr';
import type { RequestEvent } from '@sveltejs/kit';
import { SUPABASE_ANON_KEY, SUPABASE_URL } from '$app/env/private';
import {
	PUBLIC_SUPABASE_ANON_KEY,
	PUBLIC_SUPABASE_PUBLISHABLE_KEY,
	PUBLIC_SUPABASE_URL
} from '$app/env/public';

export interface SupabaseConfig {
	url: string;
	publishableKey: string;
	isConfigured: boolean;
}

export function getSupabaseServerConfig(): SupabaseConfig {
	const url = (SUPABASE_URL || PUBLIC_SUPABASE_URL || '').trim();
	const publishableKey = (
		PUBLIC_SUPABASE_PUBLISHABLE_KEY ||
		PUBLIC_SUPABASE_ANON_KEY ||
		SUPABASE_ANON_KEY ||
		''
	).trim();

	return {
		url,
		publishableKey,
		isConfigured: Boolean(url && publishableKey)
	};
}

const SUPABASE_FETCH_TIMEOUT_MS = 4000;

function fetchWithTimeout(input: RequestInfo | URL, init?: RequestInit): Promise<Response> {
	const controller = new AbortController();
	const timeoutId = setTimeout(() => controller.abort(), SUPABASE_FETCH_TIMEOUT_MS);

	if (init?.signal) {
		if (init.signal.aborted) {
			controller.abort();
		} else {
			init.signal.addEventListener('abort', () => controller.abort(), { once: true });
		}
	}

	return fetch(input, {
		...init,
		signal: controller.signal
	}).finally(() => {
		clearTimeout(timeoutId);
	});
}

export function createSupabaseServerClient(event: RequestEvent) {
	const { url, publishableKey, isConfigured } = getSupabaseServerConfig();
	if (!isConfigured) {
		return null;
	}

	return createServerClient(url, publishableKey, {
		global: {
			fetch: fetchWithTimeout
		},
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
