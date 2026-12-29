<script lang="ts">
	import { AlertTriangle, RefreshCw } from 'lucide-svelte';

	let { message, onRetry } = $props<{ message: string; onRetry: () => void }>();
</script>

<div class="flex flex-col items-center justify-center px-4 py-16 text-center">
	<div class="mb-4 rounded-full bg-red-100 p-4">
		<AlertTriangle class="h-8 w-8 text-red-600" />
	</div>
	<h3 class="mb-2 text-lg font-bold text-gray-900">Gagal Memuat Data</h3>
	<p class="mb-6 max-w-md text-sm text-gray-600">{message}</p>
	<button
		onclick={onRetry}
		class="inline-flex items-center gap-2 rounded-lg bg-gray-900 px-4 py-2 text-white transition-colors hover:bg-gray-800 focus-visible:ring-2 focus-visible:ring-gray-900 focus-visible:ring-offset-2"
	>
		<RefreshCw size={16} />
		Coba Lagi
	</button>
</div>
