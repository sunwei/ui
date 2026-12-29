<script lang="ts">
	import DownloadIcon from '@lucide/svelte/icons/download';
	import GlobeIcon from '@lucide/svelte/icons/globe';
	import LinkIcon from '@lucide/svelte/icons/link';
	import { onDestroy } from 'svelte';
	import { Button } from '../../primitives/button/index.js';
	import { Card, CardContent, CardHeader, CardTitle } from '../../primitives/card/index.js';
	import { cn } from '../../lib/utils.js';

	interface Props {
		title?: string;
		host: string;
		hostHref?: string;
		/** Source SVG/HTML art (Netlify studio-live-art). Prefer inline for CSS animation classes. */
		artSrc?: string;
		/** Live uses the globe animation. Preview uses a simpler build animation. */
		variant?: 'live' | 'preview';
		/** Show the in-card loading state for a preview build or a publish. */
		building?: boolean;
		percentage?: number;
		progressLabel?: string;
		error?: string;
		visibilityLabel?: string;
		visibilityHint?: string;
		showVisibility?: boolean;
		class?: string;
		onVisit?: () => void;
		onCopyLink?: () => void | boolean | Promise<void | boolean>;
		/** Optional third action, shown after a successful preview. */
		onExport?: () => void | Promise<void>;
		exporting?: boolean;
		onChangeVisibility?: () => void;
		onLabel?: string;
		servedLabel?: string;
		visitLabel?: string;
		copyLabel?: string;
		copiedLabel?: string;
		exportLabel?: string;
		exportingLabel?: string;
		whoLabel?: string;
		changeLabel?: string;
		changeAriaLabel?: string;
	}

	let {
		title = 'It’s live',
		host,
		hostHref,
		artSrc = '/previews/studio-live-art.svg',
		variant = 'live',
		building = false,
		percentage = 0,
		progressLabel = '',
		error = '',
		visibilityLabel = 'Public',
		visibilityHint = 'Anyone with the address',
		showVisibility = true,
		class: className,
		onVisit,
		onCopyLink,
		onExport,
		exporting = false,
		onChangeVisibility,
		onLabel = 'On',
		servedLabel = ', served with global CDN',
		visitLabel = 'Visit app',
		copyLabel = 'Copy link',
		copiedLabel = 'Copied',
		exportLabel = 'Export',
		exportingLabel = 'Exporting…',
		whoLabel = 'Who can see it',
		changeLabel = 'Change',
		changeAriaLabel = 'Change who can see it'
	}: Props = $props();

	const resolvedHref = $derived(hostHref ?? `https://${host}`);
	const progressWidth = $derived(Math.max(4, Math.min(100, percentage || 0)));
	const showActions = $derived(!building && !error && Boolean(hostHref || host));

	let copied = $state(false);
	let copyTimer: ReturnType<typeof setTimeout> | undefined;

	onDestroy(() => {
		if (copyTimer) clearTimeout(copyTimer);
	});

	function visit(event: MouseEvent) {
		event.preventDefault();
		onVisit?.();
	}

	async function copyLink() {
		copied = true;
		if (copyTimer) clearTimeout(copyTimer);
		copyTimer = setTimeout(() => {
			copied = false;
		}, 2000);
		try {
			const result = await onCopyLink?.();
			if (result === false) copied = false;
		} catch {
			copied = false;
		}
	}
</script>

<Card
	class={cn('mdf-live-site overflow-hidden gap-0 py-0', className)}
	data-slot="live-site-card"
	data-variant={variant}
