<script lang="ts">
	import { MetricTile } from '../metric-tile/index.js';
	import { SettingsSection } from '../settings-section/index.js';
	import { AudiencePeopleTable } from '../audience-people-table/index.js';
	import type { AudienceMetric, AudiencePersonRow } from '../audience-shared/index.js';
	import { cn } from '../../lib/utils.js';

	export type AudienceHomeCopy = {
		title: string;
		description: string;
		people: string;
		peopleDescription: string;
		searchPlaceholder: string;
		searchLabel: string;
		loadingLabel: string;
		personLabel: string;
		tagsLabel: string;
		addedLabel: string;
		sourceLabel: string;
		emptyText: string;
		noResultsText: string;
	};

	const DEFAULT_COPY: AudienceHomeCopy = {
		title: 'Audience',
		description:
			'People who subscribe, buy, or hold access keys — search contacts and open a record for orders and resources.',
		people: 'People',
		peopleDescription: 'Search by email or name, then open a row for orders and access.',
		searchPlaceholder: 'Search by email or name…',
		searchLabel: 'Search people by email or name',
		loadingLabel: 'Loading people',
		personLabel: 'Person',
		tagsLabel: 'Tags',
		addedLabel: 'Added',
		sourceLabel: 'Source',
		emptyText: 'No people yet.',
		noResultsText: 'No results.'
	};

	interface Props {
		metrics?: AudienceMetric[];
		people?: AudiencePersonRow[];
		loading?: boolean;
		class?: string;
		copy?: Partial<AudienceHomeCopy>;
		showIntro?: boolean;
		onSelectPerson?: (person: AudiencePersonRow) => void;
	}

	let {
		metrics = [],
		people = [],
		loading = false,
		class: className,
		copy,
		showIntro = true,
		onSelectPerson
	}: Props = $props();

	const labels = $derived({ ...DEFAULT_COPY, ...copy });
</script>

<section class={cn('mdf-audience', className)} aria-labelledby="audience-heading" data-slot="audience-home">
	{#if showIntro}
		<header class="mdf-audience__header">
			<h1 id="audience-heading" class="mdf-audience__title">{labels.title}</h1>
			<p class="mdf-audience__desc">{labels.description}</p>
		</header>
	{/if}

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

	<SettingsSection title={labels.people} description={labels.peopleDescription}>
		<AudiencePeopleTable
			{people}
			{loading}
			searchPlaceholder={labels.searchPlaceholder}
			searchLabel={labels.searchLabel}
			loadingLabel={labels.loadingLabel}
			personLabel={labels.personLabel}
			tagsLabel={labels.tagsLabel}
			addedLabel={labels.addedLabel}
			sourceLabel={labels.sourceLabel}
			emptyText={labels.emptyText}
			noResultsText={labels.noResultsText}
			onSelect={onSelectPerson}
		/>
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
		color: var(--mdf-foreground);
	}

	.mdf-audience__desc {
		margin: 0;
		max-width: 40rem;
		font-size: 0.9375rem;
		color: var(--mdf-muted-foreground);
	}

	.mdf-audience__kpis {
		display: grid;
		grid-template-columns: repeat(auto-fit, minmax(10rem, 1fr));
		gap: 0.65rem;
	}
</style>
