<script lang="ts">
	import type { Table } from '@tanstack/svelte-table';
	import type { Book } from '../types/book';
	import { ArrowDown, ArrowUp, ArrowUpDown } from 'lucide-svelte';

	let { table } = $props<{ table: Table<Book> }>();
</script>

<div class="w-full overflow-x-auto border-t border-b border-gray-200 bg-white">
	<table class="w-full min-w-200 border-collapse text-left whitespace-nowrap">
		<thead class="sticky top-0 z-10 border-b border-gray-200 bg-gray-50 text-gray-900">
			{#each table.getHeaderGroups() as headerGroup (headerGroup.id)}
				<tr>
					{#each headerGroup.headers as header (header.id)}
						<th
							scope="col"
							class="px-4 py-3 text-sm font-semibold
								{header.column.getCanSort()
								? 'group cursor-pointer transition-colors select-none hover:bg-gray-100 focus-visible:ring-2 focus-visible:ring-indigo-500 focus-visible:outline-none focus-visible:ring-inset'
								: ''}"
							onclick={header.column.getToggleSortingHandler()}
							onkeydown={(e) => {
								if (e.key === 'Enter' || e.key === ' ') {
									e.preventDefault();
									header.column.getToggleSortingHandler()?.(e);
								}
							}}
							tabindex={header.column.getCanSort() ? 0 : -1}
							aria-sort={header.column.getIsSorted() === 'asc'
								? 'ascending'
								: header.column.getIsSorted() === 'desc'
									? 'descending'
									: 'none'}
						>
							{#if !header.isPlaceholder}
								{const headerContent = $derived(
									typeof header.column.columnDef.header === 'function'
										? header.column.columnDef.header(header.getContext())
										: header.column.columnDef.header
								)}
								<div class="flex items-center gap-1.5">
									{#if headerContent && typeof headerContent === 'object' && headerContent.component}
										{const Comp = $derived(headerContent.component)}
										<Comp {...headerContent.props} />
									{:else}
										{headerContent}
									{/if}
									{#if header.column.getCanSort()}
										<span class="inline-flex flex-col opacity-100 transition-opacity">
											{#if header.column.getIsSorted() === 'asc'}
												<ArrowUp size={14} class="text-indigo-600" aria-label="Sortir ascending" />
											{:else if header.column.getIsSorted() === 'desc'}
												<ArrowDown
													size={14}
													class="text-indigo-600"
													aria-label="Sortir descending"
												/>
											{:else}
												<ArrowUpDown
													size={14}
													class="text-gray-400 opacity-0 group-hover:text-gray-500 group-hover:opacity-100"
													aria-label="Klik untuk menyortir"
												/>
											{/if}
										</span>
									{/if}
								</div>
							{/if}
						</th>
					{/each}
				</tr>
			{/each}
		</thead>
		<tbody class="divide-y divide-gray-100 bg-white">
			{#each table.getRowModel().rows as row (row.id + '-' + table
					.getVisibleLeafColumns()
					.map((c: { id: string }) => c.id)
					.join('-'))}
				<tr class="transition-colors hover:bg-indigo-50/50">
					{#each row.getVisibleCells() as cell (cell.id)}
						{const cellContent = $derived(
							typeof cell.column.columnDef.cell === 'function'
								? cell.column.columnDef.cell(cell.getContext())
								: cell.column.columnDef.cell
						)}
						<td class="px-4 py-3 align-middle text-sm text-gray-700">
							{#if cellContent && typeof cellContent === 'object' && cellContent.component}
								{const Comp = $derived(cellContent.component)}
								<Comp {...cellContent.props} />
							{:else}
								{cellContent}
							{/if}
						</td>
					{/each}
				</tr>
			{/each}
		</tbody>
	</table>
</div>
