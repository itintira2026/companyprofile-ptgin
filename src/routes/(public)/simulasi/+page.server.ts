import type { PageServerLoad } from './$types';
import { BACKEND_API_URL } from '$app/env/private';
import { getSeoMetadata } from '#lib/services/cms.server.js';
import { fetchWithCache } from '#lib/services/simulasi-cache.server.js';

export interface SimCategory {
	id: number;
	name: string;
	icon?: string | null;
	items_count?: number;
}

export interface SimProduct {
	id: number;
	name: string;
	tenor_days: number;
}

export interface SimReferenceItem {
	id: number;
	name: string;
	display_title: string;
	brand?: string | null;
	category_id: number;
	category_name: string;
	base_price: number | string;
	photo_url?: string | null;
}

async function fetchJsonCached<T>(cacheKey: string, ttlMs: number, url: string): Promise<T | null> {
	const envelope = await fetchWithCache<{ success?: boolean; data?: T }>(
		cacheKey,
		ttlMs,
		async () => {
			try {
				const controller = new AbortController();
				const timer = setTimeout(() => controller.abort(), 5000);
				const res = await fetch(url, {
					headers: { Accept: 'application/json' },
					signal: controller.signal
				});
				clearTimeout(timer);
				if (!res.ok) return null;
				const parsed = (await res.json()) as { success?: boolean; data?: T };
				return parsed.success && parsed.data ? parsed : null;
			} catch {
				return null;
			}
		}
	);
	return envelope?.data ?? null;
}

export const load: PageServerLoad = async ({ locals, url }) => {
	const apiBase = (BACKEND_API_URL || 'https://gadaiintira.com/api').replace(/\/+$/, '');
	const requestedKategori = url.searchParams.get('kategori')?.toLowerCase() ?? '';

	const [categories, products, items, seo] = await Promise.all([
		fetchJsonCached<SimCategory[]>(
			'proxy:categories',
			5 * 60_000,
			`${apiBase}/simulation/categories`
		),
		fetchJsonCached<SimProduct[]>('proxy:products', 5 * 60_000, `${apiBase}/simulation/products`),
		fetchJsonCached<SimReferenceItem[]>(
			'proxy:reference-prices:24:all:',
			2 * 60_000,
			`${apiBase}/simulation/reference-prices?limit=24`
		),
		getSeoMetadata(locals.supabase, '/simulasi')
	]);

	return {
		initialCategories: categories ?? [],
		initialProducts: products ?? [],
		initialItems: items ?? [],
		requestedKategori,
		seo
	};
};
