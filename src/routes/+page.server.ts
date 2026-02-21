import { parsePriceList } from '$lib/parse-price-list';
import type { LumberItem } from '$lib/types';
import type { PageServerLoad } from './$types';

const CACHE_TTL = 60 * 60 * 1000; // 1 hour
let cache: { data: LumberItem[]; timestamp: number } | null = null;

export const load: PageServerLoad = async ({ fetch }) => {
	if (cache && Date.now() - cache.timestamp < CACHE_TTL) {
		return { items: cache.data, cachedAt: cache.timestamp };
	}

	const res = await fetch('https://www.hearnehardwoods.com/price-list/');
	const html = await res.text();
	const items = parsePriceList(html);
	const now = Date.now();

	cache = { data: items, timestamp: now };

	return { items, cachedAt: now };
};
