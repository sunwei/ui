/** Presentation models for Campaigns — no fetch / host APIs. */

export type CampaignMetric = {
	id: string;
	label: string;
	value: string;
	/** Secondary line under the number (e.g. "Campaigns", "Total delivered") */
	hint?: string;
	tone?: 'neutral' | 'down' | 'up';
};

export type CampaignStatus = 'sending' | 'delivered' | 'failed' | 'paused' | 'draft';

export type CampaignRow = {
	id: string;
	name: string;
	/** Recipients source — subscribe form title, or other mix label */
	sourceLabel: string;
	sentAtLabel: string;
	recipientsCount: number;
	status: CampaignStatus;
	statusLabel?: string;
	/** Live delivery counters while status === 'sending' */
	delivery?: CampaignDeliveryStats;
};

/** Mirrors real newsletter progress: sent / delivered / failed / queued. */
export type CampaignDeliveryStats = {
	total: number;
	sent: number;
	delivered: number;
	failed: number;
	queued: number;
	sending: number;
};

export type CampaignFormOption = {
	id: string;
	title: string;
	subscriberCount: number;
	/** Optional site / project context */
	siteLabel?: string;
	/** Default site name and public URL for emails sent to this audience. */
	siteName?: string;
	siteUrl?: string;
};

export type CampaignThemeOption = {
	id: string;
	label: string;
};

export type CampaignFileOption = {
	id: string;
	/** Vault-relative path used for search + display */
	path: string;
	title?: string;
};

export type CampaignSenderOption = {
	id: string;
	/** Full from address, e.g. newsletter@mail.example.com */
	fromEmail: string;
	fromName: string;
	replyTo?: string;
	domainHost: string;
};

/** Verified newsletter domain the composer can send from. */
export type CampaignEmailDomainOption = {
	id: string;
	domain: string;
};

export type CampaignSendPhaseId =
	| 'prepare'
	| 'render'
	| 'upload'
	| 'enqueue'
	| 'deliver'
	| 'ready';

export type CampaignSendPhase = {
	id: CampaignSendPhaseId;
	label: string;
	status: 'complete' | 'running' | 'pending' | 'failed' | 'skipped';
};

export type CampaignJobDetail = {
	id: string;
	name: string;
	subject: string;
	sourceLabel: string;
	fromEmail: string;
	status: CampaignStatus;
	phases: CampaignSendPhase[];
	percentage: number;
	message: string;
	delivery: CampaignDeliveryStats;
};

export type CampaignOverview = {
	metrics: CampaignMetric[];
	campaigns: CampaignRow[];
};

export type CampaignComposerOptions = {
	forms: CampaignFormOption[];
	themes: CampaignThemeOption[];
	files: CampaignFileOption[];
	senders: CampaignSenderOption[];
	emailDomains: CampaignEmailDomainOption[];
};

export type CampaignDraft = {
	name: string;
	subject: string;
	formId: string;
	fileId: string;
	themeId: string;
	senderId: string;
	senderDomainId: string;
	senderLocalPart: string;
	replyTo: string;
	testEmail: string;
	/** Email header and footer details. Empty optional values are hidden in the email. */
	siteName?: string;
	siteUrl?: string;
	description?: string;
	authorName?: string;
	authorAvatar?: string;
	/** `YYYY-MM-DD` */
	date?: string;
	address?: string;
};

export function campaignSendPhases(): CampaignSendPhase[] {
	return [
		{ id: 'prepare', label: 'Prepare campaign', status: 'pending' },
		{ id: 'render', label: 'Render email', status: 'pending' },
		{ id: 'upload', label: 'Upload assets', status: 'pending' },
		{ id: 'enqueue', label: 'Enqueue recipients', status: 'pending' },
		{ id: 'deliver', label: 'Deliver messages', status: 'pending' },
		{ id: 'ready', label: 'Complete', status: 'pending' }
	];
}

export function emptyDeliveryStats(total = 0): CampaignDeliveryStats {
	return {
		total,
		sent: 0,
		delivered: 0,
		failed: 0,
		queued: total,
		sending: 0
	};
}

export function campaignStatusLabel(
	status: CampaignStatus,
	copy?: Partial<Record<CampaignStatus, string>>
): string {
	switch (status) {
		case 'sending':
			return copy?.sending ?? 'Sending…';
		case 'delivered':
			return copy?.delivered ?? 'Delivered';
		case 'failed':
			return copy?.failed ?? 'Failed';
		case 'paused':
			return copy?.paused ?? 'Paused';
		case 'draft':
			return copy?.draft ?? 'Draft';
	}
}

export function formatCampaignFromAddress(localPart: string, domainHost: string): string {
	const local = localPart.trim().toLowerCase() || 'newsletter';
	const host = domainHost.trim().toLowerCase().replace(/^@/, '');
	return `${local}@${host}`;
}
