<script lang="ts">
	import { ManagePanel } from '@mdfriday/ui/manage-panel';
	import { SettingsSection } from '@mdfriday/ui/settings-section';
	import { SegmentedControl } from '@mdfriday/ui/segmented-control';
	import { MetricTile } from '@mdfriday/ui/metric-tile';
	import { InsightCard } from '@mdfriday/ui/insight-card';
	import { RankedBarList } from '@mdfriday/ui/ranked-bar-list';
	import { ChartFrame } from '@mdfriday/ui/chart-frame';
	import { Button } from '@mdfriday/ui/button';
	import {
		ANALYTICS_FIXTURE,
		type AnalyticsAudience,
		type AnalyticsFixture,
		type AnalyticsRange
	} from '../fixtures/analytics.js';

	interface Props {
		host?: string;
		data?: AnalyticsFixture;
		onClose?: () => void;
	}

	let {
		host = 'genuine-nasturtium-0513ac.netlify.app',
		data = ANALYTICS_FIXTURE,
		onClose
	}: Props = $props();

	let audience = $state<AnalyticsAudience>('browsers');
	let range = $state<AnalyticsRange>('24h');
</script>

<ManagePanel
	title="Analytics"
	description="How many people visit, where they come from, and how the app is running."
	breadcrumbs={[{ label: 'Analytics' }]}
	searchPlaceholder="Find in analytics"
	{onClose}
