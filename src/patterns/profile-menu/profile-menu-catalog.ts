import type { Component } from 'svelte';
import UserIcon from '@lucide/svelte/icons/user';
import SettingsIcon from '@lucide/svelte/icons/settings';
import ReceiptIcon from '@lucide/svelte/icons/receipt';
import KeyboardIcon from '@lucide/svelte/icons/keyboard';
import CompassIcon from '@lucide/svelte/icons/compass';
import MegaphoneIcon from '@lucide/svelte/icons/megaphone';
import BookOpenIcon from '@lucide/svelte/icons/book-open';
import CircleHelpIcon from '@lucide/svelte/icons/circle-help';
import LogOutIcon from '@lucide/svelte/icons/log-out';

export type ProfileMenuIcon = Component<{
	class?: string;
	'aria-hidden'?: boolean | 'true' | 'false';
}>;

export type ProfileMenuItemId =
	| 'user-settings'
	| 'team-settings'
	| 'billing'
	| 'keyboard-shortcuts'
	| 'getting-started'
	| 'news'
	| 'docs'
	| 'support'
	| 'logout';

export type ProfileMenuItemSpec = {
	id: ProfileMenuItemId | (string & {});
	label?: string;
	trailing?: string;
	onclick?: () => void;
};

export type ProfileMenuGroupSpec = {
	id?: string;
	label?: string;
	items: ProfileMenuItemSpec[];
};

export const PROFILE_MENU_ITEM_META: Record<
	ProfileMenuItemId,
	{ label: string; icon: ProfileMenuIcon; trailing?: string }
> = {
	'user-settings': { label: 'User settings', icon: UserIcon },
	'team-settings': { label: 'Team settings', icon: SettingsIcon },
	billing: { label: 'Usage and billing', icon: ReceiptIcon },
	'keyboard-shortcuts': { label: 'Keyboard shortcuts', icon: KeyboardIcon, trailing: '?' },
	'getting-started': { label: 'Getting started', icon: CompassIcon },
	news: { label: 'News', icon: MegaphoneIcon },
	docs: { label: 'Docs', icon: BookOpenIcon },
	support: { label: 'Support', icon: CircleHelpIcon },
	logout: { label: 'Log out', icon: LogOutIcon }
};

export const DEFAULT_PROFILE_MENU_GROUPS: ProfileMenuGroupSpec[] = [
	{
		id: 'settings',
		label: 'Settings',
		items: [{ id: 'user-settings' }, { id: 'team-settings' }, { id: 'billing' }]
	},
	{
		id: 'resources',
		label: 'Resources',
		items: [
			{ id: 'keyboard-shortcuts', trailing: '?' },
			{ id: 'getting-started' },
			{ id: 'news' },
			{ id: 'docs' },
			{ id: 'support' }
		]
	}
];

export const GUEST_PROFILE_MENU_ITEMS: ProfileMenuItemSpec[] = [{ id: 'user-settings' }];
