<script lang="ts">
	import PlusIcon from '@lucide/svelte/icons/plus';
	import { SettingsSection } from '../settings-section/index.js';
	import { Button } from '../../primitives/button/index.js';
	import type { StoreProductCard } from '../store-shared/index.js';

	export type ManageStoreProductItem = StoreProductCard & {
		grantAll?: boolean;
	};

	export type ManageStoreCopy = {
		title: string;
		manage: string;
		breadcrumb: string;
		closeLabel: string;
		searchPlaceholder: string;
		sectionTitle: string;
		sectionDescription: string;
		newProduct: string;
		loading: string;
		empty: string;
		colProduct: string;
		colPrice: string;
		colResources: string;
		colSales: string;
		allResources: string;
		resourcesOne: string;
		resourcesMany: string;
		subscription: string;
		digitalProduct: string;
	};

	const DEFAULT_COPY: ManageStoreCopy = {
		title: 'Store',
		manage: 'Manage',
		breadcrumb: 'Store',
		closeLabel: 'Back to the preview',
		searchPlaceholder: 'Find a setting',
		sectionTitle: 'Products',
		sectionDescription:
			'Create products for this site. Each product unlocks selected Access resources after payment.',
		newProduct: 'New product',
		loading: 'Loading products…',
		empty: 'No products yet. Create one to start selling.',
		colProduct: 'Product',
		colPrice: 'Price',
		colResources: 'Resources',
		colSales: 'Sales',
		allResources: 'All resources',
		resourcesOne: '1 resource',
		resourcesMany: '{{count}} resources',
		subscription: 'Subscription',
		digitalProduct: 'Digital product'
	};

	interface Props {
		products?: ManageStoreProductItem[];
		loading?: boolean;
		copy?: Partial<ManageStoreCopy>;
		onClose?: () => void;
		onBackToHub?: () => void;
		onNew?: () => void;
		onSelect?: (product: ManageStoreProductItem) => void;
	}

	let {
		products = [],
		loading = false,
		copy,
		onClose,
		onBackToHub,
		onNew,
		onSelect
	}: Props = $props();

	const labels = $derived({ ...DEFAULT_COPY, ...copy });

	function resourceLabel(product: ManageStoreProductItem): string {
		if (product.grantAll) return labels.allResources;
		return product.resourceCount === 1
			? labels.resourcesOne
			: labels.resourcesMany.replace('{{count}}', String(product.resourceCount));
	}
</script>

<div class="mdf-manage-store">
			<SettingsSection title={labels.sectionTitle} description={labels.sectionDescription}>
			{#snippet headerEnd()}
				<Button type="button" size="sm" class="rounded-full" onclick={onNew}>
					<PlusIcon class="size-3.5" aria-hidden="true" />
					{labels.newProduct}
				</Button>
			{/snippet}

			{#if loading}
				<p class="mdf-store-status">{labels.loading}</p>
			{:else if products.length === 0}
				<p class="mdf-store-status">{labels.empty}</p>
			{:else}
				<div class="mdf-store-table-wrap">
					<table class="mdf-store-table">
						<thead>
							<tr>
								<th>{labels.colProduct}</th>
								<th>{labels.colPrice}</th>
								<th>{labels.colResources}</th>
								<th>{labels.colSales}</th>
							</tr>
						</thead>
						<tbody>
							{#each products as product (product.id)}
								<tr
									tabindex="0"
									onclick={() => onSelect?.(product)}
									onkeydown={(event) => {
										if (event.key === 'Enter' || event.key === ' ') {
											event.preventDefault();
											onSelect?.(product);
										}
									}}
								>
									<td class="mdf-store-table__title">
										<span>{product.name}</span>
										<small>{product.kind === 'subscription' ? labels.subscription : labels.digitalProduct}</small>
									</td>
									<td>{product.priceLabel}</td>
									<td>{resourceLabel(product)}</td>
									<td>{product.salesLabel}</td>
								</tr>
							{/each}
						</tbody>
					</table>
				</div>
			{/if}
		</SettingsSection>
	
</div>

<style>
	.mdf-manage-store {
		display: flex;
		flex-direction: column;
		height: 100%;
		min-height: 0;
	}

	.mdf-store-status {
		margin: 0;
		font-size: 0.875rem;
		color: var(--mdf-muted-foreground);
	}

	.mdf-store-table-wrap {
		overflow: auto;
		border: 1px solid var(--mdf-border);
		border-radius: 0.75rem;
	}

	.mdf-store-table {
		width: 100%;
		border-collapse: collapse;
		font-size: 0.8125rem;
	}

	.mdf-store-table th,
	.mdf-store-table td {
		padding: 0.7rem 0.8rem;
		border-bottom: 1px solid var(--mdf-border);
		text-align: left;
		vertical-align: middle;
	}

	.mdf-store-table th {
		font-size: 0.72rem;
		font-weight: 600;
		color: var(--mdf-muted-foreground);
		background: var(--mdf-muted);
	}

	.mdf-store-table tbody tr {
		cursor: pointer;
	}

	.mdf-store-table tbody tr:hover,
	.mdf-store-table tbody tr:focus-visible {
		background: var(--mdf-muted);
		outline: none;
	}

	.mdf-store-table tbody tr:last-child td {
		border-bottom: 0;
	}

	.mdf-store-table__title {
		display: flex;
		flex-direction: column;
		gap: 0.1rem;
		font-weight: 600;
		color: var(--mdf-foreground);
	}

	.mdf-store-table__title small {
		font-size: 0.72rem;
		font-weight: 500;
		color: var(--mdf-muted-foreground);
	}
</style>
