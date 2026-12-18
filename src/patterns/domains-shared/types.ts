/** Presentation models for Domains patterns — no fetch / host APIs. */

export type DomainType = 'DNS only' | 'Bought with Netlify';

export type DomainItem = {
	id: string;
	name: string;
	type: DomainType;
	status: string;
	nameservers: string[];
	recordCount: number;
	addedAtLabel: string;
	providerNote: string;
};

/** Legacy Netlify-style DNS wizard phases (browser sample). */
export type DomainSetupPhase = 'enter' | 'verified' | 'nameservers';

export const DEFAULT_NAMESERVERS = [
	'dns1.p09.nsone.net',
	'dns2.p09.nsone.net',
	'dns3.p09.nsone.net',
	'dns4.p09.nsone.net'
] as const;

export const SETUP_STEPS = [
	{ id: 'enter', label: 'Enter domain' },
	{ id: 'activate', label: 'Activate MDFriday DNS' }
] as const;

/** Website needs ownership + SSL. Email needs ownership only. */
export type DomainPurpose = 'website' | 'email';

export type DomainSetupMethod = 'manual' | 'automatic';

/** UI ids. Plugin maps `tencent` → DNSPod adapter when wiring the real API. */
export type DomainDnsProvider = 'cloudflare' | 'tencent' | 'aliyun';

export const DOMAIN_DNS_PROVIDERS: readonly DomainDnsProvider[] = [
	'cloudflare',
	'tencent',
	'aliyun'
] as const;

export type DomainCredentialField = {
	key: string;
	label: string;
	secret?: boolean;
};

export type DomainCredentialDraft = {
	label: string;
	values: Record<string, string>;
};

export type DomainDnsRecord = {
	type: string;
	name: string;
	value: string;
	ttl?: string;
	purpose?: 'ownership' | 'ssl' | 'mail';
};

export type DomainAutoPhaseId =
	| 'register'
	| 'records'
	| 'apply'
	| 'verify'
	| 'cert'
	| 'ready';

export type DomainAutoPhase = {
	id: DomainAutoPhaseId;
	label: string;
	status: 'complete' | 'running' | 'pending' | 'failed' | 'skipped';
};

export function credentialFieldsFor(provider: DomainDnsProvider): DomainCredentialField[] {
	switch (provider) {
		case 'cloudflare':
			return [{ key: 'apiToken', label: 'API token', secret: true }];
		case 'tencent':
			return [
				{ key: 'secretId', label: 'SecretId', secret: true },
				{ key: 'secretKey', label: 'SecretKey', secret: true }
			];
		case 'aliyun':
			return [
				{ key: 'accessKeyId', label: 'Access Key ID', secret: true },
				{ key: 'accessKeySecret', label: 'Access Key Secret', secret: true }
			];
	}
}

export function emptyCredentialDraft(): DomainCredentialDraft {
	return { label: '', values: {} };
}

export function providerLabel(provider: DomainDnsProvider): string {
	switch (provider) {
		case 'cloudflare':
			return 'Cloudflare';
		case 'tencent':
			return 'Tencent';
		case 'aliyun':
			return 'Aliyun';
	}
}

export function providerHint(provider: DomainDnsProvider): string {
	switch (provider) {
		case 'cloudflare':
			return 'Create a token limited to the target zone with Zone:Read and DNS:Edit. Kept on this device only.';
		case 'tencent':
			return 'Use a CAM sub-user with DNSPod permissions only. Kept on this device only.';
		case 'aliyun':
			return 'Use a RAM sub-account with DNS permissions only. Kept on this device only.';
	}
}

export function credentialsComplete(
	provider: DomainDnsProvider,
	draft: DomainCredentialDraft
): boolean {
	return credentialFieldsFor(provider).every((field) => (draft.values[field.key] ?? '').trim());
}

export function manualStepsFor(purpose: DomainPurpose): Array<{ id: string; label: string }> {
	if (purpose === 'email') {
		return [
			{ id: 'domain', label: 'Enter domain' },
			{ id: 'ownership', label: 'Verify ownership' },
			{ id: 'ready', label: 'Ready' }
		];
	}
	return [
		{ id: 'domain', label: 'Enter domain' },
		{ id: 'ownership', label: 'Verify ownership' },
		{ id: 'ssl', label: 'SSL DNS' },
		{ id: 'cert', label: 'Certificate' },
		{ id: 'ready', label: 'Ready' }
	];
}

export function automaticPhasesFor(purpose: DomainPurpose): DomainAutoPhase[] {
	const base: Array<{ id: DomainAutoPhaseId; label: string }> = [
		{ id: 'register', label: 'Register domain' },
		{ id: 'records', label: 'Prepare DNS records' },
		{ id: 'apply', label: 'Write DNS records' },
		{ id: 'verify', label: 'Verify ownership' }
	];
	if (purpose === 'website') {
		base.push({ id: 'cert', label: 'Issue certificate' });
	}
	base.push({ id: 'ready', label: 'Ready' });
	return base.map((phase) => ({ ...phase, status: 'pending' as const }));
}
