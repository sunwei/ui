<script lang="ts">
	import { Badge } from '../../primitives/badge/index.js';
	import { Avatar, AvatarFallback } from '../../primitives/avatar/index.js';
	import { Input } from '../../primitives/input/index.js';
	import { Skeleton } from '../../primitives/skeleton/index.js';
	import { cn } from '../../lib/utils.js';
	import {
		audiencePersonInitials,
		audiencePersonPrimaryLabel,
		audiencePersonSecondaryLabel,
		audienceTagLabel,
		type AudiencePersonRow,
		type AudiencePersonTag
	} from '../audience-shared/index.js';

	interface Props {
		people: AudiencePersonRow[];
		loading?: boolean;
		skeletonRows?: number;
		emptyText?: string;
		/** shadcn data-table style filter placeholder */
		searchPlaceholder?: string;
		searchLabel?: string;
		loadingLabel?: string;
		personLabel?: string;
		tagsLabel?: string;
		addedLabel?: string;
		sourceLabel?: string;
		noResultsText?: string;
		tagCopy?: Partial<Record<AudiencePersonTag, string>>;
		class?: string;
		onSelect?: (person: AudiencePersonRow) => void;
	}

	let {
		people,
		loading = false,
		skeletonRows = 6,
		emptyText = 'No people yet.',
		searchPlaceholder = 'Search by email or name…',
		searchLabel = 'Search people by email or name',
		loadingLabel = 'Loading people',
		personLabel = 'Person',
		tagsLabel = 'Tags',
		addedLabel = 'Added',
		sourceLabel = 'Source',
		noResultsText = 'No results.',
		tagCopy,
		class: className,
		onSelect
	}: Props = $props();

	/** Client filter — same role as TanStack column / global filter in shadcn data-table. */
	let query = $state('');

	const filtered = $derived.by(() => {
		const q = query.trim().toLowerCase();
		if (!q) return people;
		return people.filter((person) => {
			if (person.email.toLowerCase().includes(q)) return true;
			return (person.name ?? '').toLowerCase().includes(q);
		});
	});

	const noResults = $derived(!loading && people.length > 0 && filtered.length === 0);
</script>

