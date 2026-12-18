<script lang="ts">
	import type { Component, Snippet } from 'svelte';
	import { DropdownMenuItem } from '../../primitives/dropdown-menu/index.js';
	import { cn } from '../../lib/utils.js';

	type IconComponent = Component<{ class?: string; 'aria-hidden'?: boolean | 'true' | 'false' }>;

	interface Props {
		icon: IconComponent;
		label: string;
		/** Optional trailing meta (e.g. "?", "1 of 3") */
		trailing?: string | Snippet;
		class?: string;
		onclick?: () => void;
	}

	let { icon: Icon, label, trailing, class: className, onclick }: Props = $props();
</script>

<DropdownMenuItem class={cn('mdf-profile-menu-item', className)} {onclick}>
	<Icon class="size-4 opacity-80" aria-hidden="true" />
	<span class="mdf-profile-menu-item__label">{label}</span>
	{#if trailing}
		<span class="mdf-profile-menu-item__trailing">
			{#if typeof trailing === 'string'}
				{trailing}
			{:else}
				{@render trailing()}
			{/if}
		</span>
	{/if}
</DropdownMenuItem>

<style>
	:global(.mdf-profile-menu-item) {
		gap: 0.625rem;
		min-height: 2.25rem;
		padding-inline: 0.65rem;
	}

	.mdf-profile-menu-item__label {
		flex: 1;
		min-width: 0;
		text-align: left;
	}

	.mdf-profile-menu-item__trailing {
		margin-left: auto;
		flex-shrink: 0;
		font-size: 0.75rem;
		font-weight: 500;
		color: var(--muted-foreground, #64748b);
	}
</style>
