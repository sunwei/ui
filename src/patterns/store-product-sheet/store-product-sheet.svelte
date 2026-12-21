<script lang="ts">
	import {
		Sheet,
		SheetContent,
		SheetDescription,
		SheetHeader,
		SheetTitle
	} from '../../primitives/sheet/index.js';
	import LoaderCircleIcon from '@lucide/svelte/icons/loader-circle';
	import { Button } from '../../primitives/button/index.js';
	import { Badge } from '../../primitives/badge/index.js';
	import { Input } from '../../primitives/input/index.js';
	import { Textarea } from '../../primitives/textarea/index.js';
	import {
		SettingsImagePicker,
		type SettingsImagePickerCopy
	} from '../settings-image-picker/index.js';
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

	export type StoreProductSheetCopy = {
		productFallback: string;
		description: string;
		productInformation: string;
		coverImage: string;
		cover: string;
		changeCover: string;
		uploadCover: string;
		coverClear: string;
		noCoverSelected: string;
		chooseCover: string;
		productName: string;
		productDescription: string;
		pricingAria: string;
		pricing: string;
		interval: string;
		monthly: string;
		yearly: string;
		price: string;
		resourcesAria: string;
		includedResources: string;
		grantAll: string;
		noScopes: string;
		providersAria: string;
		paymentProviders: string;
		providersHint: string;
		noProviders: string;
		close: string;
		saving: string;
		saveChanges: string;
		notFound: string;
		billingOneTime: string;
		billingRecurring: string;
		billingFree: string;
		syncSynced: string;
		syncPending: string;
		syncFailed: string;
		syncNotConnected: string;
		pageOne: string;
		pageMany: string;
		thisProject: string;
		notInProject: string;
	};

	const DEFAULT_COPY: StoreProductSheetCopy = {
		productFallback: 'Product',
		description: 'Edit product details and review payment provider sync.',
		productInformation: 'Product information',
		coverImage: 'Cover image',
		cover: 'Cover',
		changeCover: 'Change cover',
		uploadCover: 'Upload cover',
		coverClear: 'Clear',
		noCoverSelected: 'No cover selected',
		chooseCover: 'Choose product cover',
		productName: 'Product Name',
		productDescription: 'Description',
		pricingAria: 'Pricing',
		pricing: 'Pricing',
		interval: 'Interval',
		monthly: 'Monthly',
		yearly: 'Yearly',
		price: 'Price ({{currency}})',
		resourcesAria: 'Resources',
		includedResources: 'Included resources',
		grantAll: 'Grant all (`*`)',
		noScopes: 'No Access scopes available.',
		providersAria: 'Payment providers',
		paymentProviders: 'Payment providers',
		providersHint: 'Listings sync after publish. More platforms can appear here as they connect.',
		noProviders: 'No payment providers synced yet.',
		close: 'Close',
		saving: 'Saving…',
		saveChanges: 'Save changes',
		notFound: 'Product not found.',
		billingOneTime: 'One-time payment',
		billingRecurring: 'Recurring subscription',
		billingFree: 'Free product',
		syncSynced: 'Synced',
		syncPending: 'Pending',
		syncFailed: 'Sync failed',
		syncNotConnected: 'Not connected',
		pageOne: '1 page',
		pageMany: '{{count}} pages',
		thisProject: 'This project',
		notInProject: 'Not in project'
	};

	interface Props {
		open?: boolean;
		product?: StoreProductDetail | null;
		resources?: ProductResourceChoice[];
		coverImages?: ImageSearchItem[];
		busy?: boolean;
		error?: string;
		class?: string;
		copy?: Partial<StoreProductSheetCopy>;
		imagePickerCopy?: Partial<SettingsImagePickerCopy>;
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
		copy,
		imagePickerCopy,
		onSave
	}: Props = $props();

	const labels = $derived({ ...DEFAULT_COPY, ...copy });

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
		const current = draft;
		if (!current) return null;
		if (current.imageUrl) return current.imageUrl;
		return coverImages.find((i) => i.path === current.imagePath)?.src || null;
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
			<SheetTitle>{draft?.name || product?.name || labels.productFallback}</SheetTitle>
			<SheetDescription>{labels.description}</SheetDescription>
		</SheetHeader>

		<div class="mdf-store-product-sheet__body">
			{#if error}
				<p class="mdf-store-product-sheet__error" role="alert">{error}</p>
			{/if}

			{#if draft}
				<section class="mdf-store-product-sheet__section" aria-label={labels.productInformation}>
					<div class="mdf-store-product-sheet__field">
						<span>{labels.coverImage}</span>
						<SettingsImagePicker
							label={labels.cover}
							path={draft.imagePath}
							src={coverSrc}
							images={coverImages}
							chooseLabel={draft.imagePath ? labels.changeCover : labels.uploadCover}
							clearLabel={labels.coverClear}
							emptyLabel={labels.noCoverSelected}
							dialogTitle={labels.chooseCover}
							shape="portrait"
							copy={imagePickerCopy}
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
						<span>{labels.productName}</span>
						<Input
							class="h-10 rounded-full w-full"
							value={draft.name}
							oninput={(e) => patch({ name: e.currentTarget.value })}
						/>
					</label>
					<label class="mdf-store-product-sheet__field">
						<span>{labels.productDescription}</span>
						<Textarea
							class="min-h-24 rounded-xl w-full"
							value={draft.description}
							oninput={(e) => patch({ description: e.currentTarget.value })}
						/>
					</label>
				</section>

				<section class="mdf-store-product-sheet__section" aria-label={labels.pricingAria}>
					<p class="mdf-store-product-sheet__label">{labels.pricing}</p>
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
								<span>{productBillingLabel(model, {
									one_time: labels.billingOneTime,
									recurring: labels.billingRecurring,
									free: labels.billingFree
								})}</span>
							</label>
						{/each}
					</div>
					{#if draft.billing !== 'free'}
						{#if draft.billing === 'recurring'}
							<label class="mdf-store-product-sheet__field">
								<span>{labels.interval}</span>
								<select
									class="mdf-store-product-sheet__select"
									value={draft.interval}
									onchange={(e) =>
										patch({
											interval: e.currentTarget.value === 'year' ? 'year' : 'month'
										})}
								>
									<option value="month">{labels.monthly}</option>
									<option value="year">{labels.yearly}</option>
								</select>
							</label>
						{/if}
						<label class="mdf-store-product-sheet__field">
							<span>{labels.price.replace('{{currency}}', draft.currency)}</span>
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

				<section class="mdf-store-product-sheet__section" aria-label={labels.resourcesAria}>
					<p class="mdf-store-product-sheet__label">{labels.includedResources}</p>
					<label class="mdf-store-product-sheet__grant">
						<input
							type="checkbox"
							checked={draft.grantAll}
							onchange={(e) =>
								patch({
									grantAll: e.currentTarget.checked,
									resourceIds: e.currentTarget.checked ? [] : (draft?.resourceIds ?? [])
								})}
						/>
						<span>{labels.grantAll}</span>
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
										<small>{productResourceMeta(resource, labels)}</small>
									</span>
								</label>
							{:else}
								<p class="mdf-store-product-sheet__hint">{labels.noScopes}</p>
							{/each}
						</div>
					{/if}
				</section>

				<section class="mdf-store-product-sheet__providers" aria-label={labels.providersAria}>
					<p class="mdf-store-product-sheet__label">{labels.paymentProviders}</p>
					<p class="mdf-store-product-sheet__hint">
						{labels.providersHint}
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
									{productListingSyncLabel(listing.syncStatus, {
										synced: labels.syncSynced,
										pending: labels.syncPending,
										failed: labels.syncFailed,
										not_connected: labels.syncNotConnected
									})}
								</Badge>
							</li>
						{:else}
							<li class="mdf-store-product-sheet__listing-empty">
								{labels.noProviders}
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
						{labels.close}
					</Button>
					<Button
						type="button"
						class="rounded-full font-semibold"
						disabled={busy || !draft.name.trim()}
						onclick={() => void save()}
					>
						{#if busy}
							<LoaderCircleIcon class="mdf-save-spinner size-4" aria-hidden="true" />
						{/if}
						{busy ? labels.saving : labels.saveChanges}
					</Button>
				</div>
			{:else}
				<p class="mdf-store-product-sheet__hint">{labels.notFound}</p>
			{/if}
		</div>
	</SheetContent>
</Sheet>

<style>
	:global(.mdf-save-spinner) {
		animation: mdf-save-spin 0.8s linear infinite;
	}

	@keyframes mdf-save-spin {
		to {
			transform: rotate(360deg);
		}
	}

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
		border: 1px solid var(--mdf-border);
		border-radius: 0.85rem;
		background: var(--mdf-surface);
	}

	.mdf-store-product-sheet__label {
		margin: 0;
		font-size: 0.8125rem;
		font-weight: 650;
		color: var(--mdf-foreground);
	}

	.mdf-store-product-sheet__field {
		display: flex;
		flex-direction: column;
		gap: 0.35rem;
		font-size: 0.8125rem;
		font-weight: 600;
		color: var(--mdf-muted-foreground);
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
		color: var(--mdf-foreground);
		cursor: pointer;
	}

	.mdf-store-product-sheet__radio input,
	.mdf-store-product-sheet__grant input,
	.mdf-store-product-sheet__scope input {
		margin-top: 0.15rem;
		accent-color: var(--mdf-primary);
	}

	.mdf-store-product-sheet__select {
		height: 2.5rem;
		width: 100%;
		padding: 0 0.85rem;
		border: 1px solid var(--mdf-border);
		border-radius: 9999px;
		background: var(--mdf-background);
		color: var(--mdf-foreground);
		font: inherit;
		font-size: 0.875rem;
		box-sizing: border-box;
	}

	.mdf-store-product-sheet__hint {
		margin: 0;
		font-size: 0.8125rem;
		color: var(--mdf-muted-foreground);
	}

	.mdf-store-product-sheet__scopes {
		display: flex;
		flex-direction: column;
		gap: 0.35rem;
		max-height: 12rem;
		overflow: auto;
		padding: 0.55rem 0.65rem;
		border: 1px solid var(--mdf-border);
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
		color: var(--mdf-muted-foreground);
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
		color: var(--mdf-muted-foreground);
	}

	.mdf-store-product-sheet__listing-empty {
		font-size: 0.8125rem;
		color: var(--mdf-muted-foreground);
	}

	:global(.mdf-store-product-sheet__sync--ok) {
		color: color-mix(in oklch, var(--mdf-primary) 75%, var(--mdf-foreground));
		background: color-mix(in oklch, var(--mdf-primary) 12%, var(--secondary));
	}

	:global(.mdf-store-product-sheet__sync--pending) {
		color: var(--mdf-muted-foreground);
	}

	:global(.mdf-store-product-sheet__sync--bad) {
		color: var(--mdf-danger);
		background: color-mix(in oklch, var(--mdf-danger) 12%, var(--secondary));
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
		background: color-mix(in oklch, var(--mdf-danger) 12%, var(--mdf-background));
		color: var(--mdf-danger);
		font-size: 0.8125rem;
	}
</style>
