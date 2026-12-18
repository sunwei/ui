<script lang="ts">
	import { BuildProgress } from '../build-progress/index.js';
	import { cn } from '../../lib/utils.js';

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
		emptyText = 'Choose a note and theme to preview the email.',
		class: className
	}: Props = $props();

	const chromeTitle = $derived(subject.trim() || 'Untitled');
</script>

<aside
	class={cn('mdf-email-preview', className)}
	data-slot="email-preview-panel"
	aria-label="Email preview"
>
	<header class="mdf-email-preview__chrome">
		<p class="mdf-email-preview__chrome-title">{chromeTitle}</p>
		<p class="mdf-email-preview__chrome-hint">Inbox simulator · subject syncs with the form</p>
	</header>

	<div class="mdf-email-preview__meta">
		<div class="mdf-email-preview__meta-row">
			<span>From</span>
			<strong>{fromLabel}</strong>
		</div>
		<div class="mdf-email-preview__meta-row">
			<span>To</span>
			<strong>{toLabel}</strong>
		</div>
	</div>

	<div class="mdf-email-preview__body">
		{#if building || buildError}
			<div class="mdf-email-preview__build">
				<BuildProgress
					kind="preview"
					title={buildError ? 'Preview failed' : 'Building email preview'}
					description={buildMessage || 'Local preview · rendering note with theme'}
					percentage={buildPercentage}
					error={buildError || undefined}
				/>
			</div>
		{:else if previewSrc}
			<iframe
				class="mdf-email-preview__frame"
				title="Email body preview"
				sandbox="allow-same-origin allow-scripts"
				src={previewSrc}
			></iframe>
		{:else}
			<p class="mdf-email-preview__empty">{emptyText}</p>
		{/if}
	</div>
</aside>

<style>
	.mdf-email-preview {
		display: flex;
		flex-direction: column;
		min-height: 28rem;
		height: 100%;
		border: 1px solid var(--border, #e2e8f0);
		border-radius: 0.875rem;
		background: var(--card, #fff);
		overflow: hidden;
	}

	.mdf-email-preview__chrome {
		padding: 0.85rem 1rem;
		border-bottom: 1px solid var(--border, #e2e8f0);
		background: color-mix(in oklch, var(--muted, #f8fafc) 80%, transparent);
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
		color: var(--muted-foreground, #64748b);
	}

	.mdf-email-preview__meta {
		display: flex;
		flex-direction: column;
		gap: 0.35rem;
		padding: 0.75rem 1rem;
		border-bottom: 1px solid var(--border, #e2e8f0);
		font-size: 0.8125rem;
	}

	.mdf-email-preview__meta-row {
		display: grid;
		grid-template-columns: 4.25rem minmax(0, 1fr);
		gap: 0.5rem;
		align-items: baseline;
	}

	.mdf-email-preview__meta-row span {
		color: var(--muted-foreground, #64748b);
	}

	.mdf-email-preview__meta-row strong {
		font-weight: 600;
		overflow-wrap: anywhere;
	}

	.mdf-email-preview__body {
		flex: 1;
		min-height: 16rem;
		background: #f4f4f5;
		display: flex;
		flex-direction: column;
	}

	.mdf-email-preview__build {
		padding: 1.25rem 1rem;
	}

	.mdf-email-preview__frame {
		display: block;
		width: 100%;
		height: 100%;
		min-height: 18rem;
		border: 0;
		background: #fff;
		flex: 1;
	}

	.mdf-email-preview__empty {
		margin: 0;
		padding: 2.5rem 1.25rem;
		text-align: center;
		font-size: 0.875rem;
		color: var(--muted-foreground, #64748b);
	}
</style>
