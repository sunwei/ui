<script lang="ts">
	import ImageIcon from '@lucide/svelte/icons/image';
	import TrashIcon from '@lucide/svelte/icons/trash-2';
	import { Button } from '../../primitives/button/index.js';
	import { cn } from '../../lib/utils.js';

	interface Props {
		label?: string;
		hint?: string;
		/** Object URL or remote src */
		src?: string | null;
		accept?: string;
		class?: string;
		onChange?: (file: File | null) => void;
		onClear?: () => void;
	}

	let {
		label = 'Image',
		hint = 'PNG or JPG. Shown in the app header and share cards.',
		src = null,
		accept = 'image/png,image/jpeg,image/webp',
		class: className,
		onChange,
		onClear
	}: Props = $props();

	let inputEl = $state<HTMLInputElement | null>(null);

	function pick() {
		inputEl?.click();
	}

	function onFile(e: Event) {
		const file = (e.currentTarget as HTMLInputElement).files?.[0] ?? null;
		onChange?.(file);
	}

	function clear() {
		if (inputEl) inputEl.value = '';
		onClear?.();
		onChange?.(null);
	}
</script>

<div class={cn('mdf-settings-image', className)} data-slot="settings-image-field">
	<div class="mdf-settings-image__copy">
		<p class="mdf-settings-image__label">{label}</p>
		{#if hint}
			<p class="mdf-settings-image__hint">{hint}</p>
		{/if}
	</div>

	<div class="mdf-settings-image__preview" class:mdf-settings-image__preview--empty={!src}>
		{#if src}
			<img src={src} alt="" />
		{:else}
			<ImageIcon class="size-8 opacity-40" aria-hidden="true" />
		{/if}
	</div>

	<div class="mdf-settings-image__actions">
		<input
			bind:this={inputEl}
			type="file"
			class="sr-only"
			{accept}
			onchange={onFile}
		/>
		<Button type="button" variant="outline" size="sm" class="rounded-full h-8 px-3.5 font-semibold" onclick={pick}>
			{src ? 'Replace image' : 'Upload image'}
		</Button>
		{#if src}
			<Button
				type="button"
				variant="ghost"
				size="sm"
				class="rounded-full h-8 px-3 font-semibold"
				onclick={clear}
			>
				<TrashIcon class="size-3.5" aria-hidden="true" />
				Remove
			</Button>
		{/if}
	</div>
</div>

<style>
	.mdf-settings-image {
		display: flex;
		flex-direction: column;
		gap: 0.75rem;
	}

	.mdf-settings-image__label {
		margin: 0;
		font-size: 0.875rem;
		font-weight: 600;
	}

	.mdf-settings-image__hint {
		margin: 0.2rem 0 0;
		font-size: 0.8125rem;
		color: var(--muted-foreground, #64748b);
	}

	.mdf-settings-image__preview {
		display: grid;
		place-items: center;
		width: 7.5rem;
		height: 7.5rem;
		border-radius: 0.75rem;
		border: 1px solid var(--border, #e2e8f0);
		overflow: hidden;
		background: var(--muted, #f8fafc);
	}

	.mdf-settings-image__preview img {
		width: 100%;
		height: 100%;
		object-fit: cover;
	}

	.mdf-settings-image__actions {
		display: flex;
		flex-wrap: wrap;
		gap: 0.4rem;
	}
</style>
