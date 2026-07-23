<script lang="ts">
	let { src, alt } = $props<{ src: string; alt: string }>();
</script>

<img
	{src}
	{alt}
	loading="lazy"
	class="aspect-3/4 h-auto w-14 rounded border border-gray-200 bg-gray-100 object-cover shadow-sm"
/>
