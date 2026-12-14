<script lang="ts">
	import { Button } from '../../primitives/button/index.js';
	import { cn } from '../../lib/utils.js';

	interface Props {
		eyebrow?: string;
		title: string;
		description?: string;
		actionLabel?: string;
		dismissLabel?: string;
		class?: string;
		onAction?: () => void;
		onDismiss?: () => void;
	}

	let {
		eyebrow = 'What’s next',
		title,
		description,
		actionLabel = 'Improve mobile layout',
		dismissLabel = 'Dismiss',
		class: className,
		onAction,
		onDismiss
	}: Props = $props();
</script>

<aside class={cn('mdf-next-step', className)} data-slot="next-step-callout">
	<p class="mdf-next-step__eyebrow">{eyebrow}</p>
	<h2 class="mdf-next-step__title">{title}</h2>
	{#if description}
		<p class="mdf-next-step__desc">{description}</p>
	{/if}
	<div class="mdf-next-step__actions">
		<Button size="sm" class="rounded-full px-3 font-semibold" onclick={onAction}>{actionLabel}</Button>
		<Button variant="ghost" size="sm" class="rounded-full px-3 font-semibold" onclick={onDismiss}>
			{dismissLabel}
		</Button>
	</div>
</aside>

<style>
	.mdf-next-step {
		padding: 0.9rem 1rem;
		border: 1px dashed color-mix(in oklch, #a855f7 55%, var(--border, #e2e8f0));
		border-radius: 0.75rem;
		background: color-mix(in oklch, #a855f7 6%, var(--background, #fff));
	}

	.mdf-next-step__eyebrow {
		margin: 0 0 0.25rem;
		font-size: 0.75rem;
		font-weight: 600;
		color: color-mix(in oklch, #7c3aed 70%, var(--foreground, #0f172a));
	}

	.mdf-next-step__title {
		margin: 0;
		font-size: 0.95rem;
		font-weight: 600;
		line-height: 1.35;
	}

	.mdf-next-step__desc {
		margin: 0.35rem 0 0;
		font-size: 0.8125rem;
		color: var(--muted-foreground, #64748b);
	}

	.mdf-next-step__actions {
		display: flex;
		flex-wrap: wrap;
		gap: 0.35rem;
		margin-top: 0.75rem;
	}
</style>
