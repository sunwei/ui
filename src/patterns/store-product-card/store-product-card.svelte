<script lang="ts">
	/**
	 * Store product card — same Card / preview / footer-chevron rhythm as AppCard,
	 * with product-sized fields (collection, resources, kind, price, sales).
	 */
	import ChevronRightIcon from '@lucide/svelte/icons/chevron-right';
	import { Card, CardFooter } from '../../primitives/card/index.js';
	import {
		storeProductKindLabel,
		storeResourceCountLabel,
		type StoreProductKind
	} from '../store-shared/index.js';
	import { cn } from '../../lib/utils.js';

	interface Props {
		name: string;
		collectionLabel: string;
		resourceCount: number;
		kind: StoreProductKind;
		priceLabel: string;
		salesLabel: string;
		/** Cover art URL (vault asset, CDN, or data URI). */
		imageUrl?: string;
		imageAlt?: string;
		coverTone?: number;
		href?: string;
		class?: string;
		kindLabel?: string;
		resourceLabel?: string;
		openLabel?: string;
		onOpen?: () => void;
	}

	let {
		name,
		collectionLabel,
		resourceCount,
		kind,
		priceLabel,
		salesLabel,
		imageUrl,
		imageAlt = '',
		coverTone = 0,
		href = '#',
		class: className,
		kindLabel,
		resourceLabel,
		openLabel,
		onOpen
	}: Props = $props();

	function open(e: MouseEvent) {
		if (onOpen) {
			e.preventDefault();
			onOpen();
		}
	}
</script>

<article
	class={cn('mdf-store-product-card group/store-card relative', className)}
	data-slot="store-product-card"
>
	<Card class="gap-0 overflow-hidden py-0">
		<div
			class="mdf-store-product-card__preview"
			data-tone={coverTone}
			aria-hidden="true"
			onclick={open}
		>
			{#if imageUrl}
				<img src={imageUrl} alt={imageAlt} width="400" height="250" loading="lazy" />
			{:else}
				<div class="mdf-store-product-card__preview-fallback">
					<span class="mdf-store-product-card__mark">{name.slice(0, 1).toUpperCase()}</span>
				</div>
			{/if}
		</div>

		<div class="mdf-store-product-card__body">
			<h3 class="mdf-store-product-card__title">
				<a class="mdf-store-product-card__name" {href} title={name} onclick={open}>{name}</a>
			</h3>
			<p class="mdf-store-product-card__meta">
				{collectionLabel} · {resourceLabel ?? storeResourceCountLabel(resourceCount)}
			</p>
			<p class="mdf-store-product-card__kind">{kindLabel ?? storeProductKindLabel(kind)}</p>
			<div class="mdf-store-product-card__pricing">
				<p class="mdf-store-product-card__price">{priceLabel}</p>
				<p class="mdf-store-product-card__sales">{salesLabel}</p>
			</div>
		</div>

		<CardFooter class="gap-2">
			<a
				class="mdf-store-product-card__chevron"
				{href}
				aria-label={openLabel ?? `Open ${name}`}
				onclick={open}
			>
				<ChevronRightIcon class="size-5" aria-hidden="true" />
			</a>
		</CardFooter>
	</Card>
</article>

<style>
	.mdf-store-product-card :global([data-slot='card']) {
		height: 100%;
	}

	.mdf-store-product-card__preview {
		display: block;
		aspect-ratio: 16 / 10;
		overflow: hidden;
		border-bottom: 1px solid color-mix(in oklch, var(--mdf-border) 90%, transparent);
		background: var(--mdf-muted);
		cursor: pointer;
	}

	.mdf-store-product-card__preview img,
	.mdf-store-product-card__preview-fallback {
		display: block;
		width: 100%;
		height: 100%;
		object-fit: cover;
		object-position: center;
	}

	.mdf-store-product-card__preview-fallback {
		position: relative;
		background:
			linear-gradient(
				135deg,
				color-mix(in oklch, var(--mdf-primary) 14%, transparent),
				transparent 55%
			),
			var(--mdf-muted);
	}

	.mdf-store-product-card__preview[data-tone='1'] .mdf-store-product-card__preview-fallback {
		background:
			linear-gradient(
				145deg,
				color-mix(in oklch, var(--mdf-foreground) 16%, transparent),
				transparent 60%
			),
			var(--mdf-muted);
	}

	.mdf-store-product-card__preview[data-tone='2'] .mdf-store-product-card__preview-fallback {
		background:
			linear-gradient(
				160deg,
				color-mix(in oklch, var(--mdf-primary) 22%, transparent),
				transparent 58%
			),
			var(--secondary);
	}

	.mdf-store-product-card__preview[data-tone='3'] .mdf-store-product-card__preview-fallback {
		background:
			linear-gradient(
				135deg,
				color-mix(in oklch, var(--mdf-foreground) 10%, transparent),
				color-mix(in oklch, var(--mdf-primary) 12%, transparent)
			),
			var(--mdf-muted);
	}

	.mdf-store-product-card__preview[data-tone='4'] .mdf-store-product-card__preview-fallback,
	.mdf-store-product-card__preview[data-tone='5'] .mdf-store-product-card__preview-fallback {
		background:
			linear-gradient(
				120deg,
				color-mix(in oklch, var(--accent) 40%, transparent),
				color-mix(in oklch, var(--mdf-primary) 10%, transparent)
			),
			var(--mdf-muted);
	}

	.mdf-store-product-card__mark {
		position: absolute;
		inset: 0;
		display: grid;
		place-items: center;
		font-size: 1.75rem;
		font-weight: 700;
		letter-spacing: -0.04em;
		color: color-mix(in oklch, var(--mdf-foreground) 35%, transparent);
	}

	.mdf-store-product-card__body {
		display: flex;
		flex-direction: column;
		min-width: 0;
		padding: 0.9rem 1.1rem 0.75rem;
		box-sizing: border-box;
	}

	.mdf-store-product-card__title {
		margin: 0;
		font-size: 1.05rem;
		font-weight: 600;
		line-height: 1.35;
		color: var(--mdf-foreground);
	}

	.mdf-store-product-card__name {
		color: inherit;
		font: inherit;
		text-decoration: none;
		overflow-wrap: anywhere;
	}

	.mdf-store-product-card__name:hover {
		text-decoration: underline;
		text-underline-offset: 4px;
	}

	.mdf-store-product-card__meta,
	.mdf-store-product-card__kind,
	.mdf-store-product-card__sales {
		margin: 0.2rem 0 0;
		font-size: 0.8125rem;
		line-height: 1.4;
		color: var(--mdf-muted-foreground);
	}

	.mdf-store-product-card__pricing {
		margin-top: 0.55rem;
	}

	.mdf-store-product-card__price {
		margin: 0;
		font-size: 1.05rem;
		font-weight: 700;
		letter-spacing: -0.02em;
		color: var(--mdf-foreground);
	}

	.mdf-store-product-card__chevron {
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

	.mdf-store-product-card:hover .mdf-store-product-card__chevron,
	.mdf-store-product-card:focus-within .mdf-store-product-card__chevron {
		opacity: 1;
	}
</style>
