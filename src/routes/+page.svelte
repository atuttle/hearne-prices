<script lang="ts">
	import type { LumberItem } from '$lib/types';
	import MultiSelect from '$lib/components/MultiSelect.svelte';

	let { data } = $props();

	let selectedSpecies = $state<string[]>([]);
	let selectedThickness = $state<string[]>([]);
	let selectedGrades = $state<string[]>([]);
	let priceMin = $state('');
	let priceMax = $state('');

	function thicknessSort(a: string, b: string): number {
		const na = parseInt(a);
		const nb = parseInt(b);
		if (!isNaN(na) && !isNaN(nb)) return na - nb;
		return a.localeCompare(b);
	}

	const allSpecies = $derived([...new Set(data.items.map((i: LumberItem) => i.species))].sort());
	const allThicknesses = $derived(
		[...new Set(data.items.flatMap((i: LumberItem) => i.thicknesses))].sort(thicknessSort)
	);
	const allGrades = $derived([...new Set(data.items.flatMap((i: LumberItem) => i.grades))].sort());

	const filtered = $derived(
		data.items.filter((item: LumberItem) => {
			if (selectedSpecies.length && !selectedSpecies.includes(item.species)) return false;
			if (selectedThickness.length && !item.thicknesses.some((t) => selectedThickness.includes(t)))
				return false;
			if (selectedGrades.length && !item.grades.some((g) => selectedGrades.includes(g)))
				return false;

			const min = priceMin ? parseFloat(priceMin) : null;
			const max = priceMax ? parseFloat(priceMax) : null;

			if (min !== null || max !== null) {
				if (item.priceLow === null) return false;
			}
			if (min !== null && item.priceHigh !== null && item.priceHigh < min) return false;
			if (max !== null && item.priceLow !== null && item.priceLow > max) return false;

			return true;
		})
	);

	const hasFilters = $derived(
		selectedSpecies.length > 0 ||
			selectedThickness.length > 0 ||
			selectedGrades.length > 0 ||
			priceMin !== '' ||
			priceMax !== ''
	);

	function clearAll() {
		selectedSpecies = [];
		selectedThickness = [];
		selectedGrades = [];
		priceMin = '';
		priceMax = '';
	}

	function formatPrice(item: LumberItem): string {
		if (!item.inStock) return '';
		if (item.priceLow === null) return '';
		const fmt = (n: number) => `$${n.toFixed(2)}`;
		if (item.priceHigh !== null && item.priceHigh !== item.priceLow) {
			return `${fmt(item.priceLow)} \u2013 ${fmt(item.priceHigh)}${item.pricePlus ? '+' : ''}`;
		}
		return `${fmt(item.priceLow)}${item.pricePlus ? '+' : ''}`;
	}
</script>

<svelte:head>
	<title>Hearne Hardwoods Price List</title>
	<meta name="description" content="Browse and filter the Hearne Hardwoods lumber price list" />
</svelte:head>

