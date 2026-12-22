<script lang="ts">
	import PencilIcon from '@lucide/svelte/icons/pencil';
	import FileUpIcon from '@lucide/svelte/icons/file-up';
	import MonitorIcon from '@lucide/svelte/icons/monitor';
	import SmartphoneIcon from '@lucide/svelte/icons/smartphone';
	import ChevronDownIcon from '@lucide/svelte/icons/chevron-down';
	import { Button } from '../../primitives/button/index.js';
	import { SegmentedControl } from '../segmented-control/index.js';
	import type { SegmentOption } from '../segmented-control/index.js';
	import {
		DropdownMenu,
		DropdownMenuContent,
		DropdownMenuItem,
		DropdownMenuTrigger
	} from '../../primitives/dropdown-menu/index.js';
	import { BrowserFrame } from '../browser-frame/index.js';
	import { PhoneFrame } from '../phone-frame/index.js';
	import { StudioCanvas } from '../studio-canvas/index.js';
	import { cn } from '../../lib/utils.js';
	import { DEFAULT_PREVIEW_DEVICES, type PreviewDevice } from './devices.js';

	export type DeployPreviewPanelCopy = {
		title: string;
		previewAria: string;
		editPage: string;
		dropFiles: string;
		desktopPreview: string;
		mobilePreview: string;
		previewViews: string;
		version: string;
		live: string;
		sourceAria: string;
		phoneModel: string;
		frameTitle: string;
		browserFrame: string;
		phoneFrame: string;
		resizePreview: string;
	};

	const DEFAULT_COPY: DeployPreviewPanelCopy = {
		title: 'Live app',
		previewAria: 'Deploy preview',
		editPage: 'Edit page',
		dropFiles: 'Drop new files',
		desktopPreview: 'Desktop preview',
		mobilePreview: 'Mobile preview',
		previewViews: 'Preview panel views',
		version: 'Version',
		live: 'Live',
		sourceAria: 'What the preview shows',
		phoneModel: 'Phone model: {{label}}',
		frameTitle: 'Deploy preview',
		browserFrame: 'Browser preview frame',
		phoneFrame: 'Phone preview frame',
		resizePreview: 'Resize preview'
	};

	interface Props {
		title?: string;
		/** Decorative address label inside BrowserFrame */
		displayUrl?: string;
		/** iframe / preview target */
		previewSrc?: string;
		previewMode?: 'desktop' | 'mobile';
		sourceMode?: 'version' | 'live';
		devices?: PreviewDevice[];
		deviceId?: string;
		/** Mobile frame CSS width (drag-resized); 0 = use selected device width */
		mobileFrameWidthPx?: number;
		class?: string;
		copy?: Partial<DeployPreviewPanelCopy>;
		/** Edit / Drop / Version-Live controls. Compact toolbars keep only desktop/mobile. */
		showToolbarExtras?: boolean;
		onEditPage?: () => void;
		onDropFiles?: () => void;
	}

	let {
		title,
		displayUrl = 'https://example.com',
		previewSrc = 'https://mdfriday.com',
		previewMode = $bindable<'desktop' | 'mobile'>('desktop'),
		sourceMode = $bindable<'version' | 'live'>('live'),
		devices = DEFAULT_PREVIEW_DEVICES,
		deviceId = $bindable('iphone-17'),
		mobileFrameWidthPx = $bindable(0),
		class: className,
		copy,
		showToolbarExtras = true,
		onEditPage,
		onDropFiles
	}: Props = $props();

	const labels = $derived({
		...DEFAULT_COPY,
		...copy,
		...(title !== undefined ? { title } : {})
	});

	const previewOptions = $derived<SegmentOption[]>([
		{ value: 'desktop', label: labels.desktopPreview, icon: MonitorIcon },
		{ value: 'mobile', label: labels.mobilePreview, icon: SmartphoneIcon }
	]);

	const sourceOptions = $derived<SegmentOption[]>([
		{ value: 'version', label: labels.version },
		{ value: 'live', label: labels.live }
	]);

	const activeDevice = $derived(
		devices.find((d) => d.id === deviceId) ?? devices[0] ?? DEFAULT_PREVIEW_DEVICES[2]
	);

	const frameWidth = $derived(mobileFrameWidthPx > 0 ? mobileFrameWidthPx : activeDevice.width);

	let stageEl = $state<HTMLDivElement | null>(null);
	let resizing = $state(false);

	function selectDevice(id: string) {
		deviceId = id;
		const d = devices.find((x) => x.id === id);
		mobileFrameWidthPx = d?.width ?? 0;
	}

	function onResizePointerDown(e: PointerEvent) {
		if (previewMode !== 'mobile') return;
		const el = e.currentTarget as HTMLElement;
		el.setPointerCapture(e.pointerId);
		resizing = true;
		e.preventDefault();
		e.stopPropagation();
	}

	function onResizePointerMove(e: PointerEvent) {
		if (!resizing || !stageEl) return;
		const rect = stageEl.getBoundingClientRect();
		const centerX = rect.left + rect.width / 2;
		const half = Math.abs(e.clientX - centerX);
		mobileFrameWidthPx = Math.round(Math.min(520, Math.max(280, half * 2)));
	}

	function onResizePointerUp(e: PointerEvent) {
		if (!resizing) return;
		resizing = false;
		try {
			(e.currentTarget as HTMLElement).releasePointerCapture(e.pointerId);
		} catch {
			/* ignore */
		}
	}
