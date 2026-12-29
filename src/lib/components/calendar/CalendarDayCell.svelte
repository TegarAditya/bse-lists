<script lang="ts">
	import type { DateInfo } from '$lib/table/calendar-utils';
	import type { Book } from '$lib/types/book';

	let {
		day,
		books = [],
		onClick
	} = $props<{
		day: DateInfo;
		books: Book[];
		onClick: (dateString: string, books: Book[]) => void;
	}>();

	let count = $derived(books.length);

	// Compute background and text colors based on count
	let intensityClass = $derived.by(() => {
		if (count === 0) return 'bg-white hover:bg-gray-50';
		if (count < 3) return 'bg-indigo-100 hover:bg-indigo-200 text-indigo-900 border-indigo-200';
		if (count < 10) return 'bg-indigo-300 hover:bg-indigo-400 text-indigo-900 border-indigo-400';
		if (count < 20) return 'bg-indigo-500 hover:bg-indigo-600 text-white border-indigo-600';
		return 'bg-indigo-700 hover:bg-indigo-800 text-white border-indigo-800';
	});

	let isMuted = $derived(!day.isCurrentMonth);
	let isToday = $derived(day.isToday);
</script>

{#if count > 0}
	<button
		type="button"
		onclick={() => onClick(day.dateString, books)}
		aria-label="{day.dateString}, {count} buku dirilis"
		class="min-h-20 w-full p-2 text-left transition-colors focus-visible:ring-2 focus-visible:ring-indigo-500 focus-visible:outline-none focus-visible:ring-inset sm:min-h-25 {intensityClass} {isMuted
			? 'opacity-50'
			: 'opacity-100'}"
	>
		<div class="flex h-full flex-col justify-between">
			<div class="flex w-full items-start justify-between">
				<span
					class="text-sm font-semibold {isToday
						? 'flex h-6 w-6 items-center justify-center rounded-full bg-indigo-600 text-white'
						: ''}"
				>
					{day.date.getDate()}
				</span>

				<span
					class="inline-flex items-center justify-center rounded-full bg-white/90 px-2 py-0.5 text-xs font-bold text-indigo-700 shadow-sm ring-1 ring-indigo-500/20 ring-inset"
				>
					+{count}
				</span>
			</div>

			<div class="mt-2 hidden truncate text-xs font-medium opacity-90 sm:block">
				{count} buku
			</div>
		</div>
	</button>
{:else}
	<div
		class="min-h-20 w-full bg-white p-2 text-left sm:min-h-25 {isMuted
			? 'bg-gray-50 text-gray-400'
			: 'text-gray-900'}"
	>
		<div class="flex items-start justify-between">
			<span
				class="text-sm {isToday
					? 'flex h-6 w-6 items-center justify-center rounded-full bg-indigo-600 font-semibold text-white'
					: ''}"
			>
				{day.date.getDate()}
			</span>
		</div>
	</div>
{/if}
