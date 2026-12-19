<script lang="ts">
	import GlobeIcon from '@lucide/svelte/icons/globe';
	import LinkIcon from '@lucide/svelte/icons/link';
	import PencilIcon from '@lucide/svelte/icons/pencil';
	import { Button } from '../../primitives/button/index.js';
	import { Card, CardContent, CardHeader, CardTitle } from '../../primitives/card/index.js';
	import { cn } from '../../lib/utils.js';

	interface Props {
		title?: string;
		host: string;
		hostHref?: string;
		/** Source SVG/HTML art (Netlify studio-live-art). Prefer inline for CSS animation classes. */
		artSrc?: string;
		visibilityLabel?: string;
		visibilityHint?: string;
		showVisibility?: boolean;
		class?: string;
		onVisit?: () => void;
		onCopyLink?: () => void;
		onRename?: () => void;
		onChangeVisibility?: () => void;
		onLabel?: string;
		servedLabel?: string;
		visitLabel?: string;
		copyLabel?: string;
		renameLabel?: string;
		whoLabel?: string;
		changeLabel?: string;
		changeAriaLabel?: string;
	}

	let {
		title = 'It’s live',
		host,
		hostHref,
		artSrc = '/previews/studio-live-art.svg',
		visibilityLabel = 'Public',
		visibilityHint = 'Anyone with the address',
		showVisibility = true,
		class: className,
		onVisit,
		onCopyLink,
		onRename,
		onChangeVisibility,
		onLabel = 'On',
		servedLabel = ', served from 100+ locations',
		visitLabel = 'Visit app',
		copyLabel = 'Copy link',
		renameLabel = 'Rename',
		whoLabel = 'Who can see it',
		changeLabel = 'Change',
		changeAriaLabel = 'Change who can see it'
	}: Props = $props();

	const resolvedHref = $derived(hostHref ?? `https://${host}`);
</script>

<Card class={cn('mdf-live-site overflow-hidden gap-0 py-0', className)} data-slot="live-site-card">
	<div class="mdf-live-site__art studio-live-art" aria-hidden="true">
		<svg viewBox="0 0 220 120" class="mdf-live-site__svg">
			<defs>
				<linearGradient id="mdf-live-grad" x1="0" x2="1" y1="0" y2="1">
					<stop offset="0" class="studio-live-stop-start" stop-color="var(--mdf-primary)" />
					<stop offset="1" class="studio-live-stop-end" stop-color="var(--mdf-foreground)" />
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
		{#if artSrc}{/if}
	</div>

	<CardHeader class="gap-0.5 px-3.5 pt-3 pb-0">
		<CardTitle class="text-sm font-semibold">{title}</CardTitle>
		<p class="text-muted-foreground m-0 text-xs leading-5">
			{onLabel}
			<a class="mdf-live-site__host" href={resolvedHref} target="_blank" rel="noreferrer">{host}</a>{servedLabel}
		</p>
	</CardHeader>

	<CardContent class="flex flex-wrap gap-2 px-3.5 pt-2 pb-3.5">
		<Button
			size="sm"
			class="rounded-full h-[30px] gap-[7px] px-3 font-semibold"
			href={resolvedHref}
			onclick={onVisit}
		>
			<GlobeIcon class="size-3.5" aria-hidden="true" />
			{visitLabel}
		</Button>
		<Button
			variant="outline"
			size="sm"
			class="rounded-full h-[30px] gap-[7px] px-3 font-semibold"
			onclick={onCopyLink}
		>
			<LinkIcon class="size-3.5" aria-hidden="true" />
			{copyLabel}
		</Button>
		<Button
			variant="outline"
			size="sm"
			class="rounded-full h-[30px] gap-[7px] px-3 font-semibold"
			onclick={onRename}
		>
			<PencilIcon class="size-3.5" aria-hidden="true" />
			{renameLabel}
		</Button>
	</CardContent>

	{#if showVisibility}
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
		background:
			radial-gradient(
				16.25rem 7.5rem at 50% 0%,
				color-mix(in oklch, var(--mdf-primary) 34%, transparent),
				transparent 70%
			),
			radial-gradient(
				13.75rem 7.5rem at 10% 100%,
				color-mix(in oklch, var(--mdf-primary) 26%, transparent),
				transparent 70%
			),
			radial-gradient(
				12.5rem 7.5rem at 90% 100%,
				color-mix(in oklch, var(--mdf-primary) 40%, transparent),
				transparent 70%
			),
			linear-gradient(
				color-mix(in oklch, var(--mdf-foreground) 45%, transparent),
				color-mix(in oklch, var(--mdf-foreground) 45%, transparent)
			),
			var(--mdf-background);
		border-bottom: 1px solid var(--mdf-border);
	}

	.mdf-live-site__svg {
		width: 15rem;
		height: 8rem;
	}

	.mdf-live-site__art :global(.studio-live-ring) {
		transform-origin: 6.875rem 3.875rem;
		opacity: 0;
		fill: none;
		stroke: var(--mdf-primary);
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
		stroke: color-mix(in oklch, var(--mdf-background) 45%, transparent);
		stroke-width: 1px;
	}

	.mdf-live-site__art :global(.studio-live-pin) {
		filter: drop-shadow(0 0 0.25rem color-mix(in oklch, var(--mdf-primary) 70%, transparent));
		fill: var(--mdf-background);
	}

	.mdf-live-site__host {
		color: inherit;
		font-weight: 600;
		text-decoration: underline;
		text-underline-offset: 2px;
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

	@media (prefers-reduced-motion: reduce) {
		.mdf-live-site__art :global(.studio-live-ring) {
			animation: none;
			opacity: 0.35;
		}
	}
</style>
