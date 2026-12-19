<script lang="ts">
	import { Skeleton } from '../../primitives/skeleton/index.js';
	import { cn } from '../../lib/utils.js';

	export type DomainRow = {
		id: string;
		name: string;
		type: string;
		status?: string;
		href?: string;
	};

	interface Props {
		domains: DomainRow[];
		loading?: boolean;
		skeletonRows?: number;
		emptyText?: string;
		loadingLabel?: string;
		domainLabel?: string;
		typeLabel?: string;
		statusLabel?: string;
		class?: string;
		onSelect?: (domain: DomainRow) => void;
	}

	let {
		domains,
		loading = false,
		skeletonRows = 5,
		emptyText = 'No domains here yet.',
		loadingLabel = 'Loading domains',
		domainLabel = 'Domain',
		typeLabel = 'Type',
		statusLabel = 'Status',
		class: className,
		onSelect
	}: Props = $props();
</script>

<div class={cn('mdf-domain-table', className)} data-slot="domain-table">
	<div class="mdf-domain-table__frame">
		{#if loading}
			<!-- shadcn-svelte Skeleton composition (docs Avatar / list loading) -->
			<div
				class="flex w-full flex-col gap-4 p-4"
				aria-busy="true"
				aria-live="polite"
				aria-label={loadingLabel}
			>
				{#each { length: skeletonRows } as _, i (i)}
					<div class="flex items-center gap-4">
						<Skeleton class="size-12 shrink-0 rounded-full" />
						<div class="space-y-2">
							<Skeleton class="h-4 w-[250px] max-w-full" />
							<Skeleton class="h-4 w-[200px] max-w-full" />
						</div>
					</div>
				{/each}
			</div>
		{:else}
			<table class="mdf-domain-table__table">
				<thead>
					<tr>
						<th scope="col">{domainLabel}</th>
						<th scope="col" class="mdf-domain-table__col-hide">{typeLabel}</th>
						<th scope="col" class="mdf-domain-table__col-hide">{statusLabel}</th>
					</tr>
				</thead>
				<tbody>
					{#each domains as domain (domain.id)}
						<tr class="mdf-domain-table__row">
							<th scope="row">
								<a
									class="mdf-domain-table__link"
									href={domain.href ?? `#/domains/${domain.id}`}
									onclick={(e) => {
										if (onSelect) {
											e.preventDefault();
											onSelect(domain);
										}
									}}
								>
									{domain.name}
								</a>
							</th>
							<td class="mdf-domain-table__col-hide">{domain.type}</td>
							<td class="mdf-domain-table__col-hide">{domain.status ?? ''}</td>
						</tr>
					{/each}
				</tbody>
			</table>

			{#if domains.length === 0}
				<p class="mdf-domain-table__empty" role="status">{emptyText}</p>
			{/if}
		{/if}
	</div>
</div>

<style>
	.mdf-domain-table__frame {
		overflow: hidden;
		border: 1px solid var(--mdf-border);
		border-radius: 0.875rem;
		background: var(--mdf-surface);
	}

	.mdf-domain-table__table {
		width: 100%;
		border-collapse: collapse;
		font-size: 0.875rem;
	}

	.mdf-domain-table__table thead th {
		padding: 0.55rem 1rem;
		text-align: left;
		font-weight: 500;
		color: var(--mdf-foreground);
		border-bottom: 1px solid var(--mdf-border);
	}

	.mdf-domain-table__table tbody td,
	.mdf-domain-table__table tbody th {
		padding: 0.75rem 1rem;
		text-align: left;
		font-weight: 500;
		border-top: 1px solid var(--mdf-border);
		vertical-align: middle;
	}

	.mdf-domain-table__row {
		position: relative;
		transition: background-color 0.15s ease;
	}

	.mdf-domain-table__row:hover {
		background: var(--mdf-muted);
	}

	.mdf-domain-table__link {
		color: inherit;
		text-decoration: none;
		overflow-wrap: anywhere;
	}

	.mdf-domain-table__link::after {
		content: '';
		position: absolute;
		inset: 0;
	}

	.mdf-domain-table__link:hover {
		text-decoration: underline;
	}

	.mdf-domain-table__empty {
		margin: 0;
		padding: 0.75rem 1rem;
		text-align: center;
		color: var(--mdf-muted-foreground);
		border-top: 1px solid var(--mdf-border);
	}

	@media (max-width: 639px) {
		.mdf-domain-table__col-hide {
			display: none;
		}
	}
</style>
