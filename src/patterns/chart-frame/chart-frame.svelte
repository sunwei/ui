<script lang="ts">
	import { cn } from '../../lib/utils.js';

	export type ChartBarPoint = {
		id: string;
		label: string;
		value: number;
	};

	interface Props {
		/** Simple bar series — no chart library */
		points?: ChartBarPoint[];
		/** Accessible name for the chart region */
		label?: string;
		/** Y-axis unit hint shown in sr-only / title */
		unitLabel?: string;
		emptyText?: string;
		class?: string;
		height?: number;
	}

	let {
		points = [],
		label = 'Chart',
		unitLabel = 'values',
		emptyText = 'No data in this range.',
		class: className,
		height = 160
	}: Props = $props();

	const max = $derived(Math.max(1, ...points.map((p) => p.value)));
</script>

<div
	class={cn('mdf-chart-frame', className)}
	data-slot="chart-frame"
	role="img"
	aria-label={points.length
		? `${label}. ${points.length} bars of ${unitLabel}.`
		: `${label}. ${emptyText}`}
>
	{#if points.length === 0}
		<p class="mdf-chart-frame__empty">{emptyText}</p>
	{:else}
		<div class="mdf-chart-frame__plot" style={`height: ${height}px`}>
			{#each points as point (point.id)}
				{@const pct = Math.round((point.value / max) * 100)}
				<div class="mdf-chart-frame__col" title={`${point.label}: ${point.value}`}>
					<div class="mdf-chart-frame__bar-wrap">
						<div class="mdf-chart-frame__bar" style={`height: ${pct}%`}></div>
					</div>
					<span class="mdf-chart-frame__tick">{point.label}</span>
				</div>
			{/each}
		</div>
	{/if}
</div>

<style>
	.mdf-chart-frame {
		min-width: 0;
	}

	.mdf-chart-frame__empty {
		margin: 0;
		padding: 2rem 0.5rem;
		text-align: center;
		font-size: 0.875rem;
		color: var(--muted-foreground, #64748b);
	}

	.mdf-chart-frame__plot {
		display: flex;
		align-items: stretch;
		gap: 0.35rem;
		min-width: 0;
		padding-top: 0.35rem;
	}

	.mdf-chart-frame__col {
		flex: 1;
		min-width: 0;
		display: flex;
		flex-direction: column;
		align-items: center;
		gap: 0.35rem;
	}

	.mdf-chart-frame__bar-wrap {
		flex: 1;
		width: 100%;
		max-width: 2.25rem;
		display: flex;
		align-items: flex-end;
		border-radius: 0.25rem 0.25rem 0 0;
		background: color-mix(in oklch, var(--muted, #f8fafc) 70%, transparent);
	}

	.mdf-chart-frame__bar {
		width: 100%;
		min-height: 2px;
		border-radius: 0.25rem 0.25rem 0 0;
		background: color-mix(in oklch, #3b82f6 80%, var(--foreground, #0f172a));
	}

	.mdf-chart-frame__tick {
		font-size: 0.6875rem;
		color: var(--muted-foreground, #64748b);
		white-space: nowrap;
		overflow: hidden;
		text-overflow: ellipsis;
		max-width: 100%;
	}
</style>
