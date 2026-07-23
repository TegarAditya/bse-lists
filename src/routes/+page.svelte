<script lang="ts">
	import { onMount } from 'svelte';
	import { booksStore } from '$lib/stores/books.svelte';
	import type { Book } from '$lib/types/book';
	import Fuse from 'fuse.js';
	import { fuseOptions } from '$lib/table/fuse-config';
	import { columns } from '$lib/table/columns';
	import { X } from 'lucide-svelte';
	import {
		createSvelteTable,
		getCoreRowModel,
		getSortedRowModel,
		getPaginationRowModel
	} from '@tanstack/svelte-table';
	import type {
		TableOptions,
		SortingState,
		PaginationState,
		VisibilityState
	} from '@tanstack/svelte-table';

	import TableSkeleton from '$lib/components/TableSkeleton.svelte';
	import ErrorState from '$lib/components/ErrorState.svelte';
	import EmptyState from '$lib/components/EmptyState.svelte';
	import TableToolbar from '$lib/components/TableToolbar.svelte';
	import ColumnFilter from '$lib/components/ColumnFilter.svelte';
	import DataTable from '$lib/components/DataTable.svelte';
	import TablePagination from '$lib/components/TablePagination.svelte';

	onMount(() => {
		if (booksStore.data.length === 0) {
			booksStore.load();
		}
	});

	// Filters State
	let filters = $state({
		level: [] as string[],
		class: [] as string[],
		subject: [] as string[],
		curriculum: [] as string[],
		publisher: [] as string[],
		status: [] as string[]
	});

	let searchTerm = $state('');

	// Table State
	let sorting = $state<SortingState>([]);
	let pagination = $state<PaginationState>({ pageIndex: 0, pageSize: 25 });
	let columnVisibility = $state<VisibilityState>({
		published_year: false
	});

	function resetPagination() {
		pagination = { ...pagination, pageIndex: 0 };
	}

	function handleSearchChange() {
		resetPagination();
	}

	function resetAllFilters() {
		filters = {
			level: [],
			class: [],
			subject: [],
			curriculum: [],
			publisher: [],
			status: []
		};
		searchTerm = '';
		resetPagination();
	}

	let hasActiveFilters = $derived(
		searchTerm.length > 0 || Object.values(filters).some((arr) => arr.length > 0)
	);

	function removeFilter(key: keyof typeof filters, val: string) {
		filters[key] = filters[key].filter((v) => v !== val);
		resetPagination();
	}

	// Filter options generator
	function getUniqueValues(data: Book[], key: keyof Book): string[] {
		const set = new SvelteSet<string>();
		for (const item of data) {
			const val = item[key];
			if (val) set.add(val as string);
		}
		return Array.from(set).sort(new Intl.Collator('id', { numeric: true, sensitivity: 'base' }).compare);
	}

	let filterOptions = $derived({
		level: getUniqueValues(booksStore.data, 'level'),
		class: getUniqueValues(booksStore.data, 'class'),
		subject: getUniqueValues(booksStore.data, 'subject'),
		curriculum: getUniqueValues(booksStore.data, 'curriculum'),
		publisher: getUniqueValues(booksStore.data, 'publisher'),
		status: getUniqueValues(booksStore.data, 'status')
	});

	// Pipeline Step 1: Column Filters
	let filteredData = $derived(
		booksStore.data.filter((book) => {
			if (filters.level.length && !filters.level.includes(book.level)) return false;
			if (filters.class.length && !filters.class.includes(book.class)) return false;
			if (filters.subject.length && !filters.subject.includes(book.subject)) return false;
			if (filters.curriculum.length && !filters.curriculum.includes(book.curriculum)) return false;
			if (filters.publisher.length && !filters.publisher.includes(book.publisher)) return false;
			if (filters.status.length && !filters.status.includes(book.status)) return false;
			return true;
		})
	);

	// Pipeline Step 2: Fuse Search
	let fuse = $derived(new Fuse(filteredData, fuseOptions));

	let finalData = $derived.by(() => {
		if (searchTerm.length >= 2) {
			return fuse.search(searchTerm).map((res) => res.item);
		}
		return filteredData;
	});

	import { writable } from 'svelte/store';
	import { untrack } from 'svelte';
	import { SvelteSet } from 'svelte/reactivity';

	let options = $derived<TableOptions<Book>>({
		data: finalData,
		columns,
		state: {
			sorting,
			pagination,
			columnVisibility
		},
		onSortingChange: (updater) => {
			if (typeof updater === 'function') {
				sorting = updater(sorting);
			} else {
				sorting = updater;
			}
		},
		onPaginationChange: (updater) => {
			if (typeof updater === 'function') {
				pagination = updater(pagination);
			} else {
				pagination = updater;
			}
		},
		onColumnVisibilityChange: (updater) => {
			if (typeof updater === 'function') {
				columnVisibility = updater(columnVisibility);
			} else {
				columnVisibility = updater;
			}
		},
		getCoreRowModel: getCoreRowModel(),
		getSortedRowModel: getSortedRowModel(),
		getPaginationRowModel: getPaginationRowModel()
	});

	const optionsStore = writable<TableOptions<Book>>(untrack(() => options));
	$effect(() => {
		optionsStore.set(options);
	});

	const tableStore = createSvelteTable(optionsStore);
