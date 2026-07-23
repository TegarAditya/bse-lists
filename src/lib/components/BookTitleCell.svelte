<script lang="ts">
	let { title } = $props<{ title: string }>();
</script>

<div class="max-w-50 truncate font-medium text-gray-900 md:max-w-75 lg:max-w-md" {title}>
	{title}
</div>
