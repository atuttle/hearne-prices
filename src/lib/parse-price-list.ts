import type { LumberItem } from './types';

function decodeEntities(html: string): string {
	return html
		.replace(/&#8211;/g, '\u2013')
		.replace(/&#8212;/g, '\u2014')
		.replace(/&amp;/g, '&')
		.replace(/&lt;/g, '<')
		.replace(/&gt;/g, '>')
		.replace(/&quot;/g, '"')
		.replace(/&#039;/g, "'")
		.replace(/&nbsp;/g, ' ');
}

function stripTags(html: string): string {
	return html.replace(/<[^>]+>/g, '');
}

/** Split on commas, but not commas inside parentheses */
function splitRespectingParens(raw: string): string[] {
	const parts: string[] = [];
	let current = '';
	let depth = 0;
	for (const char of raw) {
		if (char === '(') depth++;
		else if (char === ')') depth--;
		else if (char === ',' && depth === 0) {
			if (current.trim()) parts.push(current.trim());
			current = '';
			continue;
		}
		current += char;
	}
	if (current.trim()) parts.push(current.trim());
	return parts;
}

function parsePrice(raw: string): {
	low: number | null;
	high: number | null;
	plus: boolean;
	inStock: boolean;
} {
	const text = raw.trim().toLowerCase();
	if (text === 'not in stock' || text === '') {
		return { low: null, high: null, plus: false, inStock: false };
	}

	const plus = text.includes('+');
	const cleaned = text.replace(/\+/g, '').replace(/\$/g, '').trim();

	// Try range: two numbers separated by en-dash or hyphen
	const rangeMatch = cleaned.match(/(\d+(?:\.\d+)?)\s*[\u2013\-]\s*(\d+(?:\.\d+)?)/);
	if (rangeMatch) {
		return {
			low: parseFloat(rangeMatch[1]),
			high: parseFloat(rangeMatch[2]),
			plus,
			inStock: true
		};
	}

	// Single number
	const singleMatch = cleaned.match(/(\d+(?:\.\d+)?)/);
	if (singleMatch) {
		const n = parseFloat(singleMatch[1]);
		return { low: n, high: n, plus, inStock: true };
	}

	return { low: null, high: null, plus: false, inStock: true };
}

export function parsePriceList(html: string): LumberItem[] {
	const tableMatch = html.match(/<table[\s\S]*?<\/table>/i);
	if (!tableMatch) return [];

	const tbodyMatch = tableMatch[0].match(/<tbody[\s\S]*?<\/tbody>/i);
	if (!tbodyMatch) return [];

	const rows = [...tbodyMatch[0].matchAll(/<tr[\s\S]*?<\/tr>/gi)];
	const items: LumberItem[] = [];

	for (const rowMatch of rows) {
		const tds = [...rowMatch[0].matchAll(/<td[^>]*>([\s\S]*?)<\/td>/gi)].map((m) => m[1]);
		if (tds.length !== 4) continue;

		// Species & URL
		const linkMatch = tds[0].match(/<a[^>]*href="([^"]*)"[^>]*>([\s\S]*?)<\/a>/);
		const species = decodeEntities(stripTags(linkMatch ? linkMatch[2] : tds[0])).trim();
		const url = linkMatch ? linkMatch[1] : null;

		// Thickness
		const thicknessRaw = decodeEntities(stripTags(tds[1])).trim();
		const thicknesses = thicknessRaw
			.split(/,\s*/)
			.map((t) => t.trim())
			.filter(Boolean);

		// Grade
		const gradeRaw = decodeEntities(stripTags(tds[2])).trim();
		const grades = splitRespectingParens(gradeRaw);

		// Price
		const priceRaw = decodeEntities(stripTags(tds[3])).trim();
		const price = parsePrice(priceRaw);

		items.push({
			species,
			url,
			thicknesses,
			grades,
			priceLow: price.low,
			priceHigh: price.high,
			pricePlus: price.plus,
			inStock: price.inStock
		});
	}

	return items;
}
