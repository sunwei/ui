<script lang="ts">
	import { ManagePanel } from '@mdfriday/ui/manage-panel';
	import { SettingsSection } from '@mdfriday/ui/settings-section';
	import { SettingsCard } from '@mdfriday/ui/settings-card';
	import { SettingsImageField } from '@mdfriday/ui/settings-image-field';
	import {
		SortableNavLinks,
		type NavLinkItem
	} from '@mdfriday/ui/sortable-nav-links';

	interface Props {
		onClose?: () => void;
		onBackToHub?: () => void;
	}

	let { onClose, onBackToHub }: Props = $props();

	let mode = $state<'view' | 'edit'>('view');

	let logoSrc = $state<string | null>(null);
	let draftLogoSrc = $state<string | null>(null);

	let links = $state<NavLinkItem[]>([
		{ id: 'nav-home', label: 'Home', href: '/' },
		{ id: 'nav-docs', label: 'Docs', href: '/docs' },
		{ id: 'nav-blog', label: 'Blog', href: '/blog' }
	]);
	let draftLinks = $state<NavLinkItem[]>([]);

	function beginEdit() {
		draftLogoSrc = logoSrc;
		draftLinks = links.map((l) => ({ ...l }));
	}

	function onLogoChange(file: File | null) {
		if (draftLogoSrc?.startsWith('blob:')) URL.revokeObjectURL(draftLogoSrc);
		draftLogoSrc = file ? URL.createObjectURL(file) : null;
	}

	function save() {
		if (logoSrc?.startsWith('blob:') && logoSrc !== draftLogoSrc) {
			URL.revokeObjectURL(logoSrc);
		}
		logoSrc = draftLogoSrc;
		links = draftLinks.map((l) => ({ ...l }));
	}

	function cancel() {
		if (draftLogoSrc?.startsWith('blob:') && draftLogoSrc !== logoSrc) {
			URL.revokeObjectURL(draftLogoSrc);
		}
		draftLogoSrc = logoSrc;
		draftLinks = links.map((l) => ({ ...l }));
	}
</script>

<ManagePanel
	title="Branding"
	description="Logo and primary navigation shown on the published site."
	breadcrumbs={[
		{ label: 'Manage', onclick: onBackToHub },
		{ label: 'Branding' }
	]}
	{onClose}
>
	<SettingsSection
		title="Site chrome"
		description="Image upload and sortable nav links — not in stock shadcn; built as patterns on Input / Button + svelte-dnd-action."
	>
		<SettingsCard
			title="Logo & navigation"
			description="Complex settings stay in-card: view summarizes, edit hosts image + drag-reorder fields."
			editLabel="Edit branding"
			bind:mode
			onEdit={beginEdit}
			onSave={save}
			onCancel={cancel}
		>
			{#snippet view()}
				<div class="mdf-brand-view">
					<div class="mdf-brand-view__logo">
						{#if logoSrc}
							<img src={logoSrc} alt="Site logo" />
						{:else}
							<span>No logo</span>
						{/if}
					</div>
					<ol class="mdf-brand-view__nav">
						{#each links as link (link.id)}
							<li>
								<span>{link.label}</span>
								<code>{link.href}</code>
							</li>
						{/each}
					</ol>
				</div>
			{/snippet}
			{#snippet edit()}
				<div class="mdf-brand-edit">
					<SettingsImageField
						label="Logo"
						hint="PNG or JPG. Square works best in the header."
						src={draftLogoSrc}
						onChange={onLogoChange}
						onClear={() => onLogoChange(null)}
					/>
					<div class="mdf-brand-edit__nav">
						<p class="mdf-brand-edit__nav-label">Navigation links</p>
						<p class="mdf-brand-edit__nav-hint">Drag the handle to reorder. Labels and URLs edit in place.</p>
						<SortableNavLinks bind:items={draftLinks} />
					</div>
				</div>
			{/snippet}
		</SettingsCard>
	</SettingsSection>
</ManagePanel>

<style>
	.mdf-brand-view {
		display: flex;
		flex-wrap: wrap;
		gap: 1.25rem;
		align-items: flex-start;
	}

	.mdf-brand-view__logo {
		display: grid;
		place-items: center;
		width: 5.5rem;
		height: 5.5rem;
		border-radius: 0.65rem;
		border: 1px solid var(--border, #e2e8f0);
		background: var(--muted, #f8fafc);
		overflow: hidden;
		font-size: 0.75rem;
		color: var(--muted-foreground, #64748b);
	}

	.mdf-brand-view__logo img {
		width: 100%;
		height: 100%;
		object-fit: cover;
	}

	.mdf-brand-view__nav {
		margin: 0;
		padding: 0;
		list-style: none;
		flex: 1;
		min-width: 12rem;
		display: flex;
		flex-direction: column;
		gap: 0.35rem;
	}

	.mdf-brand-view__nav li {
		display: flex;
		justify-content: space-between;
		gap: 0.75rem;
		font-size: 0.875rem;
		padding: 0.35rem 0.25rem;
		border-bottom: 1px solid var(--border, #e2e8f0);
	}

	.mdf-brand-view__nav code {
		font-size: 0.75rem;
		color: var(--muted-foreground, #64748b);
	}

	.mdf-brand-edit {
		display: flex;
		flex-direction: column;
		gap: 1.25rem;
	}

	.mdf-brand-edit__nav-label {
		margin: 0;
		font-size: 0.875rem;
		font-weight: 600;
	}

	.mdf-brand-edit__nav-hint {
		margin: 0.2rem 0 0.65rem;
		font-size: 0.8125rem;
		color: var(--muted-foreground, #64748b);
	}
</style>
