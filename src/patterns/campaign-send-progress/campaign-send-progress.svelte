<script lang="ts">
	import { BuildProgress } from '../build-progress/index.js';
	import { BuildLogSteps, type BuildLogStep } from '../build-log-steps/index.js';
	import { MetricTile } from '../metric-tile/index.js';
	import type {
		CampaignDeliveryStats,
		CampaignSendPhase
	} from '../campaigns-shared/index.js';
	import { cn } from '../../lib/utils.js';

	interface Props {
		title?: string;
		message?: string;
		percentage?: number;
		phases?: CampaignSendPhase[];
		delivery?: CampaignDeliveryStats;
		error?: string;
		class?: string;
	}

	let {
		title = 'Sending campaign',
		message = '',
		percentage = 0,
		phases = [],
		delivery,
		error = '',
		class: className
	}: Props = $props();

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
		{title}
		description={message || 'Working through send steps…'}
		{percentage}
		error={error || undefined}
	/>

	{#if delivery}
		<div class="mdf-campaign-send__stats" aria-label="Delivery stats">
			<MetricTile
				label="Sent"
				value={`${delivery.sent.toLocaleString()} / ${delivery.total.toLocaleString()}`}
				hint={`${delivery.sending} sending · ${delivery.queued} queued`}
			/>
			<MetricTile
				label="Delivered"
				value={delivery.delivered.toLocaleString()}
				hint="Accepted by mailbox providers"
				tone="up"
			/>
			<MetricTile
				label="Failed"
				value={delivery.failed.toLocaleString()}
				hint="Bounces and provider errors"
				tone={delivery.failed > 0 ? 'down' : 'neutral'}
			/>
		</div>
	{/if}

	{#if logSteps.length > 0}
		<BuildLogSteps steps={logSteps} ariaLabel="Campaign send progress" />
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
