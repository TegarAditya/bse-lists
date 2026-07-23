<div class="animate-pulse space-y-4 py-4">
	<div class="h-8 bg-gray-200 rounded w-1/4 mb-6"></div>
	
	<div class="overflow-x-auto">
		<div class="min-w-[800px] border border-gray-200 rounded-lg overflow-hidden">
			<!-- Header -->
			<div class="grid grid-cols-6 gap-4 p-4 bg-gray-50 border-b border-gray-200">
				{#each Array(6) as _}
					<div class="h-4 bg-gray-200 rounded"></div>
				{/each}
			</div>
			<!-- Rows -->
			{#each Array(5) as _}
				<div class="grid grid-cols-6 gap-4 p-4 border-b border-gray-100 last:border-b-0 items-center">
					<div class="h-16 w-12 bg-gray-200 rounded"></div>
					<div class="h-4 bg-gray-200 rounded w-3/4"></div>
					<div class="h-4 bg-gray-200 rounded w-1/2"></div>
					<div class="h-4 bg-gray-200 rounded w-1/2"></div>
					<div class="h-4 bg-gray-200 rounded w-2/3"></div>
					<div class="h-8 bg-gray-200 rounded w-full"></div>
				</div>
			{/each}
		</div>
	</div>
</div>
