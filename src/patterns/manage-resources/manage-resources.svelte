<script lang="ts">
	import CopyIcon from '@lucide/svelte/icons/copy';
	import LoaderCircleIcon from '@lucide/svelte/icons/loader-circle';
	import PlusIcon from '@lucide/svelte/icons/plus';
	import { SettingsSection } from '../settings-section/index.js';
	import { Button } from '../../primitives/button/index.js';
	import { Input } from '../../primitives/input/index.js';
	import {
		Sheet,
		SheetContent,
		SheetDescription,
		SheetFooter,
		SheetHeader,
		SheetTitle
	} from '../../primitives/sheet/index.js';

	/** Mirrors ScopeListItem + GET /v1/projects/:id/scopes extras. */
	export type ManageResourceItem = {
		slug: string;
		name: string;
		pageCount: number;
		activeKeyCount?: number;
		inProject?: boolean;
		declaredIn?: string | null;
		sharedKeyEnabled?: boolean;
	};

	/** POST create: slug + optional name. PATCH edit: name only (slug locked). */
	export type ManageResourceDraft = {
		slug: string;
		name: string;
		/** Existing slug when editing. */
		id?: string;
	};

	export type ManageResourcesCopy = {
		title: string;
		manage: string;
		breadcrumb: string;
		closeLabel: string;
		searchPlaceholder: string;
		sectionTitle: string;
		sectionDescription: string;
		newResource: string;
		loading: string;
		empty: string;
		colName: string;
		colId: string;
		colPages: string;
		colKeys: string;
		colBinding: string;
		copyId: string;
		pagesOne: string;
		pagesMany: string;
		notInProject: string;
		thisProject: string;
		emptyKeys: string;
		slugInvalid: string;
		editTitle: string;
		createTitle: string;
		editDescription: string;
		createDescription: string;
		idLabel: string;
		copy: string;
		slugPlaceholder: string;
		slugAria: string;
		slugHint: string;
		resourcePrefix: string;
		slugFallback: string;
		slugHintAfter: string;
		displayName: string;
		namePlaceholder: string;
		nameAria: string;
		cancel: string;
		saving: string;
		save: string;
		createResource: string;
	};

	const DEFAULT_COPY: ManageResourcesCopy = {
		title: 'Resources',
		manage: 'Manage',
		breadcrumb: 'Resources',
		closeLabel: 'Back to the preview',
		searchPlaceholder: 'Find a setting',
		sectionTitle: 'Resources',
		sectionDescription:
			'Named access groups for protected pages and products. Create one before publishing, or publish a protected page to add it automatically.',
		newResource: 'New resource',
		loading: 'Loading resources…',
		empty: 'No resources yet. Create one, or publish a protected page to add one automatically.',
		colName: 'Name',
		colId: 'Id',
		colPages: 'Pages',
		colKeys: 'Keys',
		colBinding: 'Binding',
		copyId: 'Copy {{id}}',
		pagesOne: '1 page',
		pagesMany: '{{count}} pages',
		notInProject: 'Not in project',
		thisProject: 'This project',
		emptyKeys: '—',
		slugInvalid: 'Id must be lowercase letters, numbers, or hyphens (max 48).',
		editTitle: 'Edit resource',
		createTitle: 'New resource',
		editDescription: 'Update the display name. The id stays the same for keys and products.',
		createDescription:
			'A resource is a named access group for protected pages and products. You can create it before publishing.',
		idLabel: 'Id',
		copy: 'Copy',
		slugPlaceholder: 'member-guide',
		slugAria: 'Resource id',
		slugHint: 'Lowercase letters, numbers, or hyphens. Pages use',
		resourcePrefix: 'resource: ',
		slugFallback: 'id',
		slugHintAfter: '.',
		displayName: 'Display name',
		namePlaceholder: 'Member guide',
		nameAria: 'Resource display name',
		cancel: 'Cancel',
		saving: 'Saving…',
		save: 'Save',
		createResource: 'Create resource'
	};

	interface Props {
		resources?: ManageResourceItem[];
		loading?: boolean;
		saving?: boolean;
		error?: string;
		copy?: Partial<ManageResourcesCopy>;
		onClose?: () => void;
		onBackToHub?: () => void;
		onSave?: (draft: ManageResourceDraft) => boolean | void | Promise<boolean | void>;
		onCopyId?: (slug: string) => void;
	}

	let {
		resources = [],
		loading = false,
		saving = false,
		error = '',
		copy,
		onClose,
		onBackToHub,
		onSave,
		onCopyId
	}: Props = $props();

	const labels = $derived({ ...DEFAULT_COPY, ...copy });

	const SLUG_RE = /^[a-z0-9][a-z0-9-]{0,47}$/;

	let sheetOpen = $state(false);
	let editingSlug = $state<string | null>(null);
	let slug = $state('');
	let name = $state('');
	let localError = $state('');

	const isEditing = $derived(Boolean(editingSlug));
	const slugValid = $derived(SLUG_RE.test(slug.trim().toLowerCase()));
	const canSave = $derived(isEditing ? Boolean(name.trim() || slug) : slugValid);

	function pagesLabel(item: ManageResourceItem): string {
		return item.pageCount === 1
			? labels.pagesOne
			: labels.pagesMany.replace('{{count}}', String(item.pageCount));
	}

	function bindingLabel(item: ManageResourceItem): string {
		if (item.inProject === false) return labels.notInProject;
		return labels.thisProject;
	}

	function openCreate() {
		editingSlug = null;
		slug = '';
		name = '';
		localError = '';
		sheetOpen = true;
	}

	function openEdit(item: ManageResourceItem) {
		editingSlug = item.slug;
		slug = item.slug;
		name = item.name;
		localError = '';
		sheetOpen = true;
	}

	async function save() {
		if (saving || !canSave) return;
		const nextSlug = (isEditing ? editingSlug : slug.trim().toLowerCase()) ?? '';
		if (!nextSlug || (!isEditing && !SLUG_RE.test(nextSlug))) {
			localError = labels.slugInvalid;
			return;
		}
		localError = '';
		const ok = await onSave?.({
			id: editingSlug ?? undefined,
			slug: nextSlug,
			name: name.trim() || nextSlug
		});
		if (ok === false) return;
		sheetOpen = false;
	}

	function copyId(id: string, event?: MouseEvent) {
		event?.stopPropagation();
		onCopyId?.(id);
	}

	function onSlugInput(value: string) {
		slug = value.toLowerCase().replace(/[^a-z0-9-]/g, '');
	}
