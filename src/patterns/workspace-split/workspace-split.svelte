<script lang="ts">
	import type { Snippet } from 'svelte';
	import ChevronsLeftIcon from '@lucide/svelte/icons/chevrons-left';
	import ChevronsRightIcon from '@lucide/svelte/icons/chevrons-right';
	import { Button } from '../../primitives/button/index.js';
	import { cn } from '../../lib/utils.js';

	interface Props {
		/** When true, left pane collapses to a vertical rail */
		collapsed?: boolean;
		railLabel?: string;
		collapseLabel?: string;
		expandLabel?: string;
		leftWidth?: string;
		class?: string;
		left: Snippet;
		right: Snippet;
		/** Optional header above the left pane (e.g. crumbs) — only when expanded */
		leftHeader?: Snippet;
		onCollapsedChange?: (collapsed: boolean) => void;
	}

	let {
		collapsed = $bindable(false),
		railLabel = 'Agent',
		collapseLabel = 'Hide panel',
		expandLabel = 'Show panel',
		leftWidth = 'min(463px, 100%)',
		class: className,
		left,
		right,
		leftHeader,
		onCollapsedChange
	}: Props = $props();

	function setCollapsed(next: boolean) {
		collapsed = next;
		onCollapsedChange?.(next);
	}
</script>

<div
	class={cn('mdf-workspace-split', collapsed && 'mdf-workspace-split--collapsed', className)}
	data-slot="workspace-split"
	style={`--mdf-split-left: ${leftWidth}`}
>
	{#if !collapsed}
		<section class="mdf-workspace-split__left" aria-label={railLabel}>
			{#if leftHeader}
				<header class="mdf-workspace-split__left-header">
					<div class="mdf-workspace-split__left-header-main">
						{@render leftHeader()}
					</div>
					<Button
						type="button"
						variant="ghost"
						size="icon"
						class="size-[34px] rounded-[9px] text-muted-foreground shrink-0"
						aria-label={collapseLabel}
						title={collapseLabel}
						onclick={() => setCollapsed(true)}
					>
						<ChevronsLeftIcon class="size-[18px]" aria-hidden="true" />
					</Button>
				</header>
			{/if}
			<div class="mdf-workspace-split__left-body">
				{@render left()}
			</div>
		</section>
	{:else}
		<aside class="mdf-workspace-split__rail" aria-label={`${railLabel} collapsed`}>
			<Button
				type="button"
				variant="ghost"
				size="icon"
				class="size-[34px] rounded-[9px] text-muted-foreground"
				aria-label={expandLabel}
				title={expandLabel}
				onclick={() => setCollapsed(false)}
			>
				<ChevronsRightIcon class="size-[18px]" aria-hidden="true" />
			</Button>
			<span class="mdf-workspace-split__rail-label">{railLabel}</span>
		</aside>
	{/if}

	<div class="mdf-workspace-split__right">
		{@render right()}
	</div>
</div>

<style>
	.mdf-workspace-split {
		display: flex;
		flex: 1;
		min-height: 0;
		min-width: 0;
		height: 100%;
	}

	.mdf-workspace-split__left {
		display: flex;
		flex-direction: column;
		width: var(--mdf-split-left, min(463px, 100%));
		min-width: 280px;
		border-right: 1px solid var(--border, #e2e8f0);
		background: var(--background, #fff);
	}

	.mdf-workspace-split__left-header {
		display: flex;
		align-items: center;
		justify-content: space-between;
		gap: 0.5rem;
		min-height: 4rem;
		padding: 0.65rem 0.85rem;
		border-bottom: 1px solid var(--border, #e2e8f0);
	}

	.mdf-workspace-split__left-header-main {
		display: flex;
		align-items: center;
		gap: 0.5rem;
		min-width: 0;
		flex: 1;
	}

	.mdf-workspace-split__left-body {
		display: flex;
		flex-direction: column;
		flex: 1;
		min-height: 0;
	}

	.mdf-workspace-split__rail {
		display: flex;
		flex-direction: column;
		align-items: center;
		gap: 0.75rem;
		width: 2.75rem;
		padding: 0.65rem 0.25rem;
		border-right: 1px solid var(--border, #e2e8f0);
		background: var(--muted, #f8fafc);
		flex-shrink: 0;
	}

	.mdf-workspace-split__rail-label {
		writing-mode: vertical-rl;
		transform: rotate(180deg);
		font-size: 0.8125rem;
		font-weight: 500;
		letter-spacing: 0.02em;
		color: var(--muted-foreground, #64748b);
		user-select: none;
	}

	.mdf-workspace-split__right {
		flex: 1;
		min-width: 0;
		min-height: 0;
		display: flex;
		flex-direction: column;
	}

	@media (max-width: 960px) {
		.mdf-workspace-split:not(.mdf-workspace-split--collapsed) {
			flex-direction: column;
		}

		.mdf-workspace-split:not(.mdf-workspace-split--collapsed) .mdf-workspace-split__left {
			width: 100%;
			min-width: 0;
			max-height: 55vh;
			border-right: 0;
			border-bottom: 1px solid var(--border, #e2e8f0);
		}
	}
</style>
