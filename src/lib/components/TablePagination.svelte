<script lang="ts">
	import type { Table } from '@tanstack/svelte-table';
	import type { Book } from '../types/book';
	import { ChevronLeft, ChevronRight, ChevronsLeft, ChevronsRight } from 'lucide-svelte';

	let { table } = $props<{ table: Table<Book> }>();
</script>

<div
	class="flex flex-col items-center justify-between gap-4 border-t border-gray-200 px-2 py-4 sm:flex-row"
>
	<!-- Page Size Selector -->
	<div class="flex items-center gap-2">
		<span class="text-sm text-gray-700">Tampilkan</span>
		<select
			class="rounded border-gray-300 py-1 pr-8 pl-2 text-sm focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 focus:outline-none"
			value={table.getState().pagination.pageSize}
			onchange={(e) => {
				table.setPageSize(Number((e.target as HTMLSelectElement).value));
			}}
		>
			{#each [10, 25, 50, 100] as size (size)}
				<option value={size}>{size}</option>
			{/each}
		</select>
		<span class="text-sm text-gray-700">baris</span>
	</div>

	<!-- Pagination Info -->
	<div class="flex-1 text-center text-sm text-gray-700 sm:flex-none sm:text-left">
		Halaman <span class="font-medium">{table.getState().pagination.pageIndex + 1}</span> dari
		<span class="font-medium">{table.getPageCount() || 1}</span>
		<span class="hidden md:inline">
			(Menampilkan baris
			<span class="font-medium">
				{table.getState().pagination.pageIndex * table.getState().pagination.pageSize +
					(table.getPrePaginationRowModel().rows.length > 0 ? 1 : 0)}
			</span>
			–
			<span class="font-medium">
				{Math.min(
					(table.getState().pagination.pageIndex + 1) * table.getState().pagination.pageSize,
					table.getPrePaginationRowModel().rows.length
				)}
			</span>
			dari <span class="font-medium">{table.getPrePaginationRowModel().rows.length}</span> data)
		</span>
	</div>

	<!-- Controls -->
	<div class="flex items-center gap-1">
		<button
			class="rounded-md border border-gray-300 p-1.5 text-gray-500 hover:bg-gray-50 focus-visible:ring-2 focus-visible:ring-indigo-500 focus-visible:outline-none disabled:cursor-not-allowed disabled:opacity-50"
			onclick={() => table.setPageIndex(0)}
			disabled={!table.getCanPreviousPage()}
			aria-label="Ke halaman pertama"
		>
			<ChevronsLeft size={18} />
		</button>
		<button
			class="rounded-md border border-gray-300 p-1.5 text-gray-500 hover:bg-gray-50 focus-visible:ring-2 focus-visible:ring-indigo-500 focus-visible:outline-none disabled:cursor-not-allowed disabled:opacity-50"
			onclick={() => table.previousPage()}
			disabled={!table.getCanPreviousPage()}
			aria-label="Halaman sebelumnya"
		>
			<ChevronLeft size={18} />
		</button>
		<button
			class="rounded-md border border-gray-300 p-1.5 text-gray-500 hover:bg-gray-50 focus-visible:ring-2 focus-visible:ring-indigo-500 focus-visible:outline-none disabled:cursor-not-allowed disabled:opacity-50"
			onclick={() => table.nextPage()}
			disabled={!table.getCanNextPage()}
			aria-label="Halaman selanjutnya"
		>
			<ChevronRight size={18} />
		</button>
		<button
			class="rounded-md border border-gray-300 p-1.5 text-gray-500 hover:bg-gray-50 focus-visible:ring-2 focus-visible:ring-indigo-500 focus-visible:outline-none disabled:cursor-not-allowed disabled:opacity-50"
			onclick={() => table.setPageIndex(table.getPageCount() - 1)}
			disabled={!table.getCanNextPage()}
			aria-label="Ke halaman terakhir"
		>
			<ChevronsRight size={18} />
		</button>
	</div>
</div>
