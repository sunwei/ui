<script lang="ts">
	import PlusIcon from '@lucide/svelte/icons/plus';
	import { SettingsSection } from '../settings-section/index.js';
	import { Button } from '../../primitives/button/index.js';
	import {
		Sheet,
		SheetContent,
		SheetDescription,
		SheetHeader,
		SheetTitle
	} from '../../primitives/sheet/index.js';
	import { AccessKeyEditor, type AccessKeyEditorCopy } from '../access-key-editor/index.js';
	import type { ProductResourceChecklistCopy } from '../product-resource-checklist/index.js';
	import {
		AudienceCreateSheet,
		type AudienceCreateSheetCopy
	} from '../audience-create-sheet/index.js';
	import {
		accessKeyIsAssigned,
		type AccessKeyEditorDraft,
		type AccessKeyRow,
		type AccessPersonSuggestion,
		type AccessResourceChoice,
		type AccessKeyStatus,
		type GrantAccessResult
	} from '../access-shared/index.js';
	import type { AudiencePersonDraft, AudiencePersonRow } from '../audience-shared/index.js';
	import { cn } from '../../lib/utils.js';

	export type ManageAccessKeyItem = AccessKeyRow;

	export type ManageAccessCopy = {
		title: string;
		manage: string;
		breadcrumb: string;
		closeLabel: string;
		searchPlaceholder: string;
		sectionTitle: string;
		sectionDescription: string;
		newKey: string;
		loading: string;
		empty: string;
		colKey: string;
		colAssigned: string;
		colStatus: string;
		colResources: string;
		colExpires: string;
		unassigned: string;
		never: string;
		emptyResources: string;
		statusActive: string;
		statusPaused: string;
		statusRevoked: string;
		createdTitle: string;
		editKey: string;
		newKeyTitle: string;
		createdDescription: string;
		editDescription: string;
		createDescription: string;
	};

	const DEFAULT_COPY: ManageAccessCopy = {
		title: 'Access',
		manage: 'Manage',
		breadcrumb: 'Access',
		closeLabel: 'Back to the preview',
		searchPlaceholder: 'Find a setting',
		sectionTitle: 'Access keys',
		sectionDescription:
			'Create keys for this site, choose resources, and optionally assign a key to someone in Audience.',
		newKey: 'New key',
		loading: 'Loading keys…',
		empty: 'No access keys yet. Create one to unlock protected resources.',
		colKey: 'Key',
		colAssigned: 'Assigned to',
		colStatus: 'Status',
		colResources: 'Resources',
		colExpires: 'Expires',
		unassigned: 'Unassigned',
		never: 'Never',
		emptyResources: '—',
		statusActive: 'Active',
		statusPaused: 'Paused',
		statusRevoked: 'Revoked',
		createdTitle: 'Access key created',
		editKey: 'Edit key',
		newKeyTitle: 'New access key',
		createdDescription: 'Copy the secret now — it is shown only once.',
		editDescription: 'Update resources on this key, and optionally assign it to a person.',
		createDescription:
			'Choose resources, generate a key, and optionally assign it to an Audience contact.'
	};

	interface Props {
		keys?: ManageAccessKeyItem[];
		resources?: AccessResourceChoice[];
		people?: AccessPersonSuggestion[];
		loading?: boolean;
		saving?: boolean;
		creatingPerson?: boolean;
		error?: string;
		personError?: string;
		result?: GrantAccessResult | null;
		copy?: Partial<ManageAccessCopy>;
		editorCopy?: Partial<AccessKeyEditorCopy>;
		personCopy?: Partial<AudienceCreateSheetCopy>;
		checklistCopy?: Partial<ProductResourceChecklistCopy>;
		onClose?: () => void;
		onBackToHub?: () => void;
		onCreate?: (draft: AccessKeyEditorDraft) => boolean | void | Promise<boolean | void>;
		onSave?: (draft: AccessKeyEditorDraft) => boolean | void | Promise<boolean | void>;
		onCreatePerson?: (
			draft: AudiencePersonDraft
		) => AudiencePersonRow | null | void | Promise<AudiencePersonRow | null | void>;
		onCopySecret?: (secret: string) => void | Promise<void>;
		onResetResult?: () => void;
	}

	let {
		keys = [],
		resources = [],
		people = [],
		loading = false,
		saving = false,
		creatingPerson = false,
		error = '',
		personError = '',
		result = null,
		copy,
		editorCopy,
		personCopy,
		checklistCopy,
		onClose,
		onBackToHub,
		onCreate,
		onSave,
		onCreatePerson,
		onCopySecret,
		onResetResult
	}: Props = $props();

	const labels = $derived({ ...DEFAULT_COPY, ...copy });

	let sheetOpen = $state(false);
	let editingId = $state<string | null>(null);
	let createPersonOpen = $state(false);
	let assignPerson = $state<AccessPersonSuggestion | null>(null);

	const isEditing = $derived(Boolean(editingId));
	const editingKey = $derived(keys.find((k) => k.id === editingId) ?? null);

	const editorKeys = $derived(
		editingKey
			? [
					{
						id: editingKey.id,
						label: editingKey.label,
						secretHint: editingKey.secretHint,
						resourceIds: [...editingKey.grantsSummary],
						expiresAtLabel: editingKey.expiresAtLabel
					}
				]
			: []
	);

	const editorInitial = $derived.by(() => {
		if (!editingKey) return null;
		return {
			keyId: editingKey.id,
			personEmail: editingKey.assignedEmail ?? '',
			personName: editingKey.assignedName ?? '',
			resourceIds: [...editingKey.grantsSummary]
		};
	});

	function openCreate() {
		editingId = null;
		assignPerson = null;
		onResetResult?.();
		sheetOpen = true;
	}

	function openEdit(key: ManageAccessKeyItem) {
		editingId = key.id;
		assignPerson = null;
		sheetOpen = true;
	}

	function expiresLabel(key: ManageAccessKeyItem): string {
		return key.expiresAtLabel?.trim() || labels.never;
	}

	function assignedLabel(key: ManageAccessKeyItem): string {
		if (key.assignedEmail || key.assignedName) {
			return key.assignedName?.trim() || key.assignedEmail || labels.unassigned;
		}
		return labels.unassigned;
	}

	function statusLabel(status: AccessKeyStatus): string {
		if (status === 'paused') return labels.statusPaused;
		if (status === 'revoked') return labels.statusRevoked;
		return labels.statusActive;
	}

	async function onEditorSubmit(draft: AccessKeyEditorDraft) {
		if (isEditing) {
			const ok = await onSave?.(draft);
			if (ok === false) return;
			sheetOpen = false;
			return;
		}
		await onCreate?.(draft);
	}

	function closeSheet() {
		sheetOpen = false;
	}

	async function onCreateAudience(draft: AudiencePersonDraft) {
		const created = await onCreatePerson?.(draft);
		if (!created) return false;
		assignPerson = {
			id: created.id,
			email: created.email,
			name: created.name
		};
		return true;
	}
