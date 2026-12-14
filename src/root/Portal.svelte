<script lang="ts">
	import type { Snippet } from 'svelte';

	interface Props {
		target: HTMLElement | null;
		children?: Snippet;
	}

	let { target, children }: Props = $props();
	let host = $state<HTMLDivElement | null>(null);

	$effect(() => {
		const node = host;
		const mountTarget = target;
		if (!node || !mountTarget) return;

		if (node.parentElement !== mountTarget) {
			mountTarget.appendChild(node);
		}

		return () => {
			node.remove();
		};
	});
</script>

{#if target}
	<div class="mdf-portal-host" bind:this={host}>
		{@render children?.()}
	</div>
{/if}

<style>
	.mdf-portal-host {
		position: absolute;
		inset: 0;
		pointer-events: auto;
		z-index: 1;
	}
</style>
