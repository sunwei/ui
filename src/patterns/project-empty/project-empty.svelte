<script lang="ts">
	import FolderCodeIcon from '@lucide/svelte/icons/folder-code';
	import {
		Empty,
		EmptyDescription,
		EmptyHeader,
		EmptyMedia,
		EmptyTitle
	} from '../../primitives/empty/index.js';
	import { cn } from '../../lib/utils.js';

	interface Props {
		title?: string;
		description?: string;
		class?: string;
	}

	let {
		title = 'No Projects Yet',
		description = "You haven't created any projects yet. Get started by creating your first project.",
		class: className
	}: Props = $props();
</script>

<div class={cn('mdf-project-empty', className)} data-slot="project-empty">
	<Empty>
		<EmptyHeader>
			<EmptyMedia variant="icon">
				<FolderCodeIcon />
			</EmptyMedia>
			<EmptyTitle>{title}</EmptyTitle>
			<EmptyDescription>{description}</EmptyDescription>
		</EmptyHeader>
	</Empty>
</div>

<style>
	.mdf-project-empty {
		display: flex;
		flex: 1 1 auto;
		align-items: center;
		justify-content: center;
		width: 100%;
		min-height: min(28rem, 60vh);
	}
</style>
