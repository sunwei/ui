<script lang="ts">
	import CheckIcon from '@lucide/svelte/icons/check';
	import { ManagePanel } from '@mdfriday/ui/manage-panel';
	import { SegmentedControl } from '@mdfriday/ui/segmented-control';
	import { ActivityEventCard } from '@mdfriday/ui/activity-event-card';
	import { ActivityWeekGroup } from '@mdfriday/ui/activity-week-group';
	import { ActivityLiveCard } from '@mdfriday/ui/activity-live-card';
	import { Badge } from '@mdfriday/ui/badge';
	import { Button } from '@mdfriday/ui/button';
	import {
		ACTIVITY_FIXTURE,
		type ActivityFilter,
		type ActivityFixture,
		type ActivityTab
	} from '../fixtures/activity.js';
	import ActivityDeploySheet from './activity/ActivityDeploySheet.svelte';

	interface Props {
		host?: string;
		data?: ActivityFixture;
		onClose?: () => void;
	}

	let {
		host = 'genuine-nasturtium-0513ac.netlify.app',
		data = ACTIVITY_FIXTURE,
		onClose
	}: Props = $props();

	let tab = $state<ActivityTab>('timeline');
	let filter = $state<ActivityFilter>('all');
	let query = $state('');
	let detailOpen = $state(false);
	let detailId = $state<string | null>(null);

	const filters: { id: ActivityFilter; label: string }[] = [
		{ id: 'all', label: 'All' },
		{ id: 'needs-you', label: 'Needs you' },
		{ id: 'went-live', label: 'Went live' },
		{ id: 'in-progress', label: 'In progress' }
	];

	const detail = $derived(
		detailId ? (data.deploys.find((d) => d.id === detailId) ?? data.liveDeploy) : null
	);

	function openDetail(id: string) {
		detailId = id;
		detailOpen = true;
	}
</script>

<ManagePanel
	title="Activity"
	description={`Everything that has happened on ${host}.`}
	breadcrumbs={[{ label: 'Activity' }]}
	searchPlaceholder="Search by deploy ID, commit, or branch"
	bind:searchQuery={query}
	{onClose}
