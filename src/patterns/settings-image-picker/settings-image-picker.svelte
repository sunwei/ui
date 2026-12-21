<script lang="ts">
	import ImageIcon from '@lucide/svelte/icons/image';
	import UploadIcon from '@lucide/svelte/icons/upload';
	import { Button } from '../../primitives/button/index.js';
	import {
		ImageSearchDialog,
		type ImageSearchItem
	} from '../image-search-dialog/index.js';
	import { cn } from '../../lib/utils.js';

	export type SettingsImagePickerCopy = {
		label: string;
		chooseLabel: string;
		clearLabel: string;
		emptyLabel: string;
		dialogTitle: string;
		dialogDescription: string;
		dialogPlaceholder: string;
		dialogEmpty: string;
		dialogNoMatch: string;
	};

	const DEFAULT_COPY: SettingsImagePickerCopy = {
		label: 'Image',
		chooseLabel: 'Change image',
		clearLabel: 'Clear',
		emptyLabel: 'Not set',
		dialogTitle: 'Choose {{label}}',
		dialogDescription: 'Search vault images by path.',
		dialogPlaceholder: 'Search images',
		dialogEmpty: 'No images in this vault yet.',
		dialogNoMatch: 'No images match that search.'
	};

	interface Props {
		label?: string;
		path?: string;
		src?: string | null;
		images?: ImageSearchItem[];
		chooseLabel?: string;
		clearLabel?: string;
		emptyLabel?: string;
		dialogTitle?: string;
		/** Preview shape. Product covers use the portrait 4:5 shape. */
		shape?: 'circle' | 'portrait';
		class?: string;
		copy?: Partial<SettingsImagePickerCopy>;
		onChange?: (path: string) => void;
	}

	let {
		label,
		path = '',
		src = null,
		images = [],
		chooseLabel,
		clearLabel,
		emptyLabel,
		dialogTitle,
		shape = 'circle',
		class: className,
		copy,
		onChange
	}: Props = $props();

	const labels = $derived({
		...DEFAULT_COPY,
		...copy,
		...(label !== undefined ? { label } : {}),
		...(chooseLabel !== undefined ? { chooseLabel } : {}),
		...(clearLabel !== undefined ? { clearLabel } : {}),
		...(emptyLabel !== undefined ? { emptyLabel } : {})
	});

	const resolvedDialogTitle = $derived(
		dialogTitle || labels.dialogTitle.replace('{{label}}', labels.label.toLowerCase())
	);

	let pickerOpen = $state(false);

	function clear() {
		onChange?.('');
	}
</script>

<div class={cn('mdf-settings-image-picker', className)} data-slot="settings-image-picker">
	<div
		class="mdf-settings-image-picker__preview"
		class:is-empty={!src}
		class:is-portrait={shape === 'portrait'}
	>
		{#if src}
			<img {src} alt="" />
		{:else}
			<ImageIcon class="size-6 opacity-40" aria-hidden="true" />
		{/if}
	</div>

	<div class="mdf-settings-image-picker__meta">
		{#if path}
			<p class="mdf-settings-image-picker__path">{path}</p>
		{:else}
			<p class="mdf-settings-image-picker__empty">{labels.emptyLabel}</p>
		{/if}
		<div class="mdf-settings-image-picker__actions">
			<Button
				type="button"
				variant="secondary"
				size="sm"
				class="rounded-full h-8 gap-1.5 px-3.5 font-semibold"
				onclick={() => (pickerOpen = true)}
			>
				{labels.chooseLabel}
				<UploadIcon class="size-3.5" aria-hidden="true" />
			</Button>
			{#if path}
				<Button
					type="button"
					variant="ghost"
					size="sm"
					class="rounded-full h-8 px-3 font-semibold"
					onclick={clear}
				>
					{labels.clearLabel}
				</Button>
			{/if}
		</div>
	</div>
</div>

<ImageSearchDialog
	bind:open={pickerOpen}
	title={resolvedDialogTitle}
	description={labels.dialogDescription}
	placeholder={labels.dialogPlaceholder}
	emptyText={labels.dialogEmpty}
	noMatchText={labels.dialogNoMatch}
	{images}
	onSelect={(item) => onChange?.(item.path)}
/>

<style>
	.mdf-settings-image-picker {
		display: flex;
		align-items: center;
		gap: 0.85rem;
		min-width: 0;
	}

	.mdf-settings-image-picker__preview {
		display: grid;
		place-items: center;
		width: 3.25rem;
		height: 3.25rem;
		flex-shrink: 0;
		overflow: hidden;
		border-radius: 9999px;
		border: 1px solid var(--mdf-border);
		background: var(--mdf-muted);
	}

	.mdf-settings-image-picker__preview.is-portrait {
		width: 6rem;
		height: auto;
		aspect-ratio: 4 / 5;
		border-radius: 0.65rem;
	}

	.mdf-settings-image-picker__preview img {
		width: 100%;
		height: 100%;
		object-fit: cover;
	}

	.mdf-settings-image-picker__meta {
		display: flex;
		flex-direction: column;
		align-items: flex-start;
		gap: 0.4rem;
		min-width: 0;
	}

	.mdf-settings-image-picker__path,
	.mdf-settings-image-picker__empty {
		margin: 0;
		max-width: 100%;
		font-size: 0.8125rem;
		line-height: 1.35;
		color: var(--mdf-muted-foreground);
		word-break: break-all;
	}

	.mdf-settings-image-picker__actions {
		display: flex;
		flex-wrap: wrap;
		gap: 0.35rem;
	}
</style>
