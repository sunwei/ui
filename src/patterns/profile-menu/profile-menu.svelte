<script lang="ts">
	import type { Snippet } from 'svelte';
	import SunIcon from '@lucide/svelte/icons/sun';
	import MoonIcon from '@lucide/svelte/icons/moon';
	import MonitorIcon from '@lucide/svelte/icons/monitor';
	import SettingsIcon from '@lucide/svelte/icons/settings';
	import { Avatar, AvatarFallback } from '../../primitives/avatar/index.js';
	import { DropdownMenuSeparator } from '../../primitives/dropdown-menu/index.js';
	import { SegmentedControl } from '../segmented-control/index.js';
	import type { SegmentOption } from '../segmented-control/index.js';
	import { cn } from '../../lib/utils.js';
	import ProfileMenuItem from './profile-menu-item.svelte';
	import {
		DEFAULT_PROFILE_MENU_GROUPS,
		PROFILE_MENU_ITEM_META,
		type ProfileMenuGroupSpec,
		type ProfileMenuItemId,
		type ProfileMenuItemSpec
	} from './profile-menu-catalog.js';

	export type ProfileAppearance = 'system' | 'light' | 'dark';

	export type ProfileMenuCopy = {
		theme: string;
		system: string;
		light: string;
		dark: string;
		appearance: string;
		menu: string;
		more: string;
		session: string;
		logout: string;
		userSettings: string;
		teamSettings: string;
		billing: string;
		keyboardShortcuts: string;
		gettingStarted: string;
		news: string;
		docs: string;
		support: string;
	};

	const DEFAULT_COPY: ProfileMenuCopy = {
		theme: 'Theme',
		system: 'System',
		light: 'Light',
		dark: 'Dark',
		appearance: 'Appearance',
		menu: 'Menu',
		more: 'More',
		session: 'Session',
		logout: 'Log out',
		userSettings: 'User settings',
		teamSettings: 'Team settings',
		billing: 'Usage and billing',
		keyboardShortcuts: 'Keyboard shortcuts',
		gettingStarted: 'Getting started',
		news: 'News',
		docs: 'Docs',
		support: 'Support'
	};

	interface Props {
		userName: string;
		userEmail: string;
		userInitials?: string;
		appearance?: ProfileAppearance;
		/** Getting started progress label, e.g. "1 of 3" */
		gettingStartedProgress?: string;
		/**
		 * Flat item list. When set, replaces the default grouped menu.
		 * Guest shells typically pass only `user-settings`.
		 */
		items?: ProfileMenuItemSpec[];
		/** Grouped items. Ignored when `items` is set. Defaults to the full signed-in menu. */
		groups?: ProfileMenuGroupSpec[];
		showAppearance?: boolean;
		showLogout?: boolean;
		class?: string;
		/** Extra items after settings group (e.g. Back to Apps) */
		extra?: Snippet;
		onAppearanceChange?: (value: ProfileAppearance) => void;
		onUserSettings?: () => void;
		onTeamSettings?: () => void;
		onBilling?: () => void;
		onKeyboardShortcuts?: () => void;
		onGettingStarted?: () => void;
		onNews?: () => void;
		onDocs?: () => void;
		onSupport?: () => void;
		onLogout?: () => void;
		onItemClick?: (item: ProfileMenuItemSpec) => void;
		copy?: Partial<ProfileMenuCopy>;
	}

	let {
		userName,
		userEmail,
		userInitials = 'U',
		appearance = $bindable<ProfileAppearance>('system'),
		gettingStartedProgress = '1 of 3',
		items,
		groups,
		showAppearance = false,
		showLogout = true,
		class: className,
		extra,
		onAppearanceChange,
		onUserSettings,
		onTeamSettings,
		onBilling,
		onKeyboardShortcuts,
		onGettingStarted,
		onNews,
		onDocs,
		onSupport,
		onLogout,
		onItemClick,
		copy
	}: Props = $props();

	const labels = $derived({ ...DEFAULT_COPY, ...copy });
	const appearanceOptions = $derived<SegmentOption[]>([
		{ value: 'system', label: labels.system, icon: MonitorIcon },
		{ value: 'light', label: labels.light, icon: SunIcon },
		{ value: 'dark', label: labels.dark, icon: MoonIcon }
	]);
	const itemCopy = $derived<Record<string, string>>({
		'user-settings': labels.userSettings,
		'team-settings': labels.teamSettings,
		billing: labels.billing,
		'keyboard-shortcuts': labels.keyboardShortcuts,
		'getting-started': labels.gettingStarted,
		news: labels.news,
		docs: labels.docs,
		support: labels.support,
		logout: labels.logout
	});

	const resolvedGroups = $derived.by((): ProfileMenuGroupSpec[] => {
		if (items) return [{ id: 'items', items }];
		if (groups) return groups;
		return DEFAULT_PROFILE_MENU_GROUPS.map((group) => ({
			...group,
			items: group.items.map((item) =>
				item.id === 'getting-started'
					? { ...item, trailing: item.trailing ?? gettingStartedProgress }
					: item
			)
		}));
	});

	const handlers: Partial<Record<ProfileMenuItemId, (() => void) | undefined>> = $derived({
		'user-settings': onUserSettings,
		'team-settings': onTeamSettings,
		billing: onBilling,
		'keyboard-shortcuts': onKeyboardShortcuts,
		'getting-started': onGettingStarted,
		news: onNews,
		docs: onDocs,
		support: onSupport,
		logout: onLogout
	});

	function itemLabel(item: ProfileMenuItemSpec): string {
		if (item.label) return item.label;
		return itemCopy[item.id] ?? PROFILE_MENU_ITEM_META[item.id as ProfileMenuItemId]?.label ?? item.id;
	}

	function itemIcon(item: ProfileMenuItemSpec) {
		return PROFILE_MENU_ITEM_META[item.id as ProfileMenuItemId]?.icon ?? SettingsIcon;
	}

	function itemTrailing(item: ProfileMenuItemSpec): string | undefined {
		if (item.trailing) return item.trailing;
		if (item.id === 'getting-started') return gettingStartedProgress;
		return PROFILE_MENU_ITEM_META[item.id as ProfileMenuItemId]?.trailing;
	}

	function handleItem(item: ProfileMenuItemSpec) {
		if (item.onclick) item.onclick();
		else handlers[item.id as ProfileMenuItemId]?.();
		onItemClick?.(item);
	}
