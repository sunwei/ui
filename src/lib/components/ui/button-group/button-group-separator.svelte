<script lang="ts">
	import { cn, type WithElementRef } from '../../../utils.js';
	import type { HTMLAttributes } from 'svelte/elements';

	let {
		ref = $bindable(null),
		class: className,
		orientation = 'vertical',
		...restProps
	}: WithElementRef<HTMLAttributes<HTMLDivElement>> & {
		orientation?: 'horizontal' | 'vertical';
	} = $props();
</script>

<div
	bind:this={ref}
	role="separator"
	aria-orientation={orientation}
	data-slot="button-group-separator"
	data-orientation={orientation}
	class={cn(
		'bg-input relative self-stretch data-[orientation=horizontal]:mx-px data-[orientation=horizontal]:h-px data-[orientation=horizontal]:w-auto data-[orientation=vertical]:my-0 data-[orientation=vertical]:w-px',
		className
	)}
	{...restProps}
></div>
