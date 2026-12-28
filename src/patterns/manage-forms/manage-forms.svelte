<script lang="ts">
	import CopyIcon from '@lucide/svelte/icons/copy';
	import LoaderCircleIcon from '@lucide/svelte/icons/loader-circle';
	import PlusIcon from '@lucide/svelte/icons/plus';
	import { SettingsSection } from '../settings-section/index.js';
	import { Button } from '../../primitives/button/index.js';
	import { Input } from '../../primitives/input/index.js';
	import { Textarea } from '../../primitives/textarea/index.js';
	import {
		Sheet,
		SheetContent,
		SheetDescription,
		SheetFooter,
		SheetHeader,
		SheetTitle
	} from '../../primitives/sheet/index.js';

	export type ManageFormPlacement = 'below' | 'sidebar';
	export type ManageFormScope = 'all' | 'pages';

	export type ManageFormItem = {
		id: string;
		title: string;
		description: string;
		contactCount: number;
		placement: ManageFormPlacement;
		scope: ManageFormScope;
		pages: string[];
	};

	export type ManageFormDraft = {
		id?: string;
		title: string;
		description: string;
		placement: ManageFormPlacement;
		scope: ManageFormScope;
		pages: string[];
	};

	export type ManageFormsCopy = {
		title: string;
		manage: string;
		breadcrumb: string;
		closeLabel: string;
		searchPlaceholder: string;
		sectionTitle: string;
		sectionDescription: string;
		newForm: string;
		loading: string;
		empty: string;
		colTitle: string;
		colContacts: string;
		colId: string;
		colPlacement: string;
		colPages: string;
		untitled: string;
		copyId: string;
		placementSidebar: string;
		placementBelow: string;
		pagesOne: string;
		pagesMany: string;
		allPages: string;
		editForm: string;
		newFormTitle: string;
		editDescription: string;
		createDescription: string;
		idLabel: string;
		copy: string;
		titleLabel: string;
		titleAria: string;
		descriptionLabel: string;
		descriptionAria: string;
		pagesLabel: string;
		specifiedPages: string;
		pagesPlaceholder: string;
		specifiedPagesAria: string;
		placementLabel: string;
		cancel: string;
		saving: string;
		save: string;
		createForm: string;
		defaultTitle?: string;
		defaultDescription?: string;
	};

	const DEFAULT_COPY: ManageFormsCopy = {
		title: 'Forms',
		manage: 'Manage',
		breadcrumb: 'Forms',
		closeLabel: 'Back to the preview',
		searchPlaceholder: 'Find a setting',
		sectionTitle: 'Forms',
		sectionDescription: 'Create forms that collect visitor contacts on this site.',
		newForm: 'New Form',
		loading: 'Loading forms…',
		empty: 'No forms yet. Create one to start collecting contacts.',
		colTitle: 'Title',
		colContacts: 'Contacts',
		colId: 'ID',
		colPlacement: 'Placement',
		colPages: 'Pages',
		untitled: 'Untitled form',
		copyId: 'Copy {{id}}',
		placementSidebar: 'Right sidebar',
		placementBelow: 'Below content',
		pagesOne: '1 page',
		pagesMany: '{{count}} pages',
		allPages: 'All pages',
		editForm: 'Edit form',
		newFormTitle: 'New form',
		editDescription: 'Update the form copy, page range, and placement.',
		createDescription: 'Set the form copy, page range, and where it appears.',
		idLabel: 'ID',
		copy: 'Copy',
		titleLabel: 'Title',
		titleAria: 'Form title',
		descriptionLabel: 'Description',
		descriptionAria: 'Form description',
		pagesLabel: 'Pages',
		specifiedPages: 'Specified pages',
		pagesPlaceholder: 'One page path per line',
		specifiedPagesAria: 'Specified pages',
		placementLabel: 'Placement',
		cancel: 'Cancel',
		saving: 'Saving…',
		save: 'Save',
		createForm: 'Create form',
		defaultTitle: 'Subscribe to updates',
		defaultDescription: 'Get new posts by email.'
	};

	interface Props {
		forms?: ManageFormItem[];
		loading?: boolean;
		saving?: boolean;
		copy?: Partial<ManageFormsCopy>;
		onClose?: () => void;
		onBackToHub?: () => void;
		onSave?: (draft: ManageFormDraft) => boolean | void | Promise<boolean | void>;
		onCopyId?: (id: string) => void;
	}

	let {
		forms = [],
		loading = false,
		saving = false,
		copy,
		onClose,
		onBackToHub,
		onSave,
		onCopyId
	}: Props = $props();

	const labels = $derived({ ...DEFAULT_COPY, ...copy });
	/** Keep specified-page and sidebar placement markup for the later release. */
	const showSpecifiedPages = false;
	const showSidebarPlacement = false;

	let sheetOpen = $state(false);
	let editingId = $state<string | null>(null);
	let title = $state('');
	let description = $state('');
	let placement = $state<ManageFormPlacement>('below');
	let scope = $state<ManageFormScope>('all');
	let storedPages = $state<string[]>([]);

	const isEditing = $derived(Boolean(editingId));

	function placementLabel(value: ManageFormPlacement): string {
		return value === 'sidebar' ? labels.placementSidebar : labels.placementBelow;
	}

	function scopeLabel(form: ManageFormItem): string {
		if (form.scope === 'pages') return labels.specifiedPages;
		return labels.allPages;
	}

	function openCreate() {
		editingId = null;
		title = labels.defaultTitle ?? '';
		description = labels.defaultDescription ?? '';
		placement = 'below';
		scope = 'all';
		storedPages = [];
		sheetOpen = true;
	}

	function openEdit(form: ManageFormItem) {
		editingId = form.id;
		title = form.title;
		description = form.description;
		placement = form.placement;
		scope = form.scope;
		storedPages = [...form.pages];
		sheetOpen = true;
	}

	async function save() {
		if (saving) return;
		const nextScope = showSpecifiedPages ? scope : editingId ? scope : 'all';
		const nextPlacement = showSidebarPlacement ? placement : editingId ? placement : 'below';
		const ok = await onSave?.({
			id: editingId ?? undefined,
			title: title.trim(),
			description: description.trim(),
			placement: nextPlacement,
			scope: nextScope,
			pages: nextScope === 'pages' ? storedPages : []
		});
		if (ok === false) return;
		sheetOpen = false;
	}

	function copyId(id: string, event?: MouseEvent) {
		event?.stopPropagation();
		onCopyId?.(id);
	}
