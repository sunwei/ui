<script lang="ts">
	import {
		Sheet,
		SheetContent,
		SheetDescription,
		SheetHeader,
		SheetTitle
	} from '../../primitives/sheet/index.js';
	import {
		CampaignSendProgress,
		type CampaignSendProgressCopy
	} from '../campaign-send-progress/index.js';
	import {
		campaignStatusLabel,
		type CampaignJobDetail
	} from '../campaigns-shared/index.js';
	import { cn } from '../../lib/utils.js';

	export type CampaignProgressSheetCopy = {
		campaignFallback: string;
		liveProgress: string;
		subject: string;
		audience: string;
		from: string;
		failed: string;
		notFound: string;
		loading: string;
		statusSending: string;
		statusDelivered: string;
		statusFailed: string;
		statusPaused: string;
		statusDraft: string;
	};

	const DEFAULT_COPY: CampaignProgressSheetCopy = {
		campaignFallback: 'Campaign',
		liveProgress: 'Live send progress',
		subject: 'Subject',
		audience: 'Audience',
		from: 'From',
		failed: 'Campaign failed.',
		notFound: 'Campaign not found.',
		loading: 'Loading campaign…',
		statusSending: 'Sending…',
		statusDelivered: 'Delivered',
		statusFailed: 'Failed',
		statusPaused: 'Paused',
		statusDraft: 'Draft'
	};

	interface Props {
		open?: boolean;
		job?: CampaignJobDetail | null;
		loading?: boolean;
		class?: string;
		copy?: Partial<CampaignProgressSheetCopy>;
		progressCopy?: Partial<CampaignSendProgressCopy>;
	}

	let {
		open = $bindable(false),
		job = null,
		loading = false,
		class: className,
		copy,
		progressCopy
	}: Props = $props();

	const labels = $derived({ ...DEFAULT_COPY, ...copy });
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
			<SheetTitle>{job?.name || labels.campaignFallback}</SheetTitle>
			<SheetDescription>
				{job
					? campaignStatusLabel(job.status, {
							sending: labels.statusSending,
							delivered: labels.statusDelivered,
							failed: labels.statusFailed,
							paused: labels.statusPaused,
							draft: labels.statusDraft
						})
					: labels.liveProgress}
			</SheetDescription>
		</SheetHeader>

		<div class="mdf-campaign-sheet__body">
			{#if job}
				<div class="mdf-campaign-sheet__meta">
					<p><span>{labels.subject}</span> <strong>{job.subject}</strong></p>
					<p><span>{labels.audience}</span> <strong>{job.sourceLabel}</strong></p>
					<p><span>{labels.from}</span> <strong>{job.fromEmail}</strong></p>
				</div>

				<CampaignSendProgress
					title={job.name}
					message={job.message}
					percentage={job.percentage}
					phases={job.phases}
					delivery={job.delivery}
					error={job.status === 'failed' ? job.message || labels.failed : ''}
					copy={progressCopy}
				/>
			{:else if loading}
				<p class="mdf-campaign-sheet__empty" aria-busy="true">{labels.loading}</p>
			{:else}
				<p class="mdf-campaign-sheet__empty">{labels.notFound}</p>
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
		color: var(--mdf-muted-foreground);
	}

	.mdf-campaign-sheet__meta strong {
		font-weight: 600;
		overflow-wrap: anywhere;
	}

	.mdf-campaign-sheet__empty {
		margin: 0;
		font-size: 0.875rem;
		color: var(--mdf-muted-foreground);
	}
</style>