<div class="min-h-screen bg-gray-50">
	<!-- Header -->
	<header class="border-b border-gray-200 bg-white">
		<div class="mx-auto max-w-7xl px-4 py-5 sm:px-6 lg:px-8">
			<h1 class="text-xl font-bold tracking-tight text-gray-900 sm:text-2xl">
				<a href="https://www.hearnehardwoods.com" target="_blank">Hearne Hardwoods</a>
			</h1>
			<p class="mt-0.5 text-sm text-gray-500">
				Lumber Price List &middot;
				<span class="ml-1 text-xs text-gray-300"
					>Updated at {new Date(data.cachedAt).toLocaleTimeString()}</span
				>
			</p>
		</div>
	</header>

	<!-- Filters -->
	<div class="sticky top-0 z-40 border-b border-gray-200 bg-white/95 backdrop-blur">
		<div class="mx-auto max-w-7xl px-4 py-3 sm:px-6 lg:px-8">
			<div class="flex flex-wrap items-center gap-2 sm:gap-3">
				<MultiSelect label="Species" options={allSpecies} bind:selected={selectedSpecies} />
				<MultiSelect label="Thickness" options={allThicknesses} bind:selected={selectedThickness} />
				<MultiSelect label="Grade" options={allGrades} bind:selected={selectedGrades} />

				<div class="flex items-center gap-1.5">
					<span class="text-sm text-gray-400">$</span>
					<input
						type="number"
						placeholder="Min"
						bind:value={priceMin}
						min="0"
						step="0.01"
						class="w-20 rounded-lg border border-gray-300 px-2.5 py-2 text-sm focus:border-amber-500 focus:ring-1 focus:ring-amber-500 focus:outline-none"
					/>
					<span class="text-sm text-gray-300">&ndash;</span>
					<input
						type="number"
						placeholder="Max"
						bind:value={priceMax}
						min="0"
						step="0.01"
						class="w-20 rounded-lg border border-gray-300 px-2.5 py-2 text-sm focus:border-amber-500 focus:ring-1 focus:ring-amber-500 focus:outline-none"
					/>
				</div>

				{#if hasFilters}
					<button
						onclick={clearAll}
						class="rounded-md px-2 py-1 text-sm text-amber-600 transition hover:bg-amber-50 hover:text-amber-800"
					>
						Clear all
					</button>
				{/if}
			</div>

			<p class="mt-2 text-xs text-gray-400">
				{filtered.length} of {data.items.length} items
			</p>
		</div>
	</div>

	<!-- Mobile cards (< sm) -->
	<div class="mx-auto max-w-7xl px-4 py-4 sm:hidden">
		<div class="space-y-2">
			{#each filtered as item, i}
				<div class="rounded-lg border border-gray-200 bg-white p-3 shadow-sm {i % 2 ? '' : ''}">
					<div class="text-sm font-medium">
						{#if item.url}
							<a
								href={item.url}
								target="_blank"
								rel="noopener noreferrer"
								class="text-amber-700 hover:text-amber-900 hover:underline"
							>
								{item.species}
							</a>
						{:else}
							<span class="text-gray-900">{item.species}</span>
						{/if}
					</div>
					<div class="mt-1 text-sm text-gray-600">{item.thicknesses.join(', ')}</div>
					<div class="text-sm text-gray-600">{item.grades.join(', ')}</div>
					<div class="mt-1 text-sm">
						{#if item.inStock}
							<span class="font-medium text-gray-900">{formatPrice(item)}</span>
						{:else}
							<span class="text-gray-400 italic">Not in stock</span>
						{/if}
					</div>
				</div>
			{/each}
		</div>

		{#if filtered.length === 0}
			<div class="py-12 text-center">
				<p class="text-gray-400">No items match your filters</p>
				{#if hasFilters}
					<button onclick={clearAll} class="mt-2 text-sm text-amber-600 hover:text-amber-800">
						Clear all filters
					</button>
				{/if}
			</div>
		{/if}
	</div>

	<!-- Desktop table (>= sm) -->
	<div class="mx-auto hidden max-w-7xl px-4 py-4 sm:block sm:px-6 sm:py-6 lg:px-8">
		<div class="overflow-x-auto rounded-lg border border-gray-200 bg-white shadow-sm">
			<table class="min-w-full divide-y divide-gray-200">
				<thead>
					<tr class="bg-gray-50">
						<th
							class="px-6 py-3 text-left text-xs font-semibold tracking-wider text-gray-500 uppercase"
							>Species</th
						>
						<th
							class="px-6 py-3 text-left text-xs font-semibold tracking-wider text-gray-500 uppercase"
							>Thickness</th
						>
						<th
							class="px-6 py-3 text-left text-xs font-semibold tracking-wider text-gray-500 uppercase"
							>Grade</th
						>
						<th
							class="px-6 py-3 text-right text-xs font-semibold tracking-wider text-gray-500 uppercase"
							>Price / BF</th
						>
					</tr>
				</thead>
				<tbody class="divide-y divide-gray-100">
					{#each filtered as item, i}
						<tr class="transition-colors hover:bg-amber-50/40 {i % 2 ? 'bg-gray-50/50' : ''}">
							<td class="px-6 py-2.5 text-sm font-medium whitespace-nowrap">
								{#if item.url}
									<a
										href={item.url}
										target="_blank"
										rel="noopener noreferrer"
										class="text-amber-700 hover:text-amber-900 hover:underline"
									>
										{item.species}
									</a>
								{:else}
									<span class="text-gray-900">{item.species}</span>
								{/if}
							</td>
							<td class="px-6 py-2.5 text-sm text-gray-600">
								{item.thicknesses.join(', ')}
							</td>
							<td class="px-6 py-2.5 text-sm text-gray-600">
								{item.grades.join(', ')}
							</td>
							<td class="px-6 py-2.5 text-right text-sm whitespace-nowrap">
								{#if item.inStock}
									<span class="font-medium text-gray-900">{formatPrice(item)}</span>
								{:else}
									<span class="text-gray-400 italic">Not in stock</span>
								{/if}
							</td>
						</tr>
					{/each}
				</tbody>
			</table>

			{#if filtered.length === 0}
				<div class="py-12 text-center">
					<p class="text-gray-400">No items match your filters</p>
					{#if hasFilters}
						<button onclick={clearAll} class="mt-2 text-sm text-amber-600 hover:text-amber-800">
							Clear all filters
						</button>
					{/if}
				</div>
			{/if}
		</div>

		<p class="mt-4 text-center text-xs text-gray-400">
			Data sourced from
			<a
				href="https://www.hearnehardwoods.com/price-list/"
				target="_blank"
				rel="noopener noreferrer"
				class="underline hover:text-gray-600">hearnehardwoods.com</a
			>
		</p>
	</div>
</div>
