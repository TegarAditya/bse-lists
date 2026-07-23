<script lang="ts">
	import { page } from '$app/stores';
	import { goto } from '$app/navigation';
	import { booksStore } from '$lib/stores/books.svelte';
	import { groupByDate } from '$lib/table/calendar-utils';

	import CalendarView from '$lib/components/calendar/CalendarView.svelte';
	import CalendarSkeleton from '$lib/components/calendar/CalendarSkeleton.svelte';
	import ErrorState from '$lib/components/ErrorState.svelte';

	// Compute active year and month from URL or default to current date
	let currentYear = $derived(
		$page.url.searchParams.has('tahun')
			? parseInt($page.url.searchParams.get('tahun') || '', 10)
			: new Date().getFullYear()
	);

	let currentMonth = $derived(
		$page.url.searchParams.has('bulan')
			? parseInt($page.url.searchParams.get('bulan') || '', 10) - 1 // URL is 1-indexed (1-12)
			: new Date().getMonth()
	);

	// Safe fallback if parsing fails
	let safeYear = $derived(isNaN(currentYear) ? new Date().getFullYear() : currentYear);
	let safeMonth = $derived(
		isNaN(currentMonth) || currentMonth < 0 || currentMonth > 11
			? new Date().getMonth()
			: currentMonth
	);

	// Group books by date (calculated once from derived state)
	let groupedBooks = $derived(groupByDate(booksStore.data));

	// Navigate and sync with URL
	function handleNavigate(year: number, month: number) {
		const url = new URL($page.url);
		url.searchParams.set('tahun', year.toString());
		url.searchParams.set('bulan', (month + 1).toString()); // Store as 1-indexed
		// eslint-disable-next-line svelte/no-navigation-without-resolve
		goto(url.toString(), { keepFocus: true, replaceState: true });
	}
</script>

<svelte:head>
	<title>Kalender Rilis Buku - BSE</title>
</svelte:head>

<div class="mb-8">
	<h1 class="text-3xl font-bold tracking-tight text-gray-900">Kalender Rilis BSE</h1>
	<p class="mt-2 text-sm text-gray-600">
		Lihat rekapitulasi waktu perilisan buku pada sistem berdasarkan tanggal submit.
	</p>
</div>

{#if booksStore.error}
	<ErrorState message={booksStore.error} onRetry={() => booksStore.load()} />
{:else if booksStore.loading}
	<CalendarSkeleton />
{:else}
	<CalendarView year={safeYear} month={safeMonth} {groupedBooks} onNavigate={handleNavigate} />
{/if}