>
	<div
		class={cn('mdf-live-site__art studio-live-art', variant === 'preview' && 'mdf-live-site__art--preview')}
		aria-hidden="true"
	>
		{#if variant === 'preview'}
			<div class="mdf-preview-art" class:mdf-preview-art--busy={building}>
				<div class="mdf-preview-art__window">
					<div class="mdf-preview-art__bar">
						<span></span><span></span><span></span>
					</div>
					<div class="mdf-preview-art__body">
						<span class="mdf-preview-art__block mdf-preview-art__block--title"></span>
						<span class="mdf-preview-art__block"></span>
						<span class="mdf-preview-art__block mdf-preview-art__block--short"></span>
						<span class="mdf-preview-art__block"></span>
					</div>
				</div>
			</div>
		{:else}
			<svg viewBox="0 0 220 120" class="mdf-live-site__svg">
				<defs>
					<linearGradient id="mdf-live-grad" x1="0" x2="1" y1="0" y2="1">
						<stop offset="0" class="studio-live-stop-start" stop-color="#99f6e4" />
						<stop offset="1" class="studio-live-stop-end" stop-color="#1d4ed8" />
					</linearGradient>
				</defs>
				<circle cx="110" cy="62" r="40" class="studio-live-ring studio-live-ring-3" />
				<circle cx="110" cy="62" r="40" class="studio-live-ring studio-live-ring-2" />
				<circle cx="110" cy="62" r="40" class="studio-live-ring" />
				<g class="studio-live-core">
					<circle cx="110" cy="62" r="30" fill="url(#mdf-live-grad)" />
					<g class="studio-live-line">
						<circle cx="110" cy="62" r="30" />
						<path d="M80 62 Q110 70 140 62" />
						<path d="M84 47 Q110 54 136 47" />
						<path d="M84 77 Q110 84 136 77" />
						<ellipse cx="110" cy="62" rx="13" ry="30" />
						<line x1="110" y1="32" x2="110" y2="92" />
					</g>
				</g>
				<circle cx="40" cy="30" r="3" class="studio-live-pin" style="animation-delay: 0.2s" />
				<circle cx="178" cy="34" r="3" class="studio-live-pin" style="animation-delay: 0.32s" />
				<circle cx="36" cy="96" r="3" class="studio-live-pin" style="animation-delay: 0.44s" />
				<circle cx="184" cy="94" r="3" class="studio-live-pin" style="animation-delay: 0.56s" />
				<circle cx="110" cy="10" r="3" class="studio-live-pin" style="animation-delay: 0.68s" />
				<circle cx="70" cy="108" r="3" class="studio-live-pin" style="animation-delay: 0.8s" />
				<circle cx="152" cy="108" r="3" class="studio-live-pin" style="animation-delay: 0.92s" />
			</svg>
		{/if}
		{#if artSrc}{/if}
	</div>

	<CardHeader class="gap-0.5 px-3.5 pt-3 pb-0">
		<CardTitle class="text-sm font-semibold">{title}</CardTitle>
		{#if error}
			<p class="mdf-live-site__error m-0 text-xs leading-5" role="alert">{error}</p>
		{:else if building}
			<p class="text-muted-foreground m-0 text-xs leading-5">
				{progressLabel}
			</p>
			<div class="mdf-live-site__track" aria-hidden="true">
				<div class="mdf-live-site__fill" style={`width: ${progressWidth}%`}></div>
			</div>
		{:else}
			<p class="text-muted-foreground m-0 text-xs leading-5">
				{onLabel}
				<a class="mdf-live-site__host" href={resolvedHref} target="_blank" rel="noreferrer">{host}</a>{servedLabel}
			</p>
		{/if}
	</CardHeader>

	{#if showActions}
		<CardContent class="flex flex-wrap gap-2 px-3.5 pt-2 pb-3.5">
			<Button
				size="sm"
				class="rounded-full h-[30px] gap-[7px] px-3 font-semibold"
				href={resolvedHref}
				onclick={visit}
			>
				<GlobeIcon class="size-3.5" aria-hidden="true" />
				{visitLabel}
			</Button>
			<Button
				variant="outline"
				size="sm"
				class="rounded-full h-[30px] gap-[7px] px-3 font-semibold"
				onclick={() => void copyLink()}
			>
				<LinkIcon class="size-3.5" aria-hidden="true" />
				{copied ? copiedLabel : copyLabel}
			</Button>
			{#if onExport}
				<Button
					variant="outline"
					size="sm"
					class="rounded-full h-[30px] gap-[7px] px-3 font-semibold"
					disabled={exporting}
					onclick={() => void onExport()}
				>
					<DownloadIcon class="size-3.5" aria-hidden="true" />
					{exporting ? exportingLabel : exportLabel}
				</Button>
			{/if}
		</CardContent>
	{:else}
		<div class="pb-3.5"></div>
	{/if}

	{#if showVisibility && showActions}
		<div class="px-3.5 pb-3.5">
			<div class="mdf-live-site__visibility">
				<span class="mdf-live-site__visibility-icon" aria-hidden="true">
					<GlobeIcon class="size-3.5" />
				</span>
				<p class="mdf-live-site__visibility-copy">
					<span class="text-muted-foreground">{whoLabel}</span>
					<span class="font-semibold text-[13px] text-foreground">{visibilityLabel}</span>
					<span class="text-muted-foreground">{visibilityHint}</span>
				</p>
				<Button
					variant="outline"
					size="sm"
					class="rounded-full h-8 px-3.5 font-semibold shrink-0"
					aria-label={changeAriaLabel}
					onclick={onChangeVisibility}
				>
					{changeLabel}
				</Button>
			</div>
		</div>
	{/if}
</Card>

<style>
	.mdf-live-site__art {
		position: relative;
		display: grid;
		place-items: center;
		height: 8rem;
		overflow: hidden;
		/* Original live artwork. Fixed colors, independent of the app theme. */
		background:
			radial-gradient(
				16.25rem 7.5rem at 50% 0%,
				rgb(var(--colorRgbFacetsPurple400, 168 85 247) / 34%),
				transparent 70%
			),
			radial-gradient(
				13.75rem 7.5rem at 10% 100%,
				rgb(var(--colorRgbFacetsTeal200, 153 246 228) / 26%),
				transparent 70%
			),
			radial-gradient(
				12.5rem 7.5rem at 90% 100%,
				rgb(var(--colorRgbFacetsBlue700, 29 78 216) / 40%),
				transparent 70%
			),
			linear-gradient(
				rgb(var(--colorRgbHuesBlueBlack900, 15 23 42) / 45%),
				rgb(var(--colorRgbHuesBlueBlack900, 15 23 42) / 45%)
			),
			rgb(var(--colorRgbFacetsBlue900, 11 27 58));
		border-bottom: 1px solid var(--mdf-border);
	}

	.mdf-live-site__art--preview {
		background:
			radial-gradient(14rem 7rem at 50% 0%, color-mix(in oklch, var(--mdf-primary) 18%, transparent), transparent 70%),
			var(--mdf-muted);
	}

	.mdf-live-site__svg {
		width: 15rem;
		height: 8rem;
	}

	.mdf-live-site__art :global(.studio-live-ring) {
		transform-origin: 6.875rem 3.875rem;
		opacity: 0;
		fill: none;
		stroke: #ccfbf1;
		stroke-width: 1.5px;
		animation: 2.4s ease-out infinite mdf-studio-live-ripple;
	}

	.mdf-live-site__art :global(.studio-live-ring-2) {
		animation-delay: 0.8s;
	}

	.mdf-live-site__art :global(.studio-live-ring-3) {
		animation-delay: 1.6s;
	}

	.mdf-live-site__art :global(.studio-live-line) {
		fill: none;
		stroke: rgb(255 255 255 / 45%);
		stroke-width: 1px;
	}

	.mdf-live-site__art :global(.studio-live-pin) {
		filter: drop-shadow(0 0 0.25rem rgb(153 246 228));
		fill: #f0fdfa;
	}

	.mdf-preview-art {
		display: grid;
		place-items: center;
		width: 100%;
		height: 100%;
	}

	.mdf-preview-art__window {
		width: 8.5rem;
		overflow: hidden;
		border: 1px solid var(--mdf-border);
		border-radius: 0.55rem;
		background: var(--mdf-background);
		box-shadow: 0 0.4rem 1rem color-mix(in oklch, var(--mdf-foreground) 8%, transparent);
	}

	.mdf-preview-art__bar {
		display: flex;
		gap: 0.25rem;
		padding: 0.35rem 0.45rem;
		border-bottom: 1px solid var(--mdf-border);
	}

	.mdf-preview-art__bar span {
		width: 0.35rem;
		height: 0.35rem;
		border-radius: 999px;
		background: var(--mdf-muted-foreground);
		opacity: 0.45;
	}

	.mdf-preview-art__body {
		display: flex;
		flex-direction: column;
		gap: 0.35rem;
		padding: 0.55rem;
	}

	.mdf-preview-art__block {
		display: block;
		height: 0.38rem;
		border-radius: 999px;
		background: color-mix(in oklch, var(--mdf-muted-foreground) 28%, transparent);
	}

	.mdf-preview-art__block--title {
		width: 55%;
		height: 0.55rem;
		background: color-mix(in oklch, var(--mdf-primary) 55%, transparent);
	}

	.mdf-preview-art__block--short {
		width: 70%;
	}

	.mdf-preview-art--busy .mdf-preview-art__block {
		background-image: linear-gradient(
			90deg,
			transparent,
			color-mix(in oklch, var(--mdf-primary) 35%, transparent),
			transparent
		);
		background-size: 200% 100%;
		animation: mdf-preview-shimmer 1.3s linear infinite;
	}

	.mdf-live-site__host {
		color: inherit;
		font-weight: 600;
		text-decoration: underline;
		text-underline-offset: 2px;
	}

	.mdf-live-site__error {
		color: var(--mdf-danger);
	}

	.mdf-live-site__track {
		width: 100%;
		height: 0.35rem;
		margin-top: 0.45rem;
		overflow: hidden;
		border-radius: 999px;
		background: var(--mdf-muted);
	}

	.mdf-live-site__fill {
		height: 100%;
		border-radius: inherit;
		background: var(--mdf-primary);
		transition: width 0.2s ease;
	}

	.mdf-live-site__visibility {
		display: flex;
		align-items: center;
		gap: 0.75rem;
		padding: 0.875rem;
		border: 1px solid var(--mdf-border);
		border-radius: 10px;
		background: var(--mdf-background);
	}

	.mdf-live-site__visibility-icon {
		display: inline-flex;
		align-items: center;
		justify-content: center;
		width: 2rem;
		height: 2rem;
		flex-shrink: 0;
		border: 1px solid var(--mdf-border);
		border-radius: 0.25rem;
	}

	.mdf-live-site__visibility-copy {
		display: flex;
		flex: 1;
		min-width: 0;
		flex-direction: column;
		margin: 0;
		font-size: 0.75rem;
		line-height: 1.25rem;
	}

	@keyframes mdf-studio-live-ripple {
		0% {
			opacity: 0.8;
			transform: scale(0.75);
		}
		to {
			opacity: 0;
			transform: scale(1.9);
		}
	}

	@keyframes mdf-preview-shimmer {
		from {
			background-position: 200% 0;
		}
		to {
			background-position: -200% 0;
		}
	}

	@media (prefers-reduced-motion: reduce) {
		.mdf-live-site__art :global(.studio-live-ring) {
			animation: none;
			opacity: 0.35;
		}

		.mdf-preview-art--busy .mdf-preview-art__block {
			animation: none;
		}
	}
</style>
