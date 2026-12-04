interface CacheEntry<T> {
	data: T;
	expiresAt: number;
}

const MAX_CACHE_ENTRIES = 120;
const responseCache = new Map<string, CacheEntry<unknown>>();
const inFlightRequests = new Map<string, Promise<unknown>>();

function pruneIfNeeded() {
	if (responseCache.size < MAX_CACHE_ENTRIES) return;
	const now = Date.now();
	for (const [key, entry] of responseCache.entries()) {
		if (entry.expiresAt <= now) {
			responseCache.delete(key);
		}
	}
	if (responseCache.size >= MAX_CACHE_ENTRIES) {
		const oldestKey = responseCache.keys().next().value;
		if (oldestKey) responseCache.delete(oldestKey);
	}
}

export async function fetchWithCache<T>(
	cacheKey: string,
	ttlMs: number,
	fetcher: () => Promise<T | null>
): Promise<T | null> {
	const now = Date.now();
	const cached = responseCache.get(cacheKey);
	if (cached && cached.expiresAt > now) {
		return cached.data as T;
	}

	const pending = inFlightRequests.get(cacheKey);
	if (pending) {
		return (await pending) as T | null;
	}

	const promise = (async () => {
		try {
			const result = await fetcher();
			if (result !== null) {
				pruneIfNeeded();
				responseCache.set(cacheKey, {
					data: result,
					expiresAt: Date.now() + ttlMs
				});
			}
			return result;
		} finally {
			inFlightRequests.delete(cacheKey);
		}
	})();

	inFlightRequests.set(cacheKey, promise);
	return promise;
}

export function filterOutHeadOffice<T extends { name?: string | null }>(branches: T[]): T[] {
	return branches.filter((b) => !(b.name ?? '').toLowerCase().includes('head office'));
}
