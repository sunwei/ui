<script lang="ts">
	import {
		Sheet,
		SheetContent,
		SheetDescription,
		SheetHeader,
		SheetTitle
	} from '../../primitives/sheet/index.js';
	import { Button } from '../../primitives/button/index.js';
	import { Badge } from '../../primitives/badge/index.js';
	import { Input } from '../../primitives/input/index.js';
	import { Textarea } from '../../primitives/textarea/index.js';
	import { SettingsImagePicker } from '../settings-image-picker/index.js';
	import type { ImageSearchItem } from '../image-search-dialog/index.js';
	import {
		productBillingLabel,
		productListingSyncLabel,
		productResourceMeta,
		type ProductBillingModel,
		type ProductResourceChoice,
		type StoreProductDetail
	} from '../store-shared/index.js';
	import { cn } from '../../lib/utils.js';

	interface Props {
		open?: boolean;
		product?: StoreProductDetail | null;
		resources?: ProductResourceChoice[];
		coverImages?: ImageSearchItem[];
		busy?: boolean;
		error?: string;
		class?: string;
		onSave?: (product: StoreProductDetail) => void | Promise<void>;
	}

	let {
		open = $bindable(false),
		product = null,
		resources = [],
		coverImages = [],
		busy = false,
		error = '',
		class: className,
		onSave
	}: Props = $props();

	let draft = $state<StoreProductDetail | null>(null);

	$effect(() => {
		if (open && product) {
			draft = {
				...product,
				resourceIds: [...product.resourceIds],
				listings: product.listings.map((l) => ({ ...l }))
			};
		}
		if (!open) draft = null;
	});

	const coverSrc = $derived.by(() => {
		if (!draft) return null;
		if (draft.imageUrl) return draft.imageUrl;
		return coverImages.find((i) => i.path === draft.imagePath)?.src || null;
	});

	function patch(partial: Partial<StoreProductDetail>) {
		if (!draft) return;
		draft = { ...draft, ...partial };
	}

	function toggleResource(id: string, checked: boolean) {
		if (!draft || draft.grantAll) return;
		const next = checked
			? [...new Set([...draft.resourceIds, id])]
			: draft.resourceIds.filter((x) => x !== id);
		patch({ resourceIds: next });
	}

	async function save() {
		if (!draft || busy) return;
		await onSave?.(draft);
	}
</script>

