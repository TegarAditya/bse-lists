<div class="animate-pulse space-y-4 py-4">
	<div class="mb-6 h-8 w-1/4 rounded bg-gray-200"></div>

	<div class="overflow-x-auto">
		<div class="min-w-200 overflow-hidden rounded-lg border border-gray-200">
			<!-- Header -->
			<div class="grid grid-cols-6 gap-4 border-b border-gray-200 bg-gray-50 p-4">
				{#each Array(6)}
					<div class="h-4 rounded bg-gray-200"></div>
				{/each}
			</div>
			<!-- Rows -->
			{#each Array(5)}
				<div
					class="grid grid-cols-6 items-center gap-4 border-b border-gray-100 p-4 last:border-b-0"
				>
					<div class="h-16 w-12 rounded bg-gray-200"></div>
					<div class="h-4 w-3/4 rounded bg-gray-200"></div>
					<div class="h-4 w-1/2 rounded bg-gray-200"></div>
					<div class="h-4 w-1/2 rounded bg-gray-200"></div>
					<div class="h-4 w-2/3 rounded bg-gray-200"></div>
					<div class="h-8 w-full rounded bg-gray-200"></div>
				</div>
			{/each}
		</div>
	</div>
</div>