</script>

<div class="mdf-manage-forms">
			<SettingsSection title={labels.sectionTitle} description={labels.sectionDescription}>
			{#snippet headerEnd()}
				<Button type="button" size="sm" class="rounded-full" onclick={openCreate}>
					<PlusIcon class="size-3.5" aria-hidden="true" />
					{labels.newForm}
				</Button>
			{/snippet}

			{#if loading}
				<p class="mdf-forms-status">{labels.loading}</p>
			{:else if forms.length === 0}
				<p class="mdf-forms-status">{labels.empty}</p>
			{:else}
				<div class="mdf-forms-table-wrap">
					<table class="mdf-forms-table">
						<thead>
							<tr>
								<th>{labels.colTitle}</th>
								<th>{labels.colContacts}</th>
								<th>{labels.colId}</th>
								<th>{labels.colPlacement}</th>
								<th>{labels.colPages}</th>
							</tr>
						</thead>
						<tbody>
							{#each forms as form (form.id)}
								<tr
									tabindex="0"
									onclick={() => openEdit(form)}
									onkeydown={(event) => {
										if (event.key === 'Enter' || event.key === ' ') {
											event.preventDefault();
											openEdit(form);
										}
									}}
								>
									<td class="mdf-forms-table__title">{form.title || labels.untitled}</td>
									<td>{form.contactCount}</td>
									<td>
										<span class="mdf-forms-id">
											<code>{form.id}</code>
											<button
												type="button"
												class="mdf-forms-id__copy"
												aria-label={labels.copyId.replace('{{id}}', form.id)}
												onclick={(event) => copyId(form.id, event)}
											>
												<CopyIcon class="size-3.5" aria-hidden="true" />
											</button>
										</span>
									</td>
									<td>{placementLabel(form.placement)}</td>
									<td>{scopeLabel(form)}</td>
								</tr>
							{/each}
						</tbody>
					</table>
				</div>
			{/if}
		</SettingsSection>
	
</div>

<Sheet bind:open={sheetOpen}>
	<SheetContent side="right" class="mdf-form-sheet sm:max-w-md gap-0 p-0">
		<SheetHeader class="border-b border-border px-5 py-4 text-left">
			<SheetTitle>{isEditing ? labels.editForm : labels.newFormTitle}</SheetTitle>
			<SheetDescription>
				{isEditing ? labels.editDescription : labels.createDescription}
			</SheetDescription>
		</SheetHeader>

		<div class="mdf-form-sheet__body">
			{#if isEditing && editingId}
				<div class="mdf-form-field">
					<p class="mdf-form-field__label">{labels.idLabel}</p>
					<div class="mdf-form-id">
						<code>{editingId}</code>
						<Button
							type="button"
							variant="outline"
							size="sm"
							class="rounded-full"
							onclick={() => {
								if (editingId) copyId(editingId);
							}}
						>
							<CopyIcon class="size-3.5" aria-hidden="true" />
							{labels.copy}
						</Button>
					</div>
				</div>
			{/if}

			<label class="mdf-form-field">
				<span class="mdf-form-field__label">{labels.titleLabel}</span>
				<Input class="h-9" bind:value={title} aria-label={labels.titleAria} />
			</label>

			<label class="mdf-form-field">
				<span class="mdf-form-field__label">{labels.descriptionLabel}</span>
				<Textarea bind:value={description} rows={3} aria-label={labels.descriptionAria} />
			</label>

			<div class="mdf-form-field">
				<p class="mdf-form-field__label">{labels.pagesLabel}</p>
				<div class="mdf-form-choices" class:is-single={!showSpecifiedPages}>
					<button
						type="button"
						class="mdf-form-choice"
						class:is-selected={scope === 'all' || !showSpecifiedPages}
						onclick={() => (scope = 'all')}
					>
						{labels.allPages}
					</button>
					{#if showSpecifiedPages}
						<button
							type="button"
							class="mdf-form-choice"
							class:is-selected={scope === 'pages'}
							onclick={() => (scope = 'pages')}
						>
							{labels.specifiedPages}
						</button>
					{/if}
				</div>
			</div>

			<div class="mdf-form-field">
				<p class="mdf-form-field__label">{labels.placementLabel}</p>
				<div class="mdf-form-placements" class:is-single={!showSidebarPlacement}>
					<button
						type="button"
						class="mdf-form-placement"
						class:is-selected={placement === 'below' || !showSidebarPlacement}
						onclick={() => (placement = 'below')}
					>
						<span class="mdf-form-sketch" aria-hidden="true">
							<span class="mdf-form-sketch__page">
								<span class="mdf-form-sketch__block"></span>
								<span class="mdf-form-sketch__form"></span>
							</span>
						</span>
						<span>{labels.placementBelow}</span>
					</button>
					{#if showSidebarPlacement}
						<button
							type="button"
							class="mdf-form-placement"
							class:is-selected={placement === 'sidebar'}
							onclick={() => (placement = 'sidebar')}
						>
							<span class="mdf-form-sketch" aria-hidden="true">
								<span class="mdf-form-sketch__page mdf-form-sketch__page--side">
									<span class="mdf-form-sketch__block"></span>
									<span class="mdf-form-sketch__form mdf-form-sketch__form--side"></span>
								</span>
							</span>
							<span>{labels.placementSidebar}</span>
						</button>
					{/if}
				</div>
			</div>
		</div>

		<SheetFooter class="border-t border-border px-5 py-4">
			<Button type="button" variant="outline" class="rounded-full" onclick={() => (sheetOpen = false)}>
				{labels.cancel}
			</Button>
			<Button
				type="button"
				class="rounded-full"
				disabled={saving || !title.trim()}
				aria-busy={saving}
				onclick={() => void save()}
			>
				{#if saving}
					<LoaderCircleIcon class="mdf-save-spinner size-4" aria-hidden="true" />
				{/if}
				{saving ? labels.saving : isEditing ? labels.save : labels.createForm}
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

	.mdf-manage-forms {
		display: flex;
		flex-direction: column;
		height: 100%;
		min-height: 0;
	}

	.mdf-forms-status {
		margin: 0;
		font-size: 0.875rem;
		color: var(--mdf-muted-foreground);
	}

	.mdf-forms-table-wrap {
		overflow: auto;
		border: 1px solid var(--mdf-border);
		border-radius: 0.75rem;
	}

	.mdf-forms-table {
		width: 100%;
		border-collapse: collapse;
		font-size: 0.8125rem;
	}

	.mdf-forms-table th,
	.mdf-forms-table td {
		padding: 0.7rem 0.8rem;
		border-bottom: 1px solid var(--mdf-border);
		text-align: left;
		vertical-align: middle;
	}

	.mdf-forms-table th {
		font-size: 0.72rem;
		font-weight: 600;
		color: var(--mdf-muted-foreground);
		background: var(--mdf-muted);
	}

	.mdf-forms-table tbody tr {
		cursor: pointer;
	}

	.mdf-forms-table tbody tr:hover,
	.mdf-forms-table tbody tr:focus-visible {
		background: var(--mdf-muted);
		outline: none;
	}

	.mdf-forms-table tbody tr:last-child td {
		border-bottom: 0;
	}

	.mdf-forms-table__title {
		font-weight: 600;
		color: var(--mdf-foreground);
	}

	.mdf-forms-id {
		display: inline-flex;
		align-items: center;
		gap: 0.3rem;
		max-width: 12rem;
	}

	.mdf-forms-id code,
	.mdf-form-id code {
		overflow: hidden;
		text-overflow: ellipsis;
		white-space: nowrap;
		font-size: 0.75rem;
	}

	.mdf-forms-id__copy {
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

	.mdf-form-sheet__body {
		display: flex;
		flex-direction: column;
		gap: 1rem;
		padding: 1.1rem 1.25rem 1.25rem;
		overflow: auto;
		flex: 1;
		min-height: 0;
	}

	.mdf-form-field {
		display: flex;
		flex-direction: column;
		gap: 0.4rem;
	}

	.mdf-form-field__label {
		margin: 0;
		font-size: 0.8rem;
		font-weight: 600;
		color: var(--mdf-foreground);
	}

	.mdf-form-id {
		display: flex;
		align-items: center;
		justify-content: space-between;
		gap: 0.6rem;
		padding: 0.45rem 0.55rem;
		border: 1px solid var(--mdf-border);
		border-radius: 0.6rem;
		background: var(--mdf-muted);
	}

	.mdf-form-choices,
	.mdf-form-placements {
		display: grid;
		grid-template-columns: 1fr 1fr;
		gap: 0.6rem;
	}

	.mdf-form-choices.is-single,
	.mdf-form-placements.is-single {
		grid-template-columns: 1fr;
	}

	.mdf-form-choice,
	.mdf-form-placement {
		display: flex;
		flex-direction: column;
		align-items: stretch;
		gap: 0.45rem;
		margin: 0;
		padding: 0.65rem;
		border: 1px solid var(--mdf-border);
		border-radius: 0.7rem;
		background: var(--mdf-background);
		color: var(--mdf-foreground);
		font: inherit;
		font-size: 0.8rem;
		text-align: left;
		cursor: pointer;
	}

	.mdf-form-choice.is-selected,
	.mdf-form-placement.is-selected {
		border-color: var(--mdf-primary);
		box-shadow: 0 0 0 2px color-mix(in oklch, var(--mdf-primary) 18%, transparent);
	}

	.mdf-form-sketch {
		display: block;
		height: 4.4rem;
		padding: 0.4rem;
		border-radius: 0.45rem;
		background: var(--mdf-muted);
	}

	.mdf-form-sketch__page {
		display: flex;
		flex-direction: column;
		gap: 0.3rem;
		height: 100%;
	}

	.mdf-form-sketch__page--side {
		flex-direction: row;
	}

	.mdf-form-sketch__block {
		flex: 1;
		border-radius: 0.25rem;
		background: color-mix(in oklch, var(--mdf-foreground) 10%, transparent);
	}

	.mdf-form-sketch__form {
		height: 0.85rem;
		border-radius: 0.25rem;
		background: color-mix(in oklch, var(--mdf-primary) 55%, var(--mdf-background));
	}

	.mdf-form-sketch__form--side {
		width: 1.5rem;
		height: auto;
	}
</style>
