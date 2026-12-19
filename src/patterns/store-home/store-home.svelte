<script lang="ts">
	import { Button } from '../../primitives/button/index.js';
	import { MetricTile } from '../metric-tile/index.js';
	import { SettingsSection } from '../settings-section/index.js';
	import { Skeleton } from '../../primitives/skeleton/index.js';
	import { StoreProductCard } from '../store-product-card/index.js';
	import type { StoreMetric, StoreProductCard as StoreProduct } from '../store-shared/index.js';
	import { cn } from '../../lib/utils.js';

	export type StoreHomeCopy = {
		title: string;
		description: string;
		newProduct: string;
		products: string;
		productsDescription: string;
		loading: string;
		empty: string;
	};

	const DEFAULT_COPY: StoreHomeCopy = {
		title: 'Store',
		description: 'Manage products, pricing and sales.',
		newProduct: '+ New Product',
		products: 'Products',
		productsDescription: 'Each product unlocks vault resources for buyers.',
		loading: 'Loading products',
		empty: 'No products yet. Create one to start selling.'
	};

	interface Props {
		metrics?: StoreMetric[];
		products?: StoreProduct[];
		loading?: boolean;
		class?: string;
		copy?: Partial<StoreHomeCopy>;
		showIntro?: boolean;
		onNew?: () => void;
		onSelect?: (product: StoreProduct) => void;
	}

	let {
		metrics = [],
		products = [],
		loading = false,
		class: className,
		copy,
		showIntro = true,
		onNew,
		onSelect
	}: Props = $props();

	const labels = $derived({ ...DEFAULT_COPY, ...copy });
</script>

<section
	class={cn('mdf-store', className)}
	aria-labelledby="store-heading"
	data-slot="store-home"
>
	{#if showIntro}
		<header class="mdf-store__header">
			<div class="mdf-store__intro">
				<h1 id="store-heading" class="mdf-store__title">{labels.title}</h1>
				<p class="mdf-store__desc">{labels.description}</p>
			</div>
			<div class="mdf-store__actions">
				<Button size="lg" class="rounded-full px-4 font-semibold" onclick={onNew}>
					{labels.newProduct}
				</Button>
			</div>
		</header>
	{/if}

	<div class="mdf-store__kpis">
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
		title={labels.products}
		description={labels.productsDescription}
		gap="1rem"
	>
		{#if loading}
			<div class="mdf-store__grid" aria-busy="true" aria-label={labels.loading}>
				{#each { length: 6 } as _, i (i)}
					<div class="mdf-store__skel">
						<Skeleton class="mdf-store__skel-cover" />
						<div class="mdf-store__skel-body">
							<Skeleton class="h-4 w-3/4" />
							<Skeleton class="h-3 w-1/2" />
							<Skeleton class="h-4 w-1/3 mt-2" />
						</div>
					</div>
				{/each}
			</div>
		{:else if products.length === 0}
			<p class="mdf-store__empty">{labels.empty}</p>
		{:else}
			<ul class="mdf-store__grid">
				{#each products as product (product.id)}
					<li>
						<StoreProductCard
							name={product.name}
							collectionLabel={product.collectionLabel}
							resourceCount={product.resourceCount}
							kind={product.kind}
							priceLabel={product.priceLabel}
							salesLabel={product.salesLabel}
							imageUrl={product.imageUrl}
							coverTone={product.coverTone}
							href={`#/store/${product.id}`}
							onOpen={() => onSelect?.(product)}
						/>
					</li>
				{/each}
			</ul>
		{/if}
	</SettingsSection>
</section>

<style>
	.mdf-store {
		display: flex;
		flex-direction: column;
		gap: 1.5rem;
		max-width: 72rem;
	}

	.mdf-store__header {
		display: flex;
		flex-wrap: wrap;
		align-items: flex-start;
		justify-content: space-between;
		gap: 1rem 1.5rem;
	}

	.mdf-store__title {
		margin: 0 0 0.4rem;
		font-size: 1.75rem;
		font-weight: 600;
		letter-spacing: -0.03em;
		color: var(--mdf-foreground);
	}

	.mdf-store__desc {
		margin: 0;
		max-width: 36rem;
		font-size: 0.9375rem;
		color: var(--mdf-muted-foreground);
	}

	.mdf-store__actions {
		display: flex;
		flex-wrap: wrap;
		gap: 0.5rem;
	}

	.mdf-store__kpis {
		display: grid;
		grid-template-columns: repeat(auto-fit, minmax(10rem, 1fr));
		gap: 0.65rem;
	}

	.mdf-store__grid {
		margin: 0;
		padding: 0;
		list-style: none;
		display: grid;
		grid-template-columns: repeat(auto-fill, minmax(15.5rem, 1fr));
		gap: 1.1rem;
	}

	@media (min-width: 768px) {
		.mdf-store__grid {
			grid-template-columns: repeat(auto-fill, minmax(17rem, 1fr));
			gap: 1.25rem;
		}
	}

	.mdf-store__skel {
		overflow: hidden;
		border: 1px solid var(--mdf-border);
		border-radius: 0.85rem;
		background: var(--mdf-surface);
	}

	.mdf-store__skel-cover {
		display: block;
		width: 100%;
		aspect-ratio: 16 / 10;
		border-radius: 0;
	}

	.mdf-store__skel-body {
		display: flex;
		flex-direction: column;
		gap: 0.45rem;
		padding: 0.9rem 1.1rem 1.1rem;
	}

	.mdf-store__empty {
		margin: 0;
		padding: 2rem 1rem;
		text-align: center;
		font-size: 0.875rem;
		color: var(--mdf-muted-foreground);
		border: 1px dashed var(--mdf-border);
		border-radius: 0.85rem;
	}
</style>
