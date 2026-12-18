<script lang="ts">
	import type { Component, Snippet } from 'svelte';
	import ChevronDownIcon from '@lucide/svelte/icons/chevron-down';
	import InfoIcon from '@lucide/svelte/icons/info';
	import { Button } from '../../primitives/button/index.js';
	import { ButtonGroup, ButtonGroupSeparator } from '../../primitives/button-group/index.js';
	import {
		DropdownMenu,
		DropdownMenuContent,
		DropdownMenuItem,
		DropdownMenuTrigger
	} from '../../primitives/dropdown-menu/index.js';
	import { cn } from '../../lib/utils.js';

	type IconComponent = Component<{ class?: string; 'aria-hidden'?: boolean | 'true' | 'false' }>;

	export type SplitActionMenuItem = {
		id: string;
		label: string;
		onclick?: () => void;
	};

	interface Props {
		label: string;
		icon?: IconComponent;
		disabled?: boolean;
		/** When disabled (or forced), trailing shows info instead of chevron */
		trailing?: 'menu' | 'info';
		hint?: string;
		ariaLabel?: string;
		class?: string;
		onclick?: () => void;
		onTrailingClick?: () => void;
		/** Dropdown items for the trailing chevron (e.g. Preview next to Publish) */
		menuItems?: SplitActionMenuItem[];
		/** Optional custom trailing control (replaces default chevron/info) */
		trailingSlot?: Snippet;
	}

	let {
		label,
		icon: Icon,
		disabled = false,
		trailing = 'menu',
		hint,
		ariaLabel,
		class: className,
		onclick,
		onTrailingClick,
		menuItems,
		trailingSlot
	}: Props = $props();

	const resolvedTrailing = $derived(disabled || trailing === 'info' ? 'info' : 'menu');
</script>

<span class={cn('mdf-split-action', className)} title={hint}>
	<ButtonGroup
		class="[--radius:9999rem] rounded-full overflow-hidden"
		aria-label={ariaLabel ?? label}
	>
		<Button
			size="sm"
			class="gap-1.5 font-semibold h-9 px-3 rounded-full"
			{disabled}
			{onclick}
		>
			{#if Icon}
				<Icon class="size-4" aria-hidden="true" />
			{/if}
			{label}
		</Button>
		<ButtonGroupSeparator class="bg-background/40" />
		{#if trailingSlot}
			{@render trailingSlot()}
		{:else if menuItems?.length && resolvedTrailing === 'menu'}
			<DropdownMenu>
				<DropdownMenuTrigger>
					{#snippet child({ props })}
						<Button
							{...props}
							size="icon-sm"
							class="h-9 w-9 rounded-full"
							aria-label={`${label} options`}
							{disabled}
						>
							<ChevronDownIcon class="size-3.5" aria-hidden="true" />
						</Button>
					{/snippet}
				</DropdownMenuTrigger>
				<DropdownMenuContent align="end" class="min-w-36">
					{#each menuItems as item (item.id)}
						<DropdownMenuItem onclick={() => item.onclick?.()}>{item.label}</DropdownMenuItem>
					{/each}
				</DropdownMenuContent>
			</DropdownMenu>
		{:else}
			<Button
				size="icon-sm"
				class="h-9 w-9 rounded-full"
				aria-label={
					resolvedTrailing === 'info'
						? hint || `${label} info`
						: `${label} options`
				}
				{disabled}
				onclick={onTrailingClick}
			>
				{#if resolvedTrailing === 'info'}
					<InfoIcon class="size-3.5" aria-hidden="true" />
				{:else}
					<ChevronDownIcon class="size-3.5" aria-hidden="true" />
				{/if}
			</Button>
		{/if}
	</ButtonGroup>
</span>

<style>
	.mdf-split-action {
		display: inline-flex;
		align-items: center;
	}
</style>
