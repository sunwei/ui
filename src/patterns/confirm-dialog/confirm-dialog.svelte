<script lang="ts">
	import {
		Dialog,
		DialogContent,
		DialogDescription,
		DialogFooter,
		DialogHeader,
		DialogTitle
	} from '../../primitives/dialog/index.js';
	import { Button } from '../../primitives/button/index.js';
	import { Input } from '../../primitives/input/index.js';

	interface Props {
		open?: boolean;
		title: string;
		/** Paragraphs shown under the title. */
		message?: string | string[];
		/** Extra lines shown as a list. */
		items?: string[];
		confirmText: string;
		cancelText: string;
		/** Styles the confirm button as destructive. */
		warning?: boolean;
		/** User must type this text before the confirm button enables. */
		requireText?: string;
		requireTextLabel?: string;
		onConfirm?: () => void;
		onCancel?: () => void;
	}

	let {
		open = $bindable(false),
		title,
		message = [],
		items = [],
		confirmText,
		cancelText,
		warning = false,
		requireText = '',
		requireTextLabel,
		onConfirm,
		onCancel
	}: Props = $props();

	const paragraphs = $derived(Array.isArray(message) ? message : message ? [message] : []);
	let typed = $state('');
	const confirmDisabled = $derived(Boolean(requireText) && typed.trim() !== requireText);

	function handleOpenChange(next: boolean) {
		if (!next) onCancel?.();
	}
</script>

<Dialog bind:open onOpenChange={handleOpenChange}>
	<DialogContent class="mdf-confirm-dialog sm:max-w-md" showCloseButton={false}>
		<DialogHeader>
			<DialogTitle>{title}</DialogTitle>
			{#if paragraphs.length > 0}
				<DialogDescription>
					{#each paragraphs as paragraph, index (index)}
						<span class="mdf-confirm-dialog__paragraph">{paragraph}</span>
					{/each}
				</DialogDescription>
			{/if}
		</DialogHeader>

		{#if items.length > 0}
			<ul class="mdf-confirm-dialog__items">
				{#each items as item, index (index)}
					<li>{item}</li>
				{/each}
			</ul>
		{/if}

		{#if requireText}
			<label class="mdf-confirm-dialog__confirm-text">
				<span>{requireTextLabel ?? requireText}</span>
				<Input bind:value={typed} placeholder={requireText} aria-label={requireTextLabel ?? requireText} />
			</label>
		{/if}

		<DialogFooter>
			<Button type="button" variant="outline" class="rounded-full" onclick={() => onCancel?.()}>
				{cancelText}
			</Button>
			<Button
				type="button"
				variant={warning ? 'destructive' : 'default'}
				class="rounded-full"
				disabled={confirmDisabled}
				onclick={() => onConfirm?.()}
			>
				{confirmText}
			</Button>
		</DialogFooter>
	</DialogContent>
</Dialog>

<style>
	.mdf-confirm-dialog__paragraph {
		display: block;
	}

	.mdf-confirm-dialog__paragraph + .mdf-confirm-dialog__paragraph {
		margin-top: 0.5rem;
	}

	.mdf-confirm-dialog__items {
		margin: 0;
		padding-left: 1.1rem;
		display: flex;
		flex-direction: column;
		gap: 0.35rem;
		font-size: 0.875rem;
		color: var(--mdf-foreground);
	}

	.mdf-confirm-dialog__confirm-text {
		display: flex;
		flex-direction: column;
		gap: 0.4rem;
		font-size: 0.8125rem;
		font-weight: 600;
	}
</style>