</script>

<div class="mdf-manage-access">
			<SettingsSection title={labels.sectionTitle} description={labels.sectionDescription}>
			{#snippet headerEnd()}
				<Button type="button" size="sm" class="rounded-full" onclick={openCreate}>
					<PlusIcon class="size-3.5" aria-hidden="true" />
					{labels.newKey}
				</Button>
			{/snippet}

			{#if loading}
				<p class="mdf-access-status">{labels.loading}</p>
			{:else if keys.length === 0}
				<p class="mdf-access-status">{labels.empty}</p>
			{:else}
				<div class="mdf-access-table-wrap">
					<table class="mdf-access-table">
						<thead>
							<tr>
								<th>{labels.colKey}</th>
								<th>{labels.colAssigned}</th>
								<th>{labels.colStatus}</th>
								<th>{labels.colResources}</th>
								<th>{labels.colExpires}</th>
							</tr>
						</thead>
						<tbody>
							{#each keys as key (key.id)}
								<tr
									tabindex="0"
									onclick={() => openEdit(key)}
									onkeydown={(event) => {
										if (event.key === 'Enter' || event.key === ' ') {
											event.preventDefault();
											openEdit(key);
										}
									}}
								>
									<td class="mdf-access-table__title">
										<span>{key.label}</span>
										<small>
											{key.secretHint ? `•••• ${key.secretHint}` : key.id}
										</small>
									</td>
									<td>
										{#if accessKeyIsAssigned(key)}
											{assignedLabel(key)}
										{:else}
											{labels.unassigned}
										{/if}
									</td>
									<td>{statusLabel(key.status)}</td>
									<td>
										{key.grantsSummary.length
											? key.grantsSummary.join(', ')
											: labels.emptyResources}
									</td>
									<td>{expiresLabel(key)}</td>
								</tr>
							{/each}
						</tbody>
					</table>
				</div>
			{/if}
		</SettingsSection>
	
</div>

<Sheet bind:open={sheetOpen}>
	<SheetContent
		side="right"
		class={cn(
			'mdf-manage-access-sheet w-full data-[side=right]:w-[min(100%,36rem)] data-[side=right]:sm:max-w-xl'
		)}
	>
		<SheetHeader>
			<SheetTitle>
				{#if result && !isEditing}
					{labels.createdTitle}
				{:else if isEditing}
					{editingKey?.label || labels.editKey}
				{:else}
					{labels.newKeyTitle}
				{/if}
			</SheetTitle>
			<SheetDescription>
				{#if result && !isEditing}
					{labels.createdDescription}
				{:else if isEditing}
					{labels.editDescription}
				{:else}
					{labels.createDescription}
				{/if}
			</SheetDescription>
		</SheetHeader>

		<div class="mdf-manage-access-sheet__body">
			{#if sheetOpen}
				{#key `${editingId ?? 'create'}:${result?.keyId ?? ''}`}
					<AccessKeyEditor
						mode={isEditing ? 'edit-key' : 'create'}
						variant="panel"
						{resources}
						{people}
						keys={editorKeys}
						initial={editorInitial}
						busy={saving}
						{error}
						result={isEditing ? null : result}
						{assignPerson}
						copy={editorCopy}
						{checklistCopy}
						onSubmit={onEditorSubmit}
						{onCopySecret}
						onDone={closeSheet}
						onCreatePerson={() => (createPersonOpen = true)}
					/>
				{/key}
			{/if}
		</div>
	</SheetContent>
</Sheet>

<AudienceCreateSheet
	bind:open={createPersonOpen}
	saving={creatingPerson}
	error={personError}
	copy={personCopy}
	onSave={onCreateAudience}
/>

<style>
	.mdf-manage-access {
		display: flex;
		flex-direction: column;
		height: 100%;
		min-height: 0;
	}

	.mdf-access-status {
		margin: 0;
		font-size: 0.875rem;
		color: var(--mdf-muted-foreground);
	}

	.mdf-access-table-wrap {
		overflow: auto;
		border: 1px solid var(--mdf-border);
		border-radius: 0.75rem;
	}

	.mdf-access-table {
		width: 100%;
		border-collapse: collapse;
		font-size: 0.8125rem;
	}

	.mdf-access-table th,
	.mdf-access-table td {
		padding: 0.7rem 0.8rem;
		border-bottom: 1px solid var(--mdf-border);
		text-align: left;
		vertical-align: middle;
	}

	.mdf-access-table th {
		font-size: 0.72rem;
		font-weight: 600;
		color: var(--mdf-muted-foreground);
		background: var(--mdf-muted);
	}

	.mdf-access-table tbody tr {
		cursor: pointer;
	}

	.mdf-access-table tbody tr:hover,
	.mdf-access-table tbody tr:focus-visible {
		background: var(--mdf-muted);
		outline: none;
	}

	.mdf-access-table tbody tr:last-child td {
		border-bottom: 0;
	}

	.mdf-access-table__title {
		display: flex;
		flex-direction: column;
		gap: 0.1rem;
		font-weight: 600;
		color: var(--mdf-foreground);
	}

	.mdf-access-table__title small {
		font-size: 0.72rem;
		font-weight: 500;
		color: var(--mdf-muted-foreground);
	}

	.mdf-manage-access-sheet__body {
		display: flex;
		flex-direction: column;
		padding: 0 1rem 1.25rem;
		min-width: 0;
		overflow: auto;
	}
</style>
