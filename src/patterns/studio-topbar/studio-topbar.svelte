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
		ProfileMenu,
		type ProfileAppearance,
		type ProfileMenuCopy,
		type ProfileMenuGroupSpec,
		type ProfileMenuItemSpec
	} from '../profile-menu/index.js';
	import { cn } from '../../lib/utils.js';

	export type StudioTopbarBusinessNav = 'audience' | 'campaigns' | 'store' | 'access';
	export type StudioTopbarNav = 'apps' | 'domains' | StudioTopbarBusinessNav;
	export type StudioTopbarAuth = 'guest' | 'authenticated';

	export type StudioTopbarCopy = {
		apps: string;
		domains: string;
		business: string;
		audience: string;
		campaigns: string;
		store: string;
		access: string;
		primaryNav: string;
		activity: string;
		search: string;
		login: string;
		upgrade: string;
		profile: string;
		brandHome: string;
	};

	type IconComponent = Component<{ class?: string; 'aria-hidden'?: boolean | 'true' | 'false' }>;

	const DEFAULT_COPY: StudioTopbarCopy = {
		apps: 'Apps',
		domains: 'Domains',
		business: 'Business',
		audience: 'Audience',
		campaigns: 'Campaigns',
		store: 'Store',
		access: 'Access',
		primaryNav: 'Primary',
		activity: 'Activity',
		search: 'Search',
		login: 'Login',
		upgrade: 'Upgrade',
		profile: 'User profile',
		brandHome: '{name} home'
	};

	const BUSINESS_ITEMS: Array<{
		id: StudioTopbarBusinessNav;
		icon: IconComponent;
	}> = [
		{ id: 'audience', icon: UsersIcon },
		{ id: 'campaigns', icon: MegaphoneIcon },
		{ id: 'store', icon: StoreIcon },
		{ id: 'access', icon: KeyRoundIcon }
	];

	interface Props {
		brandName?: string;
		brandSrc?: string;
		/** Inline SVG markup. Preferred over brandSrc so the mark can use currentColor. */
		brandSvg?: string;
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
		onBilling?: () => void;
		onDocs?: () => void;
		onSupport?: () => void;
		onAppearanceChange?: (value: ProfileAppearance) => void;
		onSearch?: () => void;
		onActivity?: () => void;
		/** Override profile dropdown items. Default: User settings, then Docs and Support. */
		profileItems?: ProfileMenuItemSpec[];
		/** Grouped profile items. Ignored when `profileItems` is set. */
		profileGroups?: ProfileMenuGroupSpec[];
		showProfileAppearance?: boolean;
		showProfileLogout?: boolean;
		/**
		 * After brand: default = Apps/Domains nav.
		 * Project pages pass switcher / favorite / version here.
		 */
		start?: Snippet;
		/**
		 * Before shared guest Login / Upgrade + profile (Manage / Publish / ⌘K / Activity…).
		 */
		end?: Snippet;
		/** Extra items inserted into ProfileMenu after settings group */
		profileMenu?: Snippet;
		copy?: Partial<StudioTopbarCopy>;
		profileCopy?: Partial<ProfileMenuCopy>;
	}

	let {
		brandName = 'MDFriday',
		brandSrc = 'https://mdfriday.com/assets/mdfriday.svg',
		brandSvg,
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
		onBilling,
		onDocs,
		onSupport,
		onAppearanceChange,
		onSearch,
		onActivity,
		profileItems,
		profileGroups,
		showProfileAppearance,
		showProfileLogout,
		start,
		end,
		profileMenu,
		copy,
		profileCopy
	}: Props = $props();

	const labels = $derived({ ...DEFAULT_COPY, ...copy });
	const isGuest = $derived(authStatus === 'guest');
	const resolvedShowAppearance = $derived(showProfileAppearance ?? false);
	const resolvedShowLogout = $derived(showProfileLogout ?? !isGuest);

	function openProfileLink(url: string) {
		window.open(url, '_blank', 'noreferrer');
	}
	const businessLabel = $derived({
		audience: labels.audience,
		campaigns: labels.campaigns,
		store: labels.store,
		access: labels.access
	});
	const businessActive = $derived(
		BUSINESS_ITEMS.some((item) => item.id === activeNav)
	);
	const appsActive = $derived(activeNav === 'apps');
	const domainsActive = $derived(activeNav === 'domains');

	function brandClick(e: MouseEvent) {
		e.preventDefault();
		onBrandClick?.();
		if (!onBrandClick) onNavigate?.('apps');
	}
