<script lang="ts">
	import { BuildProgress } from '../build-progress/index.js';
	import { BuildLogSteps, type BuildLogStep } from '../build-log-steps/index.js';
	import { MetricTile } from '../metric-tile/index.js';
	import type {
		CampaignDeliveryStats,
		CampaignSendPhase
	} from '../campaigns-shared/index.js';
	import { cn } from '../../lib/utils.js';

	export type CampaignSendProgressCopy = {
		title: string;
		working: string;
		statsAria: string;
		sent: string;
		delivered: string;
		failed: string;
		sendingQueued: string;
		deliveredHint: string;
		failedHint: string;
		progressAria: string;
		statusComplete: string;
		statusSkipped: string;
		statusRunning: string;
		statusFailedStep: string;
		statusPending: string;
	};

	const DEFAULT_COPY: CampaignSendProgressCopy = {
		title: 'Sending campaign',
		working: 'Working through send steps…',
		statsAria: 'Delivery stats',
		sent: 'Sent',
		delivered: 'Delivered',
		failed: 'Failed',
		sendingQueued: '{{sending}} sending · {{queued}} queued',
		deliveredHint: 'Accepted by mailbox providers',
		failedHint: 'Bounces and provider errors',
		progressAria: 'Campaign send progress',
		statusComplete: 'Complete',
		statusSkipped: 'Skipped',
		statusRunning: 'Running',
		statusFailedStep: 'Failed',
		statusPending: 'Pending'
	};

	interface Props {
		title?: string;
		message?: string;
		percentage?: number;
		phases?: CampaignSendPhase[];
		delivery?: CampaignDeliveryStats;
		error?: string;
		class?: string;
		copy?: Partial<CampaignSendProgressCopy>;
	}

	let {
		title,
		message = '',
		percentage = 0,
		phases = [],
		delivery,
		error = '',
		class: className,
		copy
	}: Props = $props();

	const labels = $derived({
		...DEFAULT_COPY,
		...copy,
		...(title !== undefined ? { title } : {})
	});

	const logSteps = $derived.by(
		(): BuildLogStep[] =>
			phases.map((phase) => ({
				id: phase.id,
				label: phase.label,
				status: phase.status
			}))
	);
</script>

<div class={cn('mdf-campaign-send', className)} data-slot="campaign-send-progress">
	<BuildProgress
		kind="publish"
		title={labels.title}
		description={message || labels.working}
		{percentage}
		error={error || undefined}
	/>

	{#if delivery}
		<div class="mdf-campaign-send__stats" aria-label={labels.statsAria}>
			<MetricTile
				label={labels.sent}
				value={`${delivery.sent.toLocaleString()} / ${delivery.total.toLocaleString()}`}
				hint={labels.sendingQueued
					.replace('{{sending}}', String(delivery.sending))
					.replace('{{queued}}', String(delivery.queued))}
			/>
			<MetricTile
				label={labels.delivered}
				value={delivery.delivered.toLocaleString()}
				hint={labels.deliveredHint}
				tone="up"
			/>
			<MetricTile
				label={labels.failed}
				value={delivery.failed.toLocaleString()}
				hint={labels.failedHint}
				tone={delivery.failed > 0 ? 'down' : 'neutral'}
			/>
		</div>
	{/if}

	{#if logSteps.length > 0}
		<BuildLogSteps
			steps={logSteps}
			ariaLabel={labels.progressAria}
			statusCopy={{
				complete: labels.statusComplete,
				skipped: labels.statusSkipped,
				running: labels.statusRunning,
				failed: labels.statusFailedStep,
				pending: labels.statusPending
			}}
		/>
	{/if}
</div>

<style>
	.mdf-campaign-send {
		display: flex;
		flex-direction: column;
		gap: 0.85rem;
	}

	.mdf-campaign-send__stats {
		display: grid;
		grid-template-columns: repeat(auto-fit, minmax(8.5rem, 1fr));
		gap: 0.55rem;
	}
</style>