>
	{#snippet toolbar()}
		<div class="mdf-act__toolbar">
			<p class="mdf-act__live-line">
				<Badge
					variant="secondary"
					class="border-0 bg-emerald-50 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-200"
				>
					Live
				</Badge>
				<button type="button" class="mdf-act__linkish" onclick={() => openDetail(data.liveDeploy.id)}>
					{data.liveBanner.title}
				</button>
				<span class="mdf-act__muted">
					{data.liveBanner.publishedLabel} ·
					<a href={`https://${host}/`} target="_blank" rel="noreferrer">Open live site</a>
				</span>
			</p>

			<div class="mdf-act__tabs-row">
				<SegmentedControl
					ariaLabel="Activity view"
					bind:value={tab}
					options={[
						{ value: 'timeline', label: 'Timeline' },
						{ value: 'deploys', label: 'Deploys' }
					]}
				/>
				{#if tab === 'timeline'}
					<span class="mdf-act__group-by">Group by: Time</span>
				{/if}
			</div>

			{#if tab === 'timeline'}
				<div class="mdf-act__filters" role="group" aria-label="Filter activity">
					{#each filters as f (f.id)}
						<Button
							type="button"
							variant={filter === f.id ? 'secondary' : 'outline'}
							size="sm"
							class="rounded-full h-8 px-3 font-medium"
							aria-pressed={filter === f.id}
							onclick={() => (filter = f.id)}
						>
							{f.label}
						</Button>
					{/each}
				</div>
			{/if}
		</div>
	{/snippet}

	{#if tab === 'timeline'}
		<div class="mdf-act__timeline">
			{#each data.weeks as week (week.id)}
				<ActivityWeekGroup title={week.title} summary={week.summary}>
					{#each week.events as event (event.id)}
						{@const selected = detailOpen && detailId === data.liveDeploy.id}
						<div class="mdf-act__event" class:mdf-act__event--selected={selected}>
							<ActivityEventCard
								title={event.title}
								when={event.when}
								source={event.source}
								statusLabel={event.statusLabel}
								tone={event.tone}
								onAction={() => openDetail(data.liveDeploy.id)}
								onTitleClick={() => openDetail(data.liveDeploy.id)}
							>
								{#snippet icon()}
									<CheckIcon class="size-4" aria-hidden="true" />
								{/snippet}
							</ActivityEventCard>
						</div>
					{/each}
				</ActivityWeekGroup>
			{/each}
		</div>
		<p class="mdf-act__footnote">
			Need every event, including settings and members?
			<button type="button" class="mdf-act__linkish">Open the audit log</button>
		</p>
	{:else}
		<div class="mdf-act__deploys">
			<p class="mdf-act__muted mdf-act__intro">
				Every deploy of {host}. Open one for its details, build log, ID and permalink.
			</p>

			<ActivityLiveCard
				deployTitle={data.liveDeploy.title}
				meta={`${data.liveDeploy.publishedLabel} · ${data.liveDeploy.source}`}
			>
				{#snippet links()}
					<button type="button" class="mdf-act__text-link">Functions</button>
					<button type="button" class="mdf-act__text-link">Edge Functions</button>
					<a class="mdf-act__text-link" href={data.liveDeploy.permalink} target="_blank" rel="noreferrer">
						Permalink
					</a>
					<a class="mdf-act__text-link" href={`https://${host}/`} target="_blank" rel="noreferrer">
						Open live site
					</a>
				{/snippet}
				{#snippet actions()}
					<Button
						size="sm"
						class="rounded-full h-8 px-3.5 font-semibold"
						onclick={() => openDetail(data.liveDeploy.id)}
					>
						Ask about this deploy
					</Button>
					<Button variant="outline" size="sm" class="rounded-full h-8 px-3.5 font-semibold">
						Trigger deploy
					</Button>
				{/snippet}
				{#snippet summary()}
					<span>
						<strong>Deploy summary</strong>
						{data.liveDeploy.summary}
					</span>
				{/snippet}
			</ActivityLiveCard>

			<div class="mdf-act__table-wrap">
				<table class="mdf-act__table">
					<caption class="sr-only">Deploys</caption>
					<thead>
						<tr>
							<th scope="col">Deploy</th>
							<th scope="col">Where</th>
							<th scope="col">Status</th>
							<th scope="col"><span class="sr-only">Actions</span></th>
						</tr>
					</thead>
					<tbody>
						{#each data.deploys as deploy (deploy.id)}
							{@const selected = detailOpen && detailId === deploy.id}
							<tr
								class="mdf-act__row"
								class:mdf-act__row--selected={selected}
								aria-selected={selected}
							>
								<td>
									<button type="button" class="mdf-act__linkish" onclick={() => openDetail(deploy.id)}>
										{deploy.title}
									</button>
									<p class="mdf-act__row-meta">
										{deploy.where} · Published by {deploy.source} · {deploy.publishedLabel}
									</p>
								</td>
								<td>{deploy.where}</td>
								<td>
									<Badge
										variant="secondary"
										class="border-0 bg-emerald-50 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-200"
									>
										{deploy.status}
									</Badge>
								</td>
								<td>
									<Button
										variant="ghost"
										size="sm"
										class="rounded-full h-8 px-2.5 font-semibold"
										onclick={() => openDetail(deploy.id)}
									>
										View
									</Button>
								</td>
							</tr>
						{/each}
					</tbody>
				</table>
				<p class="mdf-act__count">Showing {data.deploys.length} of {data.deploys.length} deploys</p>
			</div>
		</div>
	{/if}
</ManagePanel>

<!-- List stays mounted; sheet overlays so switching rows only updates detailId -->
<ActivityDeploySheet bind:open={detailOpen} deploy={detail} />

<style>
	.mdf-act__toolbar {
		display: flex;
		flex-direction: column;
		gap: 0.75rem;
	}

	.mdf-act__live-line {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		gap: 0.4rem 0.55rem;
		margin: 0;
		font-size: 0.875rem;
	}

	.mdf-act__muted {
		color: var(--muted-foreground, #64748b);
	}

	.mdf-act__muted a {
		color: inherit;
		font-weight: 600;
	}

	.mdf-act__tabs-row {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		gap: 0.65rem;
	}

	.mdf-act__group-by {
		font-size: 0.8125rem;
		font-weight: 600;
		padding: 0.35rem 0.75rem;
		border: 1px solid var(--border, #e2e8f0);
		border-radius: 9999px;
		background: var(--background, #fff);
	}

	.mdf-act__filters {
		display: flex;
		flex-wrap: wrap;
		gap: 0.4rem;
	}

	.mdf-act__timeline {
		display: flex;
		flex-direction: column;
		gap: 0.85rem;
	}

	.mdf-act__event--selected :global([data-slot='activity-event-card']) {
		outline: 2px solid color-mix(in oklch, var(--ring, #0d9488) 55%, transparent);
		outline-offset: 1px;
	}

	.mdf-act__footnote,
	.mdf-act__intro {
		margin: 1rem 0 0;
		font-size: 0.875rem;
		color: var(--muted-foreground, #64748b);
	}

	.mdf-act__linkish,
	.mdf-act__text-link {
		border: 0;
		background: transparent;
		padding: 0;
		font: inherit;
		font-weight: 600;
		color: var(--foreground, #0f172a);
		cursor: pointer;
		text-align: left;
	}

	.mdf-act__linkish:hover,
	.mdf-act__text-link:hover {
		text-decoration: underline;
	}

	.mdf-act__text-link {
		font-size: 0.875rem;
		text-decoration: none;
	}

	.mdf-act__deploys {
		display: flex;
		flex-direction: column;
		gap: 1rem;
	}

	.mdf-act__table-wrap {
		overflow-x: auto;
	}

	.mdf-act__table {
		width: 100%;
		border-collapse: collapse;
		font-size: 0.875rem;
	}

	.mdf-act__table th,
	.mdf-act__table td {
		padding: 0.7rem 0.75rem 0.7rem 0;
		border-bottom: 1px solid var(--border, #e2e8f0);
		text-align: left;
		vertical-align: top;
	}

	.mdf-act__table th {
		font-weight: 500;
		color: var(--muted-foreground, #64748b);
	}

	.mdf-act__row--selected {
		background: color-mix(in oklch, var(--muted, #f8fafc) 85%, transparent);
	}

	.mdf-act__row--selected td:first-child {
		box-shadow: inset 3px 0 0 color-mix(in oklch, var(--ring, #0d9488) 80%, transparent);
	}

	.mdf-act__row-meta {
		margin: 0.2rem 0 0;
		font-size: 0.8125rem;
		color: var(--muted-foreground, #64748b);
	}

	.mdf-act__count {
		margin: 0.65rem 0 0;
		font-size: 0.8125rem;
		color: var(--muted-foreground, #64748b);
	}
</style>
