<script lang="ts">
	import { DropdownMenu as DropdownMenuPrimitive } from 'bits-ui';
	import { getMdfUIContext } from '../../../../root/context.js';

	let { to, ...restProps }: DropdownMenuPrimitive.PortalProps = $props();

	const ctx = getMdfUIContext();
	const target = $derived(to ?? ctx?.getLayerEl() ?? undefined);
</script>

<DropdownMenuPrimitive.Portal to={target} {...restProps} />
