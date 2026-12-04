import { json } from '@sveltejs/kit';
import type { RequestHandler } from './$types';
import { BACKEND_API_URL } from '$app/env/private';
import { fetchWithCache, filterOutHeadOffice } from '#lib/services/simulasi-cache.server.js';

const GET_ENDPOINT_MAP: Record<string, string> = {
	categories: '/simulation/categories',
	products: '/simulation/products',
	'reference-prices': '/simulation/reference-prices',
	branches: '/branches',
	me: '/me'
};

const POST_ENDPOINT_MAP: Record<string, string> = {
	calculate: '/simulation/calculate',
	book: '/simulation/book',
	login: '/login',
	register: '/register'
};

const CACHE_TTL_BY_PATH: Record<string, number> = {
	categories: 5 * 60_000,
	products: 5 * 60_000,
	'reference-prices': 2 * 60_000,
	branches: 5 * 60_000
};

function getBaseApiUrl(): string {
	return (BACKEND_API_URL || 'https://gadaiintira.com/api').replace(/\/+$/, '');
}

function forwardAuthHeader(request: Request): Record<string, string> {
	const auth = request.headers.get('authorization');
	return auth ? { Authorization: auth } : {};
}

async function fetchWithTimeout(
	fetchFn: typeof globalThis.fetch,
	url: string,
	init: RequestInit,
	timeoutMs = 6000
): Promise<Response> {
	const controller = new AbortController();
	const timer = setTimeout(() => controller.abort(), timeoutMs);
	try {
		return await fetchFn(url, { ...init, signal: controller.signal });
	} finally {
		clearTimeout(timer);
	}
}

export const GET: RequestHandler = async ({ params, url, request, fetch }) => {
	const mapped = GET_ENDPOINT_MAP[params.path];
	if (!mapped) {
		return json({ success: false, message: 'Endpoint simulasi tidak ditemukan.' }, { status: 404 });
	}

	const target = new URL(`${getBaseApiUrl()}${mapped}`);
	for (const [key, value] of url.searchParams.entries()) {
		if (['limit', 'category_id', 'q', 'latitude', 'longitude'].includes(key) && value !== '') {
			target.searchParams.set(key, value);
		}
	}

	const ttlMs = CACHE_TTL_BY_PATH[params.path];
	const authHeaders = forwardAuthHeader(request);

	// Cache public read endpoints (categories, products, reference-prices, branches)
	if (ttlMs && !authHeaders.Authorization) {
		let cacheKey = `proxy:${params.path}`;
		if (params.path === 'reference-prices') {
			const limit = target.searchParams.get('limit') ?? '24';
			const cat = target.searchParams.get('category_id') ?? 'all';
			const q = (target.searchParams.get('q') ?? '').trim().toLowerCase();
			cacheKey = `proxy:reference-prices:${limit}:${cat}:${q}`;
		} else if (params.path === 'branches') {
			const lat = Number(target.searchParams.get('latitude'));
			const lng = Number(target.searchParams.get('longitude'));
			const coordKey =
				Number.isFinite(lat) && Number.isFinite(lng) && target.searchParams.has('latitude')
					? `${lat.toFixed(3)},${lng.toFixed(3)}`
					: 'default';
			cacheKey = `proxy:branches:${coordKey}`;
		}

		try {
			const cachedPayload = await fetchWithCache<Record<string, unknown>>(cacheKey, ttlMs, async () => {
				const upstream = await fetchWithTimeout(fetch, target.toString(), {
					headers: { Accept: 'application/json' }
				});
				if (!upstream.ok) return null;
				const parsed = (await upstream.json()) as {
					success?: boolean;
					data?: unknown;
				};
				if (!parsed.success) return null;

				if (params.path === 'branches' && Array.isArray(parsed.data)) {
					return {
						...parsed,
						data: filterOutHeadOffice(parsed.data as Array<{ name?: string | null }>)
					};
				}
				return parsed as Record<string, unknown>;
			});

			if (cachedPayload) {
				const maxAgeSec = Math.floor(ttlMs / 1000);
				return json(cachedPayload, {
					headers: {
						'Cache-Control': `public, max-age=${maxAgeSec}, stale-while-revalidate=60`
					}
				});
			}

			return json(
				{ success: false, message: 'Gagal memuat data dari server simulasi GIN.' },
				{ status: 502 }
			);
		} catch {
			return json(
				{ success: false, message: 'Gagal terhubung ke server simulasi GIN.' },
				{ status: 502 }
			);
		}
	}

	try {
		const upstream = await fetchWithTimeout(fetch, target.toString(), {
			headers: {
				Accept: 'application/json',
				...authHeaders
			}
		});
		const data: unknown = await upstream.json();
		return json(data, { status: upstream.status });
	} catch {
		return json(
			{ success: false, message: 'Gagal terhubung ke server simulasi GIN.' },
			{ status: 502 }
		);
	}
};

export const POST: RequestHandler = async ({ params, request, fetch }) => {
	const mapped = POST_ENDPOINT_MAP[params.path];
	if (!mapped) {
		return json({ success: false, message: 'Endpoint simulasi tidak ditemukan.' }, { status: 404 });
	}

	const targetUrl = `${getBaseApiUrl()}${mapped}`;
	const authHeaders = forwardAuthHeader(request);

	try {
		const contentType = request.headers.get('content-type') ?? '';
		let upstream: Response;

		if (contentType.includes('multipart/form-data')) {
			const incomingFormData = await request.formData();
			upstream = await fetchWithTimeout(
				fetch,
				targetUrl,
				{
					method: 'POST',
					headers: {
						Accept: 'application/json',
						...authHeaders
					},
					body: incomingFormData
				},
				15000
			);
		} else {
			const bodyText = await request.text();
			upstream = await fetchWithTimeout(
				fetch,
				targetUrl,
				{
					method: 'POST',
					headers: {
						'Content-Type': 'application/json',
						Accept: 'application/json',
						...authHeaders
					},
					body: bodyText
				},
				8000
			);
		}

		const data: unknown = await upstream.json();
		return json(data, { status: upstream.status });
	} catch {
		return json(
			{ success: false, message: 'Gagal mengirim data ke server simulasi GIN.' },
			{ status: 502 }
		);
	}
};
