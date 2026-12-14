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
