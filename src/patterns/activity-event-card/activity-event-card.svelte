<script lang="ts">
	import type { Snippet } from 'svelte';
	import { Button } from '../../primitives/button/index.js';
	import { Badge } from '../../primitives/badge/index.js';
	import { cn } from '../../lib/utils.js';

	interface Props {
		title: string;
		/** e.g. "Dec 12 at 9:24 am" */
		when?: string;
		/** e.g. "Netlify Drop" */
		source?: string;
		statusLabel?: string;
		/** Visual tone for leading icon chip */
		tone?: 'success' | 'neutral' | 'warning' | 'danger';
		actionLabel?: string;
		class?: string;
		icon?: Snippet;
		onAction?: () => void;
		onTitleClick?: () => void;
	}

	let {
		title,
		when,
		source,
		statusLabel,
		tone = 'success',
		actionLabel = 'View details',
		class: className,
		icon,
		onAction,
		onTitleClick
	}: Props = $props();
</script>

<article
	class={cn('mdf-activity-event', className)}
	data-slot="activity-event-card"
	data-tone={tone}
>
	<span class={cn('mdf-activity-event__icon', `mdf-activity-event__icon--${tone}`)} aria-hidden="true">
		{#if icon}
			{@render icon()}
		{:else}
			✓
		{/if}
	</span>

	<div class="mdf-activity-event__main">
		<div class="mdf-activity-event__head">
			{#if onTitleClick}
				<button type="button" class="mdf-activity-event__title-btn" onclick={onTitleClick}>
					{title}
				</button>
			{:else}
				<h3 class="mdf-activity-event__title">{title}</h3>
			{/if}
			{#if statusLabel}
				<Badge
					variant="secondary"
					class="mdf-activity-event__badge border-0 bg-emerald-50 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-200"
				>
					{statusLabel}
				</Badge>
			{/if}
		</div>
		{#if when || source}
			<p class="mdf-activity-event__meta">
				{#if when}<span>{when}</span>{/if}
				{#if when && source}<span aria-hidden="true"> · </span>{/if}
				{#if source}<span>{source}</span>{/if}
			</p>
		{/if}
		{#if onAction}
			<div class="mdf-activity-event__actions">
				<Button
					variant="ghost"
					size="sm"
					class="rounded-full h-8 px-2.5 font-semibold"
					onclick={onAction}
				>
					{actionLabel} →
				</Button>
			</div>
		{/if}
	</div>
</article>

<style>
	.mdf-activity-event {
		display: flex;
		gap: 0.9rem;
		padding: 1rem 1.15rem;
		border: 1px solid var(--mdf-border);
		border-radius: 0.75rem;
		background: var(--mdf-background);
	}

	.mdf-activity-event__icon {
		display: grid;
		place-items: center;
		width: 2rem;
		height: 2rem;
		flex-shrink: 0;
		border-radius: 0.5rem;
		font-size: 0.85rem;
		font-weight: 700;
	}

	.mdf-activity-event__icon--success {
		background: color-mix(in oklch, #22c55e 18%, var(--mdf-background));
		color: #166534;
	}

	.mdf-activity-event__icon--neutral {
		background: var(--mdf-muted);
		color: var(--mdf-muted-foreground);
	}

	.mdf-activity-event__icon--warning {
		background: color-mix(in oklch, #f59e0b 18%, var(--mdf-background));
		color: #92400e;
	}

	.mdf-activity-event__icon--danger {
		background: color-mix(in oklch, #ef4444 16%, var(--mdf-background));
		color: #991b1b;
	}

	.mdf-activity-event__main {
		display: flex;
		flex-direction: column;
		gap: 0.25rem;
		min-width: 0;
		flex: 1;
	}

	.mdf-activity-event__head {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		gap: 0.45rem 0.55rem;
	}

	.mdf-activity-event__title,
	.mdf-activity-event__title-btn {
		margin: 0;
		padding: 0;
		border: 0;
		background: transparent;
		font: inherit;
		font-size: 1rem;
		font-weight: 600;
		color: var(--mdf-foreground);
		text-align: left;
		cursor: pointer;
	}

	.mdf-activity-event__title-btn:hover {
		text-decoration: underline;
	}

	.mdf-activity-event__meta {
		margin: 0;
		font-size: 0.875rem;
		color: var(--mdf-muted-foreground);
	}

	.mdf-activity-event__actions {
		margin-top: 0.25rem;
	}
</style>
