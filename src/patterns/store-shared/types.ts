/** Presentation models for Store — no fetch / host APIs. */

export type StoreMetric = {
	id: string;
	label: string;
	value: string;
	hint?: string;
	tone?: 'neutral' | 'down' | 'up';
};

export type StoreProductKind = 'digital' | 'subscription';

export type StoreProductCard = {
	id: string;
	name: string;
	/** Collection / site label, e.g. "Digital Garden" */
	collectionLabel: string;
	resourceCount: number;
	kind: StoreProductKind;
	/** Formatted price, e.g. "$49.00" or "$9.00/mo" */
	priceLabel: string;
	salesLabel: string;
	/** Product description shown under the title. */
	description?: string;
	/** Names of the Access resources this product unlocks. */
	resourceNames?: string[];
	imageUrl?: string;
	coverTone?: number;
};

export type StoreOverview = {
	metrics: StoreMetric[];
	products: StoreProductCard[];
};

/** Per-provider listing sync — Creem today, more platforms later. */
export type ProductListingSyncStatus = 'synced' | 'pending' | 'failed' | 'not_connected';

export type ProductProviderListing = {
	providerId: PaymentProviderId | string;
	providerLabel: string;
	modeLabel?: string;
	syncStatus: ProductListingSyncStatus;
	/** Optional provider product ref / SKU */
	refLabel?: string;
};

/** Editable product opened from a store card sheet. */
export type StoreProductDetail = {
	id: string;
	name: string;
	description: string;
	imagePath: string;
	imageUrl?: string;
	billing: ProductBillingModel;
	interval: ProductInterval;
	amount: string;
	currency: ProductCurrency;
	resourceIds: string[];
	grantAll: boolean;
	priceLabel: string;
	salesLabel: string;
	listings: ProductProviderListing[];
};

/** Mirrors CreateOfferModal billing (+ free for MVP UI). */
export type ProductBillingModel = 'one_time' | 'recurring' | 'free';

export type ProductInterval = 'month' | 'year';

export type ProductCurrency = 'USD' | 'EUR';

/**
 * Access scope choice — mirrors listOfferScopeChoices / listScopes.
 * Creators define scopes; pages may be bound later (pageCount can be 0).
 */
export type ProductResourceChoice = {
	/** Same as slug — stable checkbox id */
	id: string;
	slug: string;
	name: string;
	/** Protected pages currently bound to this scope */
	pageCount: number;
	/** true when scope is in this project's catalog */
	inProject: boolean;
	/** Title of the project that owns this resource, from its configuration (Manage / Branding). */
	projectTitle?: string;
};

export type ProductPublishPhaseId =
	| 'validate'
	| 'create'
	| 'queue'
	| 'sync'
	| 'ready';

export type ProductPublishPhase = {
	id: ProductPublishPhaseId;
	label: string;
	status: 'complete' | 'running' | 'pending' | 'failed' | 'skipped';
};

export type CreateProductMode = 'edit' | 'publishing' | 'done';

export type PaymentProviderId = 'creem';

export type PaymentCredentialField = {
	key: string;
	label: string;
	secret?: boolean;
	kind?: 'text' | 'select';
	options?: Array<{ value: string; label: string }>;
};

export type PaymentCredentialDraft = {
	label: string;
	values: Record<string, string>;
};

export type PaymentConnectionSummary = {
	id: string;
	providerId: PaymentProviderId;
	providerLabel: string;
	modeLabel: string;
	/** Callback URL registered at the payment provider. */
	webhookUrl?: string;
	/** True when this device holds the credentials and webhook secret for this connection. */
	ready?: boolean;
};

export type CreateProductDraft = {
	name: string;
	description: string;
	/** Vault-relative cover path (same pattern as offer image). */
	imagePath: string;
	billing: ProductBillingModel;
	interval: ProductInterval;
	amount: string;
	currency: ProductCurrency;
	/** Selected scope slugs/ids (ignored when grantAll). */
	resourceIds: string[];
	grantAll: boolean;
};

export type CreateProductOptions = {
	resources: ProductResourceChoice[];
	/** Existing account-level payment connection, if any. */
	paymentConnection: PaymentConnectionSummary | null;
	/** Creem fields previously saved on this device. */
	savedPaymentCredential: PaymentCredentialDraft | null;
	/** Vault images available for cover picker */
	coverImages: Array<{ path: string; src: string }>;
};

export function storeProductKindLabel(kind: StoreProductKind): string {
	switch (kind) {
		case 'digital':
			return 'Digital product';
		case 'subscription':
			return 'Subscription';
	}
}