</script>

<div class="min-h-screen bg-gray-50 font-sans text-gray-900">
	<div class="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
		<header class="mb-8">
			<h1 class="text-3xl font-bold tracking-tight text-gray-900">Katalog Buku BSE</h1>
			<p class="mt-2 text-sm text-gray-600">
				Cari dan filter koleksi buku sekolah elektronik dengan mudah dan cepat.
			</p>
		</header>

		{#if booksStore.loading}
			<TableSkeleton />
		{:else if booksStore.error}
			<ErrorState message={booksStore.error} onRetry={() => booksStore.load()} />
		{:else}
			<!-- Toolbar -->
			<div
				class="relative z-20 space-y-4 rounded-t-xl border border-b-0 border-gray-200 bg-white p-4"
			>
				<TableToolbar
					table={$tableStore}
					bind:searchTerm
					onSearchChange={handleSearchChange}
					{hasActiveFilters}
					onResetAll={resetAllFilters}
				/>

				<!-- Column Filters -->
				<div class="flex flex-wrap gap-2 border-t border-gray-100 pt-2">
					<ColumnFilter
						label="Jenjang"
						options={filterOptions.level}
						value={filters.level}
						onChange={(val) => {
							filters.level = val;
							resetPagination();
						}}
					/>
					<ColumnFilter
						label="Kelas"
						options={filterOptions.class}
						value={filters.class}
						onChange={(val) => {
							filters.class = val;
							resetPagination();
						}}
					/>
					<ColumnFilter
						label="Mapel"
						options={filterOptions.subject}
						value={filters.subject}
						onChange={(val) => {
							filters.subject = val;
							resetPagination();
						}}
					/>
					<ColumnFilter
						label="Kurikulum"
						options={filterOptions.curriculum}
						value={filters.curriculum}
						onChange={(val) => {
							filters.curriculum = val;
							resetPagination();
						}}
					/>
					<ColumnFilter
						label="Penerbit"
						options={filterOptions.publisher}
						value={filters.publisher}
						onChange={(val) => {
							filters.publisher = val;
							resetPagination();
						}}
					/>
					<ColumnFilter
						label="Status"
						options={filterOptions.status}
						value={filters.status}
						onChange={(val) => {
							filters.status = val;
							resetPagination();
						}}
					/>
				</div>

				<!-- Active Filter Chips -->
				{#if Object.values(filters).some((arr) => arr.length > 0)}
					<div class="flex flex-wrap gap-2 pt-2">
						{#each Object.entries(filters) as [key, values] (key)}
							{#each values as val (val)}
								<span
									class="inline-flex items-center gap-1.5 rounded-full border border-indigo-200 bg-indigo-50 px-2.5 py-1 text-xs font-medium text-indigo-700"
								>
									<span class="font-semibold capitalize">{key}:</span>
									{val}
									<button
										type="button"
										class="rounded-full text-indigo-400 hover:text-indigo-600 focus-visible:ring-1 focus-visible:ring-indigo-500 focus-visible:outline-none"
										onclick={() => removeFilter(key as keyof typeof filters, val)}
										aria-label="Hapus filter {val}"
									>
										<X size={14} />
									</button>
								</span>
							{/each}
						{/each}
					</div>
				{/if}
			</div>

			<!-- Data Table -->
			{#if finalData.length === 0}
				<div class="border-x border-gray-200 bg-white">
					<EmptyState onReset={resetAllFilters} />
				</div>
			{:else}
				<div
					class="border-x border-gray-200 bg-white transition-opacity duration-200 {booksStore.loading
						? 'opacity-50'
						: 'opacity-100'}"
				>
					<DataTable table={$tableStore} />
				</div>
			{/if}

			<!-- Pagination -->
			<div class="overflow-hidden rounded-b-xl border border-gray-200 bg-white">
				<TablePagination table={$tableStore} />
			</div>
		{/if}
	</div>
</div>
