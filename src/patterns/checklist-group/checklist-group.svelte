<script lang="ts">
	import type { Snippet } from 'svelte';
	import { cn } from '../../lib/utils.js';

	interface Props {
		/** Bordered card shell. Set false when nested in SettingsCard. */
		bordered?: boolean;
		class?: string;
		ariaLabel?: string;
		children?: Snippet;
	}

	let {
		bordered = true,
		class: className,
		ariaLabel = 'Options',
		children
	}: Props = $props();
</script>

<div
	class={cn('mdf-checklist', bordered && 'mdf-checklist--bordered', className)}
	role="group"
	aria-label={ariaLabel}
	data-slot="checklist-group"
>
	{@render children?.()}
</div>

<style>
	.mdf-checklist {
		display: flex;
		flex-direction: column;
		overflow: hidden;
		background: transparent;
	}

	.mdf-checklist--bordered {
		border: 1px solid var(--border, #e2e8f0);
		border-radius: 0.75rem;
		background: var(--card, #fff);
	}
</style>
