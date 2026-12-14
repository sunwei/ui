<script lang="ts">
	import { Dialog as DialogPrimitive } from 'bits-ui';
	import { getMdfUIContext } from '../../../../root/context.js';

	let { to, ...restProps }: DialogPrimitive.PortalProps = $props();

	const ctx = getMdfUIContext();
	const target = $derived(to ?? ctx?.getLayerEl() ?? undefined);
</script>

<DialogPrimitive.Portal to={target} {...restProps} />