>
	{#snippet toolbar()}
		<div class="mdf-analytics__toolbar">
			<p class="mdf-analytics__live">
				<span class="mdf-analytics__live-dot" aria-hidden="true"></span>
				Live app · {host}
			</p>
			<div class="mdf-analytics__filters">
				<span class="mdf-analytics__filter-label">Whose requests</span>
				<SegmentedControl
					ariaLabel="Whose requests to count"
					bind:value={audience}
					options={[
						{ value: 'browsers', label: 'Browsers only' },
						{ value: 'everyone', label: 'Everyone' }
					]}
				/>
				<span class="mdf-analytics__filter-label">Time range</span>
				<SegmentedControl
					ariaLabel="Time range"
					bind:value={range}
					options={[
						{ value: '24h', label: '24 hours' },
						{ value: '7d', label: '7 days' },
						{ value: '30d', label: '30 days' }
					]}
				/>
			</div>
		</div>
	{/snippet}

	<div class="mdf-analytics__kpis">
		<MetricTile
			label="Visitors"
			value={data.visitors}
			hint={data.visitorsHint}
			tone={data.visitorsTone}
		/>
		<MetricTile
			label="Pageviews"
			value={data.pageviews}
			hint={data.pageviewsHint}
			tone={data.pageviewsTone}
		/>
		<MetricTile
			label="Requests that worked"
			value={data.successRate}
			hint={data.successHint}
			tone="neutral"
		/>
	</div>

	<SettingsSection
		title="Your audience"
		description="Who visits, where they come from, and what they look at"
	>
		<div class="mdf-analytics__grid">
			<InsightCard title="Visitors over time" class="mdf-analytics__span-2">
				<ChartFrame
					label="Visitors over time"
					unitLabel="visitors"
					points={data.visitorSeries}
					height={150}
				/>
			</InsightCard>

			<InsightCard title="Where visitors come from">
				<RankedBarList
					ariaLabel="Traffic sources"
					items={data.sources.map((s) => ({ ...s }))}
				/>
			</InsightCard>

			<InsightCard title="Where they are">
				<RankedBarList ariaLabel="Visitor locations" items={data.geo.map((s) => ({ ...s }))} />
			</InsightCard>

			<InsightCard title="Pages people visit">
				<RankedBarList ariaLabel="Pages" items={data.pages.map((s) => ({ ...s }))} />
			</InsightCard>
		</div>
	</SettingsSection>

	<SettingsSection
		title="How it's running"
		description="Whether requests work, how fast they are, and what the app serves"
	>
		<div class="mdf-analytics__grid">
			<InsightCard title="How requests turned out">
				<RankedBarList
					ariaLabel="Request outcomes"
					items={data.statuses.map((s) => ({ ...s }))}
				/>
			</InsightCard>

			<InsightCard title="Speed">
				<p class="mdf-analytics__subtle">Server response time</p>
				<div class="mdf-analytics__speed">
					{#each data.speed as cell (cell.label)}
						<div class="mdf-analytics__speed-cell">
							<span>{cell.label}</span>
							<strong>{cell.value}</strong>
						</div>
					{/each}
				</div>
				<div class="mdf-analytics__rum">
					<p>Turn on real user monitoring to see how fast pages load in visitors' browsers.</p>
					<Button variant="outline" size="sm" class="rounded-full h-8 px-3.5 font-semibold">
						Turn on
					</Button>
				</div>
			</InsightCard>

			<InsightCard title="Slowest pages">
				<div class="mdf-analytics__table-wrap">
					<table class="mdf-analytics__table">
						<caption class="sr-only">Slowest pages</caption>
						<thead>
							<tr>
								<th scope="col">Page</th>
								<th scope="col">Visits</th>
								<th scope="col">Typical time</th>
								<th scope="col">Errors</th>
							</tr>
						</thead>
						<tbody>
							{#each data.slowestPages as row (row.page)}
								<tr>
									<td class="mdf-analytics__page">{row.page}</td>
									<td>{row.visits}</td>
									<td>{row.typical}</td>
									<td>{row.errors}</td>
								</tr>
							{/each}
						</tbody>
					</table>
				</div>
			</InsightCard>

			<InsightCard title="What's being served">
				<p class="mdf-analytics__subtle">{data.servedSummary}</p>
				<RankedBarList ariaLabel="Bytes served" items={data.served.map((s) => ({ ...s }))} />
			</InsightCard>

			<InsightCard title="Broken links">
				{#snippet footer()}
					<button type="button" class="mdf-analytics__footer-link">
						Not found requests →
					</button>
				{/snippet}
				<p class="mdf-analytics__subtle">{data.brokenEmpty}</p>
			</InsightCard>
		</div>
	</SettingsSection>

	<p class="mdf-analytics__footnote">
		Visitors and pageviews come from Web analytics. Request numbers count
		{audience === 'browsers' ? 'browsers only' : 'everyone'}. Range: {range}.
	</p>
</ManagePanel>

<style>
	.mdf-analytics__toolbar {
		display: flex;
		flex-direction: column;
		gap: 0.75rem;
	}

	.mdf-analytics__live {
		display: inline-flex;
		align-items: center;
		gap: 0.4rem;
		margin: 0;
		font-size: 0.8125rem;
		color: var(--muted-foreground, #64748b);
	}

	.mdf-analytics__live-dot {
		width: 0.45rem;
		height: 0.45rem;
		border-radius: 9999px;
		background: #16a34a;
		box-shadow: 0 0 0 3px color-mix(in oklch, #16a34a 20%, transparent);
	}

	.mdf-analytics__filters {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		gap: 0.5rem 0.75rem;
	}

	.mdf-analytics__filter-label {
		font-size: 0.75rem;
		color: var(--muted-foreground, #64748b);
	}

	.mdf-analytics__kpis {
		display: grid;
		grid-template-columns: repeat(auto-fit, minmax(10rem, 1fr));
		gap: 0.65rem;
		margin-bottom: 1.25rem;
	}

	.mdf-analytics__grid {
		display: grid;
		grid-template-columns: repeat(auto-fit, minmax(16rem, 1fr));
		gap: 0.75rem;
	}

	.mdf-analytics__grid :global(.mdf-analytics__span-2) {
		grid-column: 1 / -1;
	}

	.mdf-analytics__subtle {
		margin: 0 0 0.65rem;
		font-size: 0.875rem;
		color: var(--muted-foreground, #64748b);
	}

	.mdf-analytics__speed {
		display: grid;
		grid-template-columns: repeat(3, minmax(0, 1fr));
		gap: 0.5rem;
		margin-bottom: 0.75rem;
	}

	.mdf-analytics__speed-cell {
		display: flex;
		flex-direction: column;
		gap: 0.15rem;
		padding: 0.5rem 0.65rem;
		border-radius: 0.625rem;
		background: color-mix(in oklch, var(--foreground, #0f172a) 4%, transparent);
		font-size: 0.8125rem;
		color: var(--muted-foreground, #64748b);
	}

	.mdf-analytics__speed-cell strong {
		font-size: 1.05rem;
		font-weight: 600;
		color: var(--foreground, #0f172a);
	}

	.mdf-analytics__rum {
		display: flex;
		flex-direction: column;
		align-items: flex-start;
		gap: 0.5rem;
		padding: 0.65rem 0.75rem;
		border: 1px dashed color-mix(in oklch, var(--foreground, #0f172a) 20%, transparent);
		border-radius: 0.625rem;
	}

	.mdf-analytics__rum p {
		margin: 0;
		font-size: 0.875rem;
		color: var(--muted-foreground, #64748b);
	}

	.mdf-analytics__table-wrap {
		overflow-x: auto;
	}

	.mdf-analytics__table {
		width: 100%;
		border-collapse: collapse;
		font-size: 0.8125rem;
	}

	.mdf-analytics__table th,
	.mdf-analytics__table td {
		padding: 0.55rem 0.75rem 0.55rem 0;
		text-align: left;
		border-bottom: 1px solid var(--border, #e2e8f0);
		vertical-align: top;
	}

	.mdf-analytics__table th:not(:first-child),
	.mdf-analytics__table td:not(:first-child) {
		text-align: right;
		white-space: nowrap;
	}

	.mdf-analytics__table th {
		font-weight: 500;
		color: var(--muted-foreground, #64748b);
	}

	.mdf-analytics__page {
		max-width: 14rem;
		overflow: hidden;
		text-overflow: ellipsis;
		white-space: nowrap;
	}

	.mdf-analytics__footer-link {
		border: 0;
		background: transparent;
		padding: 0;
		font: inherit;
		font-size: 0.8125rem;
		font-weight: 600;
		color: inherit;
		cursor: pointer;
		text-decoration: underline;
		text-underline-offset: 2px;
	}

	.mdf-analytics__footnote {
		margin: 1.25rem 0 0;
		font-size: 0.75rem;
		color: var(--muted-foreground, #64748b);
	}
</style>