<Sheet bind:open>
	<SheetContent
		side="right"
		class={cn(
			'mdf-store-product-sheet w-full data-[side=right]:w-[min(100%,36rem)] data-[side=right]:sm:max-w-xl',
			className
		)}
	>
		<SheetHeader>
			<SheetTitle>{draft?.name || product?.name || 'Product'}</SheetTitle>
			<SheetDescription>Edit product details and review payment provider sync.</SheetDescription>
		</SheetHeader>

		<div class="mdf-store-product-sheet__body">
			{#if error}
				<p class="mdf-store-product-sheet__error" role="alert">{error}</p>
			{/if}

			{#if draft}
				<section class="mdf-store-product-sheet__section" aria-label="Product information">
					<div class="mdf-store-product-sheet__field">
						<span>Cover image</span>
						<SettingsImagePicker
							label="Cover"
							path={draft.imagePath}
							src={coverSrc}
							images={coverImages}
							chooseLabel={draft.imagePath ? 'Change cover' : 'Upload cover'}
							emptyLabel="No cover selected"
							dialogTitle="Choose product cover"
							onChange={(path) => {
								const match = coverImages.find((i) => i.path === path);
								patch({
									imagePath: path,
									imageUrl: path ? match?.src : undefined
								});
							}}
						/>
					</div>
					<label class="mdf-store-product-sheet__field">
						<span>Product Name</span>
						<Input
							class="h-10 rounded-full w-full"
							value={draft.name}
							oninput={(e) => patch({ name: e.currentTarget.value })}
						/>
					</label>
					<label class="mdf-store-product-sheet__field">
						<span>Description</span>
						<Textarea
							class="min-h-24 rounded-xl w-full"
							value={draft.description}
							oninput={(e) => patch({ description: e.currentTarget.value })}
						/>
					</label>
				</section>

				<section class="mdf-store-product-sheet__section" aria-label="Pricing">
					<p class="mdf-store-product-sheet__label">Pricing</p>
					<div class="mdf-store-product-sheet__radios" role="radiogroup">
						{#each (['one_time', 'recurring', 'free'] as ProductBillingModel[]) as model (model)}
							<label class="mdf-store-product-sheet__radio">
								<input
									type="radio"
									name="sheet-billing"
									value={model}
									checked={draft.billing === model}
									onchange={() => patch({ billing: model })}
								/>
								<span>{productBillingLabel(model)}</span>
							</label>
						{/each}
					</div>
					{#if draft.billing !== 'free'}
						{#if draft.billing === 'recurring'}
							<label class="mdf-store-product-sheet__field">
								<span>Interval</span>
								<select
									class="mdf-store-product-sheet__select"
									value={draft.interval}
									onchange={(e) =>
										patch({
											interval: e.currentTarget.value === 'year' ? 'year' : 'month'
										})}
								>
									<option value="month">Monthly</option>
									<option value="year">Yearly</option>
								</select>
							</label>
						{/if}
						<label class="mdf-store-product-sheet__field">
							<span>Price ({draft.currency})</span>
							<Input
								class="h-10 rounded-full w-full"
								inputmode="decimal"
								value={draft.amount}
								oninput={(e) => patch({ amount: e.currentTarget.value })}
							/>
						</label>
					{/if}
					<p class="mdf-store-product-sheet__hint">{draft.salesLabel}</p>
				</section>

				<section class="mdf-store-product-sheet__section" aria-label="Resources">
					<p class="mdf-store-product-sheet__label">Included resources</p>
					<label class="mdf-store-product-sheet__grant">
						<input
							type="checkbox"
							checked={draft.grantAll}
							onchange={(e) =>
								patch({
									grantAll: e.currentTarget.checked,
									resourceIds: e.currentTarget.checked ? [] : draft.resourceIds
								})}
						/>
						<span>Grant all (`*`)</span>
					</label>
					{#if !draft.grantAll}
						<div class="mdf-store-product-sheet__scopes">
							{#each resources as resource (resource.id)}
								<label class="mdf-store-product-sheet__scope">
									<input
										type="checkbox"
										checked={draft.resourceIds.includes(resource.id)}
										onchange={(e) => toggleResource(resource.id, e.currentTarget.checked)}
									/>
									<span>
										<strong>{resource.name}</strong>
										<small>{productResourceMeta(resource)}</small>
									</span>
								</label>
							{:else}
								<p class="mdf-store-product-sheet__hint">No Access scopes available.</p>
							{/each}
						</div>
					{/if}
				</section>

				<section class="mdf-store-product-sheet__providers" aria-label="Payment providers">
					<p class="mdf-store-product-sheet__label">Payment providers</p>
					<p class="mdf-store-product-sheet__hint">
						Listings sync after publish. More platforms can appear here as they connect.
					</p>
					<ul class="mdf-store-product-sheet__listing">
						{#each draft.listings as listing (listing.providerId)}
							<li>
								<div>
									<strong>{listing.providerLabel}</strong>
									{#if listing.modeLabel || listing.refLabel}
										<small>
											{[listing.modeLabel, listing.refLabel].filter(Boolean).join(' · ')}
										</small>
									{/if}
								</div>
								<Badge
									variant="secondary"
									class={cn(
										'rounded-full px-2.5 font-medium',
										listing.syncStatus === 'synced' && 'mdf-store-product-sheet__sync--ok',
										listing.syncStatus === 'failed' && 'mdf-store-product-sheet__sync--bad',
										listing.syncStatus === 'pending' && 'mdf-store-product-sheet__sync--pending'
									)}
								>
									{productListingSyncLabel(listing.syncStatus)}
								</Badge>
							</li>
						{:else}
							<li class="mdf-store-product-sheet__listing-empty">
								No payment providers synced yet.
							</li>
						{/each}
					</ul>
				</section>

				<div class="mdf-store-product-sheet__footer">
					<Button
						type="button"
						variant="outline"
						class="rounded-full font-semibold"
						disabled={busy}
						onclick={() => (open = false)}
					>
						Close
					</Button>
					<Button
						type="button"
						class="rounded-full font-semibold"
						disabled={busy || !draft.name.trim()}
						onclick={() => void save()}
					>
						{busy ? 'Saving…' : 'Save changes'}
					</Button>
				</div>
			{:else}
				<p class="mdf-store-product-sheet__hint">Product not found.</p>
			{/if}
		</div>
	</SheetContent>
</Sheet>

<style>
	.mdf-store-product-sheet__body {
		display: flex;
		flex-direction: column;
		gap: 1.15rem;
		padding: 0 1rem 1.25rem;
		min-width: 0;
		overflow: auto;
	}

	.mdf-store-product-sheet__section,
	.mdf-store-product-sheet__providers {
		display: flex;
		flex-direction: column;
		gap: 0.7rem;
	}

	.mdf-store-product-sheet__providers {
		padding: 0.9rem 1rem;
		border: 1px solid var(--border);
		border-radius: 0.85rem;
		background: var(--card);
	}

	.mdf-store-product-sheet__label {
		margin: 0;
		font-size: 0.8125rem;
		font-weight: 650;
		color: var(--foreground);
	}

	.mdf-store-product-sheet__field {
		display: flex;
		flex-direction: column;
		gap: 0.35rem;
		font-size: 0.8125rem;
		font-weight: 600;
		color: var(--muted-foreground);
	}

	.mdf-store-product-sheet__radios {
		display: flex;
		flex-direction: column;
		gap: 0.45rem;
	}

	.mdf-store-product-sheet__radio,
	.mdf-store-product-sheet__grant,
	.mdf-store-product-sheet__scope {
		display: flex;
		align-items: flex-start;
		gap: 0.5rem;
		margin: 0;
		font-size: 0.875rem;
		font-weight: 500;
		color: var(--foreground);
		cursor: pointer;
	}

	.mdf-store-product-sheet__radio input,
	.mdf-store-product-sheet__grant input,
	.mdf-store-product-sheet__scope input {
		margin-top: 0.15rem;
		accent-color: var(--primary);
	}

	.mdf-store-product-sheet__select {
		height: 2.5rem;
		width: 100%;
		padding: 0 0.85rem;
		border: 1px solid var(--border);
		border-radius: 9999px;
		background: var(--background);
		color: var(--foreground);
		font: inherit;
		font-size: 0.875rem;
		box-sizing: border-box;
	}

	.mdf-store-product-sheet__hint {
		margin: 0;
		font-size: 0.8125rem;
		color: var(--muted-foreground);
	}

	.mdf-store-product-sheet__scopes {
		display: flex;
		flex-direction: column;
		gap: 0.35rem;
		max-height: 12rem;
		overflow: auto;
		padding: 0.55rem 0.65rem;
		border: 1px solid var(--border);
		border-radius: 0.65rem;
	}

	.mdf-store-product-sheet__scope span {
		display: flex;
		flex-direction: column;
		gap: 0.1rem;
		min-width: 0;
	}

	.mdf-store-product-sheet__scope strong {
		font-weight: 600;
	}

	.mdf-store-product-sheet__scope small {
		font-size: 0.75rem;
		color: var(--muted-foreground);
	}

	.mdf-store-product-sheet__listing {
		margin: 0;
		padding: 0;
		list-style: none;
		display: flex;
		flex-direction: column;
		gap: 0.55rem;
	}

	.mdf-store-product-sheet__listing li {
		display: flex;
		align-items: center;
		justify-content: space-between;
		gap: 0.75rem;
	}

	.mdf-store-product-sheet__listing strong {
		display: block;
		font-size: 0.875rem;
		font-weight: 650;
	}

	.mdf-store-product-sheet__listing small {
		display: block;
		margin-top: 0.1rem;
		font-size: 0.75rem;
		color: var(--muted-foreground);
	}

	.mdf-store-product-sheet__listing-empty {
		font-size: 0.8125rem;
		color: var(--muted-foreground);
	}

	:global(.mdf-store-product-sheet__sync--ok) {
		color: color-mix(in oklch, var(--primary) 75%, var(--foreground));
		background: color-mix(in oklch, var(--primary) 12%, var(--secondary));
	}

	:global(.mdf-store-product-sheet__sync--pending) {
		color: var(--muted-foreground);
	}

	:global(.mdf-store-product-sheet__sync--bad) {
		color: var(--destructive);
		background: color-mix(in oklch, var(--destructive) 12%, var(--secondary));
	}

	.mdf-store-product-sheet__footer {
		display: flex;
		flex-wrap: wrap;
		justify-content: flex-end;
		gap: 0.55rem;
		padding-top: 0.35rem;
	}

	.mdf-store-product-sheet__error {
		margin: 0;
		padding: 0.65rem 0.75rem;
		border-radius: 0.55rem;
		background: color-mix(in oklch, var(--destructive) 12%, var(--background));
		color: var(--destructive);
		font-size: 0.8125rem;
	}
</style>
