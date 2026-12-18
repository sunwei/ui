<script lang="ts">
	import CopyIcon from '@lucide/svelte/icons/copy';
	import PlusIcon from '@lucide/svelte/icons/plus';
	import { ManagePanel } from '../manage-panel/index.js';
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

	interface Props {
		forms?: ManageFormItem[];
		loading?: boolean;
		saving?: boolean;
		onClose?: () => void;
		onBackToHub?: () => void;
		onSave?: (draft: ManageFormDraft) => boolean | void | Promise<boolean | void>;
		onCopyId?: (id: string) => void;
	}

	let {
		forms = [],
		loading = false,
		saving = false,
		onClose,
		onBackToHub,
		onSave,
		onCopyId
	}: Props = $props();

	let sheetOpen = $state(false);
	let editingId = $state<string | null>(null);
	let title = $state('');
	let description = $state('');
	let placement = $state<ManageFormPlacement>('below');
	let scope = $state<ManageFormScope>('all');
	let pagesText = $state('');

	const isEditing = $derived(Boolean(editingId));

	function placementLabel(value: ManageFormPlacement): string {
		return value === 'sidebar' ? 'Right sidebar' : 'Below content';
	}

	function scopeLabel(form: ManageFormItem): string {
		if (form.scope === 'pages') {
			const count = form.pages.length;
			return count === 1 ? '1 page' : `${count} pages`;
		}
		return 'All pages';
	}

	function pagesFromText(value: string): string[] {
		return value
			.split('\n')
			.map((line) => line.trim())
			.filter(Boolean);
	}

	function openCreate() {
		editingId = null;
		title = '';
		description = '';
		placement = 'below';
		scope = 'all';
		pagesText = '';
		sheetOpen = true;
	}

	function openEdit(form: ManageFormItem) {
		editingId = form.id;
		title = form.title;
		description = form.description;
		placement = form.placement;
		scope = form.scope;
		pagesText = form.pages.join('\n');
		sheetOpen = true;
	}

	async function save() {
		if (saving) return;
		const ok = await onSave?.({
			id: editingId ?? undefined,
			title: title.trim(),
			description: description.trim(),
			placement,
			scope,
			pages: scope === 'pages' ? pagesFromText(pagesText) : []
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
	<ManagePanel
		title="Forms"
		showIntro={false}
		showSearch={false}
		breadcrumbs={[
			{ label: 'Manage', onclick: onBackToHub },
			{ label: 'Forms' }
		]}
		{onClose}
	>
		<SettingsSection
			title="Forms"
			description="Create forms that collect visitor contacts on this site."
		>
			{#snippet headerEnd()}
				<Button type="button" size="sm" class="rounded-full" onclick={openCreate}>
					<PlusIcon class="size-3.5" aria-hidden="true" />
					New Form
				</Button>
			{/snippet}

			{#if loading}
				<p class="mdf-forms-status">Loading forms…</p>
			{:else if forms.length === 0}
				<p class="mdf-forms-status">No forms yet. Create one to start collecting contacts.</p>
			{:else}
				<div class="mdf-forms-table-wrap">
					<table class="mdf-forms-table">
						<thead>
							<tr>
								<th>Title</th>
								<th>Contacts</th>
								<th>ID</th>
								<th>Placement</th>
								<th>Pages</th>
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
									<td class="mdf-forms-table__title">{form.title || 'Untitled form'}</td>
									<td>{form.contactCount}</td>
									<td>
										<span class="mdf-forms-id">
											<code>{form.id}</code>
											<button
												type="button"
												class="mdf-forms-id__copy"
												aria-label={`Copy ${form.id}`}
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
	</ManagePanel>
</div>

<Sheet bind:open={sheetOpen}>
	<SheetContent side="right" class="mdf-form-sheet sm:max-w-md gap-0 p-0">
		<SheetHeader class="border-b border-border px-5 py-4 text-left">
			<SheetTitle>{isEditing ? 'Edit form' : 'New form'}</SheetTitle>
			<SheetDescription>
				{isEditing
					? 'Update the form copy, page range, and placement.'
					: 'Set the form copy, page range, and where it appears.'}
			</SheetDescription>
		</SheetHeader>

		<div class="mdf-form-sheet__body">
			{#if isEditing && editingId}
				<div class="mdf-form-field">
					<p class="mdf-form-field__label">ID</p>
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
							Copy
						</Button>
					</div>
				</div>
			{/if}

			<label class="mdf-form-field">
				<span class="mdf-form-field__label">Title</span>
				<Input class="h-9" bind:value={title} aria-label="Form title" />
			</label>

			<label class="mdf-form-field">
				<span class="mdf-form-field__label">Description</span>
				<Textarea bind:value={description} rows={3} aria-label="Form description" />
			</label>

			<div class="mdf-form-field">
				<p class="mdf-form-field__label">Pages</p>
				<div class="mdf-form-choices">
					<button
						type="button"
						class="mdf-form-choice"
						class:is-selected={scope === 'all'}
						onclick={() => (scope = 'all')}
					>
						All pages
					</button>
					<button
						type="button"
						class="mdf-form-choice"
						class:is-selected={scope === 'pages'}
						onclick={() => (scope = 'pages')}
					>
						Specified pages
					</button>
				</div>
				{#if scope === 'pages'}
					<Textarea
						class="mt-2"
						bind:value={pagesText}
						rows={4}
						placeholder="One page path per line"
						aria-label="Specified pages"
					/>
				{/if}
			</div>

			<div class="mdf-form-field">
				<p class="mdf-form-field__label">Placement</p>
				<div class="mdf-form-placements">
					<button
						type="button"
						class="mdf-form-placement"
						class:is-selected={placement === 'below'}
						onclick={() => (placement = 'below')}
					>
						<span class="mdf-form-sketch" aria-hidden="true">
							<span class="mdf-form-sketch__page">
								<span class="mdf-form-sketch__block"></span>
								<span class="mdf-form-sketch__form"></span>
							</span>
						</span>
						<span>Below content</span>
					</button>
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
						<span>Right sidebar</span>
					</button>
				</div>
			</div>
		</div>

		<SheetFooter class="border-t border-border px-5 py-4">
			<Button type="button" variant="outline" class="rounded-full" onclick={() => (sheetOpen = false)}>
				Cancel
			</Button>
			<Button type="button" class="rounded-full" disabled={saving || !title.trim()} onclick={() => void save()}>
				{saving ? 'Saving…' : isEditing ? 'Save' : 'Create form'}
			</Button>
		</SheetFooter>
	</SheetContent>
</Sheet>

<style>
	.mdf-manage-forms {
		display: flex;
		flex-direction: column;
		height: 100%;
		min-height: 0;
	}

	.mdf-forms-status {
		margin: 0;
		font-size: 0.875rem;
		color: var(--muted-foreground, #64748b);
	}

	.mdf-forms-table-wrap {
		overflow: auto;
		border: 1px solid var(--border, #e2e8f0);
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
		border-bottom: 1px solid var(--border, #e2e8f0);
		text-align: left;
		vertical-align: middle;
	}

	.mdf-forms-table th {
		font-size: 0.72rem;
		font-weight: 600;
		color: var(--muted-foreground, #64748b);
		background: var(--muted, #f8fafc);
	}

	.mdf-forms-table tbody tr {
		cursor: pointer;
	}

	.mdf-forms-table tbody tr:hover,
	.mdf-forms-table tbody tr:focus-visible {
		background: var(--muted, #f8fafc);
		outline: none;
	}

	.mdf-forms-table tbody tr:last-child td {
		border-bottom: 0;
	}

	.mdf-forms-table__title {
		font-weight: 600;
		color: var(--foreground, #0f172a);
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
		color: var(--muted-foreground, #64748b);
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
		color: var(--foreground, #0f172a);
	}

	.mdf-form-id {
		display: flex;
		align-items: center;
		justify-content: space-between;
		gap: 0.6rem;
		padding: 0.45rem 0.55rem;
		border: 1px solid var(--border, #e2e8f0);
		border-radius: 0.6rem;
		background: var(--muted, #f8fafc);
	}

	.mdf-form-choices,
	.mdf-form-placements {
		display: grid;
		grid-template-columns: 1fr 1fr;
		gap: 0.6rem;
	}

	.mdf-form-choice,
	.mdf-form-placement {
		display: flex;
		flex-direction: column;
		align-items: stretch;
		gap: 0.45rem;
		margin: 0;
		padding: 0.65rem;
		border: 1px solid var(--border, #e2e8f0);
		border-radius: 0.7rem;
		background: var(--background, #fff);
		color: var(--foreground, #0f172a);
		font: inherit;
		font-size: 0.8rem;
		text-align: left;
		cursor: pointer;
	}

	.mdf-form-choice.is-selected,
	.mdf-form-placement.is-selected {
		border-color: var(--primary, #2563eb);
		box-shadow: 0 0 0 2px color-mix(in oklch, var(--primary, #2563eb) 18%, transparent);
	}

	.mdf-form-sketch {
		display: block;
		height: 4.4rem;
		padding: 0.4rem;
		border-radius: 0.45rem;
		background: var(--muted, #f8fafc);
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
		background: color-mix(in oklch, var(--foreground, #0f172a) 10%, transparent);
	}

	.mdf-form-sketch__form {
		height: 0.85rem;
		border-radius: 0.25rem;
		background: color-mix(in oklch, var(--primary, #2563eb) 55%, white);
	}

	.mdf-form-sketch__form--side {
		width: 1.5rem;
		height: auto;
	}
</style>
