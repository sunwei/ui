import type { AppsListItem } from '../pages/AppsListPage.svelte';

export type AppsFixtureKey = 'populated' | 'empty' | 'single';

export const APPS_FIXTURES: Record<AppsFixtureKey, AppsListItem[]> = {
	populated: [
		{
			id: 'genuine-nasturtium-0513ac',
			name: 'genuine-nasturtium-0513ac',
			url: 'genuine-nasturtium-0513ac.netlify.app',
			published: 'Published Dec 12',
			previewSrc: '/previews/genuine-nasturtium.webp',
			favorited: true,
			visibility: 'Public'
		},
		{
			id: 'mdfriday-docs',
			name: 'mdfriday-docs',
			url: 'docs.mdfriday.com',
			published: 'Published Dec 8',
			favorited: false,
			visibility: 'Public'
		},
		{
			id: 'garden-preview',
			name: 'garden-preview',
			url: 'garden-preview.mdfriday.app',
			published: 'Published Nov 30',
			favorited: false,
			visibility: 'Public'
		}
	],
	empty: [],
	single: [
		{
			id: 'genuine-nasturtium-0513ac',
			name: 'genuine-nasturtium-0513ac',
			url: 'genuine-nasturtium-0513ac.netlify.app',
			published: 'Published Dec 12',
			previewSrc: '/previews/genuine-nasturtium.webp',
			favorited: true,
			visibility: 'Public'
		}
	]
};

export const APPS_FIXTURE_LABELS: Record<AppsFixtureKey, string> = {
	populated: 'Apps · 3 projects',
	empty: 'Apps · empty',
	single: 'Apps · single'
};
