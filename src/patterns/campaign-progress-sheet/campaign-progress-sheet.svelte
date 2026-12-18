<script lang="ts">
	import {
		Sheet,
		SheetContent,
		SheetDescription,
		SheetHeader,
		SheetTitle
	} from '../../primitives/sheet/index.js';
	import { CampaignSendProgress } from '../campaign-send-progress/index.js';
	import {
		campaignStatusLabel,
		type CampaignJobDetail
	} from '../campaigns-shared/index.js';
	import { cn } from '../../lib/utils.js';

	interface Props {
		open?: boolean;
		job?: CampaignJobDetail | null;
		class?: string;
	}

	let {
		open = $bindable(false),
		job = null,
		class: className
	}: Props = $props();
</script>

<Sheet bind:open>
	<SheetContent
		side="right"
		class={cn(
			'mdf-campaign-sheet w-full data-[side=right]:w-[min(100%,36rem)] data-[side=right]:sm:max-w-xl',
			className
		)}
	>
		<SheetHeader>
			<SheetTitle>{job?.name || 'Campaign'}</SheetTitle>
			<SheetDescription>
				{job ? campaignStatusLabel(job.status) : 'Live send progress'}
			</SheetDescription>
		</SheetHeader>

		<div class="mdf-campaign-sheet__body">
			{#if job}
				<div class="mdf-campaign-sheet__meta">
					<p><span>Subject</span> <strong>{job.subject}</strong></p>
					<p><span>Audience</span> <strong>{job.sourceLabel}</strong></p>
					<p><span>From</span> <strong>{job.fromEmail}</strong></p>
				</div>

				<CampaignSendProgress
					title={job.name}
					message={job.message}
					percentage={job.percentage}
					phases={job.phases}
					delivery={job.delivery}
					error={job.status === 'failed' ? job.message || 'Campaign failed.' : ''}
				/>
			{:else}
				<p class="mdf-campaign-sheet__empty">Campaign not found.</p>
			{/if}
		</div>
	</SheetContent>
</Sheet>

<style>
	.mdf-campaign-sheet__body {
		display: flex;
		flex-direction: column;
		gap: 0.85rem;
		padding: 0 1rem 1.25rem;
		min-width: 0;
		overflow: auto;
	}

	.mdf-campaign-sheet__meta {
		display: flex;
		flex-direction: column;
		gap: 0.45rem;
		margin: 0;
		font-size: 0.8125rem;
	}

	.mdf-campaign-sheet__meta p {
		margin: 0;
		display: grid;
		grid-template-columns: 5rem minmax(0, 1fr);
		gap: 0.5rem;
	}

	.mdf-campaign-sheet__meta span {
		color: var(--muted-foreground);
	}

	.mdf-campaign-sheet__meta strong {
		font-weight: 600;
		overflow-wrap: anywhere;
	}

	.mdf-campaign-sheet__empty {
		margin: 0;
		font-size: 0.875rem;
		color: var(--muted-foreground);
	}
</style>
