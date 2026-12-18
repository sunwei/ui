<script lang="ts">
	import { Button } from '../../primitives/button/index.js';
	import { MetricTile } from '../metric-tile/index.js';
	import { SettingsSection } from '../settings-section/index.js';
	import { Skeleton } from '../../primitives/skeleton/index.js';
	import {
		campaignStatusLabel,
		type CampaignMetric,
		type CampaignRow
	} from '../campaigns-shared/index.js';
	import { cn } from '../../lib/utils.js';
	import { Badge } from '../../primitives/badge/index.js';

	interface Props {
		metrics?: CampaignMetric[];
		campaigns?: CampaignRow[];
		loading?: boolean;
		class?: string;
		onNew?: () => void;
		onSelect?: (campaign: CampaignRow) => void;
	}

	let {
		metrics = [],
		campaigns = [],
		loading = false,
		class: className,
		onNew,
		onSelect
	}: Props = $props();
</script>

<section
	class={cn('mdf-campaigns', className)}
	aria-labelledby="campaigns-heading"
	data-slot="campaigns-home"
>
	<header class="mdf-campaigns__header">
		<div class="mdf-campaigns__intro">
			<h1 id="campaigns-heading" class="mdf-campaigns__title">Campaigns</h1>
			<p class="mdf-campaigns__desc">
				Compose newsletters from vault notes, send to subscribe-form audiences, and track
				delivery.
			</p>
		</div>
		<div class="mdf-campaigns__actions">
			<Button size="lg" class="rounded-full px-4 font-semibold" onclick={onNew}>
				+ New Campaign
			</Button>
		</div>
	</header>

	<div class="mdf-campaigns__kpis">
		{#each metrics as metric (metric.id)}
			<MetricTile
				label={metric.label}
				value={metric.value}
				hint={metric.hint}
				tone={metric.tone ?? 'neutral'}
			/>
		{/each}
	</div>

	<SettingsSection
		title="All Campaigns"
		description="Name, audience source, send time, and recipient count."
	>
		<div class="mdf-campaigns__table-wrap">
			{#if loading}
				<div class="flex flex-col gap-3 p-4" aria-busy="true" aria-label="Loading campaigns">
					{#each { length: 4 } as _, i (i)}
						<Skeleton class="h-10 w-full" />
					{/each}
				</div>
			{:else}
				<table class="mdf-campaigns__table">
					<thead>
						<tr>
							<th scope="col">Name</th>
							<th scope="col">Status</th>
							<th scope="col">Recipients source</th>
							<th scope="col">Sent</th>
							<th scope="col">Recipients</th>
						</tr>
					</thead>
					<tbody>
						{#each campaigns as campaign (campaign.id)}
							<tr class="mdf-campaigns__row" class:is-sending={campaign.status === 'sending'}>
								<th scope="row">
									<a
										class="mdf-campaigns__link"
										href={`#/campaigns/${campaign.id}`}
										onclick={(e) => {
											if (onSelect) {
												e.preventDefault();
												onSelect(campaign);
											}
										}}
									>
										{campaign.name}
									</a>
								</th>
								<td>
									<Badge
										variant={campaign.status === 'sending' ? 'default' : 'secondary'}
									>
										{campaign.statusLabel ?? campaignStatusLabel(campaign.status)}
									</Badge>
									{#if campaign.status === 'sending' && campaign.delivery}
										<span class="mdf-campaigns__live">
											{campaign.delivery.sent}/{campaign.delivery.total}
											· {campaign.delivery.failed} failed
										</span>
									{/if}
								</td>
								<td>{campaign.sourceLabel}</td>
								<td>{campaign.sentAtLabel}</td>
								<td>{campaign.recipientsCount.toLocaleString()}</td>
							</tr>
						{:else}
							<tr>
								<td colspan="5" class="mdf-campaigns__empty">
									No campaigns yet. Create one to send your first issue.
								</td>
							</tr>
						{/each}
					</tbody>
				</table>
			{/if}
		</div>
	</SettingsSection>
</section>

<style>
	.mdf-campaigns {
		display: flex;
		flex-direction: column;
		gap: 1.5rem;
		max-width: 72rem;
	}

	.mdf-campaigns__header {
		display: flex;
		flex-wrap: wrap;
		align-items: flex-start;
		justify-content: space-between;
		gap: 1rem 1.5rem;
	}

	.mdf-campaigns__title {
		margin: 0 0 0.4rem;
		font-size: 1.75rem;
		font-weight: 600;
		letter-spacing: -0.03em;
	}

	.mdf-campaigns__desc {
		margin: 0;
		max-width: 36rem;
		font-size: 0.9375rem;
		color: var(--muted-foreground, #64748b);
	}

	.mdf-campaigns__actions {
		display: flex;
		flex-wrap: wrap;
		gap: 0.5rem;
	}

	.mdf-campaigns__kpis {
		display: grid;
		grid-template-columns: repeat(auto-fit, minmax(10rem, 1fr));
		gap: 0.65rem;
	}

	.mdf-campaigns__table-wrap {
		overflow: hidden;
		border: 1px solid var(--border, #e2e8f0);
		border-radius: 0.875rem;
		background: var(--card, #fff);
	}

	.mdf-campaigns__table {
		width: 100%;
		border-collapse: collapse;
		font-size: 0.875rem;
	}

	.mdf-campaigns__table th,
	.mdf-campaigns__table td {
		padding: 0.75rem 1rem;
		text-align: left;
		border-bottom: 1px solid var(--border, #e2e8f0);
		vertical-align: middle;
	}

	.mdf-campaigns__table thead th {
		font-weight: 500;
		color: var(--foreground, #0f172a);
	}

	.mdf-campaigns__table tbody th {
		font-weight: 600;
	}

	.mdf-campaigns__table tr:last-child td,
	.mdf-campaigns__table tr:last-child th {
		border-bottom: 0;
	}

	.mdf-campaigns__row {
		position: relative;
	}

	.mdf-campaigns__row:hover {
		background: var(--muted, #f8fafc);
	}

	.mdf-campaigns__link {
		color: inherit;
		text-decoration: none;
	}

	.mdf-campaigns__link::after {
		content: '';
		position: absolute;
		inset: 0;
	}

	.mdf-campaigns__link:hover {
		text-decoration: underline;
	}

	.mdf-campaigns__empty {
		text-align: center;
		color: var(--muted-foreground, #64748b);
		height: 5rem;
	}

	.mdf-campaigns__row.is-sending {
		background: color-mix(in oklch, var(--primary, #2563eb) 4%, transparent);
	}

	.mdf-campaigns__live {
		display: block;
		margin-top: 0.25rem;
		font-size: 0.75rem;
		font-weight: 500;
		color: var(--muted-foreground, #64748b);
	}
</style>
