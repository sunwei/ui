<script lang="ts">
	import { MetricTile } from '../metric-tile/index.js';
	import { SettingsSection } from '../settings-section/index.js';
	import { AudiencePeopleTable } from '../audience-people-table/index.js';
	import type { AudienceMetric, AudiencePersonRow } from '../audience-shared/index.js';
	import { cn } from '../../lib/utils.js';

	interface Props {
		metrics?: AudienceMetric[];
		people?: AudiencePersonRow[];
		loading?: boolean;
		class?: string;
		onSelectPerson?: (person: AudiencePersonRow) => void;
	}

	let {
		metrics = [],
		people = [],
		loading = false,
		class: className,
		onSelectPerson
	}: Props = $props();
</script>

<section class={cn('mdf-audience', className)} aria-labelledby="audience-heading" data-slot="audience-home">
	<header class="mdf-audience__header">
		<h1 id="audience-heading" class="mdf-audience__title">Audience</h1>
		<p class="mdf-audience__desc">
			People who subscribe, buy, or hold access keys — search contacts and open a record for
			orders and resources.
		</p>
	</header>

	<div class="mdf-audience__kpis">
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
		title="People"
		description="Search by email or name, then open a row for orders and access."
	>
		<AudiencePeopleTable {people} {loading} onSelect={onSelectPerson} />
	</SettingsSection>
</section>

<style>
	.mdf-audience {
		display: flex;
		flex-direction: column;
		gap: 1.5rem;
		max-width: 72rem;
	}

	.mdf-audience__header {
		margin-bottom: 0.25rem;
	}

	.mdf-audience__title {
		margin: 0 0 0.4rem;
		font-size: 1.75rem;
		font-weight: 600;
		letter-spacing: -0.03em;
		color: var(--foreground, #0f172a);
	}

	.mdf-audience__desc {
		margin: 0;
		max-width: 40rem;
		font-size: 0.9375rem;
		color: var(--muted-foreground, #64748b);
	}

	.mdf-audience__kpis {
		display: grid;
		grid-template-columns: repeat(auto-fit, minmax(10rem, 1fr));
		gap: 0.65rem;
	}
</style>
