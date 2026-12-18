<script lang="ts">
	import type { Snippet } from 'svelte';
	import { cn } from '../../lib/utils.js';

	interface Props {
		label: string;
		/** Plain text value when no value snippet */
		value?: string;
		hint?: string;
		class?: string;
		/** Custom value presentation (link, badge stack, member row…) */
		valueSlot?: Snippet;
		/** Trailing actions: Rename, Edit, Upgrade… */
		actions?: Snippet;
		/** When true, render as classic card footer-style block (full width stack) */
		variant?: 'row' | 'card';
		children?: Snippet;
	}

	let {
		label,
		value,
		hint,
		class: className,
		valueSlot,
		actions,
		variant = 'row',
		children
	}: Props = $props();
</script>

<div
	class={cn(
		'mdf-settings-item',
		variant === 'card' && 'mdf-settings-item--card',
		className
	)}
	data-slot="settings-item"
>
	<div class="mdf-settings-item__main">
		<p class="mdf-settings-item__label">{label}</p>
		{#if valueSlot}
			<div class="mdf-settings-item__value">
				{@render valueSlot()}
			</div>
		{:else if value != null && value !== ''}
			<p class="mdf-settings-item__value-text">{value}</p>
		{/if}
		{#if hint}
			<p class="mdf-settings-item__hint">{hint}</p>
		{/if}
		{#if children}
			<div class="mdf-settings-item__extra">
				{@render children()}
			</div>
		{/if}
	</div>
	{#if actions}
		<div class="mdf-settings-item__actions">
			{@render actions()}
		</div>
	{/if}
</div>

<style>
	.mdf-settings-item {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		justify-content: space-between;
		gap: 0.75rem;
		padding: 0.85rem 1rem;
		border: 1px solid var(--border, #e2e8f0);
		background: var(--background, #fff);
	}

	.mdf-settings-item:first-child {
		border-top-left-radius: 0.75rem;
		border-top-right-radius: 0.75rem;
	}

	.mdf-settings-item:last-child {
		border-bottom-left-radius: 0.75rem;
		border-bottom-right-radius: 0.75rem;
	}

	:global(.mdf-settings-item + .mdf-settings-item) {
		border-top-width: 0;
	}

	.mdf-settings-item--card {
		border-radius: 0.75rem;
		flex-direction: column;
		align-items: stretch;
	}

	:global(.mdf-settings-item--card + .mdf-settings-item--card) {
		border-top-width: 1px;
		margin-top: 0.75rem;
	}

	.mdf-settings-item__main {
		min-width: min(100%, 15rem);
		flex: 1;
	}

	.mdf-settings-item__label {
		margin: 0;
		font-size: 0.875rem;
		font-weight: 600;
		color: var(--foreground, #0f172a);
	}

	.mdf-settings-item__value-text,
	.mdf-settings-item__value {
		margin: 0.15rem 0 0;
		font-size: 0.875rem;
		color: var(--muted-foreground, #64748b);
	}

	.mdf-settings-item__hint {
		margin: 0.25rem 0 0;
		font-size: 0.75rem;
		color: var(--muted-foreground, #64748b);
	}

	.mdf-settings-item__extra {
		margin-top: 0.75rem;
	}

	.mdf-settings-item__actions {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		gap: 0.5rem;
		flex-shrink: 0;
	}

	.mdf-settings-item--card .mdf-settings-item__actions {
		margin-top: 0.75rem;
		padding-top: 0.75rem;
		border-top: 1px solid var(--border, #e2e8f0);
		justify-content: flex-start;
	}
</style>
