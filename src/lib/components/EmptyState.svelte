<script lang="ts">
	import { SearchX } from 'lucide-svelte';

	let { onReset } = $props<{ onReset: () => void }>();
</script>

<div class="flex flex-col items-center justify-center py-16 px-4 text-center">
	<div class="bg-gray-100 p-4 rounded-full mb-4">
		<SearchX class="text-gray-400 w-10 h-10" />
	</div>
	<h3 class="text-lg font-semibold text-gray-900 mb-1">Tidak Ada Hasil</h3>
	<p class="text-sm text-gray-500 max-w-sm mb-6">
		Tidak ada buku yang cocok dengan pencarian atau filter Anda. Coba kurangi filter atau ubah kata kunci pencarian.
	</p>
	<button
		onclick={onReset}
		class="px-4 py-2 bg-indigo-50 text-indigo-700 font-medium rounded-lg hover:bg-indigo-100 transition-colors focus-visible:ring-2 focus-visible:ring-indigo-500 focus-visible:ring-offset-2"
	>
		Reset Filter
	</button>
</div>