</script>

<header
	class={cn('topbar', dense && 'topbar--dense', className)}
	data-slot="studio-topbar"
>
	<div class="topbar__inner">
		<a
			class="brand"
			href="#/"
			aria-label={labels.brandHome.replace('{name}', brandName).replace('{{name}}', brandName)}
			onclick={brandClick}
		>
			{#if brandSvg}
				<span
					class="brand__logo"
					class:brand__logo--dense={dense}
					aria-hidden="true"
				>
					{@html brandSvg}
				</span>
			{:else if brandSrc}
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
				<nav class="nav" aria-label={labels.primaryNav}>
					<Button
						variant={appsActive ? 'secondary' : 'ghost'}
						size="lg"
						class="nav-item rounded-full px-4 {appsActive ? 'font-semibold' : 'font-medium'}"
						aria-current={appsActive ? 'page' : undefined}
						onclick={() => onNavigate?.('apps')}
					>
						{labels.apps}
					</Button>
					<Button
						variant={domainsActive ? 'secondary' : 'ghost'}
						size="lg"
						class="nav-item rounded-full px-4 {domainsActive ? 'font-semibold' : 'font-medium'}"
						aria-current={domainsActive ? 'page' : undefined}
						onclick={() => onNavigate?.('domains')}
					>
						{labels.domains}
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
									{labels.business}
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
									<span>{businessLabel[item.id]}</span>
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
							aria-label={labels.search}
							title={labels.search}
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
							aria-label={labels.activity}
							title={labels.activity}
							onclick={onActivity}
						>
							<ActivityIcon class="size-4" aria-hidden="true" />
							<span>{labels.activity}</span>
						</Button>
					{/if}
				</div>
			{/if}

			<!-- Shared chrome: guest Login + Upgrade; signed-in profile only -->
			{#if isGuest}
				<Button
					variant="outline"
					size="lg"
					class="login-btn rounded-full px-4 font-semibold"
					onclick={() => onLogin?.()}
				>
					{labels.login}
				</Button>
				<Button
					size="lg"
					class="upgrade-btn rounded-full px-4 font-semibold"
					onclick={() => onUpgrade?.()}
				>
					{labels.upgrade}
				</Button>
			{/if}

			<DropdownMenu>
				<DropdownMenuTrigger>
					{#snippet child({ props })}
						<Button
							{...props}
							variant="ghost"
							size="icon"
							class="profile-trigger rounded-full"
							aria-label={labels.profile}
						>
							<Avatar size="sm" class="mdf-studio-avatar">
								<AvatarFallback class="mdf-studio-avatar__fallback text-xs font-semibold">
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
						items={profileItems}
						groups={profileGroups}
						showAppearance={resolvedShowAppearance}
						showLogout={resolvedShowLogout}
						bind:appearance
						copy={profileCopy}
						onAppearanceChange={onAppearanceChange}
						onUserSettings={onUserSettings}
						onBilling={onBilling}
						onDocs={() => (onDocs ? onDocs() : openProfileLink('https://help.mdfriday.com'))}
						onSupport={() => (onSupport ? onSupport() : openProfileLink('https://mdfriday.com/support/'))}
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
		border-bottom: 1px solid color-mix(in oklch, var(--mdf-foreground) 8%, transparent);
		background: var(--mdf-background);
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
		color: inherit;
	}

	.brand__logo :global(svg) {
		display: block;
		width: 100%;
		height: 100%;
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

	.topbar :global(.nav-item[aria-current='page']) {
		background: var(--mdf-secondary);
		color: var(--mdf-secondary-foreground);
		font-weight: 600;
	}

	.topbar :global(.nav-item:not([aria-current='page'])) {
		background: transparent;
		font-weight: 500;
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

	.topbar :global(.mdf-studio-avatar),
	.topbar :global(.mdf-studio-avatar__fallback) {
		background: var(--mdf-primary);
		color: var(--mdf-primary-foreground);
	}

	.topbar :global(.mdf-studio-avatar) {
		box-shadow: 0 0 0 2px color-mix(in oklch, var(--mdf-ring) 70%, transparent);
	}
</style>
