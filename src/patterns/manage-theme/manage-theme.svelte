<script lang="ts">
	import ExternalLinkIcon from '@lucide/svelte/icons/external-link';
	import CheckIcon from '@lucide/svelte/icons/check';
	import { ManagePanel } from '../manage-panel/index.js';
	import { SettingsSection } from '../settings-section/index.js';
	import { Button } from '../../primitives/button/index.js';
	import { Badge } from '../../primitives/badge/index.js';

	export type ManageThemeFilter = {
		id: string;
		label: string;
	};

	export type ManageThemeItem = {
		id: string;
		name: string;
		version: string;
		description?: string;
		thumbnail?: string | null;
		kinds?: string[];
		tags?: string[];
		entitled?: boolean;
	};

	interface Props {
		themes?: ManageThemeItem[];
		filters?: ManageThemeFilter[];
		selectedId?: string;
		loading?: boolean;
		applyingId?: string | null;
		onClose?: () => void;
		onBackToHub?: () => void;
		onSelect?: (id: string) => void | Promise<void>;
		onPreview?: (theme: ManageThemeItem) => void;
	}

	let {
		themes = [],
		filters = [{ id: 'all', label: 'All' }],
		selectedId = '',
		loading = false,
		applyingId = null,
		onClose,
		onBackToHub,
		onSelect,
		onPreview
	}: Props = $props();

	let activeFilter = $state('all');

	const currentTheme = $derived(themes.find((theme) => theme.id === selectedId) ?? null);

	const visibleThemes = $derived.by(() => {
		if (activeFilter === 'all') return themes;
		return themes.filter((theme) => matchesFilter(theme, activeFilter));
	});

	function matchesFilter(theme: ManageThemeItem, filterId: string): boolean {
		const kinds = theme.kinds ?? [];
		const tags = theme.tags ?? [];
		return kinds.includes(filterId) || tags.includes(filterId);
	}

	function versionLabel(version: string): string {
		return version ? `Version ${version}` : 'Version not set';
	}

	function shortVersion(version: string): string {
		return version ? `v${version}` : '';
	}

	async function choose(theme: ManageThemeItem) {
		if (theme.id === selectedId || applyingId) return;
		if (theme.entitled === false) return;
		await onSelect?.(theme.id);
	}
</script>

