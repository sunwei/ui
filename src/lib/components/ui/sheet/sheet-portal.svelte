<script lang="ts">
	import { Dialog as SheetPrimitive } from 'bits-ui';
	import { getMdfUIContext } from '../../../../root/context.js';

	let { to, ...restProps }: SheetPrimitive.PortalProps = $props();

	const ctx = getMdfUIContext();
	const target = $derived(to ?? ctx?.getLayerEl() ?? undefined);
</script>

<SheetPrimitive.Portal to={target} {...restProps} />
