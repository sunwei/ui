<script lang="ts">
	import { cn } from '../../lib/utils.js';

	export type BuildLogStep = {
		id: string;
		label: string;
		status: 'complete' | 'skipped' | 'running' | 'failed' | 'pending';
	};

	export type BuildLogStatusCopy = Record<BuildLogStep['status'], string>;

	const DEFAULT_STATUS: BuildLogStatusCopy = {
		complete: 'Complete',
		skipped: 'Skipped',
		running: 'Running',
		failed: 'Failed',
		pending: 'Pending'
	};

	interface Props {
		steps?: BuildLogStep[];
		class?: string;
		ariaLabel?: string;
		statusCopy?: Partial<BuildLogStatusCopy>;
	}

	let {
		steps = [],
		class: className,
		ariaLabel = 'Build log',
		statusCopy
	}: Props = $props();

	const statusLabel = $derived({ ...DEFAULT_STATUS, ...statusCopy });
</script>

<ol class={cn('mdf-build-log', className)} aria-label={ariaLabel} data-slot="build-log-steps">
	{#each steps as step (step.id)}
		<li class="mdf-build-log__row" data-status={step.status}>
			<span class="mdf-build-log__label">{step.label}</span>
			<span class={cn('mdf-build-log__status', `mdf-build-log__status--${step.status}`)}>
				{statusLabel[step.status]}
			</span>
		</li>
	{/each}
</ol>

<style>
	.mdf-build-log {
		margin: 0;
		padding: 0;
		list-style: none;
		display: flex;
		flex-direction: column;
		border: 1px solid var(--mdf-border);
		border-radius: 0.65rem;
		overflow: hidden;
	}

	.mdf-build-log__row {
		display: flex;
		align-items: center;
		justify-content: space-between;
		gap: 0.75rem;
		padding: 0.7rem 0.9rem;
		border-bottom: 1px solid var(--mdf-border);
		font-size: 0.875rem;
	}

	.mdf-build-log__row:last-child {
		border-bottom: 0;
	}

	.mdf-build-log__label {
		font-weight: 600;
		color: var(--mdf-foreground);
	}

	.mdf-build-log__status {
		font-size: 0.8125rem;
		color: var(--mdf-muted-foreground);
	}

	.mdf-build-log__status--complete {
		color: var(--mdf-primary);
		font-weight: 600;
	}

	.mdf-build-log__status--failed {
		color: var(--mdf-danger);
		font-weight: 600;
	}

	.mdf-build-log__status--running {
		color: var(--mdf-primary);
		font-weight: 600;
	}
</style>
