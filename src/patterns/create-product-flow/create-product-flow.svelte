<script lang="ts">
	import CheckIcon from '@lucide/svelte/icons/check';
	import { Button } from '../../primitives/button/index.js';
	import { Badge } from '../../primitives/badge/index.js';
	import { Input } from '../../primitives/input/index.js';
	import { Textarea } from '../../primitives/textarea/index.js';
	import { SettingsSection } from '../settings-section/index.js';
	import { SettingsImagePicker } from '../settings-image-picker/index.js';
	import {
		ChecklistGroup,
		ChecklistSection,
		ChecklistOption
	} from '../checklist-group/index.js';
	import { BuildProgress } from '../build-progress/index.js';
	import { BuildLogSteps } from '../build-log-steps/index.js';
	import type { ImageSearchItem } from '../image-search-dialog/index.js';
	import { ProductResourceChecklist } from '../product-resource-checklist/index.js';
	import {
		emptyCreateProductDraft,
		emptyPaymentCredentialDraft,
		paymentCredentialFieldsFor,
		paymentCredentialsComplete,
		paymentProviderHint,
		paymentProviderLabel,
		PAYMENT_PROVIDERS,
		productBillingLabel,
		type CreateProductDraft,
		type CreateProductMode,
		type PaymentConnectionSummary,
		type PaymentCredentialDraft,
		type PaymentProviderId,
		type ProductBillingModel,
		type ProductPublishPhase,
		type ProductResourceChoice
	} from '../store-shared/index.js';
	import { cn } from '../../lib/utils.js';

	interface Props {
		draft?: CreateProductDraft;
		resources?: ProductResourceChoice[];
		coverImages?: ImageSearchItem[];
		coverSrc?: string | null;
		paymentConnection?: PaymentConnectionSummary | null;
		mode?: CreateProductMode;
		publishPercentage?: number;
		publishMessage?: string;
		publishPhases?: ProductPublishPhase[];
		error?: string;
		busy?: boolean;
		verifyingPayment?: boolean;
		class?: string;
		onBack?: () => void;
		onDraftChange?: (draft: CreateProductDraft) => void;
		onVerifyPayment?: (input: {
			provider: PaymentProviderId;
			credential: PaymentCredentialDraft;
		}) => void | Promise<void>;
		onSaveDraft?: () => void | Promise<void>;
		onPublish?: () => void | Promise<void>;
		onDone?: () => void;
	}

	let {
		draft = $bindable(emptyCreateProductDraft()),
		resources = [],
		coverImages = [],
		coverSrc = null,
		paymentConnection = null,
		mode = 'edit',
		publishPercentage = 0,
		publishMessage = '',
		publishPhases = [],
		error = '',
		busy = false,
		verifyingPayment = false,
		class: className,
		onBack,
		onDraftChange,
		onVerifyPayment,
		onSaveDraft,
		onPublish,
		onDone
	}: Props = $props();

	let paymentProvider = $state<PaymentProviderId>('creem');
	let paymentCredential = $state<PaymentCredentialDraft>(emptyPaymentCredentialDraft('creem'));
	let paymentVerified = $state(false);

	const paymentFields = $derived(paymentCredentialFieldsFor(paymentProvider));
	const needsPayment = $derived(draft.billing !== 'free');
	const hasPayment = $derived(Boolean(paymentConnection) || paymentVerified);
	const canVerifyPayment = $derived(
		needsPayment &&
			!paymentConnection &&
			paymentCredentialsComplete(paymentProvider, paymentCredential) &&
			!verifyingPayment
	);

	const canPublish = $derived.by(() => {
		if (busy || mode !== 'edit') return false;
		if (!draft.name.trim()) return false;
		if (!draft.grantAll && draft.resourceIds.length === 0) return false;
		if (needsPayment) {
			const major = Number(draft.amount);
			if (!Number.isFinite(major) || major < 1) return false;
			if (!hasPayment) return false;
		}
		return true;
	});

	const logSteps = $derived(
		publishPhases.map((phase) => ({
			id: phase.id,
			label: phase.label,
			status: phase.status
		}))
	);

	function emit(next: CreateProductDraft) {
		draft = next;
		onDraftChange?.(next);
	}

	function patch(partial: Partial<CreateProductDraft>) {
		emit({ ...draft, ...partial });
	}

	function setBilling(billing: ProductBillingModel) {
		patch({ billing });
	}

	function toggleResource(id: string, checked: boolean) {
		if (draft.grantAll) return;
		const next = checked
			? [...new Set([...draft.resourceIds, id])]
			: draft.resourceIds.filter((x) => x !== id);
		patch({ resourceIds: next });
	}

	function toggleSelectAll(checked: boolean) {
		if (checked) {
			patch({
				grantAll: false,
				resourceIds: resources.map((r) => r.id)
			});
			return;
		}
		patch({ resourceIds: [] });
	}

	function selectPaymentProvider(id: PaymentProviderId) {
		paymentProvider = id;
		paymentCredential = emptyPaymentCredentialDraft(id);
		paymentVerified = false;
	}

	async function verifyPayment() {
		if (!canVerifyPayment) return;
		try {
			await onVerifyPayment?.({
				provider: paymentProvider,
				credential: {
					label: paymentCredential.label,
					values: { ...paymentCredential.values }
				}
			});
			paymentVerified = true;
		} catch {
			paymentVerified = false;
		}
	}
