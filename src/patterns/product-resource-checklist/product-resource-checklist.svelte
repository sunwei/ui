<script lang="ts">
	import {
		productResourceMeta,
		type ProductResourceChoice
	} from '../store-shared/index.js';
	import { cn } from '../../lib/utils.js';

	export type ProductResourceChecklistCopy = {
		empty: string;
		resources: string;
		selectAll: string;
		scopesOne: string;
		scopesMany: string;
		pageOne: string;
		pageMany: string;
		thisProject: string;
		notInProject: string;
	};

	const DEFAULT_COPY: ProductResourceChecklistCopy = {
		empty: 'No Access scopes yet. Create scopes under Access, then return here.',
		resources: 'Resources',
		selectAll: 'Select all',
		scopesOne: '1 scope in catalog',
		scopesMany: '{{count}} scopes in catalog',
		pageOne: '1 page',
		pageMany: '{{count}} pages',
		thisProject: 'This project',
		notInProject: 'Not in project'
	};

	interface Props {
		resources?: ProductResourceChoice[];
		selectedIds?: string[];
		/** When true, rows are non-interactive (e.g. grant-all mode upstream). */
		disabled?: boolean;
		showSelectAll?: boolean;
		emptyText?: string;
		class?: string;
		copy?: Partial<ProductResourceChecklistCopy>;
		onToggle?: (id: string, checked: boolean) => void;
		onToggleAll?: (checked: boolean) => void;
	}

	let {
		resources = [],
		selectedIds = [],
		disabled = false,
		showSelectAll = true,
		emptyText,
		class: className,
		copy,
		onToggle,
		onToggleAll
	}: Props = $props();

	const labels = $derived({ ...DEFAULT_COPY, ...copy });

	const allSelected = $derived(
		resources.length > 0 && resources.every((r) => selectedIds.includes(r.id))
	);

	const scopesMeta = $derived(
		resources.length === 1
			? labels.scopesOne
			: labels.scopesMany.replace('{{count}}', String(resources.length))
	);
</script>

{#if resources.length === 0}
	<p class="mdf-resource-checklist__empty">{emptyText ?? labels.empty}</p>
{:else}
	<div
		class={cn('mdf-resource-checklist', className)}
		role="group"
		aria-label={labels.resources}
		aria-disabled={disabled || undefined}
	>
		{#if showSelectAll}
			<label
				class="mdf-resource-checklist__row mdf-resource-checklist__row--all"
				class:mdf-resource-checklist__row--disabled={disabled}
			>
				<input
					type="checkbox"
					checked={allSelected}
					{disabled}
					onchange={(e) => onToggleAll?.(e.currentTarget.checked)}
				/>
				<span class="mdf-resource-checklist__copy">
					<span class="mdf-resource-checklist__name">{labels.selectAll}</span>
					<span class="mdf-resource-checklist__meta">
						{scopesMeta}
					</span>
				</span>
			</label>
		{/if}
		{#each resources as resource (resource.id)}
			<label
				class="mdf-resource-checklist__row"
				class:mdf-resource-checklist__row--disabled={disabled}
			>
				<input
					type="checkbox"
					checked={selectedIds.includes(resource.id)}
					{disabled}
					onchange={(e) => onToggle?.(resource.id, e.currentTarget.checked)}
				/>
				<span class="mdf-resource-checklist__copy">
					<span class="mdf-resource-checklist__name">{resource.name}</span>
					<span class="mdf-resource-checklist__meta">
						{productResourceMeta(resource, labels)}
					</span>
				</span>
			</label>
		{/each}
	</div>
{/if}

<style>
	.mdf-resource-checklist {
		display: flex;
		flex-direction: column;
		border: 1px solid var(--mdf-border);
		border-radius: 0.75rem;
		overflow: hidden;
		background: var(--mdf-background);
	}

	.mdf-resource-checklist__row {
		display: flex;
		align-items: flex-start;
		gap: 0.65rem;
		margin: 0;
		padding: 0.75rem 0.9rem;
		border-bottom: 1px solid var(--mdf-border);
		font-size: 0.875rem;
		cursor: pointer;
	}

	.mdf-resource-checklist__row:last-child {
		border-bottom: 0;
	}

	.mdf-resource-checklist__row--all {
		background: color-mix(in oklch, var(--mdf-muted) 55%, transparent);
	}

	.mdf-resource-checklist__row--disabled {
		opacity: 0.55;
		cursor: not-allowed;
	}

	.mdf-resource-checklist__row input {
		margin-top: 0.2rem;
		flex-shrink: 0;
	}

	.mdf-resource-checklist__copy {
		display: flex;
		flex-direction: column;
		gap: 0.12rem;
		min-width: 0;
	}

	.mdf-resource-checklist__name {
		font-weight: 600;
		color: var(--mdf-foreground);
	}

	.mdf-resource-checklist__meta {
		font-size: 0.75rem;
		font-weight: 500;
		color: var(--mdf-muted-foreground);
	}

	.mdf-resource-checklist__empty {
		margin: 0;
		padding: 1rem;
		border: 1px dashed var(--mdf-border);
		border-radius: 0.75rem;
		font-size: 0.8125rem;
		color: var(--mdf-muted-foreground);
		text-align: center;
	}
</style>
