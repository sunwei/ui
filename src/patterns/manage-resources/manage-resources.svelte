<script lang="ts">
	import CopyIcon from '@lucide/svelte/icons/copy';
	import PlusIcon from '@lucide/svelte/icons/plus';
	import { ManagePanel } from '../manage-panel/index.js';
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

	interface Props {
		resources?: ManageResourceItem[];
		loading?: boolean;
		saving?: boolean;
		error?: string;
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
		onClose,
		onBackToHub,
		onSave,
		onCopyId
	}: Props = $props();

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
		return item.pageCount === 1 ? '1 page' : `${item.pageCount} pages`;
	}

	function bindingLabel(item: ManageResourceItem): string {
		if (item.inProject === false) return 'Not in project';
		return 'This project';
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
			localError = 'Id must be lowercase letters, numbers, or hyphens (max 48).';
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
	<ManagePanel
		title="Resources"
		showIntro={false}
		showSearch={false}
		breadcrumbs={[
			{ label: 'Manage', onclick: onBackToHub },
			{ label: 'Resources' }
		]}
		{onClose}
	>
		<SettingsSection
			title="Resources"
			description="Named access groups for protected pages and products. Create one before publishing, or publish a protected page to add it automatically."
		>
			{#snippet headerEnd()}
				<Button type="button" size="sm" class="rounded-full" onclick={openCreate}>
					<PlusIcon class="size-3.5" aria-hidden="true" />
					New resource
				</Button>
			{/snippet}

			{#if loading}
				<p class="mdf-resources-status">Loading resources…</p>
			{:else if resources.length === 0}
				<p class="mdf-resources-status">
					No resources yet. Create one, or publish a protected page to add one automatically.
				</p>
			{:else}
				<div class="mdf-resources-table-wrap">
					<table class="mdf-resources-table">
						<thead>
							<tr>
								<th>Name</th>
								<th>Id</th>
								<th>Pages</th>
								<th>Keys</th>
								<th>Binding</th>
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
												aria-label={`Copy ${resource.slug}`}
												onclick={(event) => copyId(resource.slug, event)}
											>
												<CopyIcon class="size-3.5" aria-hidden="true" />
											</button>
										</span>
									</td>
									<td>{pagesLabel(resource)}</td>
									<td>
										{resource.activeKeyCount == null
											? '—'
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
	</ManagePanel>
</div>

<Sheet bind:open={sheetOpen}>
	<SheetContent side="right" class="mdf-resource-sheet sm:max-w-md gap-0 p-0">
		<SheetHeader class="border-b border-border px-5 py-4 text-left">
			<SheetTitle>{isEditing ? 'Edit resource' : 'New resource'}</SheetTitle>
			<SheetDescription>
				{isEditing
					? 'Update the display name. The id stays the same for keys and products.'
					: 'A resource is a named access group for protected pages and products. You can create it before publishing.'}
			</SheetDescription>
		</SheetHeader>

		<div class="mdf-resource-sheet__body">
			{#if error || localError}
				<p class="mdf-resources-error" role="alert">{error || localError}</p>
			{/if}

			{#if isEditing && editingSlug}
				<div class="mdf-resource-field">
					<p class="mdf-resource-field__label">Id</p>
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
							Copy
						</Button>
					</div>
				</div>
			{:else}
				<label class="mdf-resource-field">
					<span class="mdf-resource-field__label">Id</span>
					<Input
						class="h-9"
						value={slug}
						placeholder="member-guide"
						aria-label="Resource id"
						oninput={(e) => onSlugInput(e.currentTarget.value)}
					/>
					<p class="mdf-resource-field__hint">
						Lowercase letters, numbers, or hyphens. Pages use
						<code>resource: {slug || 'id'}</code>.
					</p>
				</label>
			{/if}

			<label class="mdf-resource-field">
				<span class="mdf-resource-field__label">Display name</span>
				<Input
					class="h-9"
					bind:value={name}
					placeholder={slug || 'Member guide'}
					aria-label="Resource display name"
				/>
			</label>
		</div>

		<SheetFooter class="border-t border-border px-5 py-4">
			<Button type="button" variant="outline" class="rounded-full" onclick={() => (sheetOpen = false)}>
				Cancel
			</Button>
			<Button
				type="button"
				class="rounded-full"
				disabled={saving || !canSave}
				onclick={() => void save()}
			>
				{saving ? 'Saving…' : isEditing ? 'Save' : 'Create resource'}
			</Button>
		</SheetFooter>
	</SheetContent>
</Sheet>

<style>
	.mdf-manage-resources {
		display: flex;
		flex-direction: column;
		height: 100%;
		min-height: 0;
	}

	.mdf-resources-status {
		margin: 0;
		font-size: 0.875rem;
		color: var(--muted-foreground, #64748b);
	}

	.mdf-resources-error {
		margin: 0;
		padding: 0.55rem 0.7rem;
		border-radius: 0.55rem;
		background: color-mix(in oklch, var(--destructive, #dc2626) 12%, var(--background, #fff));
		color: var(--destructive, #dc2626);
		font-size: 0.8125rem;
	}

	.mdf-resources-table-wrap {
		overflow: auto;
		border: 1px solid var(--border, #e2e8f0);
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
		border-bottom: 1px solid var(--border, #e2e8f0);
		text-align: left;
		vertical-align: middle;
	}

	.mdf-resources-table th {
		font-size: 0.72rem;
		font-weight: 600;
		color: var(--muted-foreground, #64748b);
		background: var(--muted, #f8fafc);
	}

	.mdf-resources-table tbody tr {
		cursor: pointer;
	}

	.mdf-resources-table tbody tr:hover,
	.mdf-resources-table tbody tr:focus-visible {
		background: var(--muted, #f8fafc);
		outline: none;
	}

	.mdf-resources-table tbody tr:last-child td {
		border-bottom: 0;
	}

	.mdf-resources-table__title {
		font-weight: 600;
		color: var(--foreground, #0f172a);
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
		color: var(--muted-foreground, #64748b);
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
		color: var(--foreground, #0f172a);
	}

	.mdf-resource-field__hint {
		margin: 0;
		font-size: 0.75rem;
		font-weight: 500;
		color: var(--muted-foreground, #64748b);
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
		border: 1px solid var(--border, #e2e8f0);
		border-radius: 0.6rem;
		background: var(--muted, #f8fafc);
	}
</style>
