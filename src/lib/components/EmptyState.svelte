<script lang="ts">
	import { SearchX } from 'lucide-svelte';

	let { onReset } = $props<{ onReset: () => void }>();
</script>

<div class="flex flex-col items-center justify-center px-4 py-16 text-center">
	<div class="mb-4 rounded-full bg-gray-100 p-4">
		<SearchX class="h-10 w-10 text-gray-400" />
	</div>
	<h3 class="mb-1 text-lg font-semibold text-gray-900">Tidak Ada Hasil</h3>
	<p class="mb-6 max-w-sm text-sm text-gray-500">
		Tidak ada buku yang cocok dengan pencarian atau filter Anda. Coba kurangi filter atau ubah kata
		kunci pencarian.
	</p>
	<button
		onclick={onReset}
		class="rounded-lg bg-indigo-50 px-4 py-2 font-medium text-indigo-700 transition-colors hover:bg-indigo-100 focus-visible:ring-2 focus-visible:ring-indigo-500 focus-visible:ring-offset-2"
	>
		Reset Filter
	</button>
</div>
