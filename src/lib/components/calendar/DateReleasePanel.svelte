<script lang="ts">
	import { X, Calendar, BookOpen, ExternalLink, ArrowRight } from 'lucide-svelte';
	import type { Book } from '$lib/types/book';

	let { isOpen, dateString, books, onClose } = $props<{
		isOpen: boolean;
		dateString: string;
		books: Book[];
		onClose: () => void;
	}>();

	function handleKeydown(e: KeyboardEvent) {
		if (e.key === 'Escape' && isOpen) {
			onClose();
		}
	}

	// Format date nicely (e.g. 15 Juli 2026)
	let formattedDate = $derived.by(() => {
		if (!dateString) return '';
		try {
			return new Intl.DateTimeFormat('id-ID', {
				day: 'numeric',
				month: 'long',
				year: 'numeric'
			}).format(new Date(dateString));
		} catch {
			return dateString;
		}
	});
</script>

<svelte:window onkeydown={handleKeydown} />

{#if isOpen}
	<!-- Backdrop -->
	<div
		class="fixed inset-0 z-50 bg-gray-900/50 backdrop-blur-sm transition-opacity"
		aria-hidden="true"
		onclick={onClose}
	></div>

	<!-- Drawer Panel -->
	<div
		class="fixed inset-y-0 right-0 z-50 flex w-full max-w-md transform flex-col bg-white shadow-2xl transition-transform duration-300"
		role="dialog"
		aria-modal="true"
		aria-labelledby="slide-over-title"
	>
		<!-- Header -->
		<div class="flex items-center justify-between border-b border-gray-200 px-4 py-4 sm:px-6">
			<div>
				<h2 id="slide-over-title" class="text-lg font-semibold text-gray-900">Buku Dirilis</h2>
				<div class="mt-1 flex items-center gap-1.5 text-sm text-gray-500">
					<Calendar size={14} />
					<span>{formattedDate}</span>
					<span
						class="ml-2 inline-flex items-center rounded-full bg-indigo-100 px-2 py-0.5 text-xs font-medium text-indigo-700"
					>
						{books.length} buku
					</span>
				</div>
			</div>
			<button
				type="button"
				onclick={onClose}
				class="rounded-md bg-white p-2 text-gray-400 transition-colors hover:bg-gray-100 hover:text-gray-500 focus:ring-2 focus:ring-indigo-500 focus:outline-none"
			>
				<span class="sr-only">Tutup panel</span>
				<X size={20} />
			</button>
		</div>

		<!-- List of books -->
		<div class="relative flex-1 overflow-y-auto px-4 py-6 sm:px-6">
			<ul class="space-y-4">
				{#each books as book (book.id)}
					<li
						class="group flex gap-4 rounded-lg border border-gray-200 bg-white p-3 shadow-sm transition-shadow hover:border-indigo-200 hover:shadow-md"
					>
						<!-- Optional Cover Thumbnail (using placeholder if none) -->
						<div class="shrink-0">
							<div
								class="flex h-16 w-12 items-center justify-center rounded-md border border-gray-200 bg-gray-100"
							>
								<BookOpen size={20} class="text-gray-400" />
							</div>
						</div>

						<div class="flex min-w-0 flex-1 flex-col justify-between">
							<div>
								<h3 class="line-clamp-2 text-sm font-medium text-gray-900" title={book.title}>
									{book.title}
								</h3>
								<div class="mt-1 flex flex-wrap gap-1.5">
									<span
										class="inline-flex items-center rounded bg-gray-100 px-1.5 py-0.5 text-[10px] font-medium text-gray-600"
									>
										{book.level}
									</span>
									<span
										class="inline-flex items-center rounded bg-indigo-50 px-1.5 py-0.5 text-[10px] font-medium text-indigo-700"
									>
										{book.subject}
									</span>
								</div>
							</div>

							<div class="mt-2 text-right">
								<!-- eslint-disable-next-line svelte/valid-compile -->
								<a
									href={book.attachment}
									target="_blank"
									rel="noopener noreferrer external"
									class="inline-flex items-center gap-1 text-xs font-semibold text-indigo-600 hover:text-indigo-800"
								>
									Lihat PDF
									<ExternalLink size={12} />
								</a>
							</div>
						</div>
					</li>
				{/each}
			</ul>
		</div>

		<!-- Footer actions -->
		<div class="border-t border-gray-200 bg-gray-50 px-4 py-4 sm:px-6">
			<!-- Link to table filtered by date (for future implementation or just redirect) -->
			<!-- svelte-ignore a11y_missing_attribute -->
			<a
				href="/"
				class="flex w-full items-center justify-center gap-2 rounded-md bg-indigo-600 px-3 py-2 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-indigo-500 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-600"
			>
				Lihat Semua di Tabel
				<ArrowRight size={16} />
			</a>
		</div>
	</div>
{/if}
