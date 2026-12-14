<script lang="ts">
	import { Badge } from '../../primitives/badge/index.js';
	import { Card, CardContent, CardHeader, CardTitle } from '../../primitives/card/index.js';
	import { cn } from '../../lib/utils.js';

	interface Props {
		title?: string;
		meta: string;
		badges?: string[];
		class?: string;
	}

	let {
		title = 'Dropped files',
		meta,
		badges = ['Drop', 'Online'],
		class: className
	}: Props = $props();
</script>

<Card
	class={cn('mdf-dropped-files gap-2 py-3', className)}
	role="status"
	data-slot="dropped-files-status"
>
	<CardHeader class="px-4 py-0 gap-1">
		<div class="flex items-center justify-between gap-2">
			<CardTitle class="text-sm font-semibold">{title}</CardTitle>
			<div class="flex flex-wrap gap-1">
				{#each badges as b (b)}
					<Badge variant="secondary" class="rounded-full px-2 text-xs font-medium">{b}</Badge>
				{/each}
			</div>
		</div>
	</CardHeader>
	<CardContent class="px-4 py-0">
		<p class="text-muted-foreground m-0 text-xs">{meta}</p>
	</CardContent>
</Card>
