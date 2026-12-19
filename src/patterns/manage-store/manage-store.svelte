<script lang="ts">
	import PlusIcon from '@lucide/svelte/icons/plus';
	import { ManagePanel } from '../manage-panel/index.js';
	import { SettingsSection } from '../settings-section/index.js';
	import { Button } from '../../primitives/button/index.js';
	import type { StoreProductCard } from '../store-shared/index.js';

	export type ManageStoreProductItem = StoreProductCard & {
		grantAll?: boolean;
	};

	interface Props {
		products?: ManageStoreProductItem[];
		loading?: boolean;
		onClose?: () => void;
		onBackToHub?: () => void;
		onNew?: () => void;
		onSelect?: (product: ManageStoreProductItem) => void;
	}

	let {
		products = [],
		loading = false,
		onClose,
		onBackToHub,
		onNew,
		onSelect
	}: Props = $props();

	function resourceLabel(product: ManageStoreProductItem): string {
		if (product.grantAll) return 'All resources';
		return product.resourceCount === 1 ? '1 resource' : `${product.resourceCount} resources`;
	}
</script>

<div class="mdf-manage-store">
	<ManagePanel
		title="Store"
		showIntro={false}
		showSearch={false}
		breadcrumbs={[
			{ label: 'Manage', onclick: onBackToHub },
			{ label: 'Store' }
		]}
		{onClose}
	>
		<SettingsSection
			title="Products"
			description="Create products for this site. Each product unlocks selected Access resources after payment."
		>
			{#snippet headerEnd()}
				<Button type="button" size="sm" class="rounded-full" onclick={onNew}>
					<PlusIcon class="size-3.5" aria-hidden="true" />
					New product
				</Button>
			{/snippet}

			{#if loading}
				<p class="mdf-store-status">Loading products…</p>
			{:else if products.length === 0}
				<p class="mdf-store-status">No products yet. Create one to start selling.</p>
			{:else}
				<div class="mdf-store-table-wrap">
					<table class="mdf-store-table">
						<thead>
							<tr>
								<th>Product</th>
								<th>Price</th>
								<th>Resources</th>
								<th>Sales</th>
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
										<small>{product.kind === 'subscription' ? 'Subscription' : 'Digital product'}</small>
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
	</ManagePanel>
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
		color: var(--muted-foreground, #64748b);
	}

	.mdf-store-table-wrap {
		overflow: auto;
		border: 1px solid var(--border, #e2e8f0);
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
		border-bottom: 1px solid var(--border, #e2e8f0);
		text-align: left;
		vertical-align: middle;
	}

	.mdf-store-table th {
		font-size: 0.72rem;
		font-weight: 600;
		color: var(--muted-foreground, #64748b);
		background: var(--muted, #f8fafc);
	}

	.mdf-store-table tbody tr {
		cursor: pointer;
	}

	.mdf-store-table tbody tr:hover,
	.mdf-store-table tbody tr:focus-visible {
		background: var(--muted, #f8fafc);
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
		color: var(--foreground, #0f172a);
	}

	.mdf-store-table__title small {
		font-size: 0.72rem;
		font-weight: 500;
		color: var(--muted-foreground, #64748b);
	}
</style>
