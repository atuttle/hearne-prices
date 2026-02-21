<script lang="ts">
	import { onMount } from 'svelte';

	interface Props {
		label: string;
		options: string[];
		selected: string[];
	}

	let { label, options, selected = $bindable([]) }: Props = $props();
	let open = $state(false);
	let search = $state('');
	let wrapper: HTMLDivElement;

	const filtered = $derived(
		search ? options.filter((o) => o.toLowerCase().includes(search.toLowerCase())) : options
	);

	const buttonText = $derived(
		selected.length === 0 ? `All ${label}` : `${label} (${selected.length})`
	);

	function toggle(option: string) {
		if (selected.includes(option)) {
			selected = selected.filter((s) => s !== option);
		} else {
			selected = [...selected, option];
		}
	}

	function clear() {
		selected = [];
		search = '';
	}

	function handleClickOutside(e: MouseEvent) {
		if (wrapper && !wrapper.contains(e.target as Node)) {
			open = false;
			search = '';
		}
	}

	function handleKeydown(e: KeyboardEvent) {
		if (e.key === 'Escape') {
			open = false;
			search = '';
		}
	}

	onMount(() => {
		document.addEventListener('click', handleClickOutside);
		document.addEventListener('keydown', handleKeydown);
		return () => {
			document.removeEventListener('click', handleClickOutside);
			document.removeEventListener('keydown', handleKeydown);
		};
	});
</script>

<div class="relative" bind:this={wrapper}>
	<button
		type="button"
		class="flex items-center gap-2 rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm font-medium text-gray-700 shadow-sm transition hover:bg-gray-50 focus:ring-2 focus:ring-amber-500 focus:outline-none {selected.length
			? 'border-amber-400 ring-1 ring-amber-200'
			: ''}"
		onclick={() => {
			open = !open;
		}}
	>
		{buttonText}
		<svg
			class="h-4 w-4 transition-transform {open ? 'rotate-180' : ''}"
			fill="none"
			stroke="currentColor"
			viewBox="0 0 24 24"
		>
			<path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 9l-7 7-7-7" />
		</svg>
	</button>

	{#if open}
		<div
			class="absolute left-0 z-50 mt-1 w-64 rounded-lg border border-gray-200 bg-white shadow-lg"
		>
			<div class="border-b border-gray-100 p-2">
				<input
					type="text"
					placeholder="Search {label.toLowerCase()}..."
					bind:value={search}
					class="w-full rounded border border-gray-200 px-3 py-1.5 text-sm focus:border-amber-500 focus:ring-1 focus:ring-amber-500 focus:outline-none"
				/>
			</div>
			{#if selected.length > 0}
				<div class="border-b border-gray-100 px-3 py-1.5">
					<button type="button" class="text-xs text-amber-600 hover:text-amber-800" onclick={clear}>
						Clear selection
					</button>
				</div>
			{/if}
			<div class="max-h-60 overflow-y-auto p-1">
				{#each filtered as option}
					<label
						class="flex cursor-pointer items-center gap-2 rounded px-3 py-1.5 text-sm hover:bg-gray-50"
					>
						<input
							type="checkbox"
							checked={selected.includes(option)}
							onchange={() => toggle(option)}
							class="rounded border-gray-300 text-amber-600 focus:ring-amber-500"
						/>
						{option}
					</label>
				{/each}
				{#if filtered.length === 0}
					<p class="px-3 py-2 text-sm text-gray-400">No matches</p>
				{/if}
			</div>
		</div>
	{/if}
</div>
