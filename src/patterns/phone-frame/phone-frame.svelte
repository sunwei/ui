<script lang="ts">
	import type { Snippet } from 'svelte';
	import { cn } from '../../lib/utils.js';

	interface Props {
		/** CSS width of the device shell */
		widthPx?: number;
		/** Used for aspect-ratio */
		aspectWidth?: number;
		aspectHeight?: number;
		/** Show drag edges for resizing the shell */
		resizable?: boolean;
		class?: string;
		frameLabel?: string;
		resizeLabel?: string;
		children: Snippet;
		onResizePointerDown?: (e: PointerEvent) => void;
		onResizePointerMove?: (e: PointerEvent) => void;
		onResizePointerUp?: (e: PointerEvent) => void;
	}

	let {
		widthPx = 402,
		aspectWidth = 402,
		aspectHeight = 874,
		resizable = false,
		class: className,
		frameLabel = 'Phone preview frame',
		resizeLabel = 'Resize preview',
		children,
		onResizePointerDown,
		onResizePointerMove,
		onResizePointerUp
	}: Props = $props();
</script>

<!-- Decorative phone shell; content slot holds the live preview. -->
<div
	class={cn('mdf-phone-frame', className)}
	data-slot="phone-frame"
	role="img"
	aria-label={frameLabel}
	style={`width: ${widthPx}px; aspect-ratio: ${aspectWidth} / ${aspectHeight}`}
>
	{#if resizable}
		<button
			type="button"
			class="mdf-phone-frame__edge mdf-phone-frame__edge--left"
			aria-label={resizeLabel}
			onpointerdown={onResizePointerDown}
			onpointermove={onResizePointerMove}
			onpointerup={onResizePointerUp}
			onpointercancel={onResizePointerUp}
		></button>
		<button
			type="button"
			class="mdf-phone-frame__edge mdf-phone-frame__edge--right"
			aria-label={resizeLabel}
			onpointerdown={onResizePointerDown}
			onpointermove={onResizePointerMove}
			onpointerup={onResizePointerUp}
			onpointercancel={onResizePointerUp}
		></button>
	{/if}
	<div class="mdf-phone-frame__notch" aria-hidden="true"></div>
	<div class="mdf-phone-frame__screen">
		{@render children()}
	</div>
</div>

<style>
	.mdf-phone-frame {
		position: relative;
		display: flex;
		flex-direction: column;
		flex-shrink: 0;
		max-width: 100%;
		max-height: 100%;
		border-radius: 2rem;
		border: 3px solid var(--mdf-foreground);
		background: var(--mdf-foreground);
		box-shadow:
			0 16px 48px color-mix(in oklch, var(--mdf-foreground) 16%, transparent),
			inset 0 0 0 1px color-mix(in oklch, var(--mdf-background) 12%, transparent);
		overflow: hidden;
	}

	.mdf-phone-frame__notch {
		position: absolute;
		top: 0.2rem;
		left: 50%;
		z-index: 2;
		width: 28%;
		max-width: 7rem;
		height: 0.55rem;
		transform: translateX(-50%);
		border-radius: 9999px;
		background: var(--mdf-foreground);
		pointer-events: none;
	}

	.mdf-phone-frame__screen {
		flex: 1;
		min-height: 0;
		margin: 0.55rem;
		border-radius: 1.35rem;
		overflow: hidden;
		background: var(--mdf-background);
	}

	.mdf-phone-frame__edge {
		position: absolute;
		top: 12%;
		bottom: 12%;
		z-index: 3;
		width: 0.55rem;
		margin: 0;
		padding: 0;
		border: 0;
		border-radius: 9999px;
		background: color-mix(in oklch, var(--mdf-background) 35%, transparent);
		cursor: ew-resize;
		opacity: 0;
		transition: opacity 0.15s ease;
	}

	.mdf-phone-frame:hover .mdf-phone-frame__edge {
		opacity: 1;
	}

	.mdf-phone-frame__edge--left {
		left: -0.15rem;
	}

	.mdf-phone-frame__edge--right {
		right: -0.15rem;
	}
</style>
