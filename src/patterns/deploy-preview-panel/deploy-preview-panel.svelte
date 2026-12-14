<script lang="ts">
	import CopyIcon from '@lucide/svelte/icons/copy';
	import ExternalLinkIcon from '@lucide/svelte/icons/external-link';
	import LockIcon from '@lucide/svelte/icons/lock';
	import PencilIcon from '@lucide/svelte/icons/pencil';
	import FileUpIcon from '@lucide/svelte/icons/file-up';
	import MonitorIcon from '@lucide/svelte/icons/monitor';
	import SmartphoneIcon from '@lucide/svelte/icons/smartphone';
	import { Button } from '../../primitives/button/index.js';
	import { SegmentedControl } from '../segmented-control/index.js';
	import type { SegmentOption } from '../segmented-control/index.js';
	import { cn } from '../../lib/utils.js';

	interface Props {
		title?: string;
		/** Address bar display URL, e.g. https://mdfriday.com */
		displayUrl?: string;
		/** iframe / preview target (simulate live site) */
		previewSrc?: string;
		previewMode?: 'desktop' | 'mobile';
		class?: string;
		onEditPage?: () => void;
		onDropFiles?: () => void;
		onCopyLink?: () => void;
	}

	let {
		title = 'Live app',
		displayUrl = 'https://mdfriday.com',
		previewSrc = 'https://mdfriday.com',
		previewMode = $bindable<'desktop' | 'mobile'>('desktop'),
		class: className,
		onEditPage,
		onDropFiles,
		onCopyLink
	}: Props = $props();

	const previewOptions: SegmentOption[] = [
		{ value: 'desktop', label: 'Desktop preview', icon: MonitorIcon },
		{ value: 'mobile', label: 'Mobile preview', icon: SmartphoneIcon }
	];
</script>

<aside class={cn('mdf-deploy-preview', className)} aria-label="Deploy preview" data-slot="deploy-preview-panel">
	<header class="mdf-deploy-preview__toolbar">
		<h2 class="mdf-deploy-preview__title">{title}</h2>
		<div class="mdf-deploy-preview__actions">
			<Button
				variant="outline"
				size="sm"
				class="rounded-full h-[30px] gap-1.5 px-3 font-medium"
				onclick={onEditPage}
			>
				<PencilIcon class="size-3.5" aria-hidden="true" />
				Edit page
			</Button>
			<Button
				variant="outline"
				size="sm"
				class="rounded-full h-[30px] gap-1.5 px-3 font-medium"
				onclick={onDropFiles}
			>
				<FileUpIcon class="size-3.5" aria-hidden="true" />
				Drop new files
			</Button>

			<SegmentedControl
				options={previewOptions}
				bind:value={previewMode}
				size="icon"
				ariaLabel="Preview panel views"
			/>
		</div>
	</header>

	<div
		class="mdf-deploy-preview__chrome"
		class:mdf-deploy-preview__chrome--mobile={previewMode === 'mobile'}
	>
		<div class="mdf-deploy-preview__windowbar">
			<span class="mdf-deploy-preview__dot mdf-deploy-preview__dot--red" aria-hidden="true"></span>
			<span class="mdf-deploy-preview__dot mdf-deploy-preview__dot--amber" aria-hidden="true"></span>
			<span class="mdf-deploy-preview__dot mdf-deploy-preview__dot--green" aria-hidden="true"></span>
			<div class="mdf-deploy-preview__url" title={displayUrl}>
				<LockIcon class="size-3.5 opacity-60 shrink-0" aria-hidden="true" />
				<span class="mdf-deploy-preview__url-text">{displayUrl}</span>
			</div>
			<div class="mdf-deploy-preview__window-actions">
				<Button
					type="button"
					variant="ghost"
					size="icon-xs"
					class="rounded-full"
					aria-label="Copy link"
					onclick={onCopyLink}
				>
					<CopyIcon class="size-3.5" aria-hidden="true" />
				</Button>
				<Button
					variant="ghost"
					size="icon-xs"
					class="rounded-full"
					aria-label={`Open ${displayUrl} in a new tab`}
					href={displayUrl}
				>
					<ExternalLinkIcon class="size-3.5" aria-hidden="true" />
				</Button>
			</div>
		</div>

		<div class="mdf-deploy-preview__viewport" role="region" aria-label="Preview">
			<iframe
				class="mdf-deploy-preview__frame"
				title="Deploy preview"
				aria-label="Deploy preview"
				src={previewSrc}
			></iframe>
		</div>
	</div>
</aside>

<style>
	.mdf-deploy-preview {
		display: flex;
		flex-direction: column;
		min-width: 0;
		min-height: 0;
		height: 100%;
		background: color-mix(in oklch, var(--muted, #f1f5f9) 80%, #fff);
		border-left: 1px solid var(--border, #e2e8f0);
	}

	.mdf-deploy-preview__toolbar {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		justify-content: space-between;
		gap: 0.75rem;
		padding: 0.75rem 1rem;
		border-bottom: 1px solid var(--border, #e2e8f0);
		background: var(--background, #fff);
	}

	.mdf-deploy-preview__title {
		margin: 0;
		font-size: 0.95rem;
		font-weight: 600;
	}

	.mdf-deploy-preview__actions {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		gap: 0.4rem;
	}

	.mdf-deploy-preview__chrome {
		display: flex;
		flex-direction: column;
		flex: 1;
		min-height: 0;
		margin: 0.75rem 1rem 1rem;
		border: 1px solid var(--border, #e2e8f0);
		border-radius: 0.75rem;
		overflow: hidden;
		background: var(--card, #fff);
		box-shadow: 0 1px 2px color-mix(in oklch, var(--foreground, #0f172a) 6%, transparent);
	}

	.mdf-deploy-preview__chrome--mobile {
		max-width: 24rem;
		margin-inline: auto;
		width: 100%;
	}

	.mdf-deploy-preview__windowbar {
		display: flex;
		align-items: center;
		gap: 0.45rem;
		padding: 0.45rem 0.6rem;
		border-bottom: 1px solid var(--border, #e2e8f0);
		background: var(--muted, #f8fafc);
	}

	.mdf-deploy-preview__dot {
		width: 0.65rem;
		height: 0.65rem;
		border-radius: 9999px;
		flex-shrink: 0;
	}

	.mdf-deploy-preview__dot--red {
		background: #f87171;
	}
	.mdf-deploy-preview__dot--amber {
		background: #fbbf24;
	}
	.mdf-deploy-preview__dot--green {
		background: #34d399;
	}

	.mdf-deploy-preview__url {
		display: flex;
		align-items: center;
		gap: 0.35rem;
		flex: 1;
		min-width: 0;
		height: 1.75rem;
		padding: 0 0.55rem;
		border-radius: 0.45rem;
		background: var(--background, #fff);
		border: 1px solid var(--border, #e2e8f0);
		font-size: 0.75rem;
	}

	.mdf-deploy-preview__url-text {
		overflow: hidden;
		text-overflow: ellipsis;
		white-space: nowrap;
		color: var(--foreground, #0f172a);
	}

	.mdf-deploy-preview__window-actions {
		display: flex;
		align-items: center;
		gap: 0.1rem;
	}

	.mdf-deploy-preview__viewport {
		flex: 1;
		min-height: 18rem;
		background: #fff;
	}

	.mdf-deploy-preview__frame {
		display: block;
		width: 100%;
		height: 100%;
		min-height: 18rem;
		border: 0;
		background: #fff;
	}
</style>
