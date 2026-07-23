<script lang="ts">
	import { ExternalLink } from 'lucide-svelte';
	let { attachment } = $props<{ attachment: string }>();
</script>

<a
	href={attachment}
	target="_blank"
	rel="noopener noreferrer external"
	class="inline-flex items-center gap-1.5 rounded-md bg-indigo-600 px-3 py-1.5 text-xs font-semibold text-white transition-colors hover:bg-indigo-700 focus-visible:ring-2 focus-visible:ring-indigo-500 focus-visible:ring-offset-1"
>
	<ExternalLink size={14} />
	Lihat PDF
</a>
