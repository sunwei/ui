<script lang="ts">
	import ExternalLinkIcon from '@lucide/svelte/icons/external-link';
	import CheckIcon from '@lucide/svelte/icons/check';
	import LoaderCircleIcon from '@lucide/svelte/icons/loader-circle';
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
		/** Kept so the current theme can be shown when it is outside the listed themes. */
		hiddenFromList?: boolean;
	};

	export type ManageThemeCopy = {
		title: string;
		manage: string;
		breadcrumb: string;
		closeLabel: string;
		searchPlaceholder: string;
		currentTitle: string;
		currentDescription: string;
		loadingTheme: string;
		noTheme: string;
		active: string;
		allTitle: string;
		allDescription: string;
		filtersAria: string;
		filterAll: string;
		loadingThemes: string;
		noMatch: string;
		noDescription: string;
		previewLive: string;
		useIt: string;
		version: string;
		versionNotSet: string;
		shortVersion: string;
	};

	const DEFAULT_COPY: ManageThemeCopy = {
		title: 'Theme',
		manage: 'Manage',
		breadcrumb: 'Theme',
		closeLabel: 'Back to the preview',
		searchPlaceholder: 'Find a setting',
		currentTitle: 'Current theme',
		currentDescription: 'The theme currently applied to your website.',
		loadingTheme: 'Loading theme…',
		noTheme: 'No theme selected yet.',
		active: 'Active',
		allTitle: 'All themes',
		allDescription: 'Explore themes and choose the look that best fits your website.',
		filtersAria: 'Theme filters',
		filterAll: 'All',
		loadingThemes: 'Loading themes…',
		noMatch: 'No themes match this filter.',
		noDescription: 'No description yet.',
		previewLive: 'Preview Live',
		useIt: 'Use it',
		version: 'Version {{version}}',
		versionNotSet: 'Version not set',
		shortVersion: 'v{{version}}'
	};

	interface Props {
		themes?: ManageThemeItem[];
		filters?: ManageThemeFilter[];
		selectedId?: string;
		loading?: boolean;
		applyingId?: string | null;
		copy?: Partial<ManageThemeCopy>;
		onClose?: () => void;
		onBackToHub?: () => void;
		onSelect?: (id: string) => void | Promise<void>;
		onPreview?: (theme: ManageThemeItem) => void;
	}

	let {
		themes = [],
		filters,
		selectedId = '',
		loading = false,
		applyingId = null,
		copy,
		onClose,
		onBackToHub,
		onSelect,
		onPreview
	}: Props = $props();

	const labels = $derived({ ...DEFAULT_COPY, ...copy });

	let activeFilter = $state('all');

	const currentTheme = $derived(themes.find((theme) => theme.id === selectedId) ?? null);

	const resolvedFilters = $derived(
		filters?.length ? filters : [{ id: 'all', label: labels.filterAll }]
	);

	const listedThemes = $derived(themes.filter((theme) => !theme.hiddenFromList));

	const visibleThemes = $derived.by(() => {
		if (activeFilter === 'all') return listedThemes;
		return listedThemes.filter((theme) => matchesFilter(theme, activeFilter));
	});

	function matchesFilter(theme: ManageThemeItem, filterId: string): boolean {
		const kinds = theme.kinds ?? [];
		const tags = theme.tags ?? [];
		return kinds.includes(filterId) || tags.includes(filterId);
	}

	function versionLabel(version: string): string {
		return version ? labels.version.replace('{{version}}', version) : labels.versionNotSet;
	}

	function shortVersion(version: string): string {
		return version ? labels.shortVersion.replace('{{version}}', version) : '';
	}

	async function choose(theme: ManageThemeItem) {
		if (theme.id === selectedId || applyingId) return;
		if (theme.entitled === false) return;
		await onSelect?.(theme.id);
	}
</script>

