/** Presentation models for Access — no fetch / host APIs. */

export type AccessMetric = {
	id: string;
	label: string;
	value: string;
	hint?: string;
	tone?: 'neutral' | 'down' | 'up';
};

export type AccessViewTab = 'grants' | 'keys';

export type AccessGrantStatus =
	| 'active'
	| 'pending'
	| 'expired'
	| 'revoked'
	| 'expiring_soon';

/**
 * Person-centric grant row — who can access which resources, and with how many keys.
 */
export type AccessGrantRow = {
	id: string;
	personName?: string;
	personEmail: string;
	/** Primary resource / product title */
	resourcesTitle: string;
	/** e.g. "3 Resources · Digital Garden + Knowledge Base" */
	resourcesDetail: string;
	keyCount: number;
	sourceLabel: string;
	grantedAtLabel: string;
	status: AccessGrantStatus;
};

export type AccessKeyStatus = 'active' | 'paused' | 'revoked';

/**
 * Key-centric row — whether the key is assigned to a person (best practice) or not.
 */
export type AccessKeyRow = {
	id: string;
	label: string;
	secretHint?: string | null;
	status: AccessKeyStatus;
	kind?: string;
	/** Soft assignment via label/note — null means unassigned */
	assignedName?: string | null;
	assignedEmail?: string | null;
	grantsSummary: string[];
	expiresAtLabel?: string | null;
	/** Expiration timestamp, used to prefill the extend dialog. */
	expiresAt?: number | null;
	createdAtLabel?: string;
};

export type AccessOverview = {
	metrics: AccessMetric[];
	grants: AccessGrantRow[];
	keys: AccessKeyRow[];
};

export type AccessKeyAction =
	| 'copy'
	| 'edit-grants'
	| 'pause'
	| 'resume'
	| 'extend'
	| 'reissue'
	| 'revoke'
	| 'assign';

export function accessGrantStatusLabel(
	status: AccessGrantStatus,
	copy?: Partial<Record<AccessGrantStatus, string>>
): string {
	switch (status) {
		case 'active':
			return copy?.active ?? 'Active';
		case 'pending':
			return copy?.pending ?? 'Pending';
		case 'expired':
			return copy?.expired ?? 'Expired';
		case 'revoked':
			return copy?.revoked ?? 'Revoked';
		case 'expiring_soon':
			return copy?.expiring_soon ?? 'Expiring soon';
	}
}

export function accessKeyStatusLabel(
	status: AccessKeyStatus,
	copy?: Partial<Record<AccessKeyStatus, string>>
): string {
	switch (status) {
		case 'active':
			return copy?.active ?? 'Active';
		case 'paused':
			return copy?.paused ?? 'Paused';
		case 'revoked':
			return copy?.revoked ?? 'Revoked';
	}
}

export function accessPersonPrimary(row: { personName?: string; personEmail: string }): string {
	return row.personName?.trim() || row.personEmail;
}

export function accessKeyAssignedLabel(key: AccessKeyRow): string {
	if (key.assignedEmail || key.assignedName) {
		return key.assignedName?.trim() || key.assignedEmail || 'Assigned';
	}
	return 'Unassigned';
}

export function accessKeyIsAssigned(key: AccessKeyRow): boolean {
	return Boolean(key.assignedEmail?.trim() || key.assignedName?.trim());
}

/**
 * Scope / resource choice — same shape as ProductResourceChoice
 * (listScopes / create product checklist).
 */
export type AccessResourceChoice = {
	id: string;
	slug: string;
	name: string;
	pageCount: number;
	inProject: boolean;
	/** Title of the project that owns this resource, from its configuration (Manage / Branding). */
	projectTitle?: string;
};

export type AccessPersonSuggestion = {
	id: string;
	email: string;
	name?: string;
};

/**
 * Shared editor for:
 * - create (Grant Access page): optional person + resources → new KEY
 * - edit-grant (Grants sheet): person locked, pick KEY, edit resources
 * - edit-key (Keys sheet): key locked, edit person + resources
 */
export type AccessKeyEditorMode = 'create' | 'edit-grant' | 'edit-key';

export type AccessKeyChoice = {
	id: string;
	label: string;
	secretHint?: string | null;
	resourceIds: string[];
	expiresAtLabel?: string | null;
};

export type GrantAccessDuration = 'lifetime' | 'expires';

export type AccessKeyEditorDraft = {
	personEmail: string;
	personName: string;
	/** Selected / locked key id (empty on create). */
	keyId: string;
	resourceIds: string[];
	duration: GrantAccessDuration;
	/** YYYY-MM-DD when duration === 'expires' (create only). */
	expiresAt: string;
	reason: string;
};

/** @deprecated Prefer AccessKeyEditorDraft — kept for create-flow call sites. */
export type GrantAccessDraft = AccessKeyEditorDraft;

export type GrantAccessResult = {
	keyId: string;
	label: string;
	secret: string;
	secretGrouped?: string;
	personEmail?: string;
	personName?: string;
	resourceCount: number;
	durationLabel: string;
	grantsSummary: string[];
};

export type GrantAccessOptions = {
	people: AccessPersonSuggestion[];
	resources: AccessResourceChoice[];
};

export type AccessKeyEditorSaveResult = {
	keyId: string;
	personEmail?: string;
	personName?: string;
	resourceCount: number;
	grantsSummary: string[];
};

export function emptyAccessKeyEditorDraft(
	partial?: Partial<AccessKeyEditorDraft>
): AccessKeyEditorDraft {
	return {
		personEmail: '',
		personName: '',
		keyId: '',
		resourceIds: [],
		duration: 'lifetime',
		expiresAt: '',
		reason: '',
		...partial
	};
}

export function emptyGrantAccessDraft(): AccessKeyEditorDraft {
	return emptyAccessKeyEditorDraft();
}

/** Same meta line as create product resource checklist. */
export function accessResourceMeta(resource: AccessResourceChoice): string {
	const bound = resource.projectTitle?.trim() || (resource.inProject ? 'This project' : 'Not in project');
	return `${resource.slug} · ${bound}`;
}

export function accessKeyChoiceLabel(key: AccessKeyChoice): string {
	const hint = key.secretHint ? ` · •••• ${key.secretHint}` : '';
	return `${key.label}${hint}`;
}
