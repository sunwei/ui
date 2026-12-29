<script lang="ts">
	import { BuildProgress } from '../build-progress/index.js';
	import { cn } from '../../lib/utils.js';

	export type EmailPreviewPanelCopy = {
		previewAria: string;
		chromeHint: string;
		from: string;
		to: string;
		untitled: string;
		emptyText: string;
		previewFailed: string;
		buildingPreview: string;
		buildingDescription: string;
		frameTitle: string;
	};

	const DEFAULT_COPY: EmailPreviewPanelCopy = {
		previewAria: 'Email preview',
		chromeHint: 'Inbox simulator · subject syncs with the form',
		from: 'From',
		to: 'To',
		untitled: 'Untitled',
		emptyText: 'Choose a note and theme to preview the email.',
		previewFailed: 'Preview failed',
		buildingPreview: 'Building email preview',
		buildingDescription: 'Local preview · rendering note with theme',
		frameTitle: 'Email body preview'
	};

	interface Props {
		fromLabel?: string;
		toLabel?: string;
		/** Shown in the simulator chrome title bar (synced with email subject). */
		subject?: string;
		/** Local preview URL after build (like Agent DeployPreviewPanel). */
		previewSrc?: string;
		/** True while note+theme render is running */
		building?: boolean;
		buildPercentage?: number;
		buildMessage?: string;
		buildError?: string;
		emptyText?: string;
		class?: string;
		copy?: Partial<EmailPreviewPanelCopy>;
	}

	let {
		fromLabel = 'newsletter@example.com',
		toLabel = 'subscriber@example.com',
		subject = 'Subject line',
		previewSrc = '',
		building = false,
		buildPercentage = 0,
		buildMessage = '',
		buildError = '',
		emptyText,
		class: className,
		copy
	}: Props = $props();

	const labels = $derived({
		...DEFAULT_COPY,
		...copy,
		...(emptyText !== undefined ? { emptyText } : {})
	});

	const chromeTitle = $derived(subject.trim() || labels.untitled);
</script>

<aside
	class={cn('mdf-email-preview', className)}
	data-slot="email-preview-panel"
	aria-label={labels.previewAria}
>
	<header class="mdf-email-preview__chrome">
		<p class="mdf-email-preview__chrome-title">{chromeTitle}</p>
		<p class="mdf-email-preview__chrome-hint">{labels.chromeHint}</p>
	</header>

	<div class="mdf-email-preview__meta">
		<div class="mdf-email-preview__meta-row">
			<span>{labels.from}</span>
			<strong>{fromLabel}</strong>
		</div>
		<div class="mdf-email-preview__meta-row">
			<span>{labels.to}</span>
			<strong>{toLabel}</strong>
		</div>
	</div>

	<div class="mdf-email-preview__body">
		{#if building || buildError}
			<div class="mdf-email-preview__build">
				<BuildProgress
					kind="preview"
					title={buildError ? labels.previewFailed : labels.buildingPreview}
					description={buildMessage || labels.buildingDescription}
					percentage={buildPercentage}
					error={buildError || undefined}
				/>
			</div>
		{:else if previewSrc}
			<iframe
				class="mdf-email-preview__frame"
				title={labels.frameTitle}
				sandbox="allow-same-origin allow-scripts"
				src={previewSrc}
			></iframe>
		{:else}
			<p class="mdf-email-preview__empty">{labels.emptyText}</p>
		{/if}
	</div>
</aside>

<style>
	.mdf-email-preview {
		display: flex;
		flex-direction: column;
		min-height: 0;
		height: 100%;
		border: 1px solid var(--mdf-border);
		border-radius: 0.875rem;
		background: var(--mdf-surface);
		overflow: hidden;
	}

	.mdf-email-preview__chrome {
		padding: 0.85rem 1rem;
		border-bottom: 1px solid var(--mdf-border);
		background: color-mix(in oklch, var(--mdf-muted) 80%, transparent);
	}

	.mdf-email-preview__chrome-title {
		margin: 0;
		font-size: 0.875rem;
		font-weight: 650;
		overflow-wrap: anywhere;
	}

	.mdf-email-preview__chrome-hint {
		margin: 0.15rem 0 0;
		font-size: 0.75rem;
		color: var(--mdf-muted-foreground);
	}

	.mdf-email-preview__meta {
		display: flex;
		flex-direction: column;
		gap: 0.35rem;
		padding: 0.75rem 1rem;
		border-bottom: 1px solid var(--mdf-border);
		font-size: 0.8125rem;
	}

	.mdf-email-preview__meta-row {
		display: grid;
		grid-template-columns: 4.25rem minmax(0, 1fr);
		gap: 0.5rem;
		align-items: baseline;
	}

	.mdf-email-preview__meta-row span {
		color: var(--mdf-muted-foreground);
	}

	.mdf-email-preview__meta-row strong {
		font-weight: 600;
		overflow-wrap: anywhere;
	}

	.mdf-email-preview__body {
		flex: 1;
		min-height: 0;
		background: var(--mdf-muted);
		display: flex;
		flex-direction: column;
	}

	.mdf-email-preview__build {
		overflow-y: auto;
		padding: 1.25rem 1rem;
	}

	.mdf-email-preview__frame {
		display: block;
		width: 100%;
		height: 100%;
		min-height: 0;
		border: 0;
		background: var(--mdf-background);
		flex: 1;
	}

	.mdf-email-preview__empty {
		margin: 0;
		padding: 2.5rem 1.25rem;
		text-align: center;
		font-size: 0.875rem;
		color: var(--mdf-muted-foreground);
	}
</style>
