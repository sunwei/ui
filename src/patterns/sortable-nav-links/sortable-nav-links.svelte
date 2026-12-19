<script lang="ts">
	import { dndzone, type DndEvent, type Item } from 'svelte-dnd-action';
	import { flip } from 'svelte/animate';
	import GripVerticalIcon from '@lucide/svelte/icons/grip-vertical';
	import TrashIcon from '@lucide/svelte/icons/trash-2';
	import PlusIcon from '@lucide/svelte/icons/plus';
	import { Button } from '../../primitives/button/index.js';
	import { cn } from '../../lib/utils.js';

	export type NavLinkItem = {
		id: string;
		label: string;
		href: string;
	} & Item;

	export type SortableNavLinksCopy = {
		dragToReorder: string;
		label: string;
		url: string;
		linkLabel: string;
		linkUrl: string;
		remove: string;
		addLink: string;
		newLink: string;
	};

	const DEFAULT_COPY: SortableNavLinksCopy = {
		dragToReorder: 'Drag to reorder',
		label: 'Label',
		url: 'URL',
		linkLabel: 'Link label',
		linkUrl: 'Link URL',
		remove: 'Remove {{label}}',
		addLink: 'Add link',
		newLink: 'New link'
	};

	interface Props {
		items?: NavLinkItem[];
		class?: string;
		copy?: Partial<SortableNavLinksCopy>;
		onChange?: (items: NavLinkItem[]) => void;
	}

	let {
		items = $bindable<NavLinkItem[]>([]),
		class: className,
		copy,
		onChange
	}: Props = $props();

	const labels = $derived({ ...DEFAULT_COPY, ...copy });

	const flipDurationMs = 180;

	function consider(e: CustomEvent<DndEvent<NavLinkItem>>) {
		items = e.detail.items;
	}

	function finalize(e: CustomEvent<DndEvent<NavLinkItem>>) {
		items = e.detail.items;
		onChange?.(items);
	}

	function update(id: string, patch: Partial<NavLinkItem>) {
		items = items.map((it) => (it.id === id ? { ...it, ...patch } : it));
		onChange?.(items);
	}

	function remove(id: string) {
		items = items.filter((it) => it.id !== id);
		onChange?.(items);
	}

	function add() {
		items = [
			...items,
			{
				id: `nav-${crypto.randomUUID().slice(0, 8)}`,
				label: labels.newLink,
				href: '/'
			}
		];
		onChange?.(items);
	}
</script>

<div class={cn('mdf-sortable-nav', className)} data-slot="sortable-nav-links">
	<section
		class="mdf-sortable-nav__list"
		use:dndzone={{ items, flipDurationMs, type: 'nav-links', dropTargetStyle: {} }}
		onconsider={consider}
		onfinalize={finalize}
	>
		{#each items as item (item.id)}
			<div class="mdf-sortable-nav__row" animate:flip={{ duration: flipDurationMs }}>
				<span class="mdf-sortable-nav__grip" aria-hidden="true" title={labels.dragToReorder}>
					<GripVerticalIcon class="size-4 opacity-50" />
				</span>
				<label class="mdf-sortable-nav__field">
					<span class="sr-only">{labels.label}</span>
					<input
						class="mdf-sortable-nav__input"
						value={item.label}
						aria-label={labels.linkLabel}
						oninput={(e) => update(item.id, { label: e.currentTarget.value })}
					/>
				</label>
				<label class="mdf-sortable-nav__field mdf-sortable-nav__field--href">
					<span class="sr-only">{labels.url}</span>
					<input
						class="mdf-sortable-nav__input"
						value={item.href}
						aria-label={labels.linkUrl}
						oninput={(e) => update(item.id, { href: e.currentTarget.value })}
					/>
				</label>
				<Button
					type="button"
					variant="ghost"
					size="icon-sm"
					class="rounded-full"
					aria-label={labels.remove.replace('{{label}}', item.label)}
					onclick={() => remove(item.id)}
				>
					<TrashIcon class="size-3.5" aria-hidden="true" />
				</Button>
			</div>
		{/each}
	</section>

	<Button
		type="button"
		variant="outline"
		size="sm"
		class="rounded-full h-8 gap-1.5 px-3.5 font-semibold self-start"
		onclick={add}
	>
		<PlusIcon class="size-3.5" aria-hidden="true" />
		{labels.addLink}
	</Button>
</div>

<style>
	.mdf-sortable-nav {
		display: flex;
		flex-direction: column;
		gap: 0.75rem;
		width: 100%;
		min-width: 0;
	}

	.mdf-sortable-nav__list {
		display: flex;
		flex-direction: column;
		gap: 0.45rem;
		min-height: 2rem;
	}

	.mdf-sortable-nav__row {
		display: flex;
		align-items: center;
		gap: 0.4rem;
		width: 100%;
		min-width: 0;
		padding: 0.4rem;
		border: 1px solid var(--mdf-border);
		border-radius: 0.65rem;
		background: var(--mdf-background);
	}

	.mdf-sortable-nav__grip {
		display: inline-flex;
		cursor: grab;
		padding: 0.2rem;
		flex-shrink: 0;
	}

	.mdf-sortable-nav__field {
		flex: 1;
		min-width: 0;
	}

	.mdf-sortable-nav__field--href {
		flex: 1.4;
	}

	.mdf-sortable-nav__input {
		width: 100%;
		height: 2rem;
		border-radius: 0.5rem;
		border: 1px solid var(--mdf-border);
		background: var(--mdf-background);
		padding: 0 0.65rem;
		font-size: 0.875rem;
		outline: none;
	}

	.mdf-sortable-nav__input:focus {
		border-color: var(--mdf-ring);
		box-shadow: 0 0 0 3px color-mix(in oklch, var(--mdf-ring) 25%, transparent);
	}
</style>
