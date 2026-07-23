<script lang="ts">
	import { ChevronLeft, ChevronRight, Calendar as CalendarIcon } from 'lucide-svelte';
	import type { DateInfo } from '$lib/table/calendar-utils';
	import type { Book } from '$lib/types/book';
	import CalendarDayCell from './CalendarDayCell.svelte';
	import CalendarLegend from './CalendarLegend.svelte';
	import DateReleasePanel from './DateReleasePanel.svelte';
	import { getMonthGrid } from '$lib/table/calendar-utils';

	let {
		year,
		month,
		groupedBooks,
		onNavigate
	} = $props<{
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

	function goToToday() {
		const today = new Date();
		onNavigate(today.getFullYear(), today.getMonth());
	}

	function handleYearChange(e: Event) {
		const target = e.target as HTMLSelectElement;
		onNavigate(Number(target.value), month);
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
		'Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni',
		'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember'
	];
	const daysOfWeek = ['Sen', 'Sel', 'Rab', 'Kam', 'Jum', 'Sab', 'Min'];

	// Generate a list of years for the dropdown (e.g. 2010 to current year + 1)
	let currentYear = new Date().getFullYear();
	let yearOptions = Array.from({ length: currentYear - 2010 + 2 }, (_, i) => 2010 + i);
	
	// Check if the current month has any releases
	let hasReleasesThisMonth = $derived(
		grid.some(d => d.isCurrentMonth && groupedBooks.has(d.dateString))
	);
</script>

<div class="bg-white p-6 rounded-xl border border-gray-200 shadow-sm">
	<!-- Calendar Header -->
	<div class="flex flex-col sm:flex-row items-center justify-between gap-4 mb-6">
		<div class="flex flex-col items-start">
			<h2 class="text-xl font-bold text-gray-900 flex items-center gap-2">
				<CalendarIcon size={24} class="text-indigo-600" />
				{months[month]} {year}
			</h2>
			<p class="text-sm text-gray-500 mt-1">
				Menampilkan kalender tanggal rilis buku
			</p>
		</div>

		<div class="flex items-center gap-2 w-full sm:w-auto overflow-x-auto pb-2 sm:pb-0">
			<button
				type="button"
				onclick={goToToday}
				class="whitespace-nowrap px-3 py-1.5 text-sm font-medium text-indigo-700 bg-indigo-50 hover:bg-indigo-100 rounded-md transition-colors"
			>
				Bulan Ini
			</button>

			<div class="h-6 w-px bg-gray-300 mx-1"></div>

			<button
				type="button"
				onclick={prevMonth}
				class="p-1.5 text-gray-500 hover:text-gray-700 hover:bg-gray-100 rounded-md transition-colors focus-visible:ring-2 focus-visible:ring-indigo-500 focus-visible:outline-none"
				aria-label="Bulan Sebelumnya"
			>
				<ChevronLeft size={20} />
			</button>

			<select
				value={year}
				onchange={handleYearChange}
				class="block w-24 rounded-md border border-gray-300 py-1.5 pl-3 pr-8 text-sm focus:border-indigo-500 focus:outline-none focus:ring-1 focus:ring-indigo-500"
				aria-label="Pilih Tahun"
			>
				{#each yearOptions as yr}
					<option value={yr}>{yr}</option>
				{/each}
			</select>

			<button
				type="button"
				onclick={nextMonth}
				class="p-1.5 text-gray-500 hover:text-gray-700 hover:bg-gray-100 rounded-md transition-colors focus-visible:ring-2 focus-visible:ring-indigo-500 focus-visible:outline-none"
				aria-label="Bulan Berikutnya"
			>
				<ChevronRight size={20} />
			</button>
		</div>
	</div>

	{#if !hasReleasesThisMonth}
		<div class="mb-4 text-center rounded-lg bg-yellow-50 py-2.5 px-4 text-sm text-yellow-800 border border-yellow-200">
			Tidak ada buku yang dirilis pada bulan ini.
		</div>
	{/if}

	<!-- Calendar Grid -->
	<div class="ring-1 ring-black ring-opacity-5 rounded-lg overflow-hidden border-b border-gray-200">
		<div class="grid grid-cols-7 gap-px bg-gray-200">
			<!-- Days Header -->
			{#each daysOfWeek as day}
				<div class="bg-gray-50 py-2 text-center text-xs font-semibold uppercase tracking-wider text-gray-700">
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
