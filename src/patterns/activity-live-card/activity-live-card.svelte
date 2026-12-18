<script lang="ts">
	import type { Snippet } from 'svelte';
	import { Badge } from '../../primitives/badge/index.js';
	import { cn } from '../../lib/utils.js';

	interface Props {
		title?: string;
		deployTitle: string;
		meta?: string;
		class?: string;
		links?: Snippet;
		actions?: Snippet;
		summary?: Snippet;
	}

	let {
		title = "What's live now",
		deployTitle,
		meta,
		class: className,
		links,
		actions,
		summary
	}: Props = $props();
</script>

<section class={cn('mdf-activity-live', className)} data-slot="activity-live-card">
	<header class="mdf-activity-live__head">
		<h3 class="mdf-activity-live__eyebrow">
			{title}
			<Badge
				variant="secondary"
				class="border-0 bg-emerald-50 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-200"
			>
				Live
			</Badge>
		</h3>
		<p class="mdf-activity-live__title">{deployTitle}</p>
		{#if meta}
			<p class="mdf-activity-live__meta">{meta}</p>
		{/if}
	</header>

	{#if links}
		<div class="mdf-activity-live__links">
			{@render links()}
		</div>
	{/if}

	{#if actions}
		<div class="mdf-activity-live__actions">
			{@render actions()}
		</div>
	{/if}

	{#if summary}
		<div class="mdf-activity-live__summary">
			{@render summary()}
		</div>
	{/if}
</section>

<style>
	.mdf-activity-live {
		display: flex;
		flex-direction: column;
		gap: 0.75rem;
		padding: 1rem 1.15rem;
		border: 1px solid var(--border, #e2e8f0);
		border-radius: 0.875rem;
		background: var(--background, #fff);
	}

	.mdf-activity-live__eyebrow {
		display: inline-flex;
		align-items: center;
		gap: 0.45rem;
		margin: 0;
		font-size: 0.875rem;
		font-weight: 600;
	}

	.mdf-activity-live__title {
		margin: 0.45rem 0 0;
		font-size: 1rem;
		font-weight: 600;
	}

	.mdf-activity-live__meta {
		margin: 0.2rem 0 0;
		font-size: 0.875rem;
		color: var(--muted-foreground, #64748b);
	}

	.mdf-activity-live__links,
	.mdf-activity-live__actions {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		gap: 0.45rem 0.85rem;
	}

	.mdf-activity-live__summary {
		padding-top: 0.75rem;
		border-top: 1px solid var(--border, #e2e8f0);
		font-size: 0.875rem;
		color: var(--muted-foreground, #64748b);
	}
</style>
