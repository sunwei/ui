<script lang="ts">
	import UploadIcon from '@lucide/svelte/icons/upload';
	import { SplitActionButton } from '../split-action-button/index.js';

	interface Props {
		disabled?: boolean;
		onPublish?: () => void;
		onPreview?: () => void;
	}

	let { disabled = false, onPublish, onPreview }: Props = $props();
</script>

<SplitActionButton
	label="Publish"
	icon={UploadIcon}
	{disabled}
	menuItems={[
		{
			id: 'preview',
			label: 'Preview',
			onclick: onPreview
		}
	]}
	onclick={onPublish}
/>
