<script lang="ts">
	import type { Snippet } from 'svelte';
	import LoaderCircleIcon from '@lucide/svelte/icons/loader-circle';
	import { Button } from '../../primitives/button/index.js';
	import { cn } from '../../lib/utils.js';

	interface Props {
		title: string;
		description?: string;
		docsHref?: string;
		docsLabel?: string;
		/** Controlled view | edit */
		mode?: 'view' | 'edit';
		editLabel?: string;
		saveLabel?: string;
		savingLabel?: string;
		saving?: boolean;
		cancelLabel?: string;
		class?: string;
		/** Read-only presentation */
		view: Snippet;
		/** Complex fields assembled by the page */
		edit: Snippet;
		onEdit?: () => void;
		/** Return `false` to stay in edit (e.g. validation failed). */
		onSave?: () => boolean | void | Promise<boolean | void>;
		onCancel?: () => void;
	}

	let {
		title,
		description,
		docsHref,
		docsLabel = 'Learn more in the docs',
		mode = $bindable<'view' | 'edit'>('view'),
		editLabel = 'Edit',
		saveLabel = 'Save',
		savingLabel = 'Saving…',
		saving = false,
		cancelLabel = 'Cancel',
		class: className,
		view,
		edit,
		onEdit,
		onSave,
		onCancel
	}: Props = $props();

	function startEdit() {
		mode = 'edit';
		onEdit?.();
	}

	async function save() {
		if (saving) return;
		const ok = await onSave?.();
		if (ok === false) return;
		mode = 'view';
	}

	function cancel() {
		onCancel?.();
		mode = 'view';
	}
</script>

<article
	class={cn('mdf-settings-card', mode === 'edit' && 'mdf-settings-card--edit', className)}
	data-slot="settings-card"
	data-mode={mode}
>
	<header class="mdf-settings-card__head">
		<h3 class="mdf-settings-card__title">{title}</h3>
		{#if description}
			<p class="mdf-settings-card__desc">{description}</p>
		{/if}
	</header>

	<div class="mdf-settings-card__body">
		{#if mode === 'view'}
			{@render view()}
		{:else}
			{@render edit()}
		{/if}
	</div>

	{#if docsHref}
		<p class="mdf-settings-card__docs">
			<a href={docsHref} target="_blank" rel="noreferrer">{docsLabel} ↗</a>
		</p>
	{/if}

	<footer class="mdf-settings-card__footer">
		{#if mode === 'view'}
			<Button
				variant="secondary"
				size="sm"
				class="rounded-full h-8 px-3.5 font-semibold"
				onclick={startEdit}
			>
				{editLabel}
			</Button>
		{:else}
			<Button
				size="sm"
				class="rounded-full h-8 px-3.5 font-semibold"
				disabled={saving}
				aria-busy={saving}
				onclick={save}
			>
				{#if saving}
					<LoaderCircleIcon class="mdf-save-spinner size-4" aria-hidden="true" />
					{savingLabel}
				{:else}
					{saveLabel}
				{/if}
			</Button>
			<Button
				variant="secondary"
				size="sm"
				class="rounded-full h-8 px-3.5 font-semibold"
				disabled={saving}
				onclick={cancel}
			>
				{cancelLabel}
			</Button>
		{/if}
	</footer>
</article>

<style>
	.mdf-settings-card {
		display: flex;
		flex-direction: column;
		border: 1px solid var(--mdf-border);
		border-radius: 0.75rem;
		background: var(--mdf-background);
		overflow: hidden;
	}

	.mdf-settings-card__head {
		padding: 1rem 1.15rem 0.35rem;
	}

	.mdf-settings-card__title {
		margin: 0;
		font-size: 1.05rem;
		font-weight: 600;
	}

	.mdf-settings-card__desc {
		margin: 0.35rem 0 0;
		font-size: 0.875rem;
		color: var(--mdf-muted-foreground);
	}

	.mdf-settings-card__body {
		padding: 0.65rem 1.15rem 0.85rem;
	}

	.mdf-settings-card__docs {
		margin: 0;
		padding: 0 1.15rem 0.85rem;
		font-size: 0.8125rem;
		font-weight: 600;
	}

	.mdf-settings-card__docs a {
		color: inherit;
		text-decoration: underline;
		text-underline-offset: 2px;
	}

	:global(.mdf-save-spinner) {
		animation: mdf-save-spin 0.8s linear infinite;
	}

	@keyframes mdf-save-spin {
		to {
			transform: rotate(360deg);
		}
	}

	.mdf-settings-card__footer {
		display: flex;
		flex-wrap: wrap;
		gap: 0.5rem;
		padding: 0.85rem 1.15rem;
		border-top: 1px solid var(--mdf-border);
		background: color-mix(in oklch, var(--mdf-muted) 55%, transparent);
	}
</style>
