<script lang="ts">
	import { QrCode } from 'lucide-svelte';
	let { isbn } = $props<{ isbn: string }>();
	let qrUrl = $derived(
		isbn ? `https://bupin-qr.tegar.dev/api/qr/bse/${encodeURIComponent(isbn)}` : ''
	);
</script>

{#if isbn}
	<a
		href={qrUrl}
		target="_blank"
		rel="noopener noreferrer external"
		class="inline-flex items-center gap-1.5 rounded-md bg-emerald-600 px-3 py-1.5 text-xs font-semibold text-white transition-colors hover:bg-emerald-700 focus-visible:ring-2 focus-visible:ring-emerald-500 focus-visible:ring-offset-1"
	>
		<QrCode size={14} />
		Lihat QR
	</a>
{:else}
	<span class="text-xs text-gray-400">-</span>
{/if}
