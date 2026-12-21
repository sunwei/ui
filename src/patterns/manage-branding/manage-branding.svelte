<script lang="ts">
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

	export type ManageBrandingCopy = {
		title: string;
		manage: string;
		breadcrumb: string;
		closeLabel: string;
		searchPlaceholder: string;
		sectionTitle: string;
		sectionDescription: string;
		cardTitle: string;
		editLabel: string;
		saveLabel: string;
		savingLabel: string;
		cancelLabel: string;
		titleLabel: string;
		logoLabel: string;
		faviconLabel: string;
		logoName: string;
		faviconName: string;
		navLinksLabel: string;
		notSet: string;
		colLabel: string;
		colUrl: string;
		siteTitleAria: string;
		navHint: string;
		changeImage: string;
		clear: string;
		chooseImage: string;
		dialogDescription: string;
		dialogPlaceholder: string;
		dialogEmpty: string;
		dialogNoMatch: string;
		dragToReorder: string;
		linkLabel: string;
		linkUrl: string;
		linkLabelAria: string;
		linkUrlAria: string;
		removeLink: string;
		addLink: string;
		newLink: string;
	};

	const DEFAULT_COPY: ManageBrandingCopy = {
		title: 'Branding',
		manage: 'Manage',
		breadcrumb: 'Branding',
		closeLabel: 'Back to the preview',
		searchPlaceholder: 'Find a setting',
		sectionTitle: 'Site identity',
		sectionDescription: 'Title, logo, favicon, and navigation links shown on the published site.',
		cardTitle: 'Branding',
		editLabel: 'Edit settings',
		saveLabel: 'Save',
		savingLabel: 'Saving…',
		cancelLabel: 'Cancel',
		titleLabel: 'Title:',
		logoLabel: 'Logo:',
		faviconLabel: 'Favicon:',
		logoName: 'Logo',
		faviconName: 'Favicon',
		navLinksLabel: 'Nav links:',
		notSet: 'Not set',
		colLabel: 'Label',
		colUrl: 'URL',
		siteTitleAria: 'Site title',
		navHint: 'Drag the handle to reorder. Labels and URLs edit in place.',
		changeImage: 'Change image',
		clear: 'Clear',
		chooseImage: 'Choose {{label}}',
		dialogDescription: 'Search vault images by path.',
		dialogPlaceholder: 'Search images',
		dialogEmpty: 'No images in this vault yet.',
		dialogNoMatch: 'No images match that search.',
		dragToReorder: 'Drag to reorder',
		linkLabel: 'Label',
		linkUrl: 'URL',
		linkLabelAria: 'Link label',
		linkUrlAria: 'Link URL',
		removeLink: 'Remove {{label}}',
		addLink: 'Add link',
		newLink: 'New link'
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
		copy?: Partial<ManageBrandingCopy>;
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
		copy,
		onClose,
		onBackToHub,
		onSave,
		resolveSrc
	}: Props = $props();

	const labels = $derived({ ...DEFAULT_COPY, ...copy });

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
			<SettingsSection title={labels.sectionTitle} description={labels.sectionDescription}>
			<SettingsCard
				title={labels.cardTitle}
				editLabel={labels.editLabel}
				saveLabel={labels.saveLabel}
				cancelLabel={labels.cancelLabel}
				bind:mode
				{saving}
				savingLabel={labels.savingLabel}
				onEdit={beginEdit}
				onSave={save}
				onCancel={cancel}
			>
				{#snippet view()}
					<div class="mdf-brand-rows">
						<div class="mdf-brand-row">
							<p class="mdf-brand-row__label">{labels.titleLabel}</p>
							<p class="mdf-brand-row__value">{title || labels.notSet}</p>
						</div>
						<div class="mdf-brand-row">
							<p class="mdf-brand-row__label">{labels.logoLabel}</p>
							<div class="mdf-brand-row__media">
								<span class="mdf-brand-row__thumb" class:is-empty={!viewLogoSrc}>
									{#if viewLogoSrc}
										<img src={viewLogoSrc} alt="" />
									{/if}
								</span>
								<span class="mdf-brand-row__value">{logoPath || labels.notSet}</span>
							</div>
						</div>
						<div class="mdf-brand-row">
							<p class="mdf-brand-row__label">{labels.faviconLabel}</p>
							<div class="mdf-brand-row__media">
								<span class="mdf-brand-row__thumb mdf-brand-row__thumb--sm" class:is-empty={!viewFaviconSrc}>
									{#if viewFaviconSrc}
										<img src={viewFaviconSrc} alt="" />
									{/if}
								</span>
								<span class="mdf-brand-row__value">{faviconPath || labels.notSet}</span>
							</div>
						</div>
						<div class="mdf-brand-row mdf-brand-row--stack">
							<p class="mdf-brand-row__label">{labels.navLinksLabel}</p>
							<div class="mdf-brand-row__stack">
								{#if navLinks.length}
									<table class="mdf-brand-nav">
										<thead>
											<tr>
												<th>{labels.colLabel}</th>
												<th>{labels.colUrl}</th>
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
									<p class="mdf-brand-row__muted">{labels.notSet}</p>
								{/if}
							</div>
						</div>
					</div>
				{/snippet}

				{#snippet edit()}
					<div class="mdf-brand-rows">
						<div class="mdf-brand-row mdf-brand-row--edit">
							<p class="mdf-brand-row__label">{labels.titleLabel}</p>
							<Input class="h-9" bind:value={draftTitle} aria-label={labels.siteTitleAria} />
						</div>
						<div class="mdf-brand-row mdf-brand-row--edit">
							<p class="mdf-brand-row__label">{labels.logoLabel}</p>
							<SettingsImagePicker
								label={labels.logoName}
								path={draftLogoPath}
								src={draftLogoSrc}
								{images}
								chooseLabel={labels.changeImage}
								clearLabel={labels.clear}
								emptyLabel={labels.notSet}
								dialogTitle={labels.chooseImage.replace('{{label}}', labels.logoName.toLowerCase())}
								copy={{
									dialogDescription: labels.dialogDescription,
									dialogPlaceholder: labels.dialogPlaceholder,
									dialogEmpty: labels.dialogEmpty,
									dialogNoMatch: labels.dialogNoMatch
								}}
								onChange={(path) => (draftLogoPath = path)}
							/>
						</div>
						<div class="mdf-brand-row mdf-brand-row--edit">
							<p class="mdf-brand-row__label">{labels.faviconLabel}</p>
							<SettingsImagePicker
								label={labels.faviconName}
								path={draftFaviconPath}
								src={draftFaviconSrc}
								{images}
								chooseLabel={labels.changeImage}
								clearLabel={labels.clear}
								emptyLabel={labels.notSet}
								dialogTitle={labels.chooseImage.replace('{{label}}', labels.faviconName.toLowerCase())}
								copy={{
									dialogDescription: labels.dialogDescription,
									dialogPlaceholder: labels.dialogPlaceholder,
									dialogEmpty: labels.dialogEmpty,
									dialogNoMatch: labels.dialogNoMatch
								}}
								onChange={(path) => (draftFaviconPath = path)}
							/>
						</div>
						<div class="mdf-brand-row mdf-brand-row--stack">
							<p class="mdf-brand-row__label">{labels.navLinksLabel}</p>
							<div class="mdf-brand-row__stack">
								<p class="mdf-brand-row__hint">{labels.navHint}</p>
								<SortableNavLinks
									bind:items={draftLinks}
									copy={{
										dragToReorder: labels.dragToReorder,
										label: labels.linkLabel,
										url: labels.linkUrl,
										linkLabel: labels.linkLabelAria,
										linkUrl: labels.linkUrlAria,
										remove: labels.removeLink,
										addLink: labels.addLink,
										newLink: labels.newLink
									}}
								/>
							</div>
						</div>
					</div>
				{/snippet}
			</SettingsCard>
		</SettingsSection>
	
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
		border-bottom: 1px solid var(--mdf-border);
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
		color: var(--mdf-muted-foreground);
	}

	.mdf-brand-row__value {
		margin: 0;
		font-size: 0.9375rem;
		font-weight: 600;
		color: var(--mdf-foreground);
		word-break: break-all;
	}

	.mdf-brand-row__muted,
	.mdf-brand-row__hint {
		margin: 0;
		font-size: 0.8125rem;
		color: var(--mdf-muted-foreground);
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
		border: 1px solid var(--mdf-border);
		background: var(--mdf-muted);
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
		border-bottom: 1px solid var(--mdf-border);
		text-align: left;
	}

	.mdf-brand-nav th {
		font-size: 0.75rem;
		font-weight: 600;
		color: var(--mdf-muted-foreground);
	}

	.mdf-brand-nav td:last-child {
		color: var(--mdf-muted-foreground);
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
