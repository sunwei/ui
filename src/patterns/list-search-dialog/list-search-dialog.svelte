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

	export type ListSearchItem = {
		id: string;
		label: string;
		/** Optional secondary line (e.g. folder path) */
		meta?: string;
	};

	export type ListSearchCustomChoice = {
		enabled: (query: string) => boolean;
		id: (query: string) => string;
		label: (query: string) => string;
		meta?: (query: string) => string;
	};

	interface Props {
		open?: boolean;
		title?: string;
		description?: string;
		placeholder?: string;
		emptyText?: string;
		noMatchText?: string;
		items?: ListSearchItem[];
		/** Optional free-entry row (e.g. use typed email when not in the list). */
		customChoice?: ListSearchCustomChoice | null;
		class?: string;
		onSelect?: (item: ListSearchItem) => void;
	}

	let {
		open = $bindable(false),
		title = 'Choose item',
		description = 'Search by name.',
		placeholder = 'Search',
		emptyText = 'Nothing here yet.',
		noMatchText = 'No matches.',
		items = [],
		customChoice = null,
		class: className,
		onSelect
	}: Props = $props();

	let query = $state('');

	const filtered = $derived.by(() => {
		const raw = query.trim();
		const q = raw.toLowerCase();
		const matched = !q
			? items
			: items.filter(
					(item) =>
						item.label.toLowerCase().includes(q) ||
						(item.meta ?? '').toLowerCase().includes(q)
				);

		if (customChoice && customChoice.enabled(raw)) {
			const customId = customChoice.id(raw);
			if (!matched.some((item) => item.id === customId)) {
				return [
					{
						id: customId,
						label: customChoice.label(raw),
						meta: customChoice.meta?.(raw)
					},
					...matched
				];
			}
		}
		return matched;
	});

	function choose(item: ListSearchItem) {
		onSelect?.(item);
		open = false;
		query = '';
	}

	$effect(() => {
		if (!open) query = '';
	});
</script>

<Dialog bind:open>
	<DialogContent class={cn('mdf-list-search sm:max-w-lg', className)} showCloseButton={true}>
		<DialogHeader>
			<DialogTitle>{title}</DialogTitle>
			{#if description}
				<DialogDescription>{description}</DialogDescription>
			{/if}
		</DialogHeader>

		<label class="mdf-list-search__field">
			<SearchIcon class="size-3.5 opacity-60 shrink-0" aria-hidden="true" />
			<Input
				class="min-w-0 flex-1 border-0 bg-transparent shadow-none focus-visible:ring-0 h-8 text-sm"
				aria-label={placeholder}
				{placeholder}
				bind:value={query}
			/>
		</label>

		<div class="mdf-list-search__list" aria-label={title}>
			{#if items.length === 0}
				<p class="mdf-list-search__empty">{emptyText}</p>
			{:else if filtered.length === 0}
				<p class="mdf-list-search__empty">{noMatchText}</p>
			{:else}
				{#each filtered as item (item.id)}
					<button type="button" class="mdf-list-search__row" onclick={() => choose(item)}>
						<span class="mdf-list-search__label">{item.label}</span>
						{#if item.meta}
							<span class="mdf-list-search__meta">{item.meta}</span>
						{/if}
					</button>
				{/each}
			{/if}
		</div>
	</DialogContent>
</Dialog>

<style>
	.mdf-list-search__field {
		display: flex;
		align-items: center;
		gap: 0.4rem;
		padding: 0 0.65rem;
		border: 1px solid var(--mdf-border);
		border-radius: 0.65rem;
		background: var(--mdf-background);
	}

	.mdf-list-search__field :global(input) {
		flex: 1;
		min-width: 0;
		width: 100%;
	}

	.mdf-list-search__list {
		display: flex;
		flex-direction: column;
		gap: 0.3rem;
		max-height: 18rem;
		overflow: auto;
		min-height: 8rem;
	}

	.mdf-list-search__empty {
		margin: auto 0;
		padding: 1.25rem 0.5rem;
		text-align: center;
		font-size: 0.875rem;
		color: var(--mdf-muted-foreground);
	}

	.mdf-list-search__row {
		display: flex;
		flex-direction: column;
		align-items: flex-start;
		gap: 0.15rem;
		width: 100%;
		/* Keep each row at its content height. The list is a column flex container,
		   and buttons inside .mdf-ui have min-height: 0, so rows otherwise shrink
		   and overlap the next row. */
		height: auto;
		min-height: auto;
		flex: 0 0 auto;
		margin: 0;
		padding: 0.55rem 0.65rem;
		border: 0;
		border-radius: 0.55rem;
		background: transparent;
		text-align: left;
		font: inherit;
		color: inherit;
		cursor: pointer;
	}

	.mdf-list-search__row:hover,
	.mdf-list-search__row:focus-visible {
		background: var(--mdf-muted);
		outline: none;
	}

	.mdf-list-search__label {
		font-size: 0.875rem;
		font-weight: 600;
		word-break: break-word;
	}

	.mdf-list-search__meta {
		font-size: 0.75rem;
		color: var(--mdf-muted-foreground);
		word-break: break-all;
	}
</style>
