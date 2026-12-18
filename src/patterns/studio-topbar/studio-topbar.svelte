<script lang="ts">
	import type { Component, Snippet } from 'svelte';
	import ActivityIcon from '@lucide/svelte/icons/activity';
	import ChevronDownIcon from '@lucide/svelte/icons/chevron-down';
	import UsersIcon from '@lucide/svelte/icons/users';
	import MegaphoneIcon from '@lucide/svelte/icons/megaphone';
	import StoreIcon from '@lucide/svelte/icons/store';
	import KeyRoundIcon from '@lucide/svelte/icons/key-round';
	import { Button } from '../../primitives/button/index.js';
	import { Avatar, AvatarFallback } from '../../primitives/avatar/index.js';
	import {
		DropdownMenu,
		DropdownMenuContent,
		DropdownMenuItem,
		DropdownMenuTrigger
	} from '../../primitives/dropdown-menu/index.js';
	import {
		GUEST_PROFILE_MENU_ITEMS,
		ProfileMenu,
		type ProfileAppearance,
		type ProfileMenuItemSpec
	} from '../profile-menu/index.js';
	import { cn } from '../../lib/utils.js';

	export type StudioTopbarBusinessNav = 'audience' | 'campaigns' | 'store' | 'access';
	export type StudioTopbarNav = 'apps' | 'domains' | StudioTopbarBusinessNav;
	export type StudioTopbarAuth = 'guest' | 'authenticated';

	type IconComponent = Component<{ class?: string; 'aria-hidden'?: boolean | 'true' | 'false' }>;

	const BUSINESS_ITEMS: Array<{
		id: StudioTopbarBusinessNav;
		label: string;
		icon: IconComponent;
	}> = [
		{ id: 'audience', label: 'Audience', icon: UsersIcon },
		{ id: 'campaigns', label: 'Campaigns', icon: MegaphoneIcon },
		{ id: 'store', label: 'Store', icon: StoreIcon },
		{ id: 'access', label: 'Access', icon: KeyRoundIcon }
	];

	interface Props {
		brandName?: string;
		brandSrc?: string;
		/** Show wordmark next to logo (shell); project workspace often icon-only */
		showBrandName?: boolean;
		/** Compact padding / logo for project workspace */
		dense?: boolean;
		activeNav?: StudioTopbarNav;
		authStatus?: StudioTopbarAuth;
		userName?: string;
		userEmail?: string;
		userInitials?: string;
		appearance?: ProfileAppearance;
		class?: string;
		onBrandClick?: () => void;
		onNavigate?: (nav: StudioTopbarNav) => void;
		onUpgrade?: () => void;
		onLogin?: () => void;
		onLogout?: () => void;
		onUserSettings?: () => void;
		onAppearanceChange?: (value: ProfileAppearance) => void;
		onSearch?: () => void;
		onActivity?: () => void;
		/** Override profile dropdown items. Guest default: User settings only. */
		profileItems?: ProfileMenuItemSpec[];
		showProfileAppearance?: boolean;
		showProfileLogout?: boolean;
		/**
		 * After brand: default = Apps/Domains nav.
		 * Project pages pass switcher / favorite / version here.
		 */
		start?: Snippet;
		/**
		 * Before shared Upgrade + profile (Manage / Publish / ⌘K / Activity…).
		 */
		end?: Snippet;
		/** Extra items inserted into ProfileMenu after settings group */
		profileMenu?: Snippet;
	}

	let {
		brandName = 'MDFriday',
		brandSrc = 'https://mdfriday.com/assets/mdfriday.svg',
		showBrandName = true,
		dense = false,
		activeNav = 'apps',
		authStatus = 'authenticated',
		userName = 'User',
		userEmail = '',
		userInitials = 'U',
		appearance = $bindable<ProfileAppearance>('system'),
		class: className,
		onBrandClick,
		onNavigate,
		onUpgrade,
		onLogin,
		onLogout,
		onUserSettings,
		onAppearanceChange,
		onSearch,
		onActivity,
		profileItems,
		showProfileAppearance,
		showProfileLogout,
		start,
		end,
		profileMenu
	}: Props = $props();

	const isGuest = $derived(authStatus === 'guest');
	const resolvedProfileItems = $derived(
		profileItems ?? (isGuest ? GUEST_PROFILE_MENU_ITEMS : undefined)
	);
	const resolvedShowAppearance = $derived(showProfileAppearance ?? !isGuest);
	const resolvedShowLogout = $derived(showProfileLogout ?? !isGuest);
	const primaryActionLabel = $derived(isGuest ? 'Login' : 'Upgrade');
	const businessActive = $derived(
		BUSINESS_ITEMS.some((item) => item.id === activeNav)
	);

	function brandClick(e: MouseEvent) {
		e.preventDefault();
		onBrandClick?.();
		if (!onBrandClick) onNavigate?.('apps');
	}

	function primaryAction() {
		if (isGuest) onLogin?.();
		else onUpgrade?.();
	}