<div class="mdf-manage-theme">
			<SettingsSection title={labels.currentTitle} description={labels.currentDescription}>
			{#if loading && !currentTheme}
				<p class="mdf-theme-status">{labels.loadingTheme}</p>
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
							{labels.active}
						</Badge>
					</div>
				</div>
			{:else}
				<p class="mdf-theme-status">{labels.noTheme}</p>
			{/if}
		</SettingsSection>

		<SettingsSection title={labels.allTitle} description={labels.allDescription}>
			<div class="mdf-theme-filters" role="tablist" aria-label={labels.filtersAria}>
				{#each resolvedFilters as filter (filter.id)}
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
				<p class="mdf-theme-status">{labels.loadingThemes}</p>
			{:else if visibleThemes.length === 0}
				<p class="mdf-theme-status">{labels.noMatch}</p>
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
								<p class="mdf-theme-card__desc">{theme.description || labels.noDescription}</p>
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
									{labels.previewLive}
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
									{#if applyingId === theme.id}
										<LoaderCircleIcon class="mdf-save-spinner size-4" aria-hidden="true" />
									{/if}
									<span>{labels.useIt}</span>
								</label>
							</div>
						</article>
					{/each}
				</div>
			{/if}
		</SettingsSection>
	
</div>

<style>
	:global(.mdf-save-spinner) {
		animation: mdf-save-spin 0.8s linear infinite;
	}

	@keyframes mdf-save-spin {
		to {
			transform: rotate(360deg);
		}
	}

	.mdf-manage-theme {
		display: flex;
		flex-direction: column;
		height: 100%;
		min-height: 0;
	}

	.mdf-theme-status {
		margin: 0;
		font-size: 0.875rem;
		color: var(--mdf-muted-foreground);
	}

	.mdf-theme-current {
		display: flex;
		align-items: center;
		gap: 1.15rem;
		padding: 0.95rem 1rem;
		border: 1px solid var(--mdf-border);
		border-radius: 0.75rem;
		background: var(--mdf-surface);
	}

	.mdf-theme-current__thumb {
		display: grid;
		place-items: center;
		width: 11.25rem;
		aspect-ratio: 16 / 9;
		height: auto;
		flex-shrink: 0;
		overflow: hidden;
		border-radius: 0.45rem;
		border: 1px solid var(--mdf-border);
		background: var(--mdf-muted);
	}

	.mdf-theme-current__thumb img,
	.mdf-theme-card__media img {
		width: 100%;
		height: 100%;
		object-fit: cover;
		object-position: top center;
	}

	.mdf-theme-current__info {
		min-width: 0;
	}

	.mdf-theme-current__name {
		margin: 0 0 0.3rem;
		font-size: 1.05rem;
		font-weight: 650;
		color: var(--mdf-foreground);
	}

	.mdf-theme-current__version {
		margin: 0 0 0.7rem;
		font-size: 0.75rem;
		color: var(--mdf-muted-foreground);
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
		border: 1px solid var(--mdf-border);
		border-radius: 9999px;
		background: var(--mdf-background);
		color: var(--mdf-muted-foreground);
		font: inherit;
		font-size: 0.8125rem;
		cursor: pointer;
	}

	.mdf-theme-filter:hover {
		background: var(--mdf-muted);
	}

	.mdf-theme-filter.is-active {
		border-color: var(--mdf-foreground);
		background: var(--mdf-foreground);
		color: var(--mdf-background);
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
		border: 1px solid var(--mdf-border);
		border-radius: 0.75rem;
		background: var(--mdf-surface);
		transition:
			border-color 0.15s ease,
			box-shadow 0.15s ease;
	}

	.mdf-theme-card.is-selected {
		border-color: var(--mdf-primary);
		box-shadow: 0 0 0 2px color-mix(in oklch, var(--mdf-primary) 18%, transparent);
	}

	.mdf-theme-card__media {
		aspect-ratio: 16 / 9;
		height: auto;
		overflow: hidden;
		border-bottom: 1px solid var(--mdf-border);
		background: var(--mdf-muted);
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
		color: var(--mdf-foreground);
	}

	.mdf-theme-card__version {
		flex-shrink: 0;
		font-size: 0.7rem;
		color: var(--mdf-muted-foreground);
	}

	.mdf-theme-card__desc {
		margin: 0;
		min-height: 2.4rem;
		font-size: 0.75rem;
		line-height: 1.5;
		color: var(--mdf-muted-foreground);
	}

	.mdf-theme-card__footer {
		display: flex;
		align-items: center;
		justify-content: space-between;
		gap: 0.75rem;
		padding: 0.7rem 0.95rem;
		border-top: 1px solid var(--mdf-border);
	}

	.mdf-theme-card__use {
		display: inline-flex;
		align-items: center;
		gap: 0.4rem;
		margin-left: auto;
		font-size: 0.75rem;
		color: var(--mdf-foreground);
		cursor: pointer;
		user-select: none;
	}

	.mdf-theme-card__use input {
		width: 0.95rem;
		height: 0.95rem;
		margin: 0;
		accent-color: var(--mdf-primary);
		cursor: pointer;
	}

	@media (max-width: 720px) {
		.mdf-theme-current {
			align-items: flex-start;
		}

		.mdf-theme-current__thumb {
			width: 7.25rem;
		}

		.mdf-theme-grid {
			grid-template-columns: 1fr;
		}
	}
</style>
