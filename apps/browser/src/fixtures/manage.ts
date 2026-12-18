export type ManagePageKey =
	| 'hub'
	| 'name-address'
	| 'visibility'
	| 'permissions'
	| 'versions'
	| 'notifications'
	| 'general'
	| 'branding';

export type ManageProjectFixture = {
	name: string;
	primaryDomain: string;
	owner: string;
	projectId: string;
	folderPath: string;
	liveLabel: string;
	previewSrc?: string;
	createdLabel: string;
	updatedLabel: string;
	productionVisibility: string;
	previewVisibility: string;
	memberName: string;
	memberRole: string;
};

export const MANAGE_PROJECT: ManageProjectFixture = {
	name: 'genuine-nasturtium-0513ac',
	primaryDomain: 'genuine-nasturtium-0513ac.netlify.app',
	owner: 'sun wayde’s team',
	projectId: 'dc3eb354-bf7e-483b-a621-1f2d72aaf26b',
	folderPath: 'workspace/genuine-nasturtium-0513ac',
	liveLabel: 'Live · last published 10h ago',
	previewSrc: '/previews/genuine-nasturtium.webp',
	createdLabel: 'Dec 12 at 9:24 AM',
	updatedLabel: 'Yesterday at 2:24 PM',
	productionVisibility: 'Public',
	previewVisibility: 'Public',
	memberName: 'sun wayde',
	memberRole: 'Owner'
};

export type ManageHubCard = {
	id: ManagePageKey;
	title: string;
	description: string;
	status: string;
	icon: 'globe' | 'eye' | 'users' | 'layers' | 'bell';
};

export const MANAGE_HUB_CARDS: ManageHubCard[] = [
	{
		id: 'name-address',
		title: 'Name and address',
		description: "The app's name and the address people type to reach it",
		status: 'genuine-nasturtium-0513ac.netlify.app',
		icon: 'globe'
	},
	{
		id: 'visibility',
		title: 'Who can see it',
		description: 'Whether the site is public or private',
		status: 'Public - anyone can visit',
		icon: 'eye'
	},
	{
		id: 'permissions',
		title: 'Team permissions',
		description: 'Who can edit this site and its settings',
		status: 'Only you',
		icon: 'users'
	},
	{
		id: 'versions',
		title: 'Versions and previews',
		description: 'How drafts become live versions of the app',
		status: 'auto publishing on',
		icon: 'layers'
	},
	{
		id: 'notifications',
		title: 'Notifications',
		description: 'How you hear about important events for this app',
		status: 'No notifications yet',
		icon: 'bell'
	}
];

/** @deprecated Prefer MANAGE_HUB_CARDS — kept for older page links */
export const MANAGE_HUB_LINKS: { id: ManagePageKey; title: string; description: string }[] = [
	{
		id: 'name-address',
		title: 'Name and address',
		description: 'The app’s name and the address people type to reach it.'
	},
	{
		id: 'general',
		title: 'General',
		description: 'Name, add-ons, visitor access and who can edit.'
	},
	{
		id: 'notifications',
		title: 'Emails and webhooks',
		description: 'Complex multi-field add flow — empty view → in-card edit form.'
	},
	{
		id: 'branding',
		title: 'Branding',
		description: 'Logo image + drag-reorder navigation links (view/edit card).'
	}
];
