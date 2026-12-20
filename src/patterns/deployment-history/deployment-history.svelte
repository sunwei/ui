<script lang="ts">
	import CircleCheckIcon from '@lucide/svelte/icons/circle-check';
	import EllipsisIcon from '@lucide/svelte/icons/ellipsis';
	import {
		DropdownMenu,
		DropdownMenuContent,
		DropdownMenuItem,
		DropdownMenuTrigger
	} from '../../primitives/dropdown-menu/index.js';
	import { Button } from '../../primitives/button/index.js';
	import { cn } from '../../lib/utils.js';

	export type DeploymentHistoryItem = {
		id: string;
		version: string;
		time: string;
		current: boolean;
	};

	export type DeploymentHistoryCopy = {
		title: string;
		current: string;
		view: string;
		unpublish: string;
		rollback: string;
		rollingBack: string;
		empty: string;
		loading: string;
		actions: string;
	};

	const DEFAULT_COPY: DeploymentHistoryCopy = {
		title: 'Deployment history',
		current: 'Current',
		view: 'View',
		unpublish: 'Unpublish',
		rollback: 'Rollback',
		rollingBack: 'Rolling back…',
		empty: 'No deployments yet.',
		loading: 'Loading…',
		actions: 'Deployment actions'
	};

	interface Props {
		items?: DeploymentHistoryItem[];
		loading?: boolean;
		busy?: boolean;
		rollingBackId?: string | null;
		canRollback?: boolean;
		message?: string;
		class?: string;
		copy?: Partial<DeploymentHistoryCopy>;
		onView?: (item: DeploymentHistoryItem) => void;
		onUnpublish?: (item: DeploymentHistoryItem) => void;
		onRollback?: (item: DeploymentHistoryItem) => void;
	}

	let {
		items = [],
		loading = false,
		busy = false,
		rollingBackId = null,
		canRollback = true,
		message = '',
		class: className,
		copy,
		onView,
		onUnpublish,
		onRollback
	}: Props = $props();

	const labels = $derived({ ...DEFAULT_COPY, ...copy });
</script>

<section class={cn('mdf-deploy-history', className)} aria-label={labels.title} data-slot="deployment-history">
	<header class="mdf-deploy-history__head">
		<h3 class="mdf-deploy-history__title">{labels.title}</h3>
	</header>

	{#if loading}
		<p class="mdf-deploy-history__empty">{labels.loading}</p>
	{:else if items.length === 0}
		<p class="mdf-deploy-history__empty">{labels.empty}</p>
	{:else}
		<ul class="mdf-deploy-history__list">
			{#each items as item (item.id)}
				<li class="mdf-deploy-history__item">
					<span class="mdf-deploy-history__icon" aria-hidden="true">
						<CircleCheckIcon class="size-5" />
					</span>
					<div class="mdf-deploy-history__body">
						<div class="mdf-deploy-history__name">
							<span>{item.version}</span>
							{#if item.current}
								<span class="mdf-deploy-history__badge">{labels.current}</span>
							{/if}
						</div>
						<p class="mdf-deploy-history__time">{item.time}</p>
					</div>
					<DropdownMenu>
						<DropdownMenuTrigger>
							{#snippet child({ props })}
								<Button
									{...props}
									variant="ghost"
									size="icon-sm"
									class="mdf-deploy-history__more"
									aria-label={`${labels.actions}: ${item.version}`}
									disabled={busy}
								>
									<EllipsisIcon class="size-4" aria-hidden="true" />
								</Button>
							{/snippet}
						</DropdownMenuTrigger>
						<DropdownMenuContent align="end" class="z-[300] min-w-36">
							{#if item.current}
								<DropdownMenuItem onclick={() => onView?.(item)}>{labels.view}</DropdownMenuItem>
								<DropdownMenuItem
									class="text-destructive"
									disabled={busy}
									onclick={() => onUnpublish?.(item)}
								>
									{labels.unpublish}
								</DropdownMenuItem>
							{:else}
								<DropdownMenuItem
									disabled={busy || !canRollback}
									onclick={() => onRollback?.(item)}
								>
									{rollingBackId === item.id ? labels.rollingBack : labels.rollback}
								</DropdownMenuItem>
							{/if}
						</DropdownMenuContent>
					</DropdownMenu>
				</li>
			{/each}
		</ul>
	{/if}

	{#if message}
		<p class="mdf-deploy-history__message">{message}</p>
	{/if}
</section>

<style>
	.mdf-deploy-history {
		overflow: hidden;
		border: 1px solid var(--mdf-border);
		border-radius: 0.85rem;
		background: var(--mdf-background);
	}

	.mdf-deploy-history__head {
		display: flex;
		align-items: center;
		padding: 0.9rem 1rem 0.65rem;
		border-bottom: 1px solid var(--mdf-border);
	}

	.mdf-deploy-history__title {
		margin: 0;
		font-size: 1.05rem;
		font-weight: 650;
		color: var(--mdf-foreground);
	}

	.mdf-deploy-history__list {
		margin: 0;
		padding: 0;
		list-style: none;
	}

	.mdf-deploy-history__item {
		display: flex;
		align-items: center;
		gap: 0.75rem;
		padding: 0.75rem 0.85rem 0.75rem 1rem;
		border-bottom: 1px solid var(--mdf-border);
	}

	.mdf-deploy-history__item:last-child {
		border-bottom: 0;
	}

	.mdf-deploy-history__icon {
		display: inline-flex;
		flex-shrink: 0;
		color: #22a35a;
	}

	.mdf-deploy-history__body {
		min-width: 0;
		flex: 1;
	}

	.mdf-deploy-history__name {
		display: flex;
		align-items: center;
		gap: 0.45rem;
		font-size: 0.9375rem;
		font-weight: 600;
		color: var(--mdf-foreground);
	}

	.mdf-deploy-history__badge {
		padding: 0.05rem 0.5rem;
		border-radius: 999px;
		background: color-mix(in oklch, #6366f1 14%, var(--mdf-background));
		color: #5b4ee6;
		font-size: 0.75rem;
		font-weight: 600;
	}

	.mdf-deploy-history__time,
	.mdf-deploy-history__empty,
	.mdf-deploy-history__message {
		margin: 0.15rem 0 0;
		font-size: 0.8125rem;
		color: var(--mdf-muted-foreground);
	}

	.mdf-deploy-history__empty,
	.mdf-deploy-history__message {
		padding: 0.9rem 1rem;
	}

	.mdf-deploy-history :global(button.mdf-deploy-history__more) {
		color: var(--mdf-muted-foreground);
		background-color: transparent;
		background-image: none;
		border-color: transparent;
		box-shadow: none;
	}

	.mdf-deploy-history :global(button.mdf-deploy-history__more:hover),
	.mdf-deploy-history :global(button.mdf-deploy-history__more[aria-expanded='true']),
	.mdf-deploy-history :global(button.mdf-deploy-history__more[data-state='open']) {
		background-color: var(--mdf-muted);
		color: var(--mdf-foreground);
	}
</style>
