<script lang="ts">
	import type { Snippet } from 'svelte';
	import ChevronsLeftIcon from '@lucide/svelte/icons/chevrons-left';
	import ChevronsRightIcon from '@lucide/svelte/icons/chevrons-right';
	import { Button } from '../../primitives/button/index.js';
	import { cn } from '../../lib/utils.js';

	export type WorkspaceSplitCopy = {
		railLabel: string;
		collapseLabel: string;
		expandLabel: string;
		resizePanels: string;
		resizeTitle: string;
		railCollapsed: string;
	};

	const DEFAULT_COPY: WorkspaceSplitCopy = {
		railLabel: 'Agent',
		collapseLabel: 'Hide panel',
		expandLabel: 'Show panel',
		resizePanels: 'Resize panels',
		resizeTitle: 'Drag to resize. Arrow keys adjust width.',
		railCollapsed: '{{label}} collapsed'
	};

	interface Props {
		/** When true, left pane collapses to a vertical rail */
		collapsed?: boolean;
		railLabel?: string;
		collapseLabel?: string;
		expandLabel?: string;
		copy?: Partial<WorkspaceSplitCopy>;
		/** Left pane width in px (drag-resizable) */
		leftWidthPx?: number;
		minLeftPx?: number;
		maxLeftPx?: number;
		class?: string;
		left: Snippet;
		right: Snippet;
		/** Optional header above the left pane (e.g. crumbs) — only when expanded */
		leftHeader?: Snippet;
		onCollapsedChange?: (collapsed: boolean) => void;
		onLeftWidthChange?: (px: number) => void;
	}

	let {
		collapsed = $bindable(false),
		railLabel,
		collapseLabel,
		expandLabel,
		copy,
		leftWidthPx = $bindable(420),
		minLeftPx = 280,
		maxLeftPx = 720,
		class: className,
		left,
		right,
		leftHeader,
		onCollapsedChange,
		onLeftWidthChange
	}: Props = $props();

	const labels = $derived({
		...DEFAULT_COPY,
		...copy,
		...(railLabel !== undefined ? { railLabel } : {}),
		...(collapseLabel !== undefined ? { collapseLabel } : {}),
		...(expandLabel !== undefined ? { expandLabel } : {})
	});

	let rootEl = $state<HTMLDivElement | null>(null);
	let dragging = $state(false);

	function setCollapsed(next: boolean) {
		collapsed = next;
		onCollapsedChange?.(next);
	}

	function clampWidth(px: number) {
		const rootW = rootEl?.clientWidth ?? 1200;
		const maxByRoot = Math.max(minLeftPx, rootW - 320);
		const hi = Math.min(maxLeftPx, maxByRoot);
		return Math.round(Math.min(hi, Math.max(minLeftPx, px)));
	}

	function applyWidth(px: number) {
		leftWidthPx = clampWidth(px);
		onLeftWidthChange?.(leftWidthPx);
	}

	function onHandlePointerDown(e: PointerEvent) {
		if (collapsed) return;
		const handle = e.currentTarget as HTMLElement;
		handle.setPointerCapture(e.pointerId);
		dragging = true;
		e.preventDefault();
	}

	function onHandlePointerMove(e: PointerEvent) {
		if (!dragging || !rootEl) return;
		const rect = rootEl.getBoundingClientRect();
		applyWidth(e.clientX - rect.left);
	}

	function onHandlePointerUp(e: PointerEvent) {
		if (!dragging) return;
		dragging = false;
		try {
			(e.currentTarget as HTMLElement).releasePointerCapture(e.pointerId);
		} catch {
			/* ignore */
		}
	}

	function onHandleKeyDown(e: KeyboardEvent) {
		if (collapsed) return;
		const step = e.shiftKey ? 32 : 16;
		if (e.key === 'ArrowLeft') {
			e.preventDefault();
			applyWidth(leftWidthPx - step);
		} else if (e.key === 'ArrowRight') {
			e.preventDefault();
			applyWidth(leftWidthPx + step);
		} else if (e.key === 'Home') {
			e.preventDefault();
			applyWidth(minLeftPx);
		} else if (e.key === 'End') {
			e.preventDefault();
			applyWidth(maxLeftPx);
		}
	}
</script>

<div
	bind:this={rootEl}
	class={cn(
		'mdf-workspace-split',
		collapsed && 'mdf-workspace-split--collapsed',
		dragging && 'mdf-workspace-split--dragging',
		className
	)}
	data-slot="workspace-split"
	style={`--mdf-split-left: ${leftWidthPx}px`}