<div class={cn('mdf-people-table', className)} data-slot="audience-people-table">
	<div class="mdf-people-table__toolbar">
		<Input
			class="mdf-people-table__search h-9 max-w-sm"
			type="search"
			placeholder={searchPlaceholder}
			value={query}
			aria-label={searchLabel}
			disabled={loading}
			oninput={(e) => {
				query = e.currentTarget.value;
			}}
		/>
	</div>

	<div class="mdf-people-table__frame">
		{#if loading}
			<div
				class="flex w-full flex-col gap-4 p-4"
				aria-busy="true"
				aria-live="polite"
				aria-label={loadingLabel}
			>
				{#each { length: skeletonRows } as _, i (i)}
					<div class="flex items-center gap-4">
						<Skeleton class="size-10 shrink-0 rounded-full" />
						<div class="space-y-2 flex-1">
							<Skeleton class="h-4 w-[220px] max-w-full" />
							<Skeleton class="h-3 w-[160px] max-w-full" />
						</div>
					</div>
				{/each}
			</div>
		{:else}
			<table class="mdf-people-table__table">
				<thead>
					<tr>
						<th scope="col">{personLabel}</th>
						<th scope="col" class="mdf-people-table__col-hide">{tagsLabel}</th>
						<th scope="col" class="mdf-people-table__col-hide">{addedLabel}</th>
						<th scope="col" class="mdf-people-table__col-hide">{sourceLabel}</th>
					</tr>
				</thead>
				<tbody>
					{#each filtered as person (person.id)}
						{@const secondary = audiencePersonSecondaryLabel(person)}
						<tr class="mdf-people-table__row">
							<th scope="row">
								<a
									class="mdf-people-table__link"
									href={`#/audience/${person.id}`}
									onclick={(e) => {
										if (onSelect) {
											e.preventDefault();
											onSelect(person);
										}
									}}
								>
									<span class="mdf-people-table__person">
										<Avatar size="sm" class="shrink-0">
											<AvatarFallback class="text-xs font-semibold">
												{audiencePersonInitials(person)}
											</AvatarFallback>
										</Avatar>
										<span class="mdf-people-table__copy">
											<span class="mdf-people-table__name">
												{audiencePersonPrimaryLabel(person)}
											</span>
											{#if secondary}
												<span class="mdf-people-table__email">{secondary}</span>
											{/if}
										</span>
									</span>
								</a>
							</th>
							<td class="mdf-people-table__col-hide">
								{#if person.tags.length === 0}
									<span class="mdf-people-table__muted">—</span>
								{:else}
									<span class="mdf-people-table__tags">
										{#each person.tags as tag (tag)}
											<Badge variant="secondary">{audienceTagLabel(tag, tagCopy)}</Badge>
										{/each}
									</span>
								{/if}
							</td>
							<td class="mdf-people-table__col-hide">{person.addedAtLabel}</td>
							<td class="mdf-people-table__col-hide">
								{person.sourceLabel ?? '—'}
							</td>
						</tr>
					{:else}
						<tr>
							<td colspan="4" class="mdf-people-table__empty-cell">
								{noResults ? noResultsText : emptyText}
							</td>
						</tr>
					{/each}
				</tbody>
			</table>
		{/if}
	</div>
</div>

<style>
	.mdf-people-table {
		display: flex;
		flex-direction: column;
		gap: 0;
	}

	/* shadcn data-table toolbar: filter input above bordered table */
	.mdf-people-table__toolbar {
		display: flex;
		align-items: center;
		padding: 0 0 1rem;
	}

	.mdf-people-table__frame {
		overflow: hidden;
		border: 1px solid var(--mdf-border);
		border-radius: 0.875rem;
		background: var(--mdf-surface);
	}

	.mdf-people-table__table {
		width: 100%;
		border-collapse: collapse;
		font-size: 0.875rem;
	}

	.mdf-people-table__table thead th {
		padding: 0.55rem 1rem;
		text-align: left;
		font-weight: 500;
		color: var(--mdf-foreground);
		border-bottom: 1px solid var(--mdf-border);
	}

	.mdf-people-table__table tbody td,
	.mdf-people-table__table tbody th {
		padding: 0.75rem 1rem;
		text-align: left;
		font-weight: 500;
		border-top: 1px solid var(--mdf-border);
		vertical-align: middle;
	}

	.mdf-people-table__table tbody tr:first-child td,
	.mdf-people-table__table tbody tr:first-child th {
		border-top: 0;
	}

	.mdf-people-table__row {
		position: relative;
		transition: background-color 0.15s ease;
	}

	.mdf-people-table__row:hover {
		background: var(--mdf-muted);
	}

	.mdf-people-table__link {
		color: inherit;
		text-decoration: none;
	}

	.mdf-people-table__link::after {
		content: '';
		position: absolute;
		inset: 0;
	}

	.mdf-people-table__person {
		display: inline-flex;
		align-items: center;
		gap: 0.7rem;
		min-width: 0;
	}

	.mdf-people-table__copy {
		display: flex;
		flex-direction: column;
		gap: 0.1rem;
		min-width: 0;
	}

	.mdf-people-table__name {
		font-weight: 600;
		overflow-wrap: anywhere;
	}

	.mdf-people-table__email,
	.mdf-people-table__muted {
		font-size: 0.8125rem;
		font-weight: 500;
		color: var(--mdf-muted-foreground);
	}

	.mdf-people-table__tags {
		display: inline-flex;
		flex-wrap: wrap;
		gap: 0.3rem;
	}

	.mdf-people-table__empty-cell {
		height: 6rem;
		text-align: center !important;
		font-weight: 500;
		color: var(--mdf-muted-foreground);
		border-top: 0 !important;
	}

	@media (max-width: 719px) {
		.mdf-people-table__col-hide {
			display: none;
		}
	}
</style>
