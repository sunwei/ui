<script lang="ts">
	import { ManagePanel } from '../manage-panel/index.js';
	import { SettingsSection } from '../settings-section/index.js';
	import { SettingsCard } from '../settings-card/index.js';
	import { SettingsImagePicker } from '../settings-image-picker/index.js';
	import { Input } from '../../primitives/input/index.js';
	import {
		SortableNavLinks,
		type NavLinkItem
	} from '../sortable-nav-links/index.js';
	import type { ImageSearchItem } from '../image-search-dialog/index.js';

	export type ManageBrandingValue = {
		title: string;
		logoPath: string;
		faviconPath: string;
		navLinks: NavLinkItem[];
	};

	interface Props {
		title?: string;
		logoPath?: string;
		logoSrc?: string | null;
		faviconPath?: string;
		faviconSrc?: string | null;
		navLinks?: NavLinkItem[];
		images?: ImageSearchItem[];
		saving?: boolean;
		onClose?: () => void;
		onBackToHub?: () => void;
		onSave?: (value: ManageBrandingValue) => boolean | void | Promise<boolean | void>;
		resolveSrc?: (path: string) => string | null;
	}

	let {
		title = '',
		logoPath = '',
		logoSrc = null,
		faviconPath = '',
		faviconSrc = null,
		navLinks = [],
		images = [],
		saving = false,
		onClose,
		onBackToHub,
		onSave,
		resolveSrc
	}: Props = $props();

	let mode = $state<'view' | 'edit'>('view');
	let draftTitle = $state('');
	let draftLogoPath = $state('');
	let draftFaviconPath = $state('');
	let draftLinks = $state<NavLinkItem[]>([]);

	const viewLogoSrc = $derived(logoSrc || (logoPath && resolveSrc ? resolveSrc(logoPath) : null));
	const viewFaviconSrc = $derived(
		faviconSrc || (faviconPath && resolveSrc ? resolveSrc(faviconPath) : null)
	);
	const draftLogoSrc = $derived(
		draftLogoPath ? (resolveSrc?.(draftLogoPath) ?? (draftLogoPath === logoPath ? logoSrc : null)) : null
	);
	const draftFaviconSrc = $derived(
		draftFaviconPath
			? (resolveSrc?.(draftFaviconPath) ?? (draftFaviconPath === faviconPath ? faviconSrc : null))
			: null
	);

	function cloneLinks(links: NavLinkItem[]): NavLinkItem[] {
		return links.map((link) => ({ ...link }));
	}

	function beginEdit() {
		draftTitle = title;
		draftLogoPath = logoPath;
		draftFaviconPath = faviconPath;
		draftLinks = cloneLinks(navLinks);
	}

	function cancel() {
		draftTitle = title;
		draftLogoPath = logoPath;
		draftFaviconPath = faviconPath;
		draftLinks = cloneLinks(navLinks);
	}

	async function save() {
		if (saving) return false;
		return onSave?.({
			title: draftTitle.trim(),
			logoPath: draftLogoPath.trim(),
			faviconPath: draftFaviconPath.trim(),
			navLinks: draftLinks.map((link) => ({ ...link }))
		});
	}
</script>

