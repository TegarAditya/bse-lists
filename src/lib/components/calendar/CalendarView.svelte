<script lang="ts">
	import { ChevronLeft, ChevronRight } from 'lucide-svelte';
	import type { Book } from '$lib/types/book';
	import CalendarDayCell from './CalendarDayCell.svelte';
	import CalendarLegend from './CalendarLegend.svelte';
	import DateReleasePanel from './DateReleasePanel.svelte';
	import { getMonthGrid } from '$lib/table/calendar-utils';

	let { year, month, groupedBooks, onNavigate } = $props<{
		year: number;
		month: number;
		groupedBooks: Map<string, Book[]>;
		onNavigate: (year: number, month: number) => void;
	}>();

	// Navigation Handlers
	function prevMonth() {
		if (month === 0) {
			onNavigate(year - 1, 11);
		} else {
			onNavigate(year, month - 1);
		}
	}

	function nextMonth() {
		if (month === 11) {
			onNavigate(year + 1, 0);
		} else {
			onNavigate(year, month + 1);
		}
	}

	// Calculate Grid
	let grid = $derived(getMonthGrid(year, month));

	// Drawer State
	let selectedDate = $state<string | null>(null);
	let selectedBooks = $state<Book[]>([]);

	function handleDayClick(dateString: string, books: Book[]) {
		selectedDate = dateString;
		selectedBooks = books;
	}

	function closeDrawer() {
		selectedDate = null;
		selectedBooks = [];
	}

	const months = [
		'Januari',
		'Februari',
		'Maret',
		'April',
		'Mei',
		'Juni',
		'Juli',
		'Agustus',
		'September',
		'Oktober',
		'November',
		'Desember'
	];
	const daysOfWeek = ['Sen', 'Sel', 'Rab', 'Kam', 'Jum', 'Sab', 'Min'];

	// Check if the current month has any releases
	let hasReleasesThisMonth = $derived(
		grid.some((d) => d.isCurrentMonth && groupedBooks.has(d.dateString))
	);
</script>

<div class="rounded-xl border border-gray-200 bg-white p-6 shadow-sm">
	<!-- Calendar Header -->
	<div class="mb-6 flex flex-col items-center justify-center gap-4 sm:flex-row">
		<div
			class="mt-4 flex w-full items-center justify-between rounded-lg border border-gray-200 bg-gray-50 p-1 sm:mt-0 sm:w-auto sm:justify-start"
		>
			<button
				type="button"
				onclick={prevMonth}
				class="rounded-md p-1.5 text-gray-500 transition-all hover:bg-white hover:text-indigo-600 hover:shadow-sm focus-visible:ring-2 focus-visible:ring-indigo-500 focus-visible:outline-none"
				aria-label="Bulan Sebelumnya"
			>
				<ChevronLeft size={20} />
			</button>

			<div
				class="relative flex h-8 w-32 items-center justify-center rounded-md transition-all focus-within:ring-2 focus-within:ring-indigo-500 hover:bg-white hover:shadow-sm"
			>
				<div
					class="pointer-events-none text-center text-sm font-bold tracking-wider text-gray-800 uppercase"
				>
					{months[month].substring(0, 3)}
					{year}
				</div>
				<input
					type="month"
					class="absolute inset-0 h-full w-full cursor-pointer opacity-0"
					value={`${year}-${String(month + 1).padStart(2, '0')}`}
					onclick={(e) => {
						try {
							e.currentTarget.showPicker();
						} catch (err) {
							// Ignored if browser doesn't support showPicker
							console.log(err);
						}
					}}
					onchange={(e) => {
						const val = (e.target as HTMLInputElement).value;
						if (val) {
							const [y, m] = val.split('-');
							onNavigate(Number(y), Number(m) - 1);
						}
					}}
					title="Pilih Bulan dan Tahun"
				/>
			</div>

			<button
				type="button"
				onclick={nextMonth}
				class="rounded-md p-1.5 text-gray-500 transition-all hover:bg-white hover:text-indigo-600 hover:shadow-sm focus-visible:ring-2 focus-visible:ring-indigo-500 focus-visible:outline-none"
				aria-label="Bulan Berikutnya"
			>
				<ChevronRight size={20} />
			</button>
		</div>
	</div>

	{#if !hasReleasesThisMonth}
		<div
			class="mb-4 rounded-lg border border-yellow-200 bg-yellow-50 px-4 py-2.5 text-center text-sm text-yellow-800"
		>
			Tidak ada buku yang dirilis pada bulan ini.
		</div>
	{/if}

	<!-- Calendar Grid -->
	<div class="ring-opacity-5 overflow-hidden rounded-lg border-b border-gray-200 ring-1 ring-black">
		<div class="grid grid-cols-7 gap-px bg-gray-200">
			<!-- Days Header -->
			{#each daysOfWeek as day (day)}
				<div
					class="bg-gray-50 py-2 text-center text-xs font-semibold tracking-wider text-gray-700 uppercase"
				>
					{day}
				</div>
			{/each}

			<!-- Days Cells -->
			{#each grid as dayInfo (dayInfo.dateString)}
				<div class="bg-white">
					<CalendarDayCell
						day={dayInfo}
						books={groupedBooks.get(dayInfo.dateString) || []}
						onClick={handleDayClick}
					/>
				</div>
			{/each}
		</div>
	</div>

	<CalendarLegend />
</div>

<DateReleasePanel
	isOpen={selectedDate !== null}
	dateString={selectedDate || ''}
	books={selectedBooks}
	onClose={closeDrawer}
/>