export function storeResourceCountLabel(count: number): string {
	return count === 1 ? '1 Resource' : `${count} Resources`;
}

export function emptyCreateProductDraft(): CreateProductDraft {
	return {
		name: '',
		description: '',
		imagePath: '',
		billing: 'one_time',
		interval: 'month',
		amount: '49.00',
		currency: 'USD',
		resourceIds: [],
		grantAll: false
	};
}

export function productPublishPhases(needsProviderSync: boolean): ProductPublishPhase[] {
	const phases: ProductPublishPhase[] = [
		{ id: 'validate', label: 'Validate product', status: 'pending' },
		{ id: 'create', label: 'Create product locally', status: 'pending' }
	];
	if (needsProviderSync) {
		phases.push(
			{ id: 'queue', label: 'Queue provider listing', status: 'pending' },
			{ id: 'sync', label: 'Sync to payment provider', status: 'pending' }
		);
	} else {
		phases.push(
			{ id: 'queue', label: 'Queue provider listing', status: 'skipped' },
			{ id: 'sync', label: 'Sync to payment provider', status: 'skipped' }
		);
	}
	phases.push({ id: 'ready', label: 'Ready', status: 'pending' });
	return phases;
}

export type ProductResourceMetaCopy = {
	pageOne: string;
	pageMany: string;
	thisProject: string;
	notInProject: string;
};

export function productResourceMeta(
	resource: ProductResourceChoice,
	copy?: Partial<ProductResourceMetaCopy>
): string {
	const labels = {
		pageOne: '1 page',
		pageMany: '{{count}} pages',
		thisProject: 'This project',
		notInProject: 'Not in project',
		...copy
	};
	const bound =
		resource.projectTitle?.trim() || (resource.inProject ? labels.thisProject : labels.notInProject);
	return `${resource.slug} · ${bound}`;
}

export function productListingSyncLabel(
	status: ProductListingSyncStatus,
	copy?: Partial<Record<ProductListingSyncStatus, string>>
): string {
	switch (status) {
		case 'synced':
			return copy?.synced ?? 'Synced';
		case 'pending':
			return copy?.pending ?? 'Pending';
		case 'failed':
			return copy?.failed ?? 'Sync failed';
		case 'not_connected':
			return copy?.not_connected ?? 'Not connected';
	}
}

export const PAYMENT_PROVIDERS: PaymentProviderId[] = ['creem'];

export function paymentProviderLabel(id: PaymentProviderId): string {
	switch (id) {
		case 'creem':
			return 'Creem';
	}
}

export function paymentProviderHint(id: PaymentProviderId): string {
	switch (id) {
		case 'creem':
			return 'Connect a Creem account so paid products can sync listings and checkout.';
	}
}

export function paymentCredentialFieldsFor(
	provider: PaymentProviderId
): PaymentCredentialField[] {
	switch (provider) {
		case 'creem':
			return [
				{
					key: 'mode',
					label: 'Mode',
					kind: 'select',
					options: [
						{ value: 'test', label: 'Test' },
						{ value: 'live', label: 'Live' }
					]
				},
				{ key: 'apiKey', label: 'API key', secret: true },
				{ key: 'webhookSecret', label: 'Webhook secret', secret: true }
			];
	}
}

export function emptyPaymentCredentialDraft(
	provider: PaymentProviderId = 'creem'
): PaymentCredentialDraft {
	const values: Record<string, string> = {};
	for (const field of paymentCredentialFieldsFor(provider)) {
		if (field.kind === 'select' && field.options?.[0]) {
			values[field.key] = field.options[0].value;
		}
	}
	return { label: '', values };
}

export function paymentCredentialsComplete(
	provider: PaymentProviderId,
	draft: PaymentCredentialDraft
): boolean {
	return paymentCredentialFieldsFor(provider).every((field) => {
		if (field.key === 'webhookSecret') {
			// Optional until provider returns webhook_secret_required.
			return true;
		}
		return (draft.values[field.key] ?? '').trim().length > 0;
	});
}

export function productBillingLabel(
	billing: ProductBillingModel,
	copy?: Partial<Record<ProductBillingModel, string>>
): string {
	switch (billing) {
		case 'one_time':
			return copy?.one_time ?? 'One-time payment';
		case 'recurring':
			return copy?.recurring ?? 'Recurring subscription';
		case 'free':
			return copy?.free ?? 'Free product';
	}
}