<div class="mdf-manage-branding">
	<ManagePanel
		title="Branding"
		showIntro={false}
		showSearch={false}
		breadcrumbs={[
			{ label: 'Manage', onclick: onBackToHub },
			{ label: 'Branding' }
		]}
		{onClose}
	>
		<SettingsSection
			title="Site identity"
			description="Title, logo, favicon, and navigation links shown on the published site."
		>
			<SettingsCard
				title="Branding"
				editLabel="Edit settings"
				bind:mode
				onEdit={beginEdit}
				onSave={save}
				onCancel={cancel}
			>
				{#snippet view()}
					<div class="mdf-brand-rows">
						<div class="mdf-brand-row">
							<p class="mdf-brand-row__label">Title:</p>
							<p class="mdf-brand-row__value">{title || 'Not set'}</p>
						</div>
						<div class="mdf-brand-row">
							<p class="mdf-brand-row__label">Logo:</p>
							<div class="mdf-brand-row__media">
								<span class="mdf-brand-row__thumb" class:is-empty={!viewLogoSrc}>
									{#if viewLogoSrc}
										<img src={viewLogoSrc} alt="" />
									{/if}
								</span>
								<span class="mdf-brand-row__value">{logoPath || 'Not set'}</span>
							</div>
						</div>
						<div class="mdf-brand-row">
							<p class="mdf-brand-row__label">Favicon:</p>
							<div class="mdf-brand-row__media">
								<span class="mdf-brand-row__thumb mdf-brand-row__thumb--sm" class:is-empty={!viewFaviconSrc}>
									{#if viewFaviconSrc}
										<img src={viewFaviconSrc} alt="" />
									{/if}
								</span>
								<span class="mdf-brand-row__value">{faviconPath || 'Not set'}</span>
							</div>
						</div>
						<div class="mdf-brand-row mdf-brand-row--stack">
							<p class="mdf-brand-row__label">Nav links:</p>
							<div class="mdf-brand-row__stack">
								{#if navLinks.length}
									<table class="mdf-brand-nav">
										<thead>
											<tr>
												<th>Label</th>
												<th>URL</th>
											</tr>
										</thead>
										<tbody>
											{#each navLinks as link (link.id)}
												<tr>
													<td>{link.label}</td>
													<td>{link.href}</td>
												</tr>
											{/each}
										</tbody>
									</table>
								{:else}
									<p class="mdf-brand-row__muted">Not set</p>
								{/if}
							</div>
						</div>
					</div>
				{/snippet}

				{#snippet edit()}
					<div class="mdf-brand-rows">
						<div class="mdf-brand-row mdf-brand-row--edit">
							<p class="mdf-brand-row__label">Title:</p>
							<Input class="h-9" bind:value={draftTitle} aria-label="Site title" />
						</div>
						<div class="mdf-brand-row mdf-brand-row--edit">
							<p class="mdf-brand-row__label">Logo:</p>
							<SettingsImagePicker
								label="Logo"
								path={draftLogoPath}
								src={draftLogoSrc}
								{images}
								onChange={(path) => (draftLogoPath = path)}
							/>
						</div>
						<div class="mdf-brand-row mdf-brand-row--edit">
							<p class="mdf-brand-row__label">Favicon:</p>
							<SettingsImagePicker
								label="Favicon"
								path={draftFaviconPath}
								src={draftFaviconSrc}
								{images}
								onChange={(path) => (draftFaviconPath = path)}
							/>
						</div>
						<div class="mdf-brand-row mdf-brand-row--stack">
							<p class="mdf-brand-row__label">Nav links:</p>
							<div class="mdf-brand-row__stack">
								<p class="mdf-brand-row__hint">Drag the handle to reorder. Labels and URLs edit in place.</p>
								<SortableNavLinks bind:items={draftLinks} />
							</div>
						</div>
					</div>
				{/snippet}
			</SettingsCard>
		</SettingsSection>
	</ManagePanel>
</div>

<style>
	.mdf-manage-branding {
		display: flex;
		flex-direction: column;
		height: 100%;
		min-height: 0;
	}

	.mdf-brand-rows {
		display: flex;
		flex-direction: column;
	}

	.mdf-brand-row {
		display: grid;
		grid-template-columns: 7.5rem minmax(0, 1fr);
		gap: 0.75rem 1rem;
		align-items: center;
		padding: 0.85rem 0;
		border-bottom: 1px solid var(--border, #e2e8f0);
	}

	.mdf-brand-row:last-child {
		border-bottom: 0;
	}

	.mdf-brand-row--stack,
	.mdf-brand-row--edit {
		align-items: start;
	}

	.mdf-brand-row__label {
		margin: 0;
		font-size: 0.875rem;
		color: var(--muted-foreground, #64748b);
	}

	.mdf-brand-row__value {
		margin: 0;
		font-size: 0.9375rem;
		font-weight: 600;
		color: var(--foreground, #0f172a);
		word-break: break-all;
	}

	.mdf-brand-row__muted,
	.mdf-brand-row__hint {
		margin: 0;
		font-size: 0.8125rem;
		color: var(--muted-foreground, #64748b);
	}

	.mdf-brand-row__hint {
		margin: 0 0 0.65rem;
	}

	.mdf-brand-row__stack {
		min-width: 0;
		width: 100%;
	}

	.mdf-brand-row__media {
		display: flex;
		align-items: center;
		gap: 0.7rem;
		min-width: 0;
	}

	.mdf-brand-row__thumb {
		display: grid;
		place-items: center;
		width: 2.5rem;
		height: 2.5rem;
		flex-shrink: 0;
		overflow: hidden;
		border-radius: 9999px;
		border: 1px solid var(--border, #e2e8f0);
		background: var(--muted, #f8fafc);
	}

	.mdf-brand-row__thumb--sm {
		width: 2rem;
		height: 2rem;
	}

	.mdf-brand-row__thumb img {
		width: 100%;
		height: 100%;
		object-fit: cover;
	}

	.mdf-brand-nav {
		width: 100%;
		border-collapse: collapse;
		font-size: 0.875rem;
	}

	.mdf-brand-nav th,
	.mdf-brand-nav td {
		padding: 0.45rem 0.55rem;
		border-bottom: 1px solid var(--border, #e2e8f0);
		text-align: left;
	}

	.mdf-brand-nav th {
		font-size: 0.75rem;
		font-weight: 600;
		color: var(--muted-foreground, #64748b);
	}

	.mdf-brand-nav td:last-child {
		color: var(--muted-foreground, #64748b);
		word-break: break-all;
	}

	.mdf-brand-nav th:first-child,
	.mdf-brand-nav td:first-child {
		width: 38%;
	}

	@media (max-width: 640px) {
		.mdf-brand-row {
			grid-template-columns: 1fr;
			gap: 0.4rem;
		}
	}
</style>
