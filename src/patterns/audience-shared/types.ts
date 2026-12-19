/** Presentation models for Audience — no fetch / host APIs. */

export type AudiencePersonTag = 'subscriber' | 'customer' | 'member';

export type AudienceMetricTone = 'neutral' | 'down' | 'up';

export type AudienceMetric = {
	id: string;
	label: string;
	value: string;
	hint?: string;
	tone?: AudienceMetricTone;
};

export type AudiencePersonRow = {
	id: string;
	/** Display name when known; omit for email-only contacts. */
	name?: string;
	email: string;
	tags: AudiencePersonTag[];
	addedAtLabel: string;
	sourceLabel?: string;
};

/** Create a Business Audience contact (email required). */
export type AudiencePersonDraft = {
	email: string;
	name?: string;
};

export type AudienceOrderRow = {
	id: string;
	title: string;
	amountLabel: string;
	statusLabel: string;
	placedAtLabel: string;
};

export type AudienceResourceKind = 'pdf' | 'folder' | 'page' | 'other';

export type AudienceResourceRow = {
	id: string;
	title: string;
	kind: AudienceResourceKind;
	/** Access key that grants this resource */
	keyLabel: string;
	grantedAtLabel: string;
};

export type AudiencePersonDetail = AudiencePersonRow & {
	orders: AudienceOrderRow[];
	resources: AudienceResourceRow[];
};

export type AudienceOverview = {
	metrics: AudienceMetric[];
	people: AudiencePersonRow[];
};

export function audienceTagLabel(tag: AudiencePersonTag): string {
	switch (tag) {
		case 'subscriber':
			return 'Subscriber';
		case 'customer':
			return 'Custom';
		case 'member':
			return 'Member';
	}
}

export function audienceResourceKindLabel(kind: AudienceResourceKind): string {
	switch (kind) {
		case 'pdf':
			return 'PDF';
		case 'folder':
			return 'Folder';
		case 'page':
			return 'Page';
		case 'other':
			return 'Resource';
	}
}

/** Initials for avatar: name first, else first letter of email local-part. */
export function audiencePersonInitials(person: Pick<AudiencePersonRow, 'name' | 'email'>): string {
	const name = person.name?.trim();
	if (name) {
		const parts = name.split(/\s+/).filter(Boolean);
		const letters = parts
			.slice(0, 2)
			.map((p) => p[0])
			.join('')
			.toUpperCase();
		if (letters) return letters;
	}
	const local = person.email.split('@')[0]?.trim() ?? '';
	return (local[0] ?? '?').toUpperCase();
}

export function audiencePersonPrimaryLabel(
	person: Pick<AudiencePersonRow, 'name' | 'email'>
): string {
	const name = person.name?.trim();
	return name || person.email;
}

export function audiencePersonSecondaryLabel(
	person: Pick<AudiencePersonRow, 'name' | 'email'>
): string | null {
	const name = person.name?.trim();
	return name ? person.email : null;
}
