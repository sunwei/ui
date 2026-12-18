<script lang="ts">
	import type { Snippet } from 'svelte';
	import ChevronDownIcon from '@lucide/svelte/icons/chevron-down';
	import { cn } from '../../lib/utils.js';

	interface Props {
		title: string;
		summary?: string;
		open?: boolean;
		hideLabel?: string;
		showLabel?: string;
		class?: string;
		children: Snippet;
	}

	let {
		title,
		summary,
		open = $bindable(true),
		hideLabel = 'Hide week',
		showLabel = 'Show week',
		class: className,
		children
	}: Props = $props();

	const panelId = `activity-week-${Math.random().toString(36).slice(2, 9)}`;

	function toggle() {
		open = !open;
	}
</script>

<section class={cn('mdf-activity-week', className)} data-slot="activity-week-group">
	<h2 class="mdf-activity-week__head">
		<button
			type="button"
			class="mdf-activity-week__toggle"
			aria-expanded={open}
			aria-controls={panelId}
			onclick={toggle}
		>
			<span class="mdf-activity-week__copy">
				<span class="mdf-activity-week__title">{title}</span>
				{#if summary}
					<span class="mdf-activity-week__summary">{summary}</span>
				{/if}
			</span>
			<span class="mdf-activity-week__hint">
				{open ? hideLabel : showLabel}
				<ChevronDownIcon
					class={cn('size-3.5 opacity-70 transition-transform', open && 'rotate-180')}
					aria-hidden="true"
				/>
			</span>
		</button>
	</h2>

	{#if open}
		<div id={panelId} class="mdf-activity-week__body">
			{@render children()}
		</div>
	{/if}
</section>

<style>
	.mdf-activity-week {
		overflow: hidden;
		border: 1px solid var(--border, #e2e8f0);
		border-radius: 0.75rem;
		background: var(--background, #fff);
	}

	.mdf-activity-week__head {
		margin: 0;
	}

	.mdf-activity-week__toggle {
		display: flex;
		width: 100%;
		align-items: center;
		gap: 0.75rem;
		padding: 1rem 1.15rem;
		border: 0;
		background: transparent;
		text-align: left;
		cursor: pointer;
		font: inherit;
		color: inherit;
	}

	.mdf-activity-week__toggle:hover {
		background: color-mix(in oklch, var(--muted, #f8fafc) 70%, transparent);
	}

	.mdf-activity-week__copy {
		display: flex;
		min-width: 0;
		flex: 1;
		flex-direction: column;
	}

	.mdf-activity-week__title {
		font-size: 0.875rem;
		font-weight: 600;
		color: var(--foreground, #0f172a);
	}

	.mdf-activity-week__summary {
		margin-top: 0.15rem;
		font-size: 0.875rem;
		color: var(--muted-foreground, #64748b);
	}

	.mdf-activity-week__hint {
		display: inline-flex;
		align-items: center;
		gap: 0.35rem;
		flex-shrink: 0;
		font-size: 0.875rem;
		color: var(--muted-foreground, #64748b);
	}

	.mdf-activity-week__body {
		display: flex;
		flex-direction: column;
		gap: 0.85rem;
		padding: 0.25rem 1rem 1rem;
	}
</style>
