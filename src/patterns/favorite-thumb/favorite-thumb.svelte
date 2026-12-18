<script lang="ts">
	import StarIcon from '@lucide/svelte/icons/star';
	import { Button } from '../../primitives/button/index.js';
	import { cn } from '../../lib/utils.js';

	interface Props {
		src?: string;
		alt?: string;
		favorited?: boolean;
		class?: string;
		onFavorite?: () => void;
	}

	let {
		src,
		alt = '',
		favorited = false,
		class: className,
		onFavorite
	}: Props = $props();
</script>

<div class={cn('mdf-fav-thumb', className)} data-slot="favorite-thumb">
	{#if src}
		<img class="mdf-fav-thumb__img" {src} {alt} width="160" height="100" loading="lazy" />
	{:else}
		<div class="mdf-fav-thumb__fallback" aria-hidden="true"></div>
	{/if}

	<Button
		type="button"
		variant="secondary"
		size="icon-sm"
		class={cn(
			'mdf-fav-thumb__fav rounded-full shadow-sm',
			favorited && 'text-amber-500 hover:text-amber-500'
		)}
		aria-label={favorited ? 'Remove from favorites' : 'Add to favorites'}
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
</div>

<style>
	.mdf-fav-thumb {
		position: relative;
		flex-shrink: 0;
		width: 7.5rem;
		aspect-ratio: 16 / 10;
		overflow: hidden;
		border-radius: 0.55rem;
		border: 1px solid var(--border, #e2e8f0);
		background: var(--muted, #f1f5f9);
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
				color-mix(in oklch, var(--primary, #0f172a) 12%, transparent),
				transparent 55%
			),
			var(--muted, #f1f5f9);
	}

	.mdf-fav-thumb :global(.mdf-fav-thumb__fav) {
		position: absolute;
		top: 0.35rem;
		right: 0.35rem;
		width: 1.65rem;
		height: 1.65rem;
		background: var(--background, #fff);
		border: 1px solid color-mix(in oklch, var(--border, #e2e8f0) 80%, transparent);
	}
</style>
