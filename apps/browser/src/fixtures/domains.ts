import {
	DEFAULT_NAMESERVERS,
	type DomainItem
} from '@mdfriday/ui/domains-shared';

export type DomainsFixtureKey = 'empty' | 'loading' | 'populated';

export const SAMPLE_DOMAINS: DomainItem[] = [
	{
		id: 'mdfriday.com',
		name: 'mdfriday.com',
		type: 'DNS only',
		status: '',
		nameservers: [...DEFAULT_NAMESERVERS],
		recordCount: 0,
		addedAtLabel: 'Added to MDFriday Dec 10',
		providerNote: 'Registered through an external provider.'
	},
	{
		id: 'docs.mdfriday.com',
		name: 'docs.mdfriday.com',
		type: 'DNS only',
		status: 'Pending nameserver update',
		nameservers: [...DEFAULT_NAMESERVERS],
		recordCount: 2,
		addedAtLabel: 'Added to MDFriday Dec 8',
		providerNote: 'Registered through an external provider.'
	},
	{
		id: 'garden.example',
		name: 'garden.example',
		type: 'Bought with Netlify',
		status: '',
		nameservers: [...DEFAULT_NAMESERVERS],
		recordCount: 4,
		addedAtLabel: 'Added to MDFriday Nov 30',
		providerNote: 'Registered through MDFriday.'
	}
];

export const DOMAINS_FIXTURE_LABELS: Record<DomainsFixtureKey, string> = {
	empty: 'Domains · empty',
	loading: 'Domains · loading skeleton',
	populated: 'Domains · 3 domains'
};
