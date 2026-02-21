export interface LumberItem {
	species: string;
	url: string | null;
	thicknesses: string[];
	grades: string[];
	priceLow: number | null;
	priceHigh: number | null;
	pricePlus: boolean;
	inStock: boolean;
}
