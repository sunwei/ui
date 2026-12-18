<script lang="ts">
	import type { Snippet } from 'svelte';
	import { cn } from '../../lib/utils.js';

	interface Props {
		/** Left-column label, e.g. "Purpose" */
		label: string;
		/** Optional helper under the label */
		description?: string;
		/** Muted band (e.g. secondary section like "Applies to") */
		muted?: boolean;
		disabled?: boolean;
		class?: string;
		children?: Snippet;
	}

	let {
		label,
		description,
		muted = false,
		disabled = false,
		class: className,
		children
	}: Props = $props();
</script>

<div
	class={cn(
		'mdf-checklist-section',
		muted && 'mdf-checklist-section--muted',
		disabled && 'mdf-checklist-section--disabled',
		className
	)}
	data-slot="checklist-section"
	role="group"
	aria-label={label}
	aria-disabled={disabled || undefined}
>
	<div class="mdf-checklist-section__label">
		<p class="mdf-checklist-section__title">{label}</p>
		{#if description}
			<p class="mdf-checklist-section__desc">{description}</p>
		{/if}
	</div>
	<div class="mdf-checklist-section__options">
		{@render children?.()}
	</div>
</div>

<style>
	.mdf-checklist-section {
		display: grid;
		grid-template-columns: minmax(7.5rem, 11rem) minmax(0, 1fr);
		gap: 0.85rem 1.25rem;
		padding: 1.1rem 1.15rem;
		align-items: start;
	}

	.mdf-checklist-section + :global(.mdf-checklist-section) {
		border-top: 1px solid var(--border, #e2e8f0);
	}

	.mdf-checklist-section--muted {
		background: color-mix(in oklch, var(--muted, #f8fafc) 88%, transparent);
	}

	.mdf-checklist-section--disabled {
		opacity: 0.45;
		pointer-events: none;
	}

	.mdf-checklist-section__title {
		margin: 0;
		font-size: 0.8125rem;
		font-weight: 600;
		color: var(--muted-foreground, #64748b);
	}

	.mdf-checklist-section__desc {
		margin: 0.3rem 0 0;
		font-size: 0.75rem;
		line-height: 1.4;
		color: var(--muted-foreground, #94a3b8);
	}

	.mdf-checklist-section__options {
		display: flex;
		flex-direction: column;
		gap: 0.7rem;
		min-width: 0;
	}

	@media (max-width: 640px) {
		.mdf-checklist-section {
			grid-template-columns: 1fr;
			gap: 0.65rem;
		}
	}
</style>
