<script lang="ts">
	import type { Snippet } from 'svelte';
	import { cn } from '../../lib/utils.js';

	interface Props {
		title: string;
		class?: string;
		children: Snippet;
		/** Optional footer link / action row */
		footer?: Snippet;
	}

	let { title, class: className, children, footer }: Props = $props();
</script>

<article class={cn('mdf-insight-card', className)} data-slot="insight-card">
	<h3 class="mdf-insight-card__title">{title}</h3>
	<div class="mdf-insight-card__body">
		{@render children()}
	</div>
	{#if footer}
		<div class="mdf-insight-card__footer">
			{@render footer()}
		</div>
	{/if}
</article>

<style>
	.mdf-insight-card {
		display: flex;
		flex-direction: column;
		gap: 0.75rem;
		min-width: 0;
		padding: 1rem;
		border: 1px solid var(--border, #e2e8f0);
		border-radius: 0.875rem;
		background: var(--background, #fff);
	}

	.mdf-insight-card__title {
		margin: 0;
		font-size: 1rem;
		font-weight: 600;
		color: var(--foreground, #0f172a);
	}

	.mdf-insight-card__body {
		min-width: 0;
	}

	.mdf-insight-card__footer {
		margin-top: auto;
		padding-top: 0.25rem;
	}
</style>
