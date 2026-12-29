<script lang="ts">
	let { status } = $props<{ status: string }>();

	let colorClass = $derived(
		status.toLowerCase() === 'publish'
			? 'bg-emerald-100 text-emerald-800 border-emerald-200'
			: 'bg-gray-100 text-gray-800 border-gray-200'
	);
</script>

<span
	class="inline-flex items-center rounded-full border px-2 py-0.5 text-xs font-medium capitalize {colorClass}"
>
	{status}
</span>