</script>

<div class={cn('mdf-profile-menu', className)} data-slot="profile-menu">
	<div class="mdf-profile-menu__identity">
		<Avatar size="lg" class="mdf-profile-menu__avatar">
			<AvatarFallback class="mdf-profile-menu__avatar-fallback text-sm font-semibold">
				{userInitials}
			</AvatarFallback>
		</Avatar>
		<div class="mdf-profile-menu__identity-text">
			<p class="mdf-profile-menu__name">{userName}</p>
			{#if userEmail}
				<p class="mdf-profile-menu__email">{userEmail}</p>
			{/if}
		</div>
	</div>

	{#each resolvedGroups as group, index (group.id ?? index)}
		{#if group.items.length > 0}
			<DropdownMenuSeparator />
			<div class="mdf-profile-menu__group" role="group" aria-label={group.label ?? labels.menu}>
				{#each group.items as item (item.id)}
					<ProfileMenuItem
						icon={itemIcon(item)}
						label={itemLabel(item)}
						trailing={itemTrailing(item)}
						onclick={() => handleItem(item)}
					/>
				{/each}
				{#if index === 0 && extra}
					{@render extra()}
				{/if}
			</div>
		{/if}
	{/each}

	{#if extra && resolvedGroups.every((group) => group.items.length === 0)}
		<DropdownMenuSeparator />
		<div class="mdf-profile-menu__group" role="group" aria-label={labels.more}>
			{@render extra()}
		</div>
	{/if}

	{#if showAppearance}
		<DropdownMenuSeparator />
		<!-- Keep menu open while changing appearance (not a DropdownMenuItem). -->
		<!-- svelte-ignore a11y_no_static_element_interactions -->
		<div
			class="mdf-profile-menu__theme"
			role="group"
			aria-label={labels.theme}
			onpointerdown={(e) => e.stopPropagation()}
		>
			<span class="mdf-profile-menu__theme-label">{labels.theme}</span>
			<SegmentedControl
				class="mdf-profile-menu__theme-seg"
				size="icon"
				ariaLabel={labels.appearance}
				options={appearanceOptions}
				bind:value={appearance}
				onValueChange={(v) => onAppearanceChange?.(v as ProfileAppearance)}
			/>
		</div>
	{/if}

	{#if showLogout}
		<DropdownMenuSeparator />
		<div class="mdf-profile-menu__group" role="group" aria-label={labels.session}>
			<ProfileMenuItem
				icon={PROFILE_MENU_ITEM_META.logout.icon}
				label={labels.logout}
				onclick={() => handleItem({ id: 'logout' })}
			/>
		</div>
	{/if}
</div>

<style>
	.mdf-profile-menu {
		display: flex;
		flex-direction: column;
		min-width: 0;
		padding: 0.25rem 0;
	}

	.mdf-profile-menu :global(.mdf-profile-menu__avatar),
	.mdf-profile-menu :global(.mdf-profile-menu__avatar-fallback) {
		background: var(--mdf-primary);
		color: var(--mdf-primary-foreground);
	}

	.mdf-profile-menu__identity {
		display: flex;
		align-items: center;
		gap: 0.75rem;
		padding: 0.65rem 0.85rem 0.75rem;
	}

	.mdf-profile-menu__identity-text {
		min-width: 0;
		flex: 1;
	}

	.mdf-profile-menu__name {
		margin: 0;
		font-size: 0.9375rem;
		font-weight: 650;
		line-height: 1.3;
		color: var(--mdf-foreground);
	}

	.mdf-profile-menu__email {
		margin: 0.15rem 0 0;
		font-size: 0.8125rem;
		line-height: 1.35;
		color: var(--mdf-muted-foreground);
		overflow: hidden;
		text-overflow: ellipsis;
		white-space: nowrap;
	}

	.mdf-profile-menu__group {
		display: flex;
		flex-direction: column;
		padding: 0.2rem;
	}

	.mdf-profile-menu__theme {
		display: flex;
		align-items: center;
		justify-content: space-between;
		gap: 0.75rem;
		padding: 0.45rem 0.85rem;
	}

	.mdf-profile-menu__theme-label {
		font-size: 0.875rem;
		font-weight: 500;
		color: var(--mdf-foreground);
	}
</style>
