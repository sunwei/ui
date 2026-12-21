<script lang="ts">
	/**
	 * Store product card: portrait 4:5 cover, then title, description,
	 * the names of the resources the product unlocks, and the price.
	 */
	import { Card } from '../../primitives/card/index.js';
	import { cn } from '../../lib/utils.js';

	interface Props {
		name: string;
		description?: string;
		resourceNames?: string[];
		priceLabel: string;
		/** Cover art URL (vault asset, CDN, or data URI). */
		imageUrl?: string;
		imageAlt?: string;
		coverTone?: number;
		href?: string;
		class?: string;
		openLabel?: string;
		onOpen?: () => void;
	}

	let {
		name,
		description = '',
		resourceNames = [],
		priceLabel,
		imageUrl,
		imageAlt = '',
		coverTone = 0,
		href = '#',
		class: className,
		onOpen
	}: Props = $props();

	const resourcesText = $derived(resourceNames.filter(Boolean).join(', '));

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
	<Card class="mdf-store-product-card__surface flex h-full flex-col gap-0 overflow-hidden py-0">
		<div
			class="mdf-store-product-card__preview"
			data-tone={coverTone}
			aria-hidden="true"
			onclick={open}
		>
			{#if imageUrl}
				<img src={imageUrl} alt={imageAlt} width="400" height="500" loading="lazy" />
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
			{#if description}
				<p class="mdf-store-product-card__description">{description}</p>
			{/if}
			{#if resourcesText}
				<p class="mdf-store-product-card__resources" title={resourcesText}>{resourcesText}</p>
			{/if}
			<p class="mdf-store-product-card__price">{priceLabel}</p>
		</div>
	</Card>
</article>

<style>
	.mdf-store-product-card,
	.mdf-store-product-card :global([data-slot='card']) {
		height: 100%;
	}

	.mdf-store-product-card__preview {
		display: block;
		aspect-ratio: 4 / 5;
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
		flex: 1;
		flex-direction: column;
		min-width: 0;
		padding: 0.9rem 1.1rem 1rem;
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

	.mdf-store-product-card__description,
	.mdf-store-product-card__resources {
		margin: 0.3rem 0 0;
		font-size: 0.8125rem;
		line-height: 1.45;
		color: var(--mdf-muted-foreground);
		display: -webkit-box;
		-webkit-line-clamp: 2;
		line-clamp: 2;
		-webkit-box-orient: vertical;
		overflow: hidden;
		overflow-wrap: anywhere;
	}

	.mdf-store-product-card__resources {
		color: var(--mdf-foreground);
	}

	.mdf-store-product-card__price {
		margin: auto 0 0;
		padding-top: 0.75rem;
		font-size: 1.05rem;
		font-weight: 700;
		letter-spacing: -0.02em;
		color: var(--mdf-foreground);
	}
</style>
