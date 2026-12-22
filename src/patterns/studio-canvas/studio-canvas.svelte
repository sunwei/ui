<script lang="ts">
	import type { Snippet } from 'svelte';
	import { cn } from '../../lib/utils.js';

	interface Props {
		/** Optional tools row above the stage (e.g. DeployPreview toolbar) */
		toolbar?: Snippet;
		/** Center stage children (mobile phone preview) */
		align?: 'stretch' | 'center';
		/** Drag-resize cursor while phone width is being adjusted */
		resizing?: boolean;
		class?: string;
		children: Snippet;
	}

	let {
		toolbar,
		align = 'stretch',
		resizing = false,
		class: className,
		children
	}: Props = $props();
</script>

<!-- Shared right-pane stage: gray canvas + padding. Card / frame content is children. -->
<div
	class={cn(
		'mdf-studio-canvas',
		align === 'center' && 'mdf-studio-canvas--center',
		resizing && 'mdf-studio-canvas--resizing',
		className
	)}
	data-slot="studio-canvas"
>
	{#if toolbar}
		<div class="mdf-studio-canvas__toolbar">
			{@render toolbar()}
		</div>
	{/if}
	<div class="mdf-studio-canvas__stage">
		{@render children()}
	</div>
</div>

<style>
	.mdf-studio-canvas {
		display: flex;
		flex-direction: column;
		min-width: 0;
		min-height: 0;
		height: 100%;
		padding: 0.85rem 1.25rem 1.15rem;
		gap: 0.75rem;
		background: var(--mdf-studio-canvas-bg, var(--mdf-muted));
		box-sizing: border-box;
	}

	.mdf-studio-canvas--center {
		align-items: center;
	}

	.mdf-studio-canvas--resizing {
		user-select: none;
		cursor: ew-resize;
	}

	.mdf-studio-canvas__toolbar {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		justify-content: space-between;
		gap: 0.65rem;
		width: 100%;
		flex-shrink: 0;
	}

	.mdf-studio-canvas__stage {
		display: flex;
		flex-direction: column;
		flex: 1;
		min-width: 0;
		min-height: 0;
		width: 100%;
	}

	.mdf-studio-canvas--center .mdf-studio-canvas__stage {
		align-items: center;
		justify-content: flex-start;
		width: 100%;
		max-width: 100%;
		container-type: size;
		overflow: hidden;
	}
</style>