</script>

<section
	class={cn('mdf-create-product', className)}
	aria-labelledby="create-product-heading"
	data-slot="create-product-flow"
>
	{#if onBack}
		<button type="button" class="mdf-create-product__back" onclick={onBack}>← Store</button>
	{/if}

	<header class="mdf-create-product__header">
		<div class="mdf-create-product__intro">
			<h1 id="create-product-heading" class="mdf-create-product__title">Create Product</h1>
			<p class="mdf-create-product__desc">
				Configure your product, attach Access resources, and sync checkout with a payment
				provider.
			</p>
		</div>
		<Badge variant="secondary" class="rounded-full px-2.5 font-medium">
			{mode === 'done' ? 'Published' : mode === 'publishing' ? 'Publishing' : 'Draft'}
		</Badge>
	</header>

	{#if error}
		<p class="mdf-create-product__error" role="alert">{error}</p>
	{/if}

	{#if mode === 'publishing' || mode === 'done'}
		<section class="mdf-create-product__progress" aria-label="Publish progress">
			<BuildProgress
				kind="publish"
				title={mode === 'done' ? 'Product published' : 'Publishing product'}
				description={publishMessage ||
					(mode === 'done'
						? 'Local product created and payment provider sync finished.'
						: 'Creating locally, then syncing to the payment provider…')}
				percentage={publishPercentage}
				error={mode === 'edit' ? undefined : undefined}
			/>
			{#if logSteps.length > 0}
				<div class="mdf-create-product__log">
					<BuildLogSteps steps={logSteps} ariaLabel="Product publish progress" />
				</div>
			{/if}
			{#if mode === 'done'}
				<div class="mdf-create-product__footer">
					<Button
						type="button"
						size="lg"
						class="rounded-full font-semibold"
						onclick={() => onDone?.()}
					>
						Back to Store
					</Button>
				</div>
			{/if}
		</section>
	{:else}
		<div class="mdf-create-product__stack">
			<SettingsSection title="1. Product Information" gap="0.85rem">
				<div class="mdf-create-product__field">
					<span>Cover image</span>
					<SettingsImagePicker
						label="Cover"
						path={draft.imagePath}
						src={coverSrc}
						images={coverImages}
						chooseLabel={draft.imagePath ? 'Change cover' : 'Upload cover'}
						emptyLabel="No cover selected"
						dialogTitle="Choose product cover"
						onChange={(path) => patch({ imagePath: path })}
					/>
				</div>
				<label class="mdf-create-product__field">
					<span>Product Name</span>
					<Input
						class="h-10 rounded-full w-full"
						placeholder="Digital Garden Masterclass"
						value={draft.name}
						oninput={(e) => patch({ name: e.currentTarget.value })}
					/>
				</label>
				<label class="mdf-create-product__field">
					<span>Description</span>
					<Textarea
						class="min-h-24 rounded-xl w-full"
						placeholder="A practical guide to building your own digital garden."
						value={draft.description}
						oninput={(e) => patch({ description: e.currentTarget.value })}
					/>
				</label>
			</SettingsSection>

			<hr class="mdf-create-product__rule" />

			<SettingsSection title="2. Pricing" gap="0.85rem">
				<div class="mdf-create-product__field">
					<span>Pricing Model</span>
					<div class="mdf-create-product__radios" role="radiogroup" aria-label="Pricing model">
						{#each (['one_time', 'recurring', 'free'] as ProductBillingModel[]) as model (model)}
							<label class="mdf-create-product__radio">
								<input
									type="radio"
									name="product-billing"
									value={model}
									checked={draft.billing === model}
									onchange={() => setBilling(model)}
								/>
								<span>{productBillingLabel(model)}</span>
							</label>
						{/each}
					</div>
				</div>

				{#if draft.billing !== 'free'}
					{#if draft.billing === 'recurring'}
						<label class="mdf-create-product__field">
							<span>Billing interval</span>
							<select
								class="mdf-create-product__select"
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
					<label class="mdf-create-product__field">
						<span>Price ({draft.currency})</span>
						<Input
							class="h-10 rounded-full w-full"
							inputmode="decimal"
							placeholder="49.00"
							value={draft.amount}
							oninput={(e) => patch({ amount: e.currentTarget.value })}
						/>
					</label>
					<label class="mdf-create-product__field">
						<span>Currency</span>
						<select
							class="mdf-create-product__select"
							value={draft.currency}
							onchange={(e) =>
								patch({
									currency: e.currentTarget.value === 'EUR' ? 'EUR' : 'USD'
								})}
						>
							<option value="USD">USD</option>
							<option value="EUR">EUR</option>
						</select>
					</label>
				{/if}
			</SettingsSection>

			<hr class="mdf-create-product__rule" />

			<SettingsSection
				title="3. Included Resources"
				description="Access scopes you defined. Buyers unlock the selected scopes after payment. Scopes may already include project pages, or none yet."
				gap="0.75rem"
			>
				<label class="mdf-create-product__grant-all">
					<input
						type="checkbox"
						checked={draft.grantAll}
						onchange={(e) =>
							patch({
								grantAll: e.currentTarget.checked,
								resourceIds: e.currentTarget.checked ? [] : draft.resourceIds
							})}
					/>
					<span>Grant access to all resources (`*`)</span>
				</label>

				{#if draft.grantAll}
					<p class="mdf-create-product__hint">
						This product unlocks every Access scope (`*`), including scopes added later.
					</p>
				{:else}
					<ProductResourceChecklist
						{resources}
						selectedIds={draft.resourceIds}
						onToggle={toggleResource}
						onToggleAll={toggleSelectAll}
					/>
				{/if}
			</SettingsSection>

			<hr class="mdf-create-product__rule" />

			<SettingsSection title="4. Access Delivery" gap="0.75rem">
				<div class="mdf-create-product__access">
					<div>
						<p class="mdf-create-product__access-title">Automatic Access</p>
						<p class="mdf-create-product__access-desc">
							Generate a key after successful payment.
						</p>
					</div>
					<Badge
						variant="secondary"
						class="rounded-full px-2.5 font-medium mdf-create-product__enabled"
					>
						Enabled
					</Badge>
				</div>
			</SettingsSection>

			<hr class="mdf-create-product__rule" />

			<div class="mdf-create-product__payment-panel">
				<SettingsSection
					title="5. Payment Provider"
					description={needsPayment
						? 'Paid products create a local offer, then sync a listing to the provider.'
						: 'Free products skip provider sync.'}
					gap="0.75rem"
				>
					{#if !needsPayment}
						<p class="mdf-create-product__hint">
							Publish without connecting Creem. You can add a provider later for paid
							products.
						</p>
					{:else if paymentConnection}
						<div class="mdf-create-product__payment-connected">
							<div>
								<p class="mdf-create-product__access-title">Payment Provider</p>
								<p class="mdf-create-product__access-desc">
									Connected · {paymentConnection.modeLabel}
								</p>
							</div>
							<strong>{paymentConnection.providerLabel}</strong>
						</div>
					{:else}
						<ChecklistGroup ariaLabel="Payment provider sync">
							<ChecklistSection
								label="Connect provider"
								description="Enter provider credentials, then Verify — same pattern as automatic DNS setup."
							>
								{#each PAYMENT_PROVIDERS as provider (provider)}
									<ChecklistOption
										name="payment-provider"
										value={provider}
										bind:group={paymentProvider}
										title={paymentProviderLabel(provider)}
										hint={paymentProviderHint(provider)}
										onchange={() => selectPaymentProvider(provider)}
									>
										<div class="mdf-create-product__pay-fields">
											<label class="mdf-create-product__field">
												<span>Name (optional)</span>
												<Input
													class="h-9 w-full"
													value={paymentCredential.label}
													placeholder={paymentProviderLabel(paymentProvider)}
													oninput={(e) => {
														paymentCredential = {
															...paymentCredential,
															label: e.currentTarget.value
														};
														paymentVerified = false;
													}}
												/>
											</label>
											{#each paymentFields as field (field.key)}
												<label class="mdf-create-product__field">
													<span>{field.label}</span>
													{#if field.kind === 'select'}
														<select
															class="mdf-create-product__select"
															value={paymentCredential.values[field.key] ?? ''}
															onchange={(e) => {
																paymentCredential = {
																	...paymentCredential,
																	values: {
																		...paymentCredential.values,
																		[field.key]: e.currentTarget.value
																	}
																};
																paymentVerified = false;
															}}
														>
															{#each field.options ?? [] as option (option.value)}
																<option value={option.value}>{option.label}</option>
															{/each}
														</select>
													{:else}
														<Input
															class="h-9 w-full"
															type={field.secret ? 'password' : 'text'}
															autocomplete="off"
															spellcheck={false}
															value={paymentCredential.values[field.key] ?? ''}
															oninput={(e) => {
																paymentCredential = {
																	...paymentCredential,
																	values: {
																		...paymentCredential.values,
																		[field.key]: e.currentTarget.value
																	}
																};
																paymentVerified = false;
															}}
														/>
													{/if}
												</label>
											{/each}
										</div>
										<div class="mdf-create-product__inline-actions">
											<Button
												type="button"
												variant="outline"
												class="rounded-full"
												disabled={!canVerifyPayment}
												onclick={() => void verifyPayment()}
											>
												{verifyingPayment
													? 'Verifying…'
													: paymentVerified
														? 'Verified'
														: 'Verify'}
											</Button>
											{#if paymentVerified}
												<span class="mdf-create-product__ok">
													<CheckIcon class="size-3.5" aria-hidden="true" />
													Provider credentials look valid
												</span>
											{/if}
										</div>
									</ChecklistOption>
								{/each}
							</ChecklistSection>
						</ChecklistGroup>
					{/if}
				</SettingsSection>
			</div>
		</div>

		<div class="mdf-create-product__footer">
			<Button
				type="button"
				variant="outline"
				size="lg"
				class="rounded-full font-semibold"
				disabled={busy || !draft.name.trim()}
				onclick={() => void onSaveDraft?.()}
			>
				Save Draft
			</Button>
			<Button
				type="button"
				size="lg"
				class="rounded-full font-semibold"
				disabled={!canPublish}
				onclick={() => void onPublish?.()}
			>
				Publish Product
			</Button>
		</div>
	{/if}
</section>

<style>
	.mdf-create-product {
		display: flex;
		flex-direction: column;
		gap: 1.25rem;
		width: 100%;
		max-width: none;
	}

	.mdf-create-product__back {
		border: 0;
		background: transparent;
		padding: 0;
		margin: 0;
		font: inherit;
		font-size: 0.875rem;
		color: var(--muted-foreground);
		cursor: pointer;
		align-self: flex-start;
	}

	.mdf-create-product__back:hover {
		color: var(--foreground);
		text-decoration: underline;
	}

	.mdf-create-product__header {
		display: flex;
		flex-wrap: wrap;
		align-items: flex-start;
		justify-content: space-between;
		gap: 0.75rem 1rem;
	}

	.mdf-create-product__title {
		margin: 0 0 0.4rem;
		font-size: 1.75rem;
		font-weight: 600;
		letter-spacing: -0.03em;
		color: var(--foreground);
	}

	.mdf-create-product__desc {
		margin: 0;
		max-width: 40rem;
		font-size: 0.9375rem;
		color: var(--muted-foreground);
	}

	.mdf-create-product__error {
		margin: 0;
		padding: 0.7rem 0.85rem;
		border-radius: 0.65rem;
		background: color-mix(in oklch, var(--destructive) 12%, var(--background));
		color: var(--destructive);
		font-size: 0.875rem;
	}

	.mdf-create-product__stack {
		display: flex;
		flex-direction: column;
		gap: 1.15rem;
		width: 100%;
	}

	.mdf-create-product__rule {
		margin: 0;
		border: 0;
		border-top: 1px solid var(--border);
	}

	.mdf-create-product__payment-panel {
		padding: 1.15rem 1.2rem 1.25rem;
		border: 1px solid var(--border);
		border-radius: 1rem;
		background: var(--card);
	}

	.mdf-create-product__field {
		display: flex;
		flex-direction: column;
		gap: 0.4rem;
		width: 100%;
		font-size: 0.8125rem;
		font-weight: 600;
		color: var(--muted-foreground);
	}

	.mdf-create-product__radios {
		display: flex;
		flex-direction: column;
		gap: 0.55rem;
	}

	.mdf-create-product__radio {
		display: flex;
		align-items: center;
		gap: 0.5rem;
		margin: 0;
		font-size: 0.875rem;
		font-weight: 500;
		color: var(--foreground);
		cursor: pointer;
	}

	.mdf-create-product__radio input,
	.mdf-create-product__grant-all input,
	.mdf-create-product__scope-row input {
		accent-color: var(--primary);
	}

	.mdf-create-product__select {
		height: 2.5rem;
		width: 100%;
		padding: 0 0.85rem;
		border: 1px solid var(--border);
		border-radius: 9999px;
		background: var(--background);
		color: var(--foreground);
		font: inherit;
		font-size: 0.875rem;
		font-weight: 500;
		box-sizing: border-box;
	}

	.mdf-create-product__grant-all {
		display: flex;
		align-items: center;
		gap: 0.5rem;
		margin: 0;
		font-size: 0.875rem;
		font-weight: 500;
		color: var(--foreground);
		cursor: pointer;
	}

	.mdf-create-product__hint {
		margin: 0;
		font-size: 0.8125rem;
		font-weight: 500;
		color: var(--muted-foreground);
		line-height: 1.45;
	}

	.mdf-create-product__access,
	.mdf-create-product__payment-connected {
		display: flex;
		align-items: center;
		justify-content: space-between;
		gap: 1rem;
	}

	.mdf-create-product__access-title {
		margin: 0;
		font-size: 0.875rem;
		font-weight: 600;
		color: var(--foreground);
	}

	.mdf-create-product__access-desc {
		margin: 0.15rem 0 0;
		font-size: 0.8125rem;
		color: var(--muted-foreground);
	}

	.mdf-create-product__payment-connected strong {
		font-size: 0.875rem;
		font-weight: 700;
		color: var(--foreground);
	}

	:global(.mdf-create-product__enabled) {
		color: color-mix(in oklch, var(--primary) 75%, var(--foreground));
		background: color-mix(in oklch, var(--primary) 12%, var(--secondary));
	}

	.mdf-create-product__pay-fields {
		display: flex;
		flex-direction: column;
		gap: 0.75rem;
	}

	.mdf-create-product__inline-actions {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		gap: 0.65rem;
	}

	.mdf-create-product__ok {
		display: inline-flex;
		align-items: center;
		gap: 0.3rem;
		font-size: 0.8125rem;
		font-weight: 600;
		color: var(--primary);
	}

	.mdf-create-product__progress {
		display: flex;
		flex-direction: column;
		gap: 0.85rem;
		max-width: 36rem;
	}

	.mdf-create-product__log {
		margin-top: 0.1rem;
	}

	.mdf-create-product__footer {
		display: flex;
		flex-wrap: wrap;
		gap: 0.65rem;
		justify-content: flex-end;
	}
</style>
