<script lang="ts">
	import StarIcon from '@lucide/svelte/icons/star';
	import { Button } from '../../primitives/button/index.js';
	import { cn } from '../../lib/utils.js';

	export type FavoriteThumbCopy = {
		favoriteLabel: string;
		unfavoriteLabel: string;
	};

	const DEFAULT_COPY: FavoriteThumbCopy = {
		favoriteLabel: 'Add to favorites',
		unfavoriteLabel: 'Remove from favorites'
	};

	interface Props {
		src?: string;
		alt?: string;
		favorited?: boolean;
		showFavorite?: boolean;
		class?: string;
		onFavorite?: () => void;
		favoriteLabel?: string;
		unfavoriteLabel?: string;
		copy?: Partial<FavoriteThumbCopy>;
	}

	let {
		src,
		alt = '',
		favorited = false,
		showFavorite = true,
		class: className,
		onFavorite,
		favoriteLabel,
		unfavoriteLabel,
		copy
	}: Props = $props();

	const labels = $derived({
		...DEFAULT_COPY,
		...copy,
		...(favoriteLabel !== undefined ? { favoriteLabel } : {}),
		...(unfavoriteLabel !== undefined ? { unfavoriteLabel } : {})
	});
</script>

<div class={cn('mdf-fav-thumb', className)} data-slot="favorite-thumb">
	{#if src}
		<img class="mdf-fav-thumb__img" {src} {alt} width="160" height="100" loading="lazy" />
	{:else}
		<div class="mdf-fav-thumb__fallback" aria-hidden="true"></div>
	{/if}

	{#if showFavorite}
		<Button
			type="button"
			variant="secondary"
			size="icon-sm"
			class={cn(
				'mdf-fav-thumb__fav rounded-full shadow-sm',
				favorited && 'mdf-fav-thumb__fav--on'
			)}
			aria-label={favorited ? labels.unfavoriteLabel : labels.favoriteLabel}
			aria-pressed={favorited}
			onclick={(e) => {
				e.preventDefault();
				e.stopPropagation();
				onFavorite?.();
			}}
		>
			<StarIcon
				class={cn('size-3.5', favorited ? 'fill-current' : 'fill-transparent')}
				aria-hidden="true"
			/>
		</Button>
	{/if}
</div>

<style>
	.mdf-fav-thumb {
		position: relative;
		flex-shrink: 0;
		width: 7.5rem;
		aspect-ratio: 16 / 10;
		overflow: hidden;
		border-radius: 0.55rem;
		border: 1px solid var(--mdf-border);
		background: var(--mdf-muted);
	}

	.mdf-fav-thumb__img,
	.mdf-fav-thumb__fallback {
		display: block;
		width: 100%;
		height: 100%;
		object-fit: cover;
		object-position: top center;
	}

	.mdf-fav-thumb__fallback {
		background:
			linear-gradient(
				135deg,
				color-mix(in oklch, var(--mdf-primary) 12%, transparent),
				transparent 55%
			),
			var(--mdf-muted);
	}

	.mdf-fav-thumb :global(.mdf-fav-thumb__fav) {
		position: absolute;
		top: 0.35rem;
		right: 0.35rem;
		width: 1.65rem;
		height: 1.65rem;
		background: var(--mdf-background);
		border: 1px solid color-mix(in oklch, var(--mdf-border) 80%, transparent);
	}

	.mdf-fav-thumb :global(.mdf-fav-thumb__fav--on),
	.mdf-fav-thumb :global(.mdf-fav-thumb__fav--on:hover) {
		color: var(--mdf-primary);
	}
</style>
