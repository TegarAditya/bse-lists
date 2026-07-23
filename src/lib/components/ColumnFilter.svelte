<script lang="ts">
	import { ChevronDown, Filter } from 'lucide-svelte';

	let { label, options, value, onChange } = $props<{
		label: string;
		options: string[];
		value: string[];
		onChange: (newVal: string[]) => void;
	}>();

	let isOpen = $state(false);

	// simple single-level outside click could be added, but native select might be easier.
	// Guideline: "native <select> atau dropdown multi-select".
	// Let's use a native select with multiple for simplicity, but a custom multi-select checkbox list is better UX.

	function toggleOption(opt: string) {
		if (value.includes(opt)) {
			onChange(value.filter((v: string) => v !== opt));
		} else {
			onChange([...value, opt]);
		}
	}

	let containerRef: HTMLElement;

	// Click outside handler
	function handleOutsideClick(e: MouseEvent) {
		if (isOpen && containerRef && !containerRef.contains(e.target as Node)) {
			isOpen = false;
		}
	}
</script>

<svelte:window onclick={handleOutsideClick} />

<div bind:this={containerRef} class="column-filter-container relative inline-block text-left">
	<button
		type="button"
		onclick={() => (isOpen = !isOpen)}
		class="inline-flex w-full items-center justify-between gap-2 rounded-md border border-gray-300 bg-white px-3 py-2 text-sm font-medium text-gray-700 shadow-sm hover:bg-gray-50 focus:ring-2 focus:ring-indigo-500 focus:ring-offset-2 focus:outline-none {value.length >
		0
			? 'border-indigo-200 bg-indigo-50 text-indigo-700 hover:bg-indigo-100'
			: ''}"
	>
		<div class="flex items-center gap-1.5">
			<Filter size={14} class="text-gray-400 {value.length > 0 ? 'text-indigo-500' : ''}" />
			{label}
			{#if value.length > 0}
				<span
					class="ml-1 rounded-full bg-indigo-100 px-2 py-0.5 text-xs font-semibold text-indigo-700"
				>
					{value.length}
				</span>
			{/if}
		</div>
		<ChevronDown size={14} class="text-gray-400" />
	</button>

	{#if isOpen}
		<div
			class="ring-opacity-5 absolute right-0 z-50 mt-2 w-56 origin-top-right rounded-md bg-white shadow-lg ring-1 ring-black focus:outline-none"
		>
			<div class="max-h-60 overflow-y-auto py-1" role="menu">
				{#if options.length === 0}
					<div class="px-4 py-2 text-sm text-gray-500">Tidak ada opsi</div>
				{/if}
				{#each options as opt (opt)}
					<label
						class="flex cursor-pointer items-center gap-3 px-4 py-2 text-sm text-gray-700 hover:bg-gray-100"
					>
						<input
							type="checkbox"
							class="h-4 w-4 rounded border-gray-300 text-indigo-600 focus:ring-indigo-500"
							checked={value.includes(opt)}
							onchange={() => toggleOption(opt)}
						/>
						<span class="truncate" title={opt}>{opt || '(Kosong)'}</span>
					</label>
				{/each}
			</div>
			{#if value.length > 0}
				<div class="border-t border-gray-100 p-2">
					<button
						type="button"
						onclick={() => onChange([])}
						class="block w-full rounded px-4 py-1 text-center text-sm font-medium text-indigo-600 hover:bg-indigo-50"
					>
						Hapus Pilihan
					</button>
				</div>
			{/if}
		</div>
	{/if}
</div>
