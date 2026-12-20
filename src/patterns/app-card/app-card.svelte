<script lang="ts">
	/**
	 * AppCard — pattern composed from Card / Button / Badge.
	 * Body stack matches Netlify project card (not default CardHeader grid).
	 * Footer keeps native CardFooter.
	 */
	import StarIcon from '@lucide/svelte/icons/star';
	import GlobeIcon from '@lucide/svelte/icons/globe';
	import HardDriveIcon from '@lucide/svelte/icons/hard-drive';
	import LinkIcon from '@lucide/svelte/icons/link';
	import PlusIcon from '@lucide/svelte/icons/plus';
	import EllipsisIcon from '@lucide/svelte/icons/ellipsis';
	import ChevronRightIcon from '@lucide/svelte/icons/chevron-right';
	import { onDestroy } from 'svelte';
	import { Card, CardFooter } from '../../primitives/card/index.js';
	import { Badge } from '../../primitives/badge/index.js';
	import { Button } from '../../primitives/button/index.js';
	import { cn } from '../../lib/utils.js';

	export type AppCardStatus = 'live' | 'local';

	interface Props {
		name: string;
		url: string;
		published: string;
		/** Vault-relative source path. When set, shown instead of the site URL. */
		path?: string;
		/** Published site URL used by Visit / Copy. */
		siteUrl?: string;
		previewSrc?: string;
		previewAlt?: string;
		/** Live (published) vs Local (unpublished draft) */
		status?: AppCardStatus;
		favorited?: boolean;
		showFavorite?: boolean;
		href?: string;
		urlHref?: string;
		newVersionHref?: string;
		class?: string;
		onFavorite?: () => void;
		onOpen?: () => void;
		onNewVersion?: () => void;
		onMore?: () => void;
		onVisit?: () => void;
		onCopyUrl?: () => void | boolean | Promise<void | boolean>;
		liveLabel?: string;
		localLabel?: string;
		newVersionLabel?: string;
		favoriteLabel?: string;
		unfavoriteLabel?: string;
		openLabel?: string;
		openUrlLabel?: string;
		moreLabel?: string;
		visitLabel?: string;
		copyUrlLabel?: string;
		copiedUrlLabel?: string;
	}

	let {
		name,
		url,
		published,
		path,
		siteUrl,
		previewSrc,
		previewAlt = '',
		status = 'live',
		favorited = false,
		showFavorite = true,
		href = '#',
		urlHref,
		newVersionHref,
		class: className,
		onFavorite,
		onOpen,
		onNewVersion,
		onMore,
		onVisit,
		onCopyUrl,
		liveLabel = 'Live',
		localLabel = 'Local',
		newVersionLabel = 'New version',
		favoriteLabel,
		unfavoriteLabel,
		openLabel,
		openUrlLabel,
		moreLabel,
		visitLabel,
		copyUrlLabel,
		copiedUrlLabel
	}: Props = $props();

	const resolvedUrlHref = $derived(urlHref ?? `https://${url}`);
	const showPath = $derived(Boolean(path));
	const showSiteActions = $derived(Boolean(visitLabel && copyUrlLabel));
	const canOpenSite = $derived(Boolean(siteUrl));
	let copied = $state(false);
	let copyTimer: ReturnType<typeof setTimeout> | undefined;

	onDestroy(() => {
		if (copyTimer) clearTimeout(copyTimer);
	});

	async function copySiteUrl(e: MouseEvent) {
		e.preventDefault();
		e.stopPropagation();
		if (!canOpenSite) return;
		const result = await onCopyUrl?.();
		if (result === false) return;
		copied = true;
		if (copyTimer) clearTimeout(copyTimer);
		copyTimer = setTimeout(() => {
			copied = false;
		}, 2000);
	}

	function open(e: MouseEvent) {
		if (onOpen) {
			e.preventDefault();
			onOpen();
		}
	}
</script>

