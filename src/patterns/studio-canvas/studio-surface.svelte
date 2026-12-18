<script lang="ts">
	import type { Snippet } from 'svelte';
	import { cn } from '../../lib/utils.js';

	interface Props {
		/** Landmark label for the card */
		ariaLabel?: string;
		class?: string;
		children: Snippet;
	}

	let { ariaLabel, class: className, children }: Props = $props();
</script>

<!-- White elevated card on StudioCanvas — same surface language as BrowserFrame. -->
<aside
	class={cn('mdf-studio-surface', className)}
	data-slot="studio-surface"
	aria-label={ariaLabel}
>
	{@render children()}
</aside>

<style>
	.mdf-studio-surface {
		display: flex;
		flex-direction: column;
		min-width: 0;
		min-height: 0;
		flex: 1;
		height: 100%;
		width: 100%;
		border: 1px solid var(--border, #e2e8f0);
		border-radius: 0.75rem;
		overflow: hidden;
		background: var(--card, #fff);
		box-shadow: 0 1px 3px color-mix(in oklch, var(--foreground, #0f172a) 8%, transparent);
	}
</style>
