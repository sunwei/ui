<script lang="ts">
	import GlobeIcon from '@lucide/svelte/icons/globe';
	import PlusIcon from '@lucide/svelte/icons/plus';
	import SearchIcon from '@lucide/svelte/icons/search';
	import { Button } from '@mdfriday/ui/button';
	import { Input } from '@mdfriday/ui/input';
	import { DomainTable } from '@mdfriday/ui/domain-table';
	import {
		DEFAULT_NAMESERVERS,
		type DomainItem
	} from '@mdfriday/ui/domains-shared';

	type FilterKey = 'all' | 'bought' | 'dnsOnly';

	interface Props {
		domains: DomainItem[];
		loading?: boolean;
		nameserversNote?: string[];
		onAddDns?: () => void;
		onBuy?: () => void;
		onSelect?: (domain: DomainItem) => void;
	}

	let {
		domains,
		loading = false,
		nameserversNote = [...DEFAULT_NAMESERVERS],
		onAddDns,
		onBuy,
		onSelect
	}: Props = $props();

	let filter = $state<FilterKey>('all');
	let query = $state('');

	const boughtCount = $derived(domains.filter((d) => d.type === 'Bought with Netlify').length);
	const dnsOnlyCount = $derived(domains.filter((d) => d.type === 'DNS only').length);

	const filtered = $derived(
		domains.filter((d) => {
			if (filter === 'bought' && d.type !== 'Bought with Netlify') return false;
			if (filter === 'dnsOnly' && d.type !== 'DNS only') return false;
			if (query.trim() && !d.name.toLowerCase().includes(query.trim().toLowerCase())) return false;
			return true;
		})
	);

	const rows = $derived(
		filtered.map((d) => ({
			id: d.id,
			name: d.name,
			type: d.type,
			status: d.status,
			href: `#/domains/${d.id}`
		}))
	);
</script>

<section class="domains-page" aria-label="DNS">
	<header class="domains-page__header">
		<div class="domains-page__intro">
			<h1 class="domains-page__title">Domains</h1>
			<p class="domains-page__desc">
				Domains your team bought through MDFriday or hosts on <strong>MDFriday DNS</strong>.
			</p>
		</div>
		<div class="domains-page__actions">
			<Button variant="outline" size="lg" class="rounded-full px-4 font-semibold" onclick={onAddDns}>
				<GlobeIcon data-icon="inline-start" class="size-3.5" aria-hidden="true" />
				Move DNS to MDFriday
			</Button>
			<Button size="lg" class="rounded-full px-4 font-semibold" onclick={onBuy}>
				<PlusIcon data-icon="inline-start" class="size-3.5" aria-hidden="true" />
				Buy a domain
			</Button>
		</div>
	</header>

	<section class="domains-page__list" aria-label="Domain list">
		<p class="domains-page__total">Total domains: {loading ? '…' : domains.length}</p>

		<div class="domains-page__toolbar">
			<div class="domains-page__filters" role="group" aria-label="Filter domains">
				<Button
					variant={filter === 'all' ? 'secondary' : 'ghost'}
					size="sm"
					class="rounded-full"
					aria-pressed={filter === 'all'}
					onclick={() => (filter = 'all')}
				>
					All
				</Button>
				<Button
					variant={filter === 'bought' ? 'secondary' : 'ghost'}
					size="sm"
					class="rounded-full"
					aria-pressed={filter === 'bought'}
					onclick={() => (filter = 'bought')}
				>
					Bought with MDFriday {boughtCount}
				</Button>
				<Button
					variant={filter === 'dnsOnly' ? 'secondary' : 'ghost'}
					size="sm"
					class="rounded-full"
					aria-pressed={filter === 'dnsOnly'}
					onclick={() => (filter = 'dnsOnly')}
				>
					DNS only {dnsOnlyCount}
				</Button>
			</div>

			<label class="domains-page__search">
				<SearchIcon class="size-4 opacity-60" aria-hidden="true" />
				<Input
					class="border-0 bg-transparent shadow-none focus-visible:ring-0 h-8"
					aria-label="Search domains"
					placeholder="Search domains"
					bind:value={query}
				/>
			</label>
		</div>

		<DomainTable
			domains={rows}
			{loading}
			onSelect={(row) => {
				const hit = domains.find((d) => d.id === row.id);
				if (hit) onSelect?.(hit);
			}}
		/>

		<div class="domains-page__footnotes">
			{#if domains.length > 0}
				<p>
					MDFriday DNS nameservers: {nameserversNote.join(' · ')}
				</p>
			{/if}
			<p>Domains on third-party DNS do not appear here.</p>
		</div>
	</section>
</section>

<style>
	.domains-page__header {
		display: flex;
		flex-wrap: wrap;
		align-items: flex-start;
		justify-content: space-between;
		gap: 1rem 1.5rem;
		margin-bottom: 1.75rem;
	}

	.domains-page__title {
		margin: 0 0 0.4rem;
		font-size: 1.75rem;
		font-weight: 600;
		letter-spacing: -0.03em;
	}

	.domains-page__desc {
		margin: 0;
		max-width: 36rem;
		font-size: 0.9375rem;
		color: var(--muted-foreground, #64748b);
	}

	.domains-page__actions {
		display: flex;
		flex-wrap: wrap;
		gap: 0.5rem;
	}

	.domains-page__total {
		margin: 0 0 0.75rem;
		font-size: 0.875rem;
		color: var(--muted-foreground, #64748b);
	}

	.domains-page__toolbar {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		justify-content: space-between;
		gap: 0.75rem;
		margin-bottom: 0.75rem;
	}

	.domains-page__filters {
		display: flex;
		flex-wrap: wrap;
		gap: 0.25rem;
	}

	.domains-page__search {
		display: inline-flex;
		align-items: center;
		gap: 0.4rem;
		min-width: 12rem;
		max-width: 18rem;
		flex: 1 1 12rem;
		padding: 0.15rem 0.75rem;
		border: 1px solid color-mix(in oklch, var(--foreground, #0f172a) 13%, transparent);
		border-radius: 9999px;
		background: var(--background, #fff);
	}

	.domains-page__footnotes {
		display: flex;
		flex-direction: column;
		gap: 0.25rem;
		margin-top: 0.75rem;
		font-size: 0.75rem;
		color: var(--muted-foreground, #64748b);
	}

	.domains-page__footnotes p {
		margin: 0;
	}
</style>
