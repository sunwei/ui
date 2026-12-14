<script lang="ts">
	import type { Component, Snippet } from 'svelte';
	import { Button } from '../../primitives/button/index.js';
	import { cn } from '../../lib/utils.js';

	export type SegmentOption = {
		value: string;
		label: string;
		/** Optional Lucide (or other) icon component for icon-only / icon+label segments */
		icon?: Component<{ class?: string; 'aria-hidden'?: boolean | 'true' | 'false' }>;
	};

	interface Props {
		options: SegmentOption[];
		value: string;
		ariaLabel?: string;
		/** icon-only compact control (desktop/mobile preview switcher) */
		size?: 'sm' | 'icon';
		class?: string;
		onValueChange?: (value: string) => void;
		/** Optional custom render for a segment (overrides default label/icon) */
		renderOption?: Snippet<[SegmentOption, boolean]>;
	}

	let {
		options,
		value = $bindable(),
		ariaLabel = 'Options',
		size = 'sm',
		class: className,
		onValueChange,
		renderOption
	}: Props = $props();
</script>

<div
	class={cn('mdf-segmented', size === 'icon' && 'mdf-segmented--icon', className)}
	role="group"
	aria-label={ariaLabel}
	data-slot="segmented-control"
>
	{#each options as opt (opt.value)}
		{@const active = value === opt.value}
		<Button
			type="button"
			variant={active ? 'secondary' : 'ghost'}
			size={size === 'icon' ? 'icon-sm' : 'sm'}
			class={cn(
				'mdf-segmented__btn rounded-full font-semibold',
				size === 'icon' ? 'size-[30px]' : 'px-3',
				active && 'mdf-segmented__btn--active bg-background shadow-sm'
			)}
			aria-label={opt.label}
			aria-pressed={active}
			title={opt.label}
			onclick={() => {
				value = opt.value;
				onValueChange?.(opt.value);
			}}
		>
			{#if renderOption}
				{@render renderOption(opt, active)}
			{:else}
				{#if opt.icon}
					{@const Icon = opt.icon}
					<Icon class="size-4" aria-hidden="true" />
				{/if}
				{#if size !== 'icon' || !opt.icon}
					<span class={opt.icon && size === 'icon' ? 'sr-only' : undefined}>{opt.label}</span>
				{/if}
			{/if}
		</Button>
	{/each}
</div>

<style>
	.mdf-segmented {
		display: inline-flex;
		align-items: center;
		gap: 0.15rem;
		padding: 0.2rem;
		border-radius: 9999px;
		background: var(--muted, #f1f5f9);
	}

	.mdf-segmented--icon {
		padding: 3px;
		gap: 0.125rem;
	}
</style>
