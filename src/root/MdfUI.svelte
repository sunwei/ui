<script lang="ts">
	import type { Snippet } from 'svelte';
	import { setMdfUIContext, type MdfTheme } from './context.js';

	interface Props {
		theme?: MdfTheme;
		class?: string;
		children?: Snippet;
	}

	let { theme = 'default', class: className = '', children }: Props = $props();

	let layerEl = $state<HTMLElement | null>(null);

	setMdfUIContext({
		get theme() {
			return theme;
		},
		getLayerEl: () => layerEl
	});

	const rootClass = $derived(
		[
			'mdf-ui',
			theme === 'obsidian' ? 'mdf-theme-obsidian' : '',
			className
		]
			.filter(Boolean)
			.join(' ')
	);
</script>

<div class={rootClass} data-theme={theme}>
	<div class="mdf-ui-layer" bind:this={layerEl}></div>
	{@render children?.()}
</div>

<style>
	.mdf-ui {
		position: relative;
		min-width: 0;
		/* Establish a definite containing block for overlay inset:0 (min-height alone is not enough in some hosts). */
		isolation: isolate;
	}

	.mdf-ui-layer {
		position: absolute;
		top: 0;
		right: 0;
		bottom: 0;
		left: 0;
		width: 100%;
		height: 100%;
		pointer-events: none;
		z-index: var(--mdf-layer-z, 50);
	}

	.mdf-ui-layer :global(.mdf-portal-host) {
		pointer-events: auto;
	}
</style>