>
	{#if !collapsed}
		<section class="mdf-workspace-split__left" aria-label={labels.railLabel}>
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
						aria-label={labels.collapseLabel}
						title={labels.collapseLabel}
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

		<!-- separator is the ARIA pattern for a draggable split gutter -->
		<!-- svelte-ignore a11y_no_noninteractive_element_interactions, a11y_no_noninteractive_tabindex -->
		<div
			role="separator"
			tabindex="0"
			class="mdf-workspace-split__handle"
			aria-label={labels.resizePanels}
			aria-orientation="vertical"
			aria-valuemin={minLeftPx}
			aria-valuemax={maxLeftPx}
			aria-valuenow={leftWidthPx}
			title={labels.resizeTitle}
			onpointerdown={onHandlePointerDown}
			onpointermove={onHandlePointerMove}
			onpointerup={onHandlePointerUp}
			onpointercancel={onHandlePointerUp}
			onkeydown={onHandleKeyDown}
		></div>
	{:else}
		<aside class="mdf-workspace-split__rail" aria-label={labels.railCollapsed.replace('{{label}}', labels.railLabel)}>
			<Button
				type="button"
				variant="ghost"
				size="icon"
				class="size-[34px] rounded-[9px] text-muted-foreground"
				aria-label={labels.expandLabel}
				title={labels.expandLabel}
				onclick={() => setCollapsed(false)}
			>
				<ChevronsRightIcon class="size-[18px]" aria-hidden="true" />
			</Button>
			<span class="mdf-workspace-split__rail-label">{labels.railLabel}</span>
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

	.mdf-workspace-split--dragging {
		cursor: col-resize;
		user-select: none;
	}

	.mdf-workspace-split--dragging * {
		cursor: col-resize !important;
	}

	.mdf-workspace-split__left {
		display: flex;
		flex-direction: column;
		width: var(--mdf-split-left, 420px);
		min-width: 0;
		flex-shrink: 0;
		border-right: 1px solid var(--mdf-border);
		background: var(--mdf-background);
	}

	.mdf-workspace-split__left-header {
		display: flex;
		align-items: center;
		justify-content: space-between;
		gap: 0.5rem;
		min-height: 4rem;
		padding: 0.65rem 0.85rem;
		border-bottom: 1px solid var(--mdf-border);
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

	.mdf-workspace-split__handle {
		position: relative;
		width: 0.5rem;
		flex-shrink: 0;
		margin: 0;
		padding: 0;
		border: 0;
		border-left: 2px solid transparent;
		background: transparent;
		cursor: col-resize;
		align-self: stretch;
	}

	.mdf-workspace-split__handle:hover,
	.mdf-workspace-split__handle:focus-visible,
	.mdf-workspace-split--dragging .mdf-workspace-split__handle {
		border-left-color: color-mix(in oklch, var(--mdf-primary) 75%, transparent);
		outline: none;
	}

	.mdf-workspace-split__rail {
		display: flex;
		flex-direction: column;
		align-items: center;
		gap: 0.75rem;
		width: 2.75rem;
		padding: 0.65rem 0.25rem;
		border-right: 1px solid var(--mdf-border);
		background: var(--mdf-muted);
		flex-shrink: 0;
	}

	.mdf-workspace-split__rail-label {
		writing-mode: vertical-rl;
		transform: rotate(180deg);
		font-size: 0.8125rem;
		font-weight: 500;
		letter-spacing: 0.02em;
		color: var(--mdf-muted-foreground);
		user-select: none;
	}

	.mdf-workspace-split__right {
		flex: 1;
		min-width: 0;
		min-height: 0;
		display: flex;
		flex-direction: column;
		/* Same stage wash as StudioCanvas so panel swaps stay visually continuous */
		background: var(--mdf-studio-canvas-bg, var(--mdf-muted));
	}

	@media (max-width: 960px) {
		.mdf-workspace-split:not(.mdf-workspace-split--collapsed) {
			flex-direction: column;
		}

		.mdf-workspace-split:not(.mdf-workspace-split--collapsed) .mdf-workspace-split__left {
			width: 100% !important;
			min-width: 0;
			max-height: 55vh;
			border-right: 0;
			border-bottom: 1px solid var(--mdf-border);
		}

		.mdf-workspace-split__handle {
			display: none;
		}
	}
</style>