<article class={cn('mdf-app-card group/app-card relative', className)} data-slot="app-card">
	<Card class="gap-0 overflow-hidden py-0">
		<!-- Decorative hit target: a nested/hidden <a> can still take focus on click. -->
		<div class="mdf-app-card__preview" aria-hidden="true" onclick={open}>
			{#if previewSrc}
				<img src={previewSrc} alt={previewAlt} width="400" height="250" loading="lazy" />
			{:else}
				<div class="mdf-app-card__preview-fallback"></div>
			{/if}
		</div>

		<!--
			Reference body: px-5 stack — title+star (star sits beside title, not card-end),
			url mt-0.5, published mt-1, badge mt-2. Avoid CardHeader grid (breaks rhythm).
		-->
		<div class="mdf-app-card__body">
			<div class="mdf-app-card__title-row">
				<h3 class="mdf-app-card__title">
					<a class="mdf-app-card__name" {href} title={name} onclick={open}>{name}</a>
				</h3>
				{#if showFavorite}
					<Button
						type="button"
						variant="ghost"
						size="icon"
						class={cn('mdf-app-card__fav', favorited && 'mdf-app-card__fav--on')}
						aria-label={
							favorited
								? (unfavoriteLabel ?? `Unfavorite ${name}`)
								: (favoriteLabel ?? `Favorite ${name}`)
						}
						aria-pressed={favorited}
						onclick={(e) => {
							e.preventDefault();
							e.stopPropagation();
							onFavorite?.();
						}}
					>
						<!-- resources: --icon-width/height 1rem -->
						<StarIcon
							class={cn('size-4', favorited ? 'fill-current' : 'fill-transparent')}
							aria-hidden="true"
						/>
					</Button>
				{/if}
			</div>

			{#if showPath}
				<p class="mdf-app-card__url-wrap">
					<span class="mdf-app-card__url mdf-app-card__path" title={path}>{path}</span>
				</p>
			{:else}
				<p class="mdf-app-card__url-wrap">
					<a
						class="mdf-app-card__url"
						href={resolvedUrlHref}
						target="_blank"
						rel="noreferrer"
						aria-label={openUrlLabel ?? `Open ${url} in a new tab`}
					>
						{url}
					</a>
				</p>
			{/if}

			<p class="mdf-app-card__meta">{published}</p>

			<div class="mdf-app-card__tags">
				{#if status === 'live'}
					<Badge
						variant="secondary"
						class="mdf-app-card__badge mdf-app-card__badge--live gap-1 rounded-full px-2 font-medium"
					>
						<span class="mdf-app-card__live-dot" aria-hidden="true"></span>
						<GlobeIcon class="mdf-app-card__badge-icon" aria-hidden="true" />
						{liveLabel}
					</Badge>
				{:else}
					<Badge
						variant="secondary"
						class="mdf-app-card__badge mdf-app-card__badge--local gap-1 rounded-full px-2 font-medium"
					>
						<HardDriveIcon class="mdf-app-card__badge-icon" aria-hidden="true" />
						{localLabel}
					</Badge>
				{/if}
			</div>
		</div>

		<CardFooter class="gap-2">
			{#if showSiteActions}
				<Button
					size="sm"
					class="rounded-full h-[30px] gap-[7px] px-3 font-semibold"
					disabled={!canOpenSite}
					onclick={(e) => {
						e.preventDefault();
						e.stopPropagation();
						if (canOpenSite) onVisit?.();
					}}
				>
					<GlobeIcon class="size-3.5" aria-hidden="true" />
					{visitLabel}
				</Button>
				<Button
					variant="outline"
					size="sm"
					class="rounded-full h-[30px] gap-[7px] px-3 font-semibold"
					disabled={!canOpenSite}
					onclick={(e) => void copySiteUrl(e)}
				>
					<LinkIcon class="size-3.5" aria-hidden="true" />
					{copied ? (copiedUrlLabel ?? copyUrlLabel) : copyUrlLabel}
				</Button>
			{:else}
				<Button
					variant="outline"
					size="lg"
					class="rounded-full px-4 font-semibold"
					href={newVersionHref}
					onclick={(e) => {
						if (onNewVersion) e.preventDefault();
						onNewVersion?.();
					}}
				>
					<PlusIcon data-icon="inline-start" class="size-3.5" aria-hidden="true" />
					{newVersionLabel}
				</Button>

				<Button
					type="button"
					variant="outline"
					size="icon-lg"
					class="rounded-full"
					aria-label={moreLabel ?? `More actions for ${name}`}
					onclick={(e) => {
						e.preventDefault();
						e.stopPropagation();
						onMore?.();
					}}
				>
					<EllipsisIcon class="size-4" aria-hidden="true" />
				</Button>
			{/if}

			<a class="mdf-app-card__chevron" {href} aria-label={openLabel ?? `Open ${name}`} onclick={open}>
				<ChevronRightIcon class="size-5" aria-hidden="true" />
			</a>
		</CardFooter>
	</Card>
</article>

<style>
	.mdf-app-card :global([data-slot='card']) {
		height: 100%;
	}

	.mdf-app-card__preview {
		display: block;
		aspect-ratio: 16 / 9;
		overflow: hidden;
		border-bottom: 1px solid color-mix(in oklch, var(--mdf-border) 90%, transparent);
		background: var(--mdf-muted);
		text-decoration: none;
		cursor: pointer;
	}

	.mdf-app-card__preview img,
	.mdf-app-card__preview-fallback {
		display: block;
		width: 100%;
		height: 100%;
		object-fit: cover;
		object-position: top center;
	}

	.mdf-app-card__preview-fallback {
		background:
			linear-gradient(
				135deg,
				color-mix(in oklch, var(--mdf-primary) 12%, transparent),
				transparent 55%
			),
			var(--mdf-muted);
	}

	/* Netlify: tw-px-5 content column */
	.mdf-app-card__body {
		display: flex;
		flex-direction: column;
		min-width: 0;
		padding: 1rem 1.25rem 1rem;
		box-sizing: border-box;
	}

	/* Title left, fav always trailing-aligned (independent of title length) */
	.mdf-app-card__title-row {
		display: flex;
		align-items: center;
		gap: 0.5rem;
		min-width: 0;
		width: 100%;
	}

	.mdf-app-card__title {
		margin: 0;
		flex: 1 1 auto;
		min-width: 0;
		font-size: 1.125rem;
		font-weight: 600;
		line-height: 1.35;
		letter-spacing: normal;
		color: var(--mdf-foreground);
	}

	.mdf-app-card__name {
		color: inherit;
		font: inherit;
		letter-spacing: inherit;
		text-decoration: none;
		overflow-wrap: anywhere;
	}

	.mdf-app-card__name:hover {
		text-decoration: underline;
		text-underline-offset: 4px;
	}

	.mdf-app-card__fav {
		flex-shrink: 0;
		margin-left: auto;
	}

	.mdf-app-card :global(.mdf-app-card__fav--on) {
		color: var(--mdf-primary);
	}

	.mdf-app-card :global(.mdf-app-card__fav--on:hover) {
		color: var(--mdf-primary);
	}

	.mdf-app-card__url-wrap {
		margin: 0.125rem 0 0;
		min-width: 0;
	}

	.mdf-app-card__url {
		display: inline-block;
		max-width: 100%;
		overflow: hidden;
		text-overflow: ellipsis;
		white-space: nowrap;
		font-size: 0.875rem;
		line-height: 1.4;
		color: var(--mdf-muted-foreground);
		text-decoration: none;
		vertical-align: bottom;
	}

	.mdf-app-card__url:hover {
		color: var(--mdf-foreground);
		text-decoration: underline;
		text-underline-offset: 2px;
	}

	.mdf-app-card__path:hover {
		color: var(--mdf-muted-foreground);
		text-decoration: none;
	}

	.mdf-app-card__meta {
		margin: 0.25rem 0 0;
		font-size: 0.875rem;
		line-height: 1.4;
		color: var(--mdf-muted-foreground);
	}

	.mdf-app-card__tags {
		margin-top: 0.5rem;
	}

	.mdf-app-card__badge :global(svg.mdf-app-card__badge-icon) {
		width: 0.75rem;
		height: 0.75rem;
		flex-shrink: 0;
	}

	.mdf-app-card__live-dot {
		width: 0.4rem;
		height: 0.4rem;
		border-radius: 9999px;
		background: var(--mdf-primary);
		flex-shrink: 0;
	}

	.mdf-app-card__badge--live {
		color: color-mix(in oklch, var(--mdf-primary) 80%, var(--mdf-foreground));
		background: color-mix(in oklch, var(--mdf-primary) 12%, var(--mdf-surface-secondary));
	}

	.mdf-app-card__badge--local {
		color: var(--mdf-muted-foreground);
	}

	.mdf-app-card__chevron {
		margin-left: auto;
		display: inline-flex;
		align-items: center;
		justify-content: center;
		width: 2rem;
		height: 2rem;
		border-radius: 9999px;
		color: var(--mdf-muted-foreground);
		opacity: 0.5;
		text-decoration: none;
		transition: opacity 0.15s ease;
	}

	.mdf-app-card:hover .mdf-app-card__chevron,
	.mdf-app-card:focus-within .mdf-app-card__chevron {
		opacity: 1;
	}
</style>
