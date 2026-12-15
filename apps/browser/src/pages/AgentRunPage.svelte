<script lang="ts">
	import StarIcon from '@lucide/svelte/icons/star';
	import ChevronsUpDownIcon from '@lucide/svelte/icons/chevrons-up-down';
	import ChevronDownIcon from '@lucide/svelte/icons/chevron-down';
	import SlidersHorizontalIcon from '@lucide/svelte/icons/sliders-horizontal';
	import ActivityIcon from '@lucide/svelte/icons/activity';
	import TrendingUpIcon from '@lucide/svelte/icons/trending-up';
	import ShareIcon from '@lucide/svelte/icons/share';
	import UploadIcon from '@lucide/svelte/icons/upload';
	import { Button } from '@mdfriday/ui/button';
	import {
		DropdownMenu,
		DropdownMenuContent,
		DropdownMenuItem,
		DropdownMenuLabel,
		DropdownMenuSeparator,
		DropdownMenuTrigger
	} from '@mdfriday/ui/dropdown-menu';
	import type { Snippet } from 'svelte';
	import { StudioTopbar } from '@mdfriday/ui/studio-topbar';
	import type { ProfileAppearance } from '@mdfriday/ui/profile-menu';
	import { SplitActionButton } from '@mdfriday/ui/split-action-button';
	import { WorkspaceSplit } from '@mdfriday/ui/workspace-split';
	import { DroppedFilesStatus } from '@mdfriday/ui/dropped-files-status';
	import { LiveSiteCard } from '@mdfriday/ui/live-site-card';
	import { NextStepCallout } from '@mdfriday/ui/next-step-callout';
	import { AgentPromptComposer } from '@mdfriday/ui/agent-prompt-composer';
	import { DeployPreviewPanel } from '@mdfriday/ui/deploy-preview-panel';

	interface ProjectOption {
		id: string;
		name: string;
	}

	interface Props {
		projectId: string;
		projectName: string;
		host: string;
		favorited?: boolean;
		projects?: ProjectOption[];
		previewUrl?: string;
		publishEnabled?: boolean;
		publishHint?: string;
		creditsLabel?: string;
		versionLabel?: string;
		droppedFilesMeta?: string;
		userName?: string;
		userEmail?: string;
		userInitials?: string;
		appearance?: ProfileAppearance;
		prompt?: string;
		showCallout?: boolean;
		chatCollapsed?: boolean;
		onBack?: () => void;
		onToggleFavorite?: () => void;
		onSelectProject?: (id: string) => void;
		onCopyLink?: () => void;
		onVisit?: () => void;
		onPublish?: () => void;
		onPromptSubmit?: (value: string) => void;
		onAppearanceChange?: (value: ProfileAppearance) => void;
		onLogout?: () => void;
		onUpgrade?: () => void;
		onManage?: () => void;
		onActivity?: () => void;
		onAnalytics?: () => void;
		/** When true, right pane shows managePanel instead of deploy preview */
		manageOpen?: boolean;
		activityOpen?: boolean;
		/** When true, right pane shows analyticsPanel */
		analyticsOpen?: boolean;
		/** Manage UI assembled by the runtime page */
		managePanel?: Snippet;
		activityPanel?: Snippet;
		/** Analytics UI assembled by the runtime page */
		analyticsPanel?: Snippet;
	}

	let {
		projectId,
		projectName,
		host,
		favorited = false,
		projects = [],
		previewUrl = 'https://mdfriday.com',
		publishEnabled = false,
		publishHint = 'Nothing to publish yet. Every change starts as an agent run.',
		creditsLabel = '285 credits',
		versionLabel = 'New version',
		droppedFilesMeta = 'You · Dec 12, 9:24 am · Latest',
		userName = 'sun wayde',
		userEmail = 'wayde.sun@gmail.com',
		userInitials = 'WS',
		appearance = $bindable<ProfileAppearance>('system'),
		prompt = $bindable('Add a contact form'),
		showCallout = $bindable(true),
		chatCollapsed = $bindable(false),
		onBack,
		onToggleFavorite,
		onSelectProject,
		onCopyLink,
		onVisit,
		onPublish,
		onPromptSubmit,
		onAppearanceChange,
		onLogout,
		onUpgrade,
		onManage,
		onActivity,
		onAnalytics,
		manageOpen = false,
		activityOpen = false,
		analyticsOpen = false,
		managePanel,
		activityPanel,
		analyticsPanel
	}: Props = $props();

	/** Top chrome tabs: label collapses ≤ tablet via StudioTopbar `.mdf-chrome-label` */
	const chromeTabClass = 'mdf-chrome-nav rounded-full gap-1.5 px-3.5 font-medium h-9';

	const projectList = $derived(
		projects.length ? projects : [{ id: projectId, name: projectName }]
	);
