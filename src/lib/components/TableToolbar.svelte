<script lang="ts">
	import { Search, X, Columns, RotateCcw } from 'lucide-svelte';
	import type { Table } from '@tanstack/svelte-table';
	import type { Book } from '../types/book';

	let {
		table,
		searchTerm = $bindable(''),
		onSearchChange,
		hasActiveFilters,
		onResetAll
	} = $props<{
		table: Table<Book>;
		searchTerm: string;
		onSearchChange: () => void;
		hasActiveFilters: boolean;
		onResetAll: () => void;
	}>();

	let localSearch = $state(searchTerm);
	let timeout: ReturnType<typeof setTimeout> | null = null;

	function handleInput(e: Event) {
		const val = (e.target as HTMLInputElement).value;
		localSearch = val;
		if (timeout) clearTimeout(timeout);
		timeout = setTimeout(() => {
			searchTerm = val;
			onSearchChange();
		}, 300);
	}

	function clearSearch() {
		localSearch = '';
		if (timeout) clearTimeout(timeout);
		searchTerm = '';
		onSearchChange();
	}

	let isColumnMenuOpen = $state(false);

	let containerRef: HTMLElement;

	function handleOutsideClick(e: MouseEvent) {
		if (isColumnMenuOpen && containerRef && !containerRef.contains(e.target as Node)) {
			isColumnMenuOpen = false;
		}
	}
</script>

<svelte:window onclick={handleOutsideClick} />

<div class="flex flex-col justify-between gap-4 py-4 sm:flex-row">
	<!-- Search Box -->
	<div class="relative w-full sm:max-w-md">
		<div class="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3">
			<Search size={18} class="text-gray-400" />
		</div>
		<input
			type="text"
			class="block w-full rounded-md border border-gray-300 py-2 pr-10 pl-10 text-sm shadow-sm focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 focus:outline-none"
			placeholder="Cari Judul Buku..."
			value={localSearch}
			oninput={handleInput}
		/>
		{#if localSearch.length > 0}
			<button
				type="button"
				class="absolute inset-y-0 right-0 flex items-center pr-3"
				onclick={clearSearch}
				aria-label="Bersihkan pencarian"
			>
				<X size={16} class="text-gray-400 hover:text-gray-600" />
			</button>
		{/if}
	</div>

	<!-- Actions -->
	<div class="flex items-center gap-2">
		{#if hasActiveFilters}
			<button
				type="button"
				onclick={onResetAll}
				class="inline-flex items-center gap-1.5 rounded-md bg-red-50 px-3 py-2 text-sm font-medium text-red-600 transition-colors hover:bg-red-100"
			>
				<RotateCcw size={16} />
				Reset semua filter
			</button>
		{/if}

		<!-- Column Visibility Toggle -->
		<div bind:this={containerRef} class="column-visibility-menu relative inline-block text-left">
			<button
				type="button"
				onclick={() => (isColumnMenuOpen = !isColumnMenuOpen)}
				class="inline-flex items-center gap-2 rounded-md border border-gray-300 bg-white px-3 py-2 text-sm font-medium text-gray-700 shadow-sm hover:bg-gray-50 focus:ring-2 focus:ring-indigo-500 focus:ring-offset-2 focus:outline-none"
			>
				<Columns size={16} class="text-gray-500" />
				Kolom
			</button>

			{#if isColumnMenuOpen}
				<div
					class="ring-opacity-5 absolute right-0 z-50 mt-2 w-56 origin-top-right rounded-md bg-white shadow-lg ring-1 ring-black"
				>
					<div class="space-y-1 p-2">
						<div class="px-2 py-1 text-xs font-semibold tracking-wider text-gray-500 uppercase">
							Tampilkan Kolom
						</div>
						{#each table.getAllLeafColumns() as column (column)}
							<label
								class="flex cursor-pointer items-center gap-3 rounded px-2 py-1.5 text-sm text-gray-700 hover:bg-gray-100"
							>
								<input
									type="checkbox"
									class="h-4 w-4 rounded border-gray-300 text-indigo-600 focus:ring-indigo-500"
									checked={column.getIsVisible()}
									onchange={column.getToggleVisibilityHandler()}
								/>
								<span>{column.columnDef.header as string}</span>
							</label>
						{/each}
					</div>
				</div>
			{/if}
		</div>
	</div>
</div>
