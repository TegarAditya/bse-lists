<script lang="ts">
	import { AlertTriangle, RefreshCw } from 'lucide-svelte';

	let { message, onRetry } = $props<{ message: string; onRetry: () => void }>();
</script>

<div class="flex flex-col items-center justify-center py-16 px-4 text-center">
	<div class="bg-red-100 p-4 rounded-full mb-4">
		<AlertTriangle class="text-red-600 w-8 h-8" />
	</div>
	<h3 class="text-lg font-bold text-gray-900 mb-2">Gagal Memuat Data</h3>
	<p class="text-sm text-gray-600 max-w-md mb-6">{message}</p>
	<button
		onclick={onRetry}
		class="inline-flex items-center gap-2 px-4 py-2 bg-gray-900 text-white rounded-lg hover:bg-gray-800 transition-colors focus-visible:ring-2 focus-visible:ring-gray-900 focus-visible:ring-offset-2"
	>
		<RefreshCw size={16} />
		Coba Lagi
	</button>
</div>
