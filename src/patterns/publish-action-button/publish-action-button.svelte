<script lang="ts">
	import UploadIcon from '@lucide/svelte/icons/upload';
	import { SplitActionButton } from '../split-action-button/index.js';

	interface Props {
		disabled?: boolean;
		publishLabel?: string;
		previewLabel?: string;
		onPublish?: () => void;
		onPreview?: () => void;
	}

	let {
		disabled = false,
		publishLabel = 'Publish',
		previewLabel = 'Preview',
		onPublish,
		onPreview
	}: Props = $props();
</script>

<SplitActionButton
	label={publishLabel}
	icon={UploadIcon}
	{disabled}
	menuItems={[
		{
			id: 'preview',
			label: previewLabel,
			onclick: onPreview
		}
	]}
	onclick={onPublish}
/>
