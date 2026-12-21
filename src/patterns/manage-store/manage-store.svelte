<script lang="ts">
	import PlusIcon from '@lucide/svelte/icons/plus';
	import { SettingsSection } from '../settings-section/index.js';
	import { Button } from '../../primitives/button/index.js';
	import { StoreProductCard as ProductCard } from '../store-product-card/index.js';
	import { Skeleton } from '../../primitives/skeleton/index.js';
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
		empty: 'No products yet. Create one to start selling.'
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
</script>

<div class="mdf-manage-store">
			<SettingsSection title={labels.sectionTitle} description={labels.sectionDescription}>
			{#snippet headerEnd()}
				<Button type="button" size="sm" class="rounded-full" onclick={onNew}>
					<PlusIcon class="size-3.5" aria-hidden="true" />
					{labels.newProduct}
				</Button>
			{/snippet}

			{#if loading && products.length === 0}
				<div class="mdf-store-grid" aria-busy="true" aria-label={labels.loading}>
					{#each { length: 4 } as _, i (i)}
						<div class="mdf-store-skel">
							<Skeleton class="mdf-store-skel__cover" />
							<div class="mdf-store-skel__body">
								<Skeleton class="h-4 w-3/4" />
								<Skeleton class="h-3 w-full" />
								<Skeleton class="h-3 w-1/2" />
								<Skeleton class="h-4 w-1/3 mt-2" />
							</div>
						</div>
					{/each}
				</div>
			{:else if products.length === 0}
				<p class="mdf-store-status">{labels.empty}</p>
			{:else}
				<ul class="mdf-store-grid">
					{#each products as product (product.id)}
						<li>
							<ProductCard
								name={product.name}
								description={product.description ?? ''}
								resourceNames={product.resourceNames ?? []}
								priceLabel={product.priceLabel}
								imageUrl={product.imageUrl}
								coverTone={product.coverTone}
								onOpen={() => onSelect?.(product)}
							/>
						</li>
					{/each}
				</ul>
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

	.mdf-store-grid {
		margin: 0;
		padding: 0;
		list-style: none;
		display: grid;
		grid-template-columns: repeat(auto-fill, minmax(11.5rem, 1fr));
		gap: 1.1rem;
		align-items: stretch;
	}

	.mdf-store-grid > li {
		min-width: 0;
	}

	.mdf-store-skel {
		overflow: hidden;
		border: 1px solid var(--mdf-border);
		border-radius: 0.85rem;
		background: var(--mdf-surface);
	}

	.mdf-store-skel :global(.mdf-store-skel__cover) {
		display: block;
		width: 100%;
		aspect-ratio: 4 / 5;
		border-radius: 0;
	}

	.mdf-store-skel__body {
		display: flex;
		flex-direction: column;
		gap: 0.45rem;
		padding: 0.9rem 1.1rem 1.1rem;
	}
</style>
