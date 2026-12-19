<script lang="ts">
	import SearchIcon from '@lucide/svelte/icons/search';
	import {
		Dialog,
		DialogContent,
		DialogDescription,
		DialogHeader,
		DialogTitle
	} from '../../primitives/dialog/index.js';
	import { Input } from '../../primitives/input/index.js';
	import { cn } from '../../lib/utils.js';

	export type ImageSearchItem = {
		path: string;
		src: string;
	};

	export type ImageSearchDialogCopy = {
		title: string;
		description: string;
		placeholder: string;
		emptyText: string;
		noMatchText: string;
	};

	const DEFAULT_COPY: ImageSearchDialogCopy = {
		title: 'Choose image',
		description: 'Search vault images by path.',
		placeholder: 'Search images',
		emptyText: 'No images in this vault yet.',
		noMatchText: 'No images match that search.'
	};

	interface Props {
		open?: boolean;
		title?: string;
		description?: string;
		placeholder?: string;
		emptyText?: string;
		noMatchText?: string;
		images?: ImageSearchItem[];
		class?: string;
		copy?: Partial<ImageSearchDialogCopy>;
		onSelect?: (item: ImageSearchItem) => void;
	}

	let {
		open = $bindable(false),
		title,
		description,
		placeholder,
		emptyText,
		noMatchText,
		images = [],
		class: className,
		copy,
		onSelect
	}: Props = $props();

	const labels = $derived({
		...DEFAULT_COPY,
		...copy,
		...(title !== undefined ? { title } : {}),
		...(description !== undefined ? { description } : {}),
		...(placeholder !== undefined ? { placeholder } : {}),
		...(emptyText !== undefined ? { emptyText } : {}),
		...(noMatchText !== undefined ? { noMatchText } : {})
	});

	let query = $state('');

	const filtered = $derived.by(() => {
		const q = query.trim().toLowerCase();
		if (!q) return images;
		return images.filter((item) => item.path.toLowerCase().includes(q));
	});

	function choose(item: ImageSearchItem) {
		onSelect?.(item);
		open = false;
		query = '';
	}

	$effect(() => {
		if (!open) query = '';
	});
</script>

<Dialog bind:open>
	<DialogContent class={cn('mdf-image-search sm:max-w-lg', className)} showCloseButton={true}>
		<DialogHeader>
			<DialogTitle>{labels.title}</DialogTitle>
			{#if labels.description}
				<DialogDescription>{labels.description}</DialogDescription>
			{/if}
		</DialogHeader>

		<label class="mdf-image-search__field">
			<SearchIcon class="size-3.5 opacity-60 shrink-0" aria-hidden="true" />
			<Input
				class="min-w-0 flex-1 border-0 bg-transparent shadow-none focus-visible:ring-0 h-8 text-sm"
				aria-label={labels.placeholder}
				placeholder={labels.placeholder}
				bind:value={query}
			/>
		</label>

		<div class="mdf-image-search__list" aria-label={labels.title}>
			{#if images.length === 0}
				<p class="mdf-image-search__empty">{labels.emptyText}</p>
			{:else if filtered.length === 0}
				<p class="mdf-image-search__empty">{labels.noMatchText}</p>
			{:else}
				{#each filtered as item (item.path)}
					<button
						type="button"
						class="mdf-image-search__row"
						onclick={() => choose(item)}
					>
						<span class="mdf-image-search__thumb">
							<img src={item.src} alt="" />
						</span>
						<span class="mdf-image-search__path">{item.path}</span>
					</button>
				{/each}
			{/if}
		</div>
	</DialogContent>
</Dialog>

<style>
	.mdf-image-search__field {
		display: flex;
		align-items: center;
		gap: 0.4rem;
		padding: 0 0.65rem;
		border: 1px solid var(--mdf-border);
		border-radius: 0.65rem;
		background: var(--mdf-background);
	}

	.mdf-image-search__field :global(input) {
		flex: 1;
		min-width: 0;
		width: 100%;
	}

	.mdf-image-search__list {
		display: flex;
		flex-direction: column;
		gap: 0.3rem;
		max-height: 18rem;
		overflow: auto;
		min-height: 8rem;
	}

	.mdf-image-search__empty {
		margin: auto 0;
		padding: 1.25rem 0.5rem;
		text-align: center;
		font-size: 0.875rem;
		color: var(--mdf-muted-foreground);
	}

	.mdf-image-search__row {
		display: flex;
		align-items: center;
		justify-content: flex-start;
		gap: 0.7rem;
		width: 100%;
		margin: 0;
		padding: 0.4rem 0.45rem;
		border: 0;
		border-radius: 0.55rem;
		background: transparent;
		text-align: left;
		font: inherit;
		color: inherit;
		cursor: pointer;
	}

	.mdf-image-search__row:hover,
	.mdf-image-search__row:focus-visible {
		background: var(--mdf-muted);
		outline: none;
	}

	.mdf-image-search__thumb {
		display: grid;
		place-items: center;
		width: 2.25rem;
		height: 2.25rem;
		flex-shrink: 0;
		overflow: hidden;
		border-radius: 0.4rem;
		border: 1px solid var(--mdf-border);
		background: var(--mdf-muted);
	}

	.mdf-image-search__thumb img {
		width: 100%;
		height: 100%;
		object-fit: cover;
	}

	.mdf-image-search__path {
		min-width: 0;
		font-size: 0.8125rem;
		line-height: 1.35;
		word-break: break-all;
	}
</style>