<div class="mdf-manage-theme">
	<ManagePanel
		title="Theme"
		showIntro={false}
		showSearch={false}
		breadcrumbs={[
			{ label: 'Manage', onclick: onBackToHub },
			{ label: 'Theme' }
		]}
		{onClose}
	>
		<SettingsSection
			title="Current theme"
			description="The theme currently applied to your website."
		>
			{#if loading && !currentTheme}
				<p class="mdf-theme-status">Loading theme…</p>
			{:else if currentTheme}
				<div class="mdf-theme-current">
					<span class="mdf-theme-current__thumb" class:is-empty={!currentTheme.thumbnail}>
						{#if currentTheme.thumbnail}
							<img src={currentTheme.thumbnail} alt="" />
						{/if}
					</span>
					<div class="mdf-theme-current__info">
						<p class="mdf-theme-current__name">{currentTheme.name}</p>
						<p class="mdf-theme-current__version">{versionLabel(currentTheme.version)}</p>
						<Badge variant="secondary" class="mdf-theme-current__badge">
							<CheckIcon class="size-3" aria-hidden="true" />
							Active
						</Badge>
					</div>
				</div>
			{:else}
				<p class="mdf-theme-status">No theme selected yet.</p>
			{/if}
		</SettingsSection>

		<SettingsSection
			title="All themes"
			description="Explore themes and choose the look that best fits your website."
		>
			<div class="mdf-theme-filters" role="tablist" aria-label="Theme filters">
				{#each filters as filter (filter.id)}
					<button
						type="button"
						class="mdf-theme-filter"
						class:is-active={activeFilter === filter.id}
						role="tab"
						aria-selected={activeFilter === filter.id}
						onclick={() => (activeFilter = filter.id)}
					>
						{filter.label}
					</button>
				{/each}
			</div>

			{#if loading}
				<p class="mdf-theme-status">Loading themes…</p>
			{:else if visibleThemes.length === 0}
				<p class="mdf-theme-status">No themes match this filter.</p>
			{:else}
				<div class="mdf-theme-grid">
					{#each visibleThemes as theme (theme.id)}
						{@const selected = theme.id === selectedId}
						<article class="mdf-theme-card" class:is-selected={selected}>
							<div class="mdf-theme-card__media" class:is-empty={!theme.thumbnail}>
								{#if theme.thumbnail}
									<img src={theme.thumbnail} alt="" />
								{/if}
							</div>
							<div class="mdf-theme-card__body">
								<div class="mdf-theme-card__heading">
									<p class="mdf-theme-card__name">{theme.name}</p>
									{#if theme.version}
										<span class="mdf-theme-card__version">{shortVersion(theme.version)}</span>
									{/if}
								</div>
								<p class="mdf-theme-card__desc">{theme.description || 'No description yet.'}</p>
							</div>
							<div class="mdf-theme-card__footer">
								<Button
									type="button"
									variant="outline"
									size="sm"
									class="rounded-full"
									onclick={() => onPreview?.(theme)}
								>
									<ExternalLinkIcon class="size-3.5" aria-hidden="true" />
									Preview Live
								</Button>
								<label class="mdf-theme-card__use">
									<input
										type="checkbox"
										checked={selected}
										disabled={Boolean(applyingId) || theme.entitled === false}
										onchange={(event) => {
											if (selected) {
												event.currentTarget.checked = true;
												return;
											}
											void choose(theme);
										}}
									/>
									<span>Use it</span>
								</label>
							</div>
						</article>
					{/each}
				</div>
			{/if}
		</SettingsSection>
	</ManagePanel>
</div>

<style>
	.mdf-manage-theme {
		display: flex;
		flex-direction: column;
		height: 100%;
		min-height: 0;
	}

	.mdf-theme-status {
		margin: 0;
		font-size: 0.875rem;
		color: var(--muted-foreground, #64748b);
	}

	.mdf-theme-current {
		display: flex;
		align-items: center;
		gap: 1.15rem;
		padding: 0.95rem 1rem;
		border: 1px solid var(--border, #e2e8f0);
		border-radius: 0.75rem;
		background: var(--card, #fff);
	}

	.mdf-theme-current__thumb {
		display: grid;
		place-items: center;
		width: 11.25rem;
		height: 6.5rem;
		flex-shrink: 0;
		overflow: hidden;
		border-radius: 0.45rem;
		border: 1px solid var(--border, #e2e8f0);
		background: var(--muted, #f8fafc);
	}

	.mdf-theme-current__thumb img,
	.mdf-theme-card__media img {
		width: 100%;
		height: 100%;
		object-fit: cover;
	}

	.mdf-theme-current__info {
		min-width: 0;
	}

	.mdf-theme-current__name {
		margin: 0 0 0.3rem;
		font-size: 1.05rem;
		font-weight: 650;
		color: var(--foreground, #0f172a);
	}

	.mdf-theme-current__version {
		margin: 0 0 0.7rem;
		font-size: 0.75rem;
		color: var(--muted-foreground, #64748b);
	}

	.mdf-theme-current :global(.mdf-theme-current__badge) {
		gap: 0.3rem;
	}

	.mdf-theme-filters {
		display: flex;
		flex-wrap: wrap;
		gap: 0.5rem;
		margin-bottom: 1rem;
	}

	.mdf-theme-filter {
		margin: 0;
		padding: 0.4rem 0.85rem;
		border: 1px solid var(--border, #e2e8f0);
		border-radius: 9999px;
		background: var(--background, #fff);
		color: var(--muted-foreground, #64748b);
		font: inherit;
		font-size: 0.8125rem;
		cursor: pointer;
	}

	.mdf-theme-filter:hover {
		background: var(--muted, #f8fafc);
	}

	.mdf-theme-filter.is-active {
		border-color: var(--foreground, #0f172a);
		background: var(--foreground, #0f172a);
		color: var(--background, #fff);
	}

	.mdf-theme-grid {
		display: grid;
		grid-template-columns: repeat(2, minmax(0, 1fr));
		gap: 1rem;
	}

	.mdf-theme-card {
		display: flex;
		flex-direction: column;
		min-width: 0;
		overflow: hidden;
		border: 1px solid var(--border, #e2e8f0);
		border-radius: 0.75rem;
		background: var(--card, #fff);
		transition:
			border-color 0.15s ease,
			box-shadow 0.15s ease;
	}

	.mdf-theme-card.is-selected {
		border-color: var(--primary, #2563eb);
		box-shadow: 0 0 0 2px color-mix(in oklch, var(--primary, #2563eb) 18%, transparent);
	}

	.mdf-theme-card__media {
		height: 11.5rem;
		overflow: hidden;
		border-bottom: 1px solid var(--border, #e2e8f0);
		background: var(--muted, #f8fafc);
	}

	.mdf-theme-card__body {
		display: flex;
		flex-direction: column;
		gap: 0.4rem;
		padding: 0.85rem 0.95rem 0.75rem;
		flex: 1;
	}

	.mdf-theme-card__heading {
		display: flex;
		align-items: baseline;
		justify-content: space-between;
		gap: 0.6rem;
	}

	.mdf-theme-card__name {
		margin: 0;
		font-size: 0.95rem;
		font-weight: 650;
		color: var(--foreground, #0f172a);
	}

	.mdf-theme-card__version {
		flex-shrink: 0;
		font-size: 0.7rem;
		color: var(--muted-foreground, #64748b);
	}

	.mdf-theme-card__desc {
		margin: 0;
		min-height: 2.4rem;
		font-size: 0.75rem;
		line-height: 1.5;
		color: var(--muted-foreground, #64748b);
	}

	.mdf-theme-card__footer {
		display: flex;
		align-items: center;
		justify-content: space-between;
		gap: 0.75rem;
		padding: 0.7rem 0.95rem;
		border-top: 1px solid var(--border, #e2e8f0);
	}

	.mdf-theme-card__use {
		display: inline-flex;
		align-items: center;
		gap: 0.4rem;
		margin-left: auto;
		font-size: 0.75rem;
		color: var(--foreground, #0f172a);
		cursor: pointer;
		user-select: none;
	}

	.mdf-theme-card__use input {
		width: 0.95rem;
		height: 0.95rem;
		margin: 0;
		accent-color: var(--primary, #2563eb);
		cursor: pointer;
	}

	@media (max-width: 720px) {
		.mdf-theme-current {
			align-items: flex-start;
		}

		.mdf-theme-current__thumb {
			width: 7.25rem;
			height: 5.25rem;
		}

		.mdf-theme-grid {
			grid-template-columns: 1fr;
		}
	}
</style>
