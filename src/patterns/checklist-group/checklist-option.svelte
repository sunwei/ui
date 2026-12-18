<script lang="ts">
	import type { Snippet } from 'svelte';
	import { cn } from '../../lib/utils.js';

	interface Props {
		/** Radio group name */
		name: string;
		value: string;
		/** Bound selected value for the radio group */
		group: string;
		title: string;
		hint?: string;
		disabled?: boolean;
		class?: string;
		/** Nested controls shown under this option (e.g. provider fields) */
		children?: Snippet;
		onchange?: (value: string) => void;
	}

	let {
		name,
		value,
		group = $bindable(),
		title,
		hint,
		disabled = false,
		class: className,
		children,
		onchange
	}: Props = $props();

	const selected = $derived(group === value);

	function onSelect() {
		if (disabled) return;
		group = value;
		onchange?.(value);
	}
</script>

<div
	class={cn('mdf-checklist-option', selected && 'mdf-checklist-option--selected', className)}
	data-slot="checklist-option"
	data-selected={selected || undefined}
>
	<label class="mdf-checklist-option__row">
		<input
			type="radio"
			{name}
			{value}
			{disabled}
			checked={selected}
			onchange={onSelect}
		/>
		<span class="mdf-checklist-option__copy">
			<span class="mdf-checklist-option__title">{title}</span>
			{#if hint}
				<span class="mdf-checklist-option__hint">{hint}</span>
			{/if}
		</span>
	</label>
	{#if selected && children}
		<div class="mdf-checklist-option__body">
			{@render children()}
		</div>
	{/if}
</div>

<style>
	.mdf-checklist-option__row {
		display: flex;
		gap: 0.55rem;
		align-items: flex-start;
		margin: 0;
		font-size: 0.875rem;
		cursor: pointer;
	}

	.mdf-checklist-option__row input {
		margin-top: 0.2rem;
		flex-shrink: 0;
		accent-color: var(--primary, #0d9488);
	}

	.mdf-checklist-option__copy {
		display: flex;
		flex-direction: column;
		gap: 0.15rem;
		min-width: 0;
	}

	.mdf-checklist-option__title {
		font-weight: 600;
		color: var(--foreground, #0f172a);
		line-height: 1.35;
	}

	.mdf-checklist-option__hint {
		color: var(--muted-foreground, #64748b);
		font-size: 0.8125rem;
		line-height: 1.45;
	}

	.mdf-checklist-option__body {
		display: flex;
		flex-direction: column;
		gap: 0.75rem;
		margin: 0.55rem 0 0 1.35rem;
		padding: 0.75rem 0 0.15rem 0.75rem;
		border-left: 2px solid var(--border, #e2e8f0);
		min-width: 0;
	}
</style>
