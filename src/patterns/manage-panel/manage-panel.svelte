<script lang="ts">
	import type { Snippet } from 'svelte';
	import SearchIcon from '@lucide/svelte/icons/search';
	import XIcon from '@lucide/svelte/icons/x';
	import { Button } from '../../primitives/button/index.js';
	import { Input } from '../../primitives/input/index.js';
	import { StudioCanvas, StudioSurface } from '../studio-canvas/index.js';
	import { cn } from '../../lib/utils.js';

	export type ManageBreadcrumb = {
		label: string;
		onclick?: () => void;
	};

	interface Props {
		title: string;
		description?: string;
		/** When false, skip the page H1 / description intro (e.g. Manage hub) */
		showIntro?: boolean;
		breadcrumbs?: ManageBreadcrumb[];
		searchPlaceholder?: string;
		searchQuery?: string;
		/** When false, hide Find a setting and keep only the close button. */
		showSearch?: boolean;
		class?: string;
		onClose?: () => void;
		onSearch?: (query: string) => void;
		/** Optional tabs / tools under the header */
		toolbar?: Snippet;
		children: Snippet;
	}

	let {
		title,
		description,
		showIntro = true,
		breadcrumbs = [{ label: 'Manage' }],
		searchPlaceholder = 'Find a setting',
		searchQuery = $bindable(''),
		showSearch = true,
		class: className,
		onClose,
		onSearch,
		toolbar,
		children
	}: Props = $props();
</script>

<!-- Same canvas + card shell as DeployPreview / BrowserFrame (Manage · Activity · Analytics). -->
<StudioCanvas class={cn('mdf-manage-panel', className)}>
	<StudioSurface ariaLabel={title} class="mdf-manage-panel__surface">
		<header class="mdf-manage-panel__chrome">
			<nav class="mdf-manage-panel__crumbs" aria-label={title}>
				{#each breadcrumbs as crumb, i (crumb.label + i)}
					{#if i > 0}
						<span class="mdf-manage-panel__crumb-sep" aria-hidden="true">/</span>
					{/if}
					{#if crumb.onclick}
						<button type="button" class="mdf-manage-panel__crumb-link" onclick={crumb.onclick}>
							{crumb.label}
						</button>
					{:else}
						<span class="mdf-manage-panel__crumb-current">{crumb.label}</span>
					{/if}
				{/each}
			</nav>

			<div class="mdf-manage-panel__chrome-tools">
				{#if showSearch}
					<label class="mdf-manage-panel__search">
						<SearchIcon class="size-3.5 opacity-60 shrink-0" aria-hidden="true" />
						<Input
							class="border-0 bg-transparent shadow-none focus-visible:ring-0 h-8 text-sm"
							aria-label={searchPlaceholder}
							placeholder={searchPlaceholder}
							bind:value={searchQuery}
							oninput={() => onSearch?.(searchQuery)}
						/>
						<span class="mdf-manage-panel__search-hint" aria-hidden="true">/</span>
					</label>
				{/if}
				{#if onClose}
					<Button
						type="button"
						variant="ghost"
						size="icon-sm"
						class="rounded-full"
						aria-label="Back to the preview"
						title="Back to the preview"
						onclick={onClose}
					>
						<XIcon class="size-4" aria-hidden="true" />
					</Button>
				{/if}
			</div>
		</header>

		<div class="mdf-manage-panel__body">
			{#if showIntro}
				<header class="mdf-manage-panel__intro">
					<h1 class="mdf-manage-panel__title">{title}</h1>
					{#if description}
						<p class="mdf-manage-panel__desc">{description}</p>
					{/if}
				</header>
			{/if}

			{#if toolbar}
				<div class="mdf-manage-panel__toolbar">
					{@render toolbar()}
				</div>
			{/if}

			<div class="mdf-manage-panel__content">
				{@render children()}
			</div>
		</div>
	</StudioSurface>
</StudioCanvas>

<style>
	.mdf-manage-panel__chrome {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		justify-content: space-between;
		gap: 0.5rem 0.75rem;
		padding: 0.65rem 1rem;
		border-bottom: 1px solid var(--border, #e2e8f0);
		background: var(--muted, var(--mdf-muted, #eef1f4));
		flex-shrink: 0;
	}

	.mdf-manage-panel__crumbs {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		gap: 0.35rem;
		font-size: 0.8125rem;
	}

	.mdf-manage-panel__crumb-sep {
		color: var(--muted-foreground, #64748b);
	}

	.mdf-manage-panel__crumb-link {
		border: 0;
		background: transparent;
		padding: 0;
		font: inherit;
		color: var(--muted-foreground, #64748b);
		cursor: pointer;
	}

	.mdf-manage-panel__crumb-link:hover {
		color: var(--foreground, #0f172a);
		text-decoration: underline;
	}

	.mdf-manage-panel__crumb-current {
		font-weight: 600;
		color: var(--foreground, #0f172a);
	}

	.mdf-manage-panel__chrome-tools {
		display: flex;
		align-items: center;
		gap: 0.35rem;
	}

	.mdf-manage-panel__search {
		display: inline-flex;
		align-items: center;
		gap: 0.35rem;
		min-width: 10rem;
		max-width: 16rem;
		padding: 0 0.55rem;
		border: 1px solid var(--border, #e2e8f0);
		border-radius: 9999px;
		background: var(--background, #fff);
	}

	.mdf-manage-panel__search-hint {
		font-size: 0.7rem;
		color: var(--muted-foreground, #64748b);
		border: 1px solid var(--border, #e2e8f0);
		border-radius: 0.25rem;
		padding: 0 0.3rem;
		line-height: 1.4;
	}

	.mdf-manage-panel__body {
		display: flex;
		flex-direction: column;
		flex: 1;
		min-height: 0;
		overflow: auto;
		padding: 1.25rem 1.25rem 2rem;
		background: var(--card, #fff);
	}

	.mdf-manage-panel__intro {
		margin-bottom: 1.25rem;
	}

	.mdf-manage-panel__title {
		margin: 0 0 0.35rem;
		font-size: 1.35rem;
		font-weight: 600;
		letter-spacing: -0.02em;
	}

	.mdf-manage-panel__desc {
		margin: 0;
		max-width: 40rem;
		font-size: 0.875rem;
		color: var(--muted-foreground, #64748b);
	}

	.mdf-manage-panel__toolbar {
		margin-bottom: 1rem;
	}

	.mdf-manage-panel__content {
		display: flex;
		flex-direction: column;
		gap: 1.25rem;
	}
</style>