</script>

<header
	class={cn('topbar', dense && 'topbar--dense', className)}
	data-slot="studio-topbar"
>
	<div class="topbar__inner">
		<a class="brand" href="#/" aria-label="{brandName} home" onclick={brandClick}>
			{#if brandSrc}
				<img
					class="brand__logo"
					class:brand__logo--dense={dense}
					src={brandSrc}
					alt=""
					width={dense ? 22 : 28}
					height={dense ? 22 : 28}
				/>
			{/if}
			{#if showBrandName}
				<span class="brand__name">{brandName}</span>
			{/if}
		</a>

		<div class="topbar__start">
			{#if start}
				{@render start()}
			{:else}
				<nav class="nav" aria-label="Primary">
					<Button
						variant={activeNav === 'apps' ? 'secondary' : 'ghost'}
						size="lg"
						class="nav-item rounded-full px-4 font-semibold"
						aria-current={activeNav === 'apps' ? 'page' : undefined}
						onclick={() => onNavigate?.('apps')}
					>
						Apps
					</Button>
					<Button
						variant={activeNav === 'domains' ? 'secondary' : 'ghost'}
						size="lg"
						class="nav-item rounded-full px-4 {activeNav === 'domains'
							? 'font-semibold'
							: 'font-medium'}"
						aria-current={activeNav === 'domains' ? 'page' : undefined}
						onclick={() => onNavigate?.('domains')}
					>
						Domains
					</Button>
					<DropdownMenu>
						<DropdownMenuTrigger>
							{#snippet child({ props })}
								<Button
									{...props}
									variant={businessActive ? 'secondary' : 'ghost'}
									size="lg"
									class="nav-item nav-item--business rounded-full px-4 {businessActive
										? 'font-semibold'
										: 'font-medium'}"
									aria-current={businessActive ? 'page' : undefined}
								>
									Business
									<ChevronDownIcon class="size-3.5 opacity-70" aria-hidden="true" />
								</Button>
							{/snippet}
						</DropdownMenuTrigger>
						<DropdownMenuContent align="start" class="w-52 p-1.5">
							{#each BUSINESS_ITEMS as item (item.id)}
								{@const Icon = item.icon}
								<DropdownMenuItem
									class="mdf-business-nav-item gap-2.5 min-h-9 px-2.5 {activeNav === item.id
										? 'font-semibold'
										: ''}"
									onclick={() => onNavigate?.(item.id)}
								>
									<Icon class="size-4 opacity-80" aria-hidden="true" />
									<span>{item.label}</span>
								</DropdownMenuItem>
							{/each}
						</DropdownMenuContent>
					</DropdownMenu>
				</nav>
			{/if}
		</div>

		<div class="topbar__actions">
			{#if end || onSearch || onActivity}
				<div class="topbar__end">
					{#if end}
						{@render end()}
					{/if}
					{#if onSearch}
						<Button
							variant="outline"
							size="sm"
							class="rounded-full h-9 gap-1 px-3 font-medium tabular-nums"
							aria-label="Search"
							title="Search"
							onclick={onSearch}
						>
							<span aria-hidden="true">⌘</span>K
						</Button>
					{/if}
					{#if onActivity}
						<Button
							variant="ghost"
							size="lg"
							class="rounded-full gap-1.5 px-3.5 font-medium h-9"
							aria-label="Activity"
							title="Activity"
							onclick={onActivity}
						>
							<ActivityIcon class="size-4" aria-hidden="true" />
							<span>Activity</span>
						</Button>
					{/if}
				</div>
			{/if}

			<!-- Shared chrome: Login (guest) / Upgrade (signed in) + profile -->
			<Button
				size="lg"
				class="upgrade-btn rounded-full px-4 font-semibold"
				onclick={primaryAction}
			>
				{primaryActionLabel}
			</Button>

			<DropdownMenu>
				<DropdownMenuTrigger>
					{#snippet child({ props })}
						<Button
							{...props}
							variant="ghost"
							size="icon"
							class="profile-trigger rounded-full"
							aria-label="User profile"
						>
							<Avatar size="sm" class="bg-amber-300 text-amber-950 ring-2 ring-teal-500/70">
								<AvatarFallback class="bg-amber-300 text-amber-950 text-xs font-semibold">
									{userInitials}
								</AvatarFallback>
							</Avatar>
						</Button>
					{/snippet}
				</DropdownMenuTrigger>
				<DropdownMenuContent align="end" class="w-72 p-0">
					<ProfileMenu
						{userName}
						{userEmail}
						{userInitials}
						items={resolvedProfileItems}
						showAppearance={resolvedShowAppearance}
						showLogout={resolvedShowLogout}
						bind:appearance
						onAppearanceChange={onAppearanceChange}
						onUserSettings={onUserSettings}
						onLogout={onLogout}
					>
						{#snippet extra()}
							{#if profileMenu}
								{@render profileMenu()}
							{/if}
						{/snippet}
					</ProfileMenu>
				</DropdownMenuContent>
			</DropdownMenu>
		</div>
	</div>
</header>

<style>
	.topbar {
		width: 100%;
		border-bottom: 1px solid color-mix(in oklch, var(--foreground, #0f172a) 8%, transparent);
		background: var(--background, #fff);
	}

	.topbar__inner {
		display: flex;
		align-items: center;
		gap: 0.75rem 1rem;
		width: 100%;
		min-height: 3.75rem;
		padding: 0.5rem 1.25rem;
		box-sizing: border-box;
	}

	.topbar--dense .topbar__inner {
		min-height: 57px;
		padding: 0.4rem 0.85rem;
		gap: 0.35rem 0.75rem;
	}

	.brand {
		display: inline-flex;
		align-items: center;
		gap: 0.55rem;
		margin-right: 0.25rem;
		color: inherit;
		text-decoration: none;
		flex-shrink: 0;
	}

	.brand__logo {
		display: block;
		width: 1.75rem;
		height: 1.75rem;
	}

	.brand__logo--dense {
		width: 1.375rem;
		height: 1.375rem;
	}

	.brand__name {
		font-size: 1rem;
		font-weight: 650;
		letter-spacing: -0.02em;
	}

	.topbar__start {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		gap: 0.35rem;
		flex: 1;
		min-width: 0;
	}

	.nav {
		display: flex;
		align-items: center;
		gap: 0.25rem;
		min-width: 0;
	}

	.topbar :global(.nav-item--business) {
		gap: 0.3rem;
	}

	.topbar__actions {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		gap: 0.35rem 0.625rem;
		margin-left: auto;
		flex-shrink: 0;
	}

	.topbar__end {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		gap: 0.35rem;
	}

	/**
	 * Project chrome nav (Manage / Activity / Analytics):
	 * icon + label when spaceful; icon-only ≤ tablet.
	 * Publish / Upgrade / profile stay outside this class and never collapse.
	 */
	.topbar__end :global(.mdf-chrome-nav) {
		display: inline-flex;
		align-items: center;
		justify-content: center;
		gap: 0.375rem;
	}

	.topbar__end :global(.mdf-chrome-label) {
		display: inline;
	}

	@media (max-width: 1023px) {
		.topbar__end :global(.mdf-chrome-label) {
			display: none;
		}

		.topbar__end :global(button.mdf-chrome-nav) {
			width: 2.25rem;
			min-width: 2.25rem;
			padding-left: 0;
			padding-right: 0;
		}
	}

	.topbar :global(.profile-trigger) {
		padding: 0 !important;
	}
</style>
