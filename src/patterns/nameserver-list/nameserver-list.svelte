<script lang="ts">
	import CopyIcon from '@lucide/svelte/icons/copy';
	import CheckIcon from '@lucide/svelte/icons/check';
	import { Button } from '../../primitives/button/index.js';
	import { Card } from '../../primitives/card/index.js';
	import { cn } from '../../lib/utils.js';

	interface Props {
		nameservers: string[];
		title?: string;
		description?: string;
		class?: string;
	}

	let {
		nameservers,
		title = 'Name servers',
		description,
		class: className
	}: Props = $props();

	let copiedIndex = $state<number | null>(null);
	let copyTimer: ReturnType<typeof setTimeout> | undefined;

	async function copyAt(index: number, value: string) {
		try {
			await navigator.clipboard.writeText(value);
			copiedIndex = index;
			clearTimeout(copyTimer);
			copyTimer = setTimeout(() => {
				copiedIndex = null;
			}, 1500);
		} catch {
			/* clipboard may be unavailable */
		}
	}
</script>

<Card class={cn('mdf-nameserver-list overflow-hidden py-0 gap-0', className)} data-slot="nameserver-list">
	{#if title || description}
		<div class="mdf-nameserver-list__header">
			{#if title}
				<h3 class="mdf-nameserver-list__title">{title}</h3>
			{/if}
			{#if description}
				<p class="mdf-nameserver-list__desc">{description}</p>
			{/if}
		</div>
	{/if}

	<ul class="mdf-nameserver-list__rows">
		{#each nameservers as ns, i (ns)}
			<li class="mdf-nameserver-list__row">
				<code class="mdf-nameserver-list__host">{ns}</code>
				<Button
					type="button"
					variant="outline"
					size="icon"
					class="size-8 shrink-0"
					aria-label={`Copy name server ${i + 1} to clipboard`}
					onclick={() => copyAt(i, ns)}
				>
					{#if copiedIndex === i}
						<CheckIcon class="size-3.5" aria-hidden="true" />
					{:else}
						<CopyIcon class="size-3.5" aria-hidden="true" />
					{/if}
				</Button>
				<span class="sr-only" aria-live="polite">
					{copiedIndex === i ? `Copied ${ns}` : ''}
				</span>
			</li>
		{/each}
	</ul>
</Card>

<style>
	.mdf-nameserver-list__header {
		padding: 1rem 1.25rem 0.75rem;
		border-bottom: 1px solid var(--border, #e2e8f0);
	}

	.mdf-nameserver-list__title {
		margin: 0;
		font-size: 1.125rem;
		font-weight: 600;
		line-height: 1.3;
	}

	.mdf-nameserver-list__desc {
		margin: 0.35rem 0 0;
		font-size: 0.875rem;
		color: var(--muted-foreground, #64748b);
	}

	.mdf-nameserver-list__rows {
		margin: 0;
		padding: 0;
		list-style: none;
	}

	.mdf-nameserver-list__row {
		display: flex;
		align-items: center;
		gap: 0.75rem;
		padding: 0.65rem 1.25rem;
		border-top: 1px solid color-mix(in oklch, var(--border, #e2e8f0) 80%, transparent);
	}

	.mdf-nameserver-list__row:first-child {
		border-top: 0;
	}

	.mdf-nameserver-list__host {
		flex: 1 1 auto;
		min-width: 0;
		font-family: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace;
		font-size: 0.8125rem;
		overflow: hidden;
		text-overflow: ellipsis;
		white-space: nowrap;
	}

	.sr-only {
		position: absolute;
		width: 1px;
		height: 1px;
		padding: 0;
		margin: -1px;
		overflow: hidden;
		clip: rect(0, 0, 0, 0);
		white-space: nowrap;
		border: 0;
	}
</style>