</script>

<div
	bind:this={stageEl}
	class={cn('mdf-deploy-preview', className)}
	aria-label={labels.previewAria}
	data-slot="deploy-preview-panel"
>
	<StudioCanvas
		align={previewMode === 'mobile' ? 'center' : 'stretch'}
		{resizing}
	>
		{#snippet toolbar()}
			<h2 class="mdf-deploy-preview__title">{labels.title}</h2>
			<div class="mdf-deploy-preview__actions">
				{#if showToolbarExtras}
					<Button
						variant="outline"
						size="sm"
						class="mdf-deploy-preview__btn rounded-full h-[30px] gap-1.5 px-3 font-medium"
						onclick={onEditPage}
					>
						<PencilIcon class="size-3.5" aria-hidden="true" />
						{labels.editPage}
					</Button>
					<Button
						variant="outline"
						size="sm"
						class="mdf-deploy-preview__btn rounded-full h-[30px] gap-1.5 px-3 font-medium"
						onclick={onDropFiles}
					>
						<FileUpIcon class="size-3.5" aria-hidden="true" />
						{labels.dropFiles}
					</Button>
				{/if}

				<SegmentedControl
					options={previewOptions}
					bind:value={previewMode}
					size="icon"
					ariaLabel={labels.previewViews}
				/>

				{#if showToolbarExtras}
					<SegmentedControl
						options={sourceOptions}
						bind:value={sourceMode}
						ariaLabel={labels.sourceAria}
					/>
				{/if}
			</div>
		{/snippet}

		{#if previewMode === 'mobile'}
			<div
				class="mdf-deploy-preview__mobile"
				style={`--mdf-phone-width: ${frameWidth}px; --mdf-phone-ratio: ${activeDevice.width / activeDevice.height};`}
				data-mobile-preview
			>
			<div class="mdf-deploy-preview__device-bar" data-placement="top-right">
				<DropdownMenu>
					<DropdownMenuTrigger>
						{#snippet child({ props })}
							<Button
								{...props}
								variant="outline"
								size="sm"
								class="mdf-deploy-preview__btn rounded-full h-8 gap-1.5 px-3 font-semibold"
								aria-label={labels.phoneModel.replace('{{label}}', activeDevice.label)}
							>
								{activeDevice.label}
								<span class="mdf-deploy-preview__device-dim">
									{activeDevice.width} × {activeDevice.height}
								</span>
								<ChevronDownIcon class="size-3.5 opacity-60" aria-hidden="true" />
							</Button>
						{/snippet}
					</DropdownMenuTrigger>
					<DropdownMenuContent align="end" class="w-64">
						{#each devices as d (d.id)}
							<DropdownMenuItem
								class={d.id === deviceId ? 'font-medium' : undefined}
								onclick={() => selectDevice(d.id)}
							>
								{d.label}
								<span class="mdf-deploy-preview__device-meta ml-auto text-xs">{d.width}×{d.height}</span>
							</DropdownMenuItem>
						{/each}
					</DropdownMenuContent>
				</DropdownMenu>
			</div>

			<PhoneFrame
				widthPx={frameWidth}
				aspectWidth={activeDevice.width}
				aspectHeight={activeDevice.height}
				frameLabel={labels.phoneFrame}
				resizeLabel={labels.resizePreview}
				resizable
				onResizePointerDown={onResizePointerDown}
				onResizePointerMove={onResizePointerMove}
				onResizePointerUp={onResizePointerUp}
			>
				<iframe
					class="mdf-deploy-preview__frame"
					title={labels.frameTitle}
					aria-label={labels.previewAria}
					src={previewSrc}
				></iframe>
			</PhoneFrame>
			</div>
		{:else}
			<BrowserFrame addressLabel={displayUrl} frameLabel={labels.browserFrame}>
				<iframe
					class="mdf-deploy-preview__frame"
					title={labels.frameTitle}
					aria-label={labels.previewAria}
					src={previewSrc}
				></iframe>
			</BrowserFrame>
		{/if}
	</StudioCanvas>
</div>

<style>
	.mdf-deploy-preview {
		display: flex;
		flex-direction: column;
		min-width: 0;
		min-height: 0;
		height: 100%;
	}

	.mdf-deploy-preview__title {
		margin: 0;
		padding-inline: 0.15rem;
		font-size: 0.875rem;
		font-weight: 600;
		color: var(--mdf-foreground);
	}

	.mdf-deploy-preview__actions {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		gap: 0.4rem;
		margin-left: auto;
	}

	/*
	 * Mobile simulator uses the full height of the stage.
	 * The device picker sits at the top right, under the desktop/mobile switch,
	 * so it does not take a row above the phone.
	 * Width follows the selected device and shrinks with the aspect ratio only
	 * when the available height requires it.
	 */
	.mdf-deploy-preview__mobile {
		position: relative;
		display: flex;
		flex-direction: column;
		align-items: center;
		justify-content: flex-start;
		width: 100%;
		height: 100%;
		max-width: 100%;
		min-height: 0;
		flex: 1 1 auto;
	}

	.mdf-deploy-preview__device-bar {
		position: absolute;
		top: 0;
		right: 0;
		z-index: 2;
		display: flex;
		justify-content: flex-end;
		width: auto;
		flex-shrink: 0;
		margin: 0;
	}

	.mdf-deploy-preview__mobile :global(.mdf-phone-frame) {
		width: min(
			var(--mdf-phone-width, 402px),
			100%,
			calc(100cqh * var(--mdf-phone-ratio, 0.46))
		) !important;
		height: auto;
		max-height: 100%;
		flex: 0 1 auto;
		min-height: 0;
	}

	.mdf-deploy-preview__device-dim,
	.mdf-deploy-preview__device-meta {
		font-weight: 500;
		color: var(--mdf-muted-foreground);
		font-size: 0.75rem;
	}

	.mdf-deploy-preview :global(.mdf-deploy-preview__btn) {
		background: var(--mdf-background);
	}

	.mdf-deploy-preview__frame {
		display: block;
		width: 100%;
		height: 100%;
		min-height: 16rem;
		border: 0;
		background: var(--mdf-background);
	}

	:global(.mdf-studio-canvas--center) .mdf-deploy-preview__frame {
		min-height: 0;
	}
</style>
