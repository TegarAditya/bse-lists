<script lang="ts">
	import './layout.css';
	import favicon from '$lib/assets/logo.svg';
	import logo from '$lib/assets/logo.png';
	import { onMount } from 'svelte';
	import { booksStore } from '$lib/stores/books.svelte';
	import { page } from '$app/stores';
	import { base } from '$app/paths';

	let { children } = $props();

	onMount(() => {
		booksStore.load();
	});
</script>

<svelte:head><link rel="icon" href={favicon} /></svelte:head>

<div class="min-h-screen bg-gray-50 font-sans text-gray-900">
	<nav class="sticky top-0 z-40 border-b border-gray-200 bg-white text-gray-900">
		<div class="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
			<div class="flex h-16 justify-between">
				<div class="flex">
					<div class="flex shrink-0 items-center">
						<img src={logo} alt="Logo" class="h-10 w-auto" />
					</div>
					<div class="hidden sm:-my-px sm:ml-6 sm:flex sm:space-x-8">
						<a
							// eslint-disable-next-line svelte/no-navigation-without-resolve
							href="{base}/"
							class="inline-flex items-center border-b-2 px-1 pt-1 text-sm font-medium {$page.url
								.pathname === '/'
								? 'border-indigo-500 text-gray-900'
								: 'border-transparent text-gray-500 hover:border-gray-300 hover:text-gray-700'}"
						>
							Tabel Buku
						</a>
						<a
							// eslint-disable-next-line svelte/no-navigation-without-resolve
							href="{base}/kalender"
							class="inline-flex items-center border-b-2 px-1 pt-1 text-sm font-medium {$page.url.pathname.startsWith(
								'/kalender'
							)
								? 'border-indigo-500 text-gray-900'
								: 'border-transparent text-gray-500 hover:border-gray-300 hover:text-gray-700'}"
						>
							Kalender Rilis
						</a>
					</div>
				</div>
			</div>
		</div>
	</nav>

	<main class="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
		{@render children()}
	</main>
</div>
