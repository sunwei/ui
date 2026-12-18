<script lang="ts">
	import { cn } from '../../lib/utils.js';

	export type RankedBarItem = {
		id: string;
		label: string;
		/** Primary numeric / percent shown on the right */
		value: string;
		/** Optional middle meta, e.g. "2xx" or "3.9 MB" */
		meta?: string;
		/** 0–100 bar fill */
		share: number;
		href?: string;
		tone?: 'default' | 'success' | 'warning' | 'danger';
	};

	interface Props {
		items?: RankedBarItem[];
		class?: string;
		ariaLabel?: string;
		onSelect?: (item: RankedBarItem) => void;
	}

	let {
		items = [],
		class: className,
		ariaLabel = 'Breakdown',
		onSelect
	}: Props = $props();

	function clamp(n: number) {
		return Math.max(0, Math.min(100, n));
	}
</script>

<ul class={cn('mdf-ranked-bars', className)} aria-label={ariaLabel} data-slot="ranked-bar-list">
	{#each items as item (item.id)}
		<li class="mdf-ranked-bars__item">
			{#if item.href || onSelect}
				<a
					class="mdf-ranked-bars__row mdf-ranked-bars__row--link"
					href={item.href ?? '#'}
					aria-label={`${item.label}, ${item.value}`}
					onclick={(e) => {
						if (onSelect) {
							e.preventDefault();
							onSelect(item);
						}
					}}
				>
					<span class="mdf-ranked-bars__top">
						<span class="mdf-ranked-bars__label">{item.label}</span>
						{#if item.meta}
							<span class="mdf-ranked-bars__meta">{item.meta}</span>
						{/if}
						<span class="mdf-ranked-bars__value">{item.value}</span>
					</span>
					<span class="mdf-ranked-bars__track" aria-hidden="true">
						<span
							class={cn(
								'mdf-ranked-bars__fill',
								item.tone === 'success' && 'mdf-ranked-bars__fill--success',
								item.tone === 'warning' && 'mdf-ranked-bars__fill--warning',
								item.tone === 'danger' && 'mdf-ranked-bars__fill--danger'
							)}
							style={`width: ${clamp(item.share)}%`}
						></span>
					</span>
				</a>
			{:else}
				<div class="mdf-ranked-bars__row">
					<span class="mdf-ranked-bars__top">
						<span class="mdf-ranked-bars__label">{item.label}</span>
						{#if item.meta}
							<span class="mdf-ranked-bars__meta">{item.meta}</span>
						{/if}
						<span class="mdf-ranked-bars__value">{item.value}</span>
					</span>
					<span class="mdf-ranked-bars__track" aria-hidden="true">
						<span
							class={cn(
								'mdf-ranked-bars__fill',
								item.tone === 'success' && 'mdf-ranked-bars__fill--success',
								item.tone === 'warning' && 'mdf-ranked-bars__fill--warning',
								item.tone === 'danger' && 'mdf-ranked-bars__fill--danger'
							)}
							style={`width: ${clamp(item.share)}%`}
						></span>
					</span>
				</div>
			{/if}
		</li>
	{/each}
</ul>

<style>
	.mdf-ranked-bars {
		margin: 0;
		padding: 0;
		list-style: none;
		display: flex;
		flex-direction: column;
		gap: 0.65rem;
	}

	.mdf-ranked-bars__row {
		display: flex;
		flex-direction: column;
		gap: 0.25rem;
		min-width: 0;
	}

	.mdf-ranked-bars__row--link {
		color: inherit;
		text-decoration: none;
		border-radius: 0.25rem;
		padding: 0.15rem 0.25rem;
		margin: -0.15rem -0.25rem;
	}

	.mdf-ranked-bars__row--link:hover {
		background: color-mix(in oklch, var(--muted, #f8fafc) 80%, transparent);
	}

	.mdf-ranked-bars__top {
		display: flex;
		align-items: baseline;
		gap: 0.5rem;
		min-width: 0;
		font-size: 0.875rem;
	}

	.mdf-ranked-bars__label {
		flex: 1;
		min-width: 0;
		overflow: hidden;
		text-overflow: ellipsis;
		white-space: nowrap;
		color: var(--foreground, #0f172a);
	}

	.mdf-ranked-bars__meta {
		font-family: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace;
		font-size: 0.8125rem;
		color: var(--muted-foreground, #64748b);
		flex-shrink: 0;
	}

	.mdf-ranked-bars__value {
		min-width: 2.75rem;
		text-align: right;
		font-family: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace;
		font-size: 0.8125rem;
		color: var(--foreground, #0f172a);
		flex-shrink: 0;
	}

	.mdf-ranked-bars__track {
		display: block;
		height: 0.375rem;
		overflow: hidden;
		border-radius: 9999px;
		background: color-mix(in oklch, var(--foreground, #0f172a) 7%, transparent);
	}

	.mdf-ranked-bars__fill {
		display: block;
		height: 100%;
		border-radius: 9999px;
		background: color-mix(in oklch, #3b82f6 85%, var(--foreground, #0f172a));
	}

	.mdf-ranked-bars__fill--success {
		background: color-mix(in oklch, #22c55e 80%, var(--foreground, #0f172a));
	}

	.mdf-ranked-bars__fill--warning {
		background: color-mix(in oklch, #f59e0b 85%, var(--foreground, #0f172a));
	}

	.mdf-ranked-bars__fill--danger {
		background: color-mix(in oklch, #ef4444 85%, var(--foreground, #0f172a));
	}
</style>
