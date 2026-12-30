<script lang="ts">
	import { untrack } from 'svelte';
	import CheckIcon from '@lucide/svelte/icons/check';
	import { Button } from '../../primitives/button/index.js';
	import { Badge } from '../../primitives/badge/index.js';
	import { Input } from '../../primitives/input/index.js';
	import { Textarea } from '../../primitives/textarea/index.js';
	import { SettingsSection } from '../settings-section/index.js';
	import {
		SettingsImagePicker,
		type SettingsImagePickerCopy
	} from '../settings-image-picker/index.js';
	import {
		ChecklistGroup,
		ChecklistSection,
		ChecklistOption
	} from '../checklist-group/index.js';
	import { BuildProgress, type BuildProgressCopy } from '../build-progress/index.js';
	import { BuildLogSteps } from '../build-log-steps/index.js';
	import type { ImageSearchItem } from '../image-search-dialog/index.js';
	import {
		ProductResourceChecklist,
		type ProductResourceChecklistCopy
	} from '../product-resource-checklist/index.js';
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

	export type CreateProductFlowCopy = {
		back: string;
		title: string;
		description: string;
		statusPublished: string;
		statusPublishing: string;
		statusDraft: string;
		publishProgress: string;
		productPublished: string;
		publishingProduct: string;
		publishedDescription: string;
		publishingDescription: string;
		publishLog: string;
		backToStore: string;
		productInfo: string;
		coverImage: string;
		cover: string;
		changeCover: string;
		uploadCover: string;
		coverClear: string;
		noCoverSelected: string;
		chooseCover: string;
		productName: string;
		productNamePlaceholder: string;
		productDescription: string;
		productDescriptionPlaceholder: string;
		pricing: string;
		pricingModel: string;
		billingInterval: string;
		monthly: string;
		yearly: string;
		price: string;
		pricePlaceholder: string;
		currency: string;
		currencyUsd: string;
		currencyEur: string;
		resourcesTitle: string;
		resourcesDescription: string;
		grantAll: string;
		grantAllHint: string;
		accessDelivery: string;
		automaticAccess: string;
		automaticAccessDescription: string;
		enabled: string;
		paymentProvider: string;
		paymentProviderName: string;
		paymentPaidDescription: string;
		paymentFreeDescription: string;
		paymentFreeHint: string;
		connected: string;
		paymentProviderSync: string;
		connectProvider: string;
		connectProviderDescription: string;
		nameOptional: string;
		verifying: string;
		verified: string;
		verify: string;
		credentialsValid: string;
		saveDraft: string;
		publishProduct: string;
		checklistEmpty: string;
		checklistResources: string;
		checklistSelectAll: string;
		checklistScopesOne: string;
		checklistScopesMany: string;
		billingOneTime: string;
		billingRecurring: string;
		billingFree: string;
		checklistPageOne: string;
		checklistPageMany: string;
		checklistThisProject: string;
		checklistNotInProject: string;
		paymentCreem: string;
		paymentCreemHint: string;
		paymentMode: string;
		paymentModeTest: string;
		paymentModeLive: string;
		paymentApiKey: string;
		paymentWebhookSecret: string;
		paymentWebhookHint: string;
		paymentWebhookUrl: string;
		statusComplete: string;
		statusSkipped: string;
		statusRunning: string;
		statusFailed: string;
		statusPending: string;
	};

	const DEFAULT_COPY: CreateProductFlowCopy = {
		back: '← Store',
		title: 'Create Product',
		description:
			'Configure your product, attach Access resources, and sync checkout with a payment provider.',
		statusPublished: 'Published',
		statusPublishing: 'Publishing',
		statusDraft: 'Draft',
		publishProgress: 'Publish progress',
		productPublished: 'Product published',
		publishingProduct: 'Publishing product',
		publishedDescription: 'Local product created and payment provider sync finished.',
		publishingDescription: 'Creating locally, then syncing to the payment provider…',
		publishLog: 'Product publish progress',
		backToStore: 'Back to Store',
		productInfo: '1. Product Information',
		coverImage: 'Cover image',
		cover: 'Cover',
		changeCover: 'Change cover',
		uploadCover: 'Upload cover',
		coverClear: 'Clear',
		noCoverSelected: 'No cover selected',
		chooseCover: 'Choose product cover',
		productName: 'Product Name',
		productNamePlaceholder: 'Digital Garden Masterclass',
		productDescription: 'Description',
		productDescriptionPlaceholder: 'A practical guide to building your own digital garden.',
		pricing: '2. Pricing',
		pricingModel: 'Pricing Model',
		billingInterval: 'Billing interval',
		monthly: 'Monthly',
		yearly: 'Yearly',
		price: 'Price ({{currency}})',
		pricePlaceholder: '49.00',
		currency: 'Currency',
		currencyUsd: 'USD',
		currencyEur: 'EUR',
		resourcesTitle: '3. Included Resources',
		resourcesDescription:
			'Access scopes you defined. Buyers unlock the selected scopes after payment. Scopes may already include project pages, or none yet.',
		grantAll: 'Grant access to all resources (`*`)',
		grantAllHint: 'This product unlocks every Access scope (`*`), including scopes added later.',
		accessDelivery: '4. Access Delivery',
		automaticAccess: 'Automatic Access',
		automaticAccessDescription: 'Generate a key after successful payment.',
		enabled: 'Enabled',
		paymentProvider: '5. Payment Provider',
		paymentProviderName: 'Payment Provider',
		paymentPaidDescription:
			'Paid products create a local offer, then sync a listing to the provider.',
		paymentFreeDescription: 'Free products skip provider sync.',
		paymentFreeHint:
			'Publish without connecting Creem. You can add a provider later for paid products.',
		connected: 'Connected · {{mode}}',
		paymentProviderSync: 'Payment provider sync',
		connectProvider: 'Connect provider',
		connectProviderDescription:
			'Your last settings are filled in. Change them here whenever you need to.',
		nameOptional: 'Name (optional)',
		verifying: 'Verifying…',
		verified: 'Verified',
		verify: 'Verify',
		credentialsValid: 'Provider credentials look valid',
		saveDraft: 'Save Draft',
		publishProduct: 'Publish Product',
		checklistEmpty: 'No Access scopes yet. Create scopes under Access, then return here.',
		checklistResources: 'Resources',
		checklistSelectAll: 'Select all',
		checklistScopesOne: '1 scope in catalog',
		checklistScopesMany: '{{count}} scopes in catalog',
		billingOneTime: 'One-time payment',
		billingRecurring: 'Recurring subscription',
		billingFree: 'Free product',
		checklistPageOne: '1 page',
		checklistPageMany: '{{count}} pages',
		checklistThisProject: 'This project',
		checklistNotInProject: 'Not in project',
		paymentCreem: 'Creem',
		paymentCreemHint: 'Connect a Creem account so paid products can sync listings and checkout.',
		paymentMode: 'Mode',
		paymentModeTest: 'Test',
		paymentModeLive: 'Live',
		paymentApiKey: 'API key',
		paymentWebhookSecret: 'Webhook secret',
		paymentWebhookHint: 'Leave empty to set up the webhook in Creem automatically.',
		paymentWebhookUrl: 'Webhook URL',
		statusComplete: 'Complete',
		statusSkipped: 'Skipped',
		statusRunning: 'Running',
		statusFailed: 'Failed',
		statusPending: 'Pending'
	};

	interface Props {
		draft?: CreateProductDraft;
		resources?: ProductResourceChoice[];
		coverImages?: ImageSearchItem[];
		coverSrc?: string | null;
		paymentConnection?: PaymentConnectionSummary | null;
		savedPaymentCredential?: PaymentCredentialDraft | null;
		mode?: CreateProductMode;
		publishPercentage?: number;
		publishMessage?: string;
		publishPhases?: ProductPublishPhase[];
		error?: string;
		busy?: boolean;
		verifyingPayment?: boolean;
		class?: string;
		copy?: Partial<CreateProductFlowCopy>;
		checklistCopy?: Partial<ProductResourceChecklistCopy>;
		imagePickerCopy?: Partial<SettingsImagePickerCopy>;
		progressCopy?: Partial<BuildProgressCopy>;
		onBack?: () => void;
		onDraftChange?: (draft: CreateProductDraft) => void;
		onVerifyPayment?: (input: {
			provider: PaymentProviderId;
			credential: PaymentCredentialDraft;
		}) => void | Promise<void | PaymentCredentialDraft | null>;
		onPublish?: () => void | Promise<void>;
		onDone?: () => void;
	}

	let {
		draft = $bindable(emptyCreateProductDraft()),
		resources = [],
		coverImages = [],
		coverSrc = null,
		paymentConnection = null,
		savedPaymentCredential = null,
		mode = 'edit',
		publishPercentage = 0,
		publishMessage = '',
		publishPhases = [],
		error = '',
		busy = false,
		verifyingPayment = false,
		class: className,
		copy,
		checklistCopy,
		imagePickerCopy,
		progressCopy,
		onBack,
		onDraftChange,
		onVerifyPayment,
		onPublish,
		onDone
	}: Props = $props();

	const labels = $derived({ ...DEFAULT_COPY, ...copy });

	let paymentProvider = $state<PaymentProviderId>('creem');
	let paymentCredential = $state<PaymentCredentialDraft>(emptyPaymentCredentialDraft('creem'));
	let paymentVerified = $state(false);
	let paymentTouched = $state(false);

	$effect(() => {
		const saved = savedPaymentCredential;
		if (paymentTouched || !saved) return;
		untrack(() => {
			paymentCredential = { label: saved.label, values: { ...saved.values } };
		});
	});

	const paymentFields = $derived(
		paymentCredentialFieldsFor(paymentProvider).map((field) => {
			if (field.key === 'mode') {
				return {
					...field,
					label: labels.paymentMode,
					options: (field.options ?? []).map((option) => ({
						...option,
						label:
							option.value === 'live'
								? labels.paymentModeLive
								: option.value === 'test'
									? labels.paymentModeTest
									: option.label
					}))
				};
			}
			if (field.key === 'apiKey') return { ...field, label: labels.paymentApiKey };
			if (field.key === 'webhookSecret') return { ...field, label: labels.paymentWebhookSecret };
			return field;
		})
	);

	function paymentProviderCopyLabel(provider: PaymentProviderId) {
		return provider === 'creem' ? labels.paymentCreem : paymentProviderLabel(provider);
	}

	function paymentProviderCopyHint(provider: PaymentProviderId) {
		return provider === 'creem' ? labels.paymentCreemHint : paymentProviderHint(provider);
	}
	const needsPayment = $derived(draft.billing !== 'free');
	const paymentComplete = $derived(paymentCredentialsComplete(paymentProvider, paymentCredential));
	const paymentReady = $derived(
		paymentVerified ||
			(!paymentTouched && Boolean(paymentConnection) && paymentConnection?.ready !== false && paymentComplete)
	);
	const canVerifyPayment = $derived(needsPayment && paymentComplete && !verifyingPayment);

	const canPublish = $derived.by(() => {
		if (busy || mode !== 'edit') return false;
		if (!draft.name.trim()) return false;
		if (!draft.grantAll && draft.resourceIds.length === 0) return false;
		if (needsPayment) {
			const major = Number(draft.amount);
			if (!Number.isFinite(major) || major < 1) return false;
			if (!paymentComplete || verifyingPayment) return false;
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
		paymentTouched = false;
		paymentCredential = savedPaymentCredential
			? { label: savedPaymentCredential.label, values: { ...savedPaymentCredential.values } }
			: emptyPaymentCredentialDraft(id);
		paymentVerified = false;
	}

	function setPaymentValue(key: string, value: string) {
		const values = { ...paymentCredential.values, [key]: value };
		// A webhook secret belongs to one Creem account and mode.
		const saved = savedPaymentCredential?.values;
		const savedSecret = saved?.webhookSecret ?? '';
		if (key !== 'webhookSecret' && saved && savedSecret) {
			const sameAccount =
				values.mode === saved.mode && (values.apiKey ?? '').trim() === (saved.apiKey ?? '').trim();
			if (!sameAccount && values.webhookSecret === savedSecret) values.webhookSecret = '';
			else if (sameAccount && !values.webhookSecret) values.webhookSecret = savedSecret;
		}
		paymentCredential = { ...paymentCredential, values };
		paymentVerified = false;
		paymentTouched = true;
	}

	async function verifyPayment(): Promise<boolean> {
		if (!canVerifyPayment) return false;
		try {
			const saved = await onVerifyPayment?.({
				provider: paymentProvider,
				credential: {
					label: paymentCredential.label,
					values: { ...paymentCredential.values }
				}
			});
			if (saved) paymentCredential = { label: saved.label, values: { ...saved.values } };
			paymentVerified = true;
			return true;
		} catch {
			paymentVerified = false;
			return false;
		}
	}

	async function publish() {
		if (needsPayment && !paymentReady && !(await verifyPayment())) return;
		await onPublish?.();
	}
</script>

<section
	class={cn('mdf-create-product', className)}
	aria-labelledby="create-product-heading"
	data-slot="create-product-flow"
>
	{#if onBack}
		<button type="button" class="mdf-create-product__back" onclick={onBack}>{labels.back}</button>
	{/if}

	<header class="mdf-create-product__header">
		<div class="mdf-create-product__intro">
			<h1 id="create-product-heading" class="mdf-create-product__title">{labels.title}</h1>
			<p class="mdf-create-product__desc">
				{labels.description}
			</p>
		</div>
		{#if mode === 'done' || mode === 'publishing'}
			<Badge variant="secondary" class="rounded-full px-2.5 font-medium">
				{mode === 'done' ? labels.statusPublished : labels.statusPublishing}
			</Badge>
		{/if}
	</header>

	{#if error}
		<p class="mdf-create-product__error" role="alert">{error}</p>
	{/if}

	{#if mode === 'publishing' || mode === 'done'}
		<section class="mdf-create-product__progress" aria-label={labels.publishProgress}>
			<BuildProgress
				kind="publish"
				title={mode === 'done' ? labels.productPublished : labels.publishingProduct}
				description={publishMessage ||
					(mode === 'done' ? labels.publishedDescription : labels.publishingDescription)}
				percentage={publishPercentage}
				error={undefined}
				copy={progressCopy}
			/>
			{#if logSteps.length > 0}
				<div class="mdf-create-product__log">
					<BuildLogSteps
						steps={logSteps}
						ariaLabel={labels.publishLog}
						statusCopy={{
							complete: labels.statusComplete,
							skipped: labels.statusSkipped,
							running: labels.statusRunning,
							failed: labels.statusFailed,
							pending: labels.statusPending
						}}
					/>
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
						{labels.backToStore}
					</Button>
				</div>
			{/if}
		</section>
	{:else}
		<div class="mdf-create-product__stack">
			<SettingsSection title={labels.productInfo} gap="0.85rem">
				<div class="mdf-create-product__field">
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
						onChange={(path) => patch({ imagePath: path })}
					/>
				</div>
				<label class="mdf-create-product__field">
					<span>{labels.productName}</span>
					<Input
						class="h-10 rounded-full w-full"
						placeholder={labels.productNamePlaceholder}
						value={draft.name}
						oninput={(e) => patch({ name: e.currentTarget.value })}
					/>
				</label>
				<label class="mdf-create-product__field">
					<span>{labels.productDescription}</span>
					<Textarea
						class="min-h-24 rounded-xl w-full"
						placeholder={labels.productDescriptionPlaceholder}
						value={draft.description}
						oninput={(e) => patch({ description: e.currentTarget.value })}
					/>
				</label>
			</SettingsSection>

			<hr class="mdf-create-product__rule" />

			<SettingsSection title={labels.pricing} gap="0.85rem">
				<div class="mdf-create-product__field">
					<span>{labels.pricingModel}</span>
					<div class="mdf-create-product__radios" role="radiogroup" aria-label={labels.pricingModel}>
						{#each (['one_time', 'recurring', 'free'] as ProductBillingModel[]) as model (model)}
							<label class="mdf-create-product__radio">
								<input
									type="radio"
									name="product-billing"
									value={model}
									checked={draft.billing === model}
									onchange={() => setBilling(model)}
								/>
								<span>{productBillingLabel(model, {
									one_time: labels.billingOneTime,
									recurring: labels.billingRecurring,
									free: labels.billingFree
								})}</span>
							</label>
						{/each}
					</div>
				</div>

				{#if draft.billing !== 'free'}
					{#if draft.billing === 'recurring'}
						<label class="mdf-create-product__field">
							<span>{labels.billingInterval}</span>
							<select
								class="mdf-create-product__select"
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
					<label class="mdf-create-product__field">
						<span>{labels.price.replace('{{currency}}', draft.currency)}</span>
						<Input
							class="h-10 rounded-full w-full"
							inputmode="decimal"
							placeholder={labels.pricePlaceholder}
							value={draft.amount}
							oninput={(e) => patch({ amount: e.currentTarget.value })}
						/>
					</label>
					<label class="mdf-create-product__field">
						<span>{labels.currency}</span>
						<select
							class="mdf-create-product__select"
							value={draft.currency}
							onchange={(e) =>
								patch({
									currency: e.currentTarget.value === 'EUR' ? 'EUR' : 'USD'
								})}
						>
							<option value="USD">{labels.currencyUsd}</option>
							<option value="EUR">{labels.currencyEur}</option>
						</select>
					</label>
				{/if}
			</SettingsSection>

			<hr class="mdf-create-product__rule" />

			<SettingsSection
				title={labels.resourcesTitle}
				description={labels.resourcesDescription}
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
					<span>{labels.grantAll}</span>
				</label>

				{#if draft.grantAll}
					<p class="mdf-create-product__hint">
						{labels.grantAllHint}
					</p>
				{:else}
					<ProductResourceChecklist
						{resources}
						selectedIds={draft.resourceIds}
						copy={{
							empty: labels.checklistEmpty,
							resources: labels.checklistResources,
							selectAll: labels.checklistSelectAll,
							scopesOne: labels.checklistScopesOne,
							scopesMany: labels.checklistScopesMany,
							pageOne: labels.checklistPageOne,
							pageMany: labels.checklistPageMany,
							thisProject: labels.checklistThisProject,
							notInProject: labels.checklistNotInProject,
							...checklistCopy
						}}
						onToggle={toggleResource}
						onToggleAll={toggleSelectAll}
					/>
				{/if}
			</SettingsSection>

			<hr class="mdf-create-product__rule" />

			<SettingsSection title={labels.accessDelivery} gap="0.75rem">
				<div class="mdf-create-product__access">
					<div>
						<p class="mdf-create-product__access-title">{labels.automaticAccess}</p>
						<p class="mdf-create-product__access-desc">
							{labels.automaticAccessDescription}
						</p>
					</div>
					<Badge
						variant="secondary"
						class="rounded-full px-2.5 font-medium mdf-create-product__enabled"
					>
						{labels.enabled}
					</Badge>
				</div>
			</SettingsSection>

			<hr class="mdf-create-product__rule" />

			<div class="mdf-create-product__payment-panel">
				<SettingsSection
					title={labels.paymentProvider}
					description={needsPayment
						? labels.paymentPaidDescription
						: labels.paymentFreeDescription}
					gap="0.75rem"
				>
					{#if !needsPayment}
						<p class="mdf-create-product__hint">
							{labels.paymentFreeHint}
						</p>
					{:else}
						{#if paymentConnection && paymentReady}
						<div class="mdf-create-product__payment-connected">
							<div>
								<p class="mdf-create-product__access-title">{labels.paymentProviderName}</p>
								<p class="mdf-create-product__access-desc">
									{labels.connected.replace('{{mode}}', paymentConnection.modeLabel)}
								</p>
							</div>
							<strong>{paymentConnection.providerLabel}</strong>
						</div>
						{/if}
						<ChecklistGroup ariaLabel={labels.paymentProviderSync}>
							<ChecklistSection
								label={labels.connectProvider}
								description={labels.connectProviderDescription}
							>
								{#each PAYMENT_PROVIDERS as provider (provider)}
									<ChecklistOption
										name="payment-provider"
										value={provider}
										bind:group={paymentProvider}
										title={paymentProviderCopyLabel(provider)}
										hint={paymentProviderCopyHint(provider)}
										onchange={() => selectPaymentProvider(provider)}
									>
										<div class="mdf-create-product__pay-fields">
											<label class="mdf-create-product__field">
												<span>{labels.nameOptional}</span>
												<Input
													class="h-9 w-full"
													value={paymentCredential.label}
													placeholder={paymentProviderCopyLabel(paymentProvider)}
													oninput={(e) => {
														paymentCredential = {
															...paymentCredential,
															label: e.currentTarget.value
														};
														paymentVerified = false;
														paymentTouched = true;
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
																setPaymentValue(field.key, e.currentTarget.value);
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
																setPaymentValue(field.key, e.currentTarget.value);
															}}
														/>
													{/if}
												</label>
											{/each}
											<p class="mdf-create-product__hint">{labels.paymentWebhookHint}</p>
											{#if paymentConnection?.webhookUrl}
												<label class="mdf-create-product__field">
													<span>{labels.paymentWebhookUrl}</span>
													<Input class="h-9 w-full" readonly value={paymentConnection.webhookUrl} />
												</label>
											{/if}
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
													? labels.verifying
													: paymentReady
														? labels.verified
														: labels.verify}
											</Button>
											{#if paymentReady}
												<span class="mdf-create-product__ok">
													<CheckIcon class="size-3.5" aria-hidden="true" />
													{labels.credentialsValid}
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
				size="lg"
				class="rounded-full font-semibold"
				disabled={!canPublish}
				onclick={() => void publish()}
			>
				{labels.publishProduct}
			</Button>
		</div>
	{/if}
</section>

<style>
	:global(.mdf-save-spinner) {
		animation: mdf-save-spin 0.8s linear infinite;
	}

	@keyframes mdf-save-spin {
		to {
			transform: rotate(360deg);
		}
	}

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
		color: var(--mdf-muted-foreground);
		cursor: pointer;
		align-self: flex-start;
	}

	.mdf-create-product__back:hover {
		color: var(--mdf-foreground);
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
		color: var(--mdf-foreground);
	}

	.mdf-create-product__desc {
		margin: 0;
		max-width: 40rem;
		font-size: 0.9375rem;
		color: var(--mdf-muted-foreground);
	}

	.mdf-create-product__error {
		margin: 0;
		padding: 0.7rem 0.85rem;
		border-radius: 0.65rem;
		background: color-mix(in oklch, var(--mdf-danger) 12%, var(--mdf-background));
		color: var(--mdf-danger);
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
		border-top: 1px solid var(--mdf-border);
	}

	.mdf-create-product__payment-panel {
		padding: 1.15rem 1.2rem 1.25rem;
		border: 1px solid var(--mdf-border);
		border-radius: 1rem;
		background: var(--mdf-surface);
	}

	.mdf-create-product__field {
		display: flex;
		flex-direction: column;
		gap: 0.4rem;
		width: 100%;
		font-size: 0.8125rem;
		font-weight: 600;
		color: var(--mdf-muted-foreground);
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
		color: var(--mdf-foreground);
		cursor: pointer;
	}

	.mdf-create-product__radio input,
	.mdf-create-product__grant-all input,
	.mdf-create-product__scope-row input {
		accent-color: var(--mdf-primary);
	}

	.mdf-create-product__select {
		height: 2.5rem;
		width: 100%;
		padding: 0 0.85rem;
		border: 1px solid var(--mdf-border);
		border-radius: 9999px;
		background: var(--mdf-background);
		color: var(--mdf-foreground);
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
		color: var(--mdf-foreground);
		cursor: pointer;
	}

	.mdf-create-product__hint {
		margin: 0;
		font-size: 0.8125rem;
		font-weight: 500;
		color: var(--mdf-muted-foreground);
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
		color: var(--mdf-foreground);
	}

	.mdf-create-product__access-desc {
		margin: 0.15rem 0 0;
		font-size: 0.8125rem;
		color: var(--mdf-muted-foreground);
	}

	.mdf-create-product__payment-connected strong {
		font-size: 0.875rem;
		font-weight: 700;
		color: var(--mdf-foreground);
	}

	:global(.mdf-create-product__enabled) {
		color: color-mix(in oklch, var(--mdf-primary) 75%, var(--mdf-foreground));
		background: color-mix(in oklch, var(--mdf-primary) 12%, var(--secondary));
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
		color: var(--mdf-primary);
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
