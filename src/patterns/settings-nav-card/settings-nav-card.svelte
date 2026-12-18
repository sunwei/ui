<script lang="ts">
	import type { Component } from 'svelte';
	import ChevronRightIcon from '@lucide/svelte/icons/chevron-right';
	import { cn } from '../../lib/utils.js';

	type IconComponent = Component<{ class?: string; 'aria-hidden'?: boolean | 'true' | 'false' }>;

	interface Props {
		icon: IconComponent;
		title: string;
		description: string;
		status: string;
		class?: string;
		onclick?: () => void;
	}

	let { icon: Icon, title, description, status, class: className, onclick }: Props = $props();
</script>

<button
	type="button"
	class={cn('mdf-settings-nav-card', className)}
	data-slot="settings-nav-card"
	onclick={onclick}
>
	<span class="mdf-settings-nav-card__icon" aria-hidden="true">
		<Icon class="size-4" />
	</span>
	<span class="mdf-settings-nav-card__main">
		<span class="mdf-settings-nav-card__title">{title}</span>
		<span class="mdf-settings-nav-card__desc">{description}</span>
	</span>
	<span class="mdf-settings-nav-card__chevron" aria-hidden="true">
		<ChevronRightIcon class="size-4" />
	</span>
	<span class="mdf-settings-nav-card__status">{status}</span>
</button>

<style>
	.mdf-settings-nav-card {
		display: grid;
		grid-template-columns: auto 1fr auto;
		grid-template-rows: auto auto;
		column-gap: 0.75rem;
		row-gap: 0.85rem;
		align-items: start;
		justify-content: stretch;
		width: 100%;
		height: auto;
		min-height: 0;
		margin: 0;
		padding: 1rem 1rem 1.05rem;
		white-space: normal;
		border: 1px solid var(--border, #e2e8f0);
		border-radius: 0.75rem;
		background: var(--card, #fff);
		text-align: left;
		font: inherit;
		color: inherit;
		cursor: pointer;
		box-shadow: 0 0 0 transparent;
		transition:
			border-color 0.15s ease,
			box-shadow 0.15s ease;
	}

	.mdf-settings-nav-card:hover {
		border-color: color-mix(in oklch, var(--foreground, #0f172a) 18%, var(--border, #e2e8f0));
		box-shadow: 0 1px 3px color-mix(in oklch, var(--foreground, #0f172a) 8%, transparent);
	}

	.mdf-settings-nav-card:focus-visible {
		outline: 2px solid var(--ring, #94a3b8);
		outline-offset: 2px;
	}

	.mdf-settings-nav-card__icon {
		grid-column: 1;
		grid-row: 1;
		display: inline-grid;
		place-items: center;
		width: 2rem;
		height: 2rem;
		border-radius: 0.45rem;
		background: var(--muted, #f1f5f9);
		color: var(--muted-foreground, #64748b);
	}

	.mdf-settings-nav-card__main {
		grid-column: 2;
		grid-row: 1;
		display: flex;
		flex-direction: column;
		gap: 0.2rem;
		min-width: 0;
		padding-top: 0.1rem;
	}

	.mdf-settings-nav-card__title {
		font-size: 0.9375rem;
		font-weight: 600;
		line-height: 1.3;
		color: var(--foreground, #0f172a);
	}

	.mdf-settings-nav-card__desc {
		font-size: 0.8125rem;
		line-height: 1.4;
		color: var(--muted-foreground, #64748b);
	}

	.mdf-settings-nav-card__chevron {
		grid-column: 3;
		grid-row: 1;
		display: inline-flex;
		align-items: center;
		justify-content: center;
		margin-top: 0.35rem;
		color: var(--muted-foreground, #64748b);
		opacity: 0.7;
	}

	.mdf-settings-nav-card__status {
		grid-column: 1 / -1;
		grid-row: 2;
		min-width: 0;
		font-size: 0.875rem;
		font-weight: 500;
		line-height: 1.35;
		color: var(--foreground, #0f172a);
		overflow: hidden;
		text-overflow: ellipsis;
		white-space: nowrap;
	}
</style>
