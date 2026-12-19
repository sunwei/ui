<script lang="ts">
	import PlusIcon from '@lucide/svelte/icons/plus';
	import { ManagePanel } from '../manage-panel/index.js';
	import { SettingsSection } from '../settings-section/index.js';
	import { Button } from '../../primitives/button/index.js';
	import {
		Sheet,
		SheetContent,
		SheetDescription,
		SheetHeader,
		SheetTitle
	} from '../../primitives/sheet/index.js';
	import { AccessKeyEditor } from '../access-key-editor/index.js';
	import { AudienceCreateSheet } from '../audience-create-sheet/index.js';
	import {
		accessKeyAssignedLabel,
		accessKeyIsAssigned,
		accessKeyStatusLabel,
		type AccessKeyEditorDraft,
		type AccessKeyRow,
		type AccessPersonSuggestion,
		type AccessResourceChoice,
		type GrantAccessResult
	} from '../access-shared/index.js';
	import type { AudiencePersonDraft, AudiencePersonRow } from '../audience-shared/index.js';
	import { cn } from '../../lib/utils.js';

	export type ManageAccessKeyItem = AccessKeyRow;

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
		onClose,
		onBackToHub,
		onCreate,
		onSave,
		onCreatePerson,
		onCopySecret,
		onResetResult
	}: Props = $props();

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
		return key.expiresAtLabel?.trim() || 'Never';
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
	<ManagePanel
		title="Access"
		showIntro={false}
		showSearch={false}
		breadcrumbs={[
			{ label: 'Manage', onclick: onBackToHub },
			{ label: 'Access' }
		]}
		{onClose}
	>
		<SettingsSection
			title="Access keys"
			description="Create keys for this site, choose resources, and optionally assign a key to someone in Audience."
		>
			{#snippet headerEnd()}
				<Button type="button" size="sm" class="rounded-full" onclick={openCreate}>
					<PlusIcon class="size-3.5" aria-hidden="true" />
					New key
				</Button>
			{/snippet}

			{#if loading}
				<p class="mdf-access-status">Loading keys…</p>
			{:else if keys.length === 0}
				<p class="mdf-access-status">No access keys yet. Create one to unlock protected resources.</p>
			{:else}
				<div class="mdf-access-table-wrap">
					<table class="mdf-access-table">
						<thead>
							<tr>
								<th>Key</th>
								<th>Assigned to</th>
								<th>Status</th>
								<th>Resources</th>
								<th>Expires</th>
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
											{accessKeyAssignedLabel(key)}
										{:else}
											Unassigned
										{/if}
									</td>
									<td>{accessKeyStatusLabel(key.status)}</td>
									<td>
										{key.grantsSummary.length
											? key.grantsSummary.join(', ')
											: '—'}
									</td>
									<td>{expiresLabel(key)}</td>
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
	<SheetContent
		side="right"
		class={cn(
			'mdf-manage-access-sheet w-full data-[side=right]:w-[min(100%,36rem)] data-[side=right]:sm:max-w-xl'
		)}
	>
		<SheetHeader>
			<SheetTitle>
				{#if result && !isEditing}
					Access key created
				{:else if isEditing}
					{editingKey?.label || 'Edit key'}
				{:else}
					New access key
				{/if}
			</SheetTitle>
			<SheetDescription>
				{#if result && !isEditing}
					Copy the secret now — it is shown only once.
				{:else if isEditing}
					Update resources on this key, and optionally assign it to a person.
				{:else}
					Choose resources, generate a key, and optionally assign it to an Audience contact.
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
		color: var(--muted-foreground, #64748b);
	}

	.mdf-access-table-wrap {
		overflow: auto;
		border: 1px solid var(--border, #e2e8f0);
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
		border-bottom: 1px solid var(--border, #e2e8f0);
		text-align: left;
		vertical-align: middle;
	}

	.mdf-access-table th {
		font-size: 0.72rem;
		font-weight: 600;
		color: var(--muted-foreground, #64748b);
		background: var(--muted, #f8fafc);
	}

	.mdf-access-table tbody tr {
		cursor: pointer;
	}

	.mdf-access-table tbody tr:hover,
	.mdf-access-table tbody tr:focus-visible {
		background: var(--muted, #f8fafc);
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
		color: var(--foreground, #0f172a);
	}

	.mdf-access-table__title small {
		font-size: 0.72rem;
		font-weight: 500;
		color: var(--muted-foreground, #64748b);
	}

	.mdf-manage-access-sheet__body {
		display: flex;
		flex-direction: column;
		padding: 0 1rem 1.25rem;
		min-width: 0;
		overflow: auto;
	}
</style>