</script>

<div class="mdf-manage-resources">
			<SettingsSection title={labels.sectionTitle} description={labels.sectionDescription}>
			{#snippet headerEnd()}
				<Button type="button" size="sm" class="rounded-full" onclick={openCreate}>
					<PlusIcon class="size-3.5" aria-hidden="true" />
					{labels.newResource}
				</Button>
			{/snippet}

			{#if loading}
				<p class="mdf-resources-status">{labels.loading}</p>
			{:else if resources.length === 0}
				<p class="mdf-resources-status">
					{labels.empty}
				</p>
			{:else}
				<div class="mdf-resources-table-wrap">
					<table class="mdf-resources-table">
						<thead>
							<tr>
								<th>{labels.colName}</th>
								<th>{labels.colId}</th>
								<th>{labels.colPages}</th>
								<th>{labels.colKeys}</th>
								<th>{labels.colBinding}</th>
							</tr>
						</thead>
						<tbody>
							{#each resources as resource (resource.slug)}
								<tr
									tabindex="0"
									onclick={() => openEdit(resource)}
									onkeydown={(event) => {
										if (event.key === 'Enter' || event.key === ' ') {
											event.preventDefault();
											openEdit(resource);
										}
									}}
								>
									<td class="mdf-resources-table__title">
										{resource.name || resource.slug}
									</td>
									<td>
										<span class="mdf-resources-id">
											<code>{resource.slug}</code>
											<button
												type="button"
												class="mdf-resources-id__copy"
												aria-label={labels.copyId.replace('{{id}}', resource.slug)}
												onclick={(event) => copyId(resource.slug, event)}
											>
												<CopyIcon class="size-3.5" aria-hidden="true" />
											</button>
										</span>
									</td>
									<td>{pagesLabel(resource)}</td>
									<td>
										{resource.activeKeyCount == null
											? labels.emptyKeys
											: resource.activeKeyCount}
									</td>
									<td>{bindingLabel(resource)}</td>
								</tr>
							{/each}
						</tbody>
					</table>
				</div>
			{/if}
		</SettingsSection>
	
</div>

<Sheet bind:open={sheetOpen}>
	<SheetContent side="right" class="mdf-resource-sheet sm:max-w-md gap-0 p-0">
		<SheetHeader class="border-b border-border px-5 py-4 text-left">
			<SheetTitle>{isEditing ? labels.editTitle : labels.createTitle}</SheetTitle>
			<SheetDescription>
				{isEditing ? labels.editDescription : labels.createDescription}
			</SheetDescription>
		</SheetHeader>

		<div class="mdf-resource-sheet__body">
			{#if error || localError}
				<p class="mdf-resources-error" role="alert">{error || localError}</p>
			{/if}

			{#if isEditing && editingSlug}
				<div class="mdf-resource-field">
					<p class="mdf-resource-field__label">{labels.idLabel}</p>
					<div class="mdf-resource-id">
						<code>{editingSlug}</code>
						<Button
							type="button"
							variant="outline"
							size="sm"
							class="rounded-full"
							onclick={() => {
								if (editingSlug) copyId(editingSlug);
							}}
						>
							<CopyIcon class="size-3.5" aria-hidden="true" />
							{labels.copy}
						</Button>
					</div>
				</div>
			{:else}
				<label class="mdf-resource-field">
					<span class="mdf-resource-field__label">{labels.idLabel}</span>
					<Input
						class="h-9"
						value={slug}
						placeholder={labels.slugPlaceholder}
						aria-label={labels.slugAria}
						oninput={(e) => onSlugInput(e.currentTarget.value)}
					/>
					<p class="mdf-resource-field__hint">
						{labels.slugHint}
						<code>{labels.resourcePrefix}{slug || labels.slugFallback}</code>{labels.slugHintAfter}
					</p>
				</label>
			{/if}

			<label class="mdf-resource-field">
				<span class="mdf-resource-field__label">{labels.displayName}</span>
				<Input
					class="h-9"
					bind:value={name}
					placeholder={slug || labels.namePlaceholder}
					aria-label={labels.nameAria}
				/>
			</label>
		</div>

		<SheetFooter class="border-t border-border px-5 py-4">
			<Button type="button" variant="outline" class="rounded-full" onclick={() => (sheetOpen = false)}>
				{labels.cancel}
			</Button>
			<Button
				type="button"
				class="rounded-full"
				disabled={saving || !canSave}
				aria-busy={saving}
				onclick={() => void save()}
			>
				{#if saving}
					<LoaderCircleIcon class="mdf-save-spinner size-4" aria-hidden="true" />
				{/if}
				{saving ? labels.saving : isEditing ? labels.save : labels.createResource}
			</Button>
		</SheetFooter>
	</SheetContent>
</Sheet>

<style>
	:global(.mdf-save-spinner) {
		animation: mdf-save-spin 0.8s linear infinite;
	}

	@keyframes mdf-save-spin {
		to {
			transform: rotate(360deg);
		}
	}

	.mdf-manage-resources {
		display: flex;
		flex-direction: column;
		height: 100%;
		min-height: 0;
	}

	.mdf-resources-status {
		margin: 0;
		font-size: 0.875rem;
		color: var(--mdf-muted-foreground);
	}

	.mdf-resources-error {
		margin: 0;
		padding: 0.55rem 0.7rem;
		border-radius: 0.55rem;
		background: color-mix(in oklch, var(--mdf-danger) 12%, var(--mdf-background));
		color: var(--mdf-danger);
		font-size: 0.8125rem;
	}

	.mdf-resources-table-wrap {
		overflow: auto;
		border: 1px solid var(--mdf-border);
		border-radius: 0.75rem;
	}

	.mdf-resources-table {
		width: 100%;
		border-collapse: collapse;
		font-size: 0.8125rem;
	}

	.mdf-resources-table th,
	.mdf-resources-table td {
		padding: 0.7rem 0.8rem;
		border-bottom: 1px solid var(--mdf-border);
		text-align: left;
		vertical-align: middle;
	}

	.mdf-resources-table th {
		font-size: 0.72rem;
		font-weight: 600;
		color: var(--mdf-muted-foreground);
		background: var(--mdf-muted);
	}

	.mdf-resources-table tbody tr {
		cursor: pointer;
	}

	.mdf-resources-table tbody tr:hover,
	.mdf-resources-table tbody tr:focus-visible {
		background: var(--mdf-muted);
		outline: none;
	}

	.mdf-resources-table tbody tr:last-child td {
		border-bottom: 0;
	}

	.mdf-resources-table__title {
		font-weight: 600;
		color: var(--mdf-foreground);
	}

	.mdf-resources-id {
		display: inline-flex;
		align-items: center;
		gap: 0.3rem;
		max-width: 12rem;
	}

	.mdf-resources-id code,
	.mdf-resource-id code {
		overflow: hidden;
		text-overflow: ellipsis;
		white-space: nowrap;
		font-size: 0.75rem;
	}

	.mdf-resources-id__copy {
		display: inline-flex;
		align-items: center;
		justify-content: center;
		width: 1.6rem;
		height: 1.6rem;
		padding: 0;
		border: 0;
		border-radius: 9999px;
		background: transparent;
		color: var(--mdf-muted-foreground);
		cursor: pointer;
	}

	.mdf-resource-sheet__body {
		display: flex;
		flex-direction: column;
		gap: 1rem;
		padding: 1.1rem 1.25rem 1.25rem;
		overflow: auto;
		flex: 1;
		min-height: 0;
	}

	.mdf-resource-field {
		display: flex;
		flex-direction: column;
		gap: 0.4rem;
	}

	.mdf-resource-field__label {
		margin: 0;
		font-size: 0.8rem;
		font-weight: 600;
		color: var(--mdf-foreground);
	}

	.mdf-resource-field__hint {
		margin: 0;
		font-size: 0.75rem;
		font-weight: 500;
		color: var(--mdf-muted-foreground);
		line-height: 1.4;
	}

	.mdf-resource-field__hint code {
		font-size: 0.72rem;
	}

	.mdf-resource-id {
		display: flex;
		align-items: center;
		justify-content: space-between;
		gap: 0.6rem;
		padding: 0.45rem 0.55rem;
		border: 1px solid var(--mdf-border);
		border-radius: 0.6rem;
		background: var(--mdf-muted);
	}
</style>
