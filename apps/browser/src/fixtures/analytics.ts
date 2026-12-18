export type AnalyticsRange = '24h' | '7d' | '30d';
export type AnalyticsAudience = 'browsers' | 'everyone';

export type AnalyticsFixture = {
	visitors: string;
	visitorsHint: string;
	visitorsTone: 'down' | 'up' | 'neutral';
	pageviews: string;
	pageviewsHint: string;
	pageviewsTone: 'down' | 'up' | 'neutral';
	successRate: string;
	successHint: string;
	visitorSeries: { id: string; label: string; value: number }[];
	sources: { id: string; label: string; value: string; share: number }[];
	geo: { id: string; label: string; value: string; share: number }[];
	pages: { id: string; label: string; value: string; share: number }[];
	statuses: {
		id: string;
		label: string;
		meta: string;
		value: string;
		share: number;
		tone?: 'default' | 'success' | 'warning' | 'danger';
	}[];
	speed: { label: string; value: string }[];
	slowestPages: { page: string; visits: string; typical: string; errors: string }[];
	servedSummary: string;
	served: { id: string; label: string; meta: string; value: string; share: number }[];
	brokenEmpty: string;
};

export const ANALYTICS_FIXTURE: AnalyticsFixture = {
	visitors: '1',
	visitorsHint: '↓ 91% on the previous 24 hours',
	visitorsTone: 'down',
	pageviews: '3',
	pageviewsHint: '↓ 86% on the previous 24 hours',
	pageviewsTone: 'down',
	successRate: '100%',
	successHint: '69 requests',
	visitorSeries: [
		{ id: '8am', label: '8 AM', value: 1 },
		{ id: '5pm', label: '5 PM', value: 1 },
		{ id: '8pm', label: '8 PM', value: 1 }
	],
	sources: [
		{ id: 'netlify', label: 'app.netlify.com', value: '2', share: 100 },
		{ id: 'direct', label: 'Direct or unknown', value: '1', share: 50 }
	],
	geo: [{ id: 'sg', label: 'SG', value: '3', share: 100 }],
	pages: [{ id: 'home', label: '/', value: '3', share: 100 }],
	statuses: [
		{ id: '2xx', label: 'Worked', meta: '2xx', value: '100%', share: 100, tone: 'success' },
		{ id: '3xx', label: 'Redirected', meta: '3xx', value: '0%', share: 0 },
		{ id: '404', label: 'Not found', meta: '404', value: '0%', share: 0 },
		{ id: '4xx', label: 'Refused', meta: '4xx', value: '0%', share: 0 },
		{ id: '5xx', label: 'App errors', meta: '5xx', value: '0%', share: 0 }
	],
	speed: [
		{ label: 'Most requests', value: '172 ms' },
		{ label: 'Slowest 1 in 10', value: '431 ms' },
		{ label: 'Slowest 1 in 100', value: '782 ms' }
	],
	slowestPages: [
		{ page: '/', visits: '2', typical: '821 ms', errors: '0%' },
		{
			page: '/6b1ca237904570c2aa8178a1--genuine-nasturtium-0513ac.netlify.app',
			visits: '1',
			typical: '235 ms',
			errors: '0%'
		}
	],
	servedSummary: '45% served from cache · 4.5 MB sent',
	served: [
		{ id: 'img', label: 'Images', meta: '3.9 MB', value: '87%', share: 87 },
		{ id: 'pages', label: 'Pages', meta: '18.7 KB', value: '0%', share: 2 },
		{ id: 'other', label: 'Other', meta: '589.4 KB', value: '13%', share: 13 }
	],
	brokenEmpty: 'Nobody hit a missing page.'
};
