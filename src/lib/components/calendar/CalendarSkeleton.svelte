<div
	class="ring-opacity-5 grid grid-cols-7 gap-px overflow-hidden rounded-lg border-b border-gray-200 bg-gray-200 shadow ring-1 ring-black"
>
	<!-- Days header skeleton -->
	{#each { length: 7 }, i (i)}
		<!-- eslint-disable-next-line @typescript-eslint/no-unused-vars -->
		<div
			class="bg-gray-50 py-2 text-center text-xs leading-6 font-semibold text-gray-500 uppercase"
		>
			<div class="mx-auto h-4 w-8 animate-pulse rounded bg-gray-200"></div>
		</div>
	{/each}

	<!-- Calendar grid skeleton (35 cells) -->
	{#each { length: 35 }, i (i)}
		<!-- eslint-disable-next-line @typescript-eslint/no-unused-vars -->
		<div class="min-h-25 bg-white p-2">
			<div class="flex items-start justify-between">
				<div class="h-4 w-6 animate-pulse rounded bg-gray-200"></div>
				<div class="hidden h-5 w-5 animate-pulse rounded-full bg-gray-200 sm:block"></div>
			</div>
			<div class="mt-4 hidden space-y-2 sm:block">
				<div class="h-2 w-full animate-pulse rounded bg-gray-200"></div>
				<div class="h-2 w-2/3 animate-pulse rounded bg-gray-200"></div>
			</div>
		</div>
	{/each}
</div>
