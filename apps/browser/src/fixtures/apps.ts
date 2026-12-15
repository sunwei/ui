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
			status: 'live'
		},
		{
			id: 'mdfriday-docs',
			name: 'mdfriday-docs',
			url: 'docs.mdfriday.com',
			published: 'Published Dec 8',
			favorited: false,
			status: 'live'
		},
		{
			id: 'garden-preview',
			name: 'garden-preview',
			url: 'garden-preview.mdfriday.app',
			published: 'Draft · not published',
			favorited: false,
			status: 'local'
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
			status: 'live'
		}
	]
};

export const APPS_FIXTURE_LABELS: Record<AppsFixtureKey, string> = {
	populated: 'Apps · 3 projects',
	empty: 'Apps · empty',
	single: 'Apps · single'
};
