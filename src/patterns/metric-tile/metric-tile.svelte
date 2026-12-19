<script lang="ts">
	import type { Snippet } from 'svelte';
	import { cn } from '../../lib/utils.js';

	interface Props {
		label: string;
		value: string;
		/** Trend / secondary line, e.g. "↓ 91% on the previous 24 hours" */
		hint?: string;
		/** negative → red, positive → muted/green-friendly, neutral → muted */
		tone?: 'neutral' | 'down' | 'up';
		class?: string;
		children?: Snippet;
	}

	let {
		label,
		value,
		hint,
		tone = 'neutral',
		class: className,
		children
	}: Props = $props();
</script>

<article
	class={cn('mdf-metric-tile', className)}
	data-slot="metric-tile"
	data-tone={tone}
>
	<p class="mdf-metric-tile__label">{label}</p>
	<p class="mdf-metric-tile__value">{value}</p>
	{#if hint}
		<p
			class={cn(
				'mdf-metric-tile__hint',
				tone === 'down' && 'mdf-metric-tile__hint--down',
				tone === 'up' && 'mdf-metric-tile__hint--up'
			)}
		>
			{hint}
		</p>
	{/if}
	{#if children}
		<div class="mdf-metric-tile__extra">
			{@render children()}
		</div>
	{/if}
</article>

<style>
	.mdf-metric-tile {
		display: flex;
		flex-direction: column;
		gap: 0.15rem;
		min-width: 0;
		padding: 0.75rem 0.9rem;
		border: 1px solid var(--mdf-border);
		border-radius: 0.5rem;
		background: var(--mdf-background);
	}

	.mdf-metric-tile__label {
		margin: 0;
		font-size: 0.875rem;
		color: var(--mdf-muted-foreground);
	}

	.mdf-metric-tile__value {
		margin: 0;
		font-size: 1.5rem;
		font-weight: 700;
		letter-spacing: -0.02em;
		line-height: 1.2;
		color: var(--mdf-foreground);
	}

	.mdf-metric-tile__hint {
		margin: 0.15rem 0 0;
		font-size: 0.8125rem;
		color: var(--mdf-muted-foreground);
	}

	.mdf-metric-tile__hint--down {
		color: var(--mdf-danger);
	}

	.mdf-metric-tile__hint--up {
		color: var(--mdf-primary);
	}
</style>
