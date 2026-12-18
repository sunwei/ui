export type ActivityTab = 'timeline' | 'deploys';
export type ActivityFilter = 'all' | 'needs-you' | 'went-live' | 'in-progress';

export type ActivityEventFixture = {
	id: string;
	title: string;
	when: string;
	source: string;
	statusLabel: string;
	tone: 'success' | 'neutral' | 'warning' | 'danger';
};

export type ActivityWeekFixture = {
	id: string;
	title: string;
	summary: string;
	events: ActivityEventFixture[];
};

export type ActivityLogStepFixture = {
	id: string;
	label: string;
	status: 'complete' | 'skipped' | 'running' | 'failed' | 'pending';
};

export type ActivityDeployFixture = {
	id: string;
	title: string;
	where: string;
	status: string;
	publishedLabel: string;
	source: string;
	permalink: string;
	deployId: string;
	liveFor: string;
	buildTime: string;
	summary: string;
	logSteps: ActivityLogStepFixture[];
};

export type ActivityFixture = {
	liveBanner: {
		title: string;
		publishedLabel: string;
	};
	weeks: ActivityWeekFixture[];
	liveDeploy: ActivityDeployFixture;
	deploys: ActivityDeployFixture[];
};

const liveDeploy: ActivityDeployFixture = {
	id: '6b1ca237904570c2aa8178a1',
	title: 'Production deploy',
	where: 'Production',
	status: 'Live',
	publishedLabel: 'Published 2d ago',
	source: 'Netlify Drop',
	permalink: 'https://6b1ca237904570c2aa8178a1--genuine-nasturtium-0513ac.netlify.app',
	deployId: '6b1ca237904570c2aa8178a1',
	liveFor: '2 days, 11 hours',
	buildTime: '18 min 48 s',
	summary:
		'344 new files uploaded · No redirect rules processed · No header rules processed · No functions deployed · No edge functions deployed',
	logSteps: [
		{ id: 'init', label: 'Initializing', status: 'skipped' },
		{ id: 'build', label: 'Building', status: 'skipped' },
		{ id: 'deploy', label: 'Deploying', status: 'skipped' },
		{ id: 'cleanup', label: 'Cleanup', status: 'skipped' },
		{ id: 'post', label: 'Post-processing', status: 'complete' }
	]
};

export const ACTIVITY_FIXTURE: ActivityFixture = {
	liveBanner: {
		title: 'Production deploy',
		publishedLabel: 'Published Dec 12 at 9:42 am'
	},
	weeks: [
		{
			id: 'week-dec7',
			title: 'Dec 7 to 12',
			summary: '1 went live · 1 update · 1 deploy',
			events: [
				{
					id: 'evt-prod',
					title: 'Production deploy',
					when: 'Dec 12 at 9:24 am',
					source: 'Netlify Drop',
					statusLabel: 'live',
					tone: 'success'
				}
			]
		}
	],
	liveDeploy,
	deploys: [
		liveDeploy,
		{
			id: 'prev-deploy-9f2a',
			title: 'Production deploy',
			where: 'Production',
			status: 'Published',
			publishedLabel: 'Published 5d ago',
			source: 'Netlify Drop',
			permalink: 'https://9f2a0011aabbccddeeff0011--genuine-nasturtium-0513ac.netlify.app',
			deployId: '9f2a0011aabbccddeeff0011',
			liveFor: '—',
			buildTime: '12 min 03 s',
			summary: '128 files uploaded · No functions deployed',
			logSteps: [
				{ id: 'init', label: 'Initializing', status: 'skipped' },
				{ id: 'build', label: 'Building', status: 'skipped' },
				{ id: 'deploy', label: 'Deploying', status: 'complete' },
				{ id: 'cleanup', label: 'Cleanup', status: 'complete' },
				{ id: 'post', label: 'Post-processing', status: 'complete' }
			]
		}
	]
};