</script>

<div class="agent-page">
	<!-- Shared chrome via StudioTopbar; only start/end differ for project context -->
	<StudioTopbar
		dense
		showBrandName={false}
		authStatus="authenticated"
		{userName}
		{userEmail}
		{userInitials}
		bind:appearance
		onBrandClick={onBack}
		onAppearanceChange={onAppearanceChange}
		onLogout={onLogout}
		onUpgrade={onUpgrade}
	>
		{#snippet start()}
			<DropdownMenu>
				<DropdownMenuTrigger>
					{#snippet child({ props })}
						<Button
							{...props}
							variant="ghost"
							size="sm"
							class="rounded-[9px] h-9 gap-2 px-2"
							aria-label={`${projectName}, switch app`}
						>
							<span class="agent-page__mark" aria-hidden="true">{projectName.slice(0, 1)}</span>
							<span class="agent-page__name">{projectName}</span>
							<ChevronsUpDownIcon class="size-3.5 opacity-60 shrink-0" aria-hidden="true" />
						</Button>
					{/snippet}
				</DropdownMenuTrigger>
				<DropdownMenuContent align="start" class="w-64">
					<DropdownMenuLabel>Switch project</DropdownMenuLabel>
					<DropdownMenuSeparator />
					{#each projectList as p (p.id)}
						<DropdownMenuItem
							class={p.id === projectId ? 'font-medium' : undefined}
							onclick={() => onSelectProject?.(p.id)}
						>
							{p.name}
						</DropdownMenuItem>
					{/each}
				</DropdownMenuContent>
			</DropdownMenu>

			<Button
				type="button"
				variant="ghost"
				size="icon-sm"
				class={favorited ? 'text-amber-500' : ''}
				aria-label={`Favorite ${projectName}`}
				aria-pressed={favorited}
				onclick={onToggleFavorite}
			>
				<StarIcon class={`size-4 ${favorited ? 'fill-current' : ''}`} aria-hidden="true" />
			</Button>

			<div class="agent-page__version">
				<span class="agent-page__version-dot" aria-hidden="true"></span>
				<span>Version</span>
				<strong>{versionLabel}</strong>
				<ChevronDownIcon class="size-3.5 opacity-60" aria-hidden="true" />
			</div>
		{/snippet}

		{#snippet end()}
			<Button
				variant={manageOpen ? 'secondary' : 'ghost'}
				size="lg"
				class={chromeTabClass}
				aria-pressed={manageOpen}
				aria-label="Manage"
				title="Manage"
				onclick={() => onManage?.()}
			>
				<SlidersHorizontalIcon class="size-4" aria-hidden="true" />
				<span class="mdf-chrome-label">Manage</span>
			</Button>
			<Button
				variant={activityOpen ? 'secondary' : 'ghost'}
				size="lg"
				class={chromeTabClass}
				aria-pressed={activityOpen}
				aria-label="Activity"
				title="Activity"
				onclick={() => onActivity?.()}
			>
				<ActivityIcon class="size-4" aria-hidden="true" />
				<span class="mdf-chrome-label">Activity</span>
			</Button>
			<Button
				variant={analyticsOpen ? 'secondary' : 'ghost'}
				size="lg"
				class={chromeTabClass}
				aria-pressed={analyticsOpen}
				aria-label="Analytics"
				title="Analytics"
				onclick={() => onAnalytics?.()}
			>
				<TrendingUpIcon class="size-4" aria-hidden="true" />
				<span class="mdf-chrome-label">Analytics</span>
			</Button>
			<Button variant="ghost" size="icon" class="rounded-full size-9" aria-label="Share" title="Share">
				<ShareIcon class="size-4" aria-hidden="true" />
			</Button>

			<SplitActionButton
				label="Publish"
				icon={UploadIcon}
				disabled={!publishEnabled}
				trailing={publishEnabled ? 'menu' : 'info'}
				hint={publishHint}
				onclick={onPublish}
			/>
		{/snippet}

		{#snippet profileMenu()}
			<DropdownMenuItem onclick={onBack}>Back to Apps</DropdownMenuItem>
		{/snippet}
	</StudioTopbar>

	<WorkspaceSplit
		bind:collapsed={chatCollapsed}
		railLabel="Agent"
		collapseLabel="Hide chat"
		expandLabel="Show chat"
	>
		{#snippet leftHeader()}
			<nav class="agent-page__crumb" aria-label="Agent">
				<button type="button" class="agent-page__crumb-link" onclick={onBack}>Versions</button>
				<span aria-hidden="true">/</span>
				<span class="agent-page__crumb-current">{versionLabel}</span>
			</nav>
			<span class="agent-page__credits"
				><span class="agent-page__credits-dot"></span> {creditsLabel}</span
			>
		{/snippet}

		{#snippet left()}
			<div class="agent-page__chat-scroll">
				<DroppedFilesStatus meta={droppedFilesMeta} />
				<LiveSiteCard host={host} onCopyLink={onCopyLink} onVisit={onVisit} />
				{#if showCallout}
					<NextStepCallout
						title="Check how your app works on phones"
						description="Ask the agent to improve the mobile layout so visitors get a great experience on every device."
						onAction={() => {
							prompt = 'Improve the mobile layout for a better experience on phones.';
						}}
						onDismiss={() => (showCallout = false)}
					/>
				{/if}
			</div>
			<div class="agent-page__composer">
				<AgentPromptComposer bind:value={prompt} onSubmit={() => onPromptSubmit?.(prompt)} />
			</div>
		{/snippet}

		{#snippet right()}
			{#if manageOpen && managePanel}
				{@render managePanel()}
			{:else if activityOpen && activityPanel}
				{@render activityPanel()}
			{:else if analyticsOpen && analyticsPanel}
				{@render analyticsPanel()}
			{:else}
				<DeployPreviewPanel displayUrl={previewUrl} previewSrc={previewUrl} />
			{/if}
		{/snippet}
	</WorkspaceSplit>
</div>

<style>
	.agent-page {
		display: flex;
		flex-direction: column;
		height: 100%;
		min-height: 100vh;
		background: var(--background, #fff);
		color: var(--foreground, #0f172a);
	}

	.agent-page__mark {
		display: inline-grid;
		place-items: center;
		width: 1.5rem;
		height: 1.5rem;
		border-radius: 0.25rem;
		background: #f59e0b;
		color: #111;
		font-size: 0.75rem;
		font-weight: 700;
		text-transform: lowercase;
	}

	.agent-page__name {
		max-width: 12rem;
		overflow: hidden;
		text-overflow: ellipsis;
		white-space: nowrap;
		font-weight: 600;
	}

	.agent-page__version {
		display: inline-flex;
		align-items: center;
		gap: 0.35rem;
		height: 2rem;
		padding: 0 0.65rem;
		border-radius: 9999px;
		border: 1px solid var(--border, #e2e8f0);
		font-size: 0.8125rem;
	}

	.agent-page__version-dot {
		width: 0.45rem;
		height: 0.45rem;
		border-radius: 9999px;
		background: #3b82f6;
	}

	.agent-page__crumb {
		display: flex;
		align-items: center;
		gap: 0.35rem;
		font-size: 0.875rem;
	}

	.agent-page__crumb-link {
		border: 0;
		background: transparent;
		padding: 0;
		font: inherit;
		color: var(--muted-foreground, #64748b);
		cursor: pointer;
	}

	.agent-page__crumb-link:hover {
		text-decoration: underline;
	}

	.agent-page__crumb-current {
		font-weight: 600;
	}

	.agent-page__credits {
		display: inline-flex;
		align-items: center;
		gap: 0.35rem;
		margin-left: auto;
		padding: 0.2rem 0.5rem;
		font-size: 0.75rem;
		font-weight: 600;
		color: var(--muted-foreground, #64748b);
	}

	.agent-page__credits-dot {
		width: 0.4rem;
		height: 0.4rem;
		border-radius: 9999px;
		background: #22c55e;
	}

	.agent-page__chat-scroll {
		display: flex;
		flex-direction: column;
		gap: 0.85rem;
		flex: 1;
		min-height: 0;
		overflow: auto;
		padding: 0.85rem;
	}

	.agent-page__composer {
		padding: 0.75rem 0.85rem 1rem;
		border-top: 1px solid var(--border, #e2e8f0);
	}
</style>
