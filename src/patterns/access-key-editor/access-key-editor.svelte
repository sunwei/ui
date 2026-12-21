<script lang="ts">
	import CheckIcon from '@lucide/svelte/icons/check';
	import LoaderCircleIcon from '@lucide/svelte/icons/loader-circle';
	import CopyIcon from '@lucide/svelte/icons/copy';
	import { Button } from '../../primitives/button/index.js';
	import { Input } from '../../primitives/input/index.js';
	import { SettingsSection } from '../settings-section/index.js';
	import {
		ListSearchDialog,
		type ListSearchCustomChoice,
		type ListSearchItem
	} from '../list-search-dialog/index.js';
	import {
		ProductResourceChecklist,
		type ProductResourceChecklistCopy
	} from '../product-resource-checklist/index.js';
	import {
		accessKeyChoiceLabel,
		emptyAccessKeyEditorDraft,
		type AccessKeyChoice,
		type AccessKeyEditorDraft,
		type AccessKeyEditorMode,
		type AccessPersonSuggestion,
		type AccessResourceChoice,
		type GrantAccessResult
	} from '../access-shared/index.js';
	import { cn } from '../../lib/utils.js';

	export type AccessKeyEditorCopy = {
		back: string;
		titleCreate: string;
		titleEditGrant: string;
		titleEditKey: string;
		descriptionResult: string;
		descriptionCreate: string;
		descriptionEditGrant: string;
		descriptionEditKey: string;
		creating: string;
		saving: string;
		createKey: string;
		saveChanges: string;
		personStep: string;
		personStepOptional: string;
		personLockedDescription: string;
		personCreateDescription: string;
		personEditDescription: string;
		person: string;
		noPersonUnassigned: string;
		unassigned: string;
		clear: string;
		change: string;
		choosePerson: string;
		newPerson: string;
		selectKeyStep: string;
		selectKeyDescription: string;
		noKeys: string;
		keysAria: string;
		resourceOne: string;
		resourceMany: string;
		keyStep: string;
		issuedKey: string;
		accessKey: string;
		assignedTo: string;
		assignedToBefore: string;
		assignedToAfter: string;
		copied: string;
		copyKey: string;
		done: string;
		selectResourcesStep: string;
		selectResourcesDescription: string;
		durationStep: string;
		durationAria: string;
		lifetime: string;
		setExpiration: string;
		expiresOn: string;
		reasonStep: string;
		reason: string;
		reasonPlaceholder: string;
		summaryAria: string;
		summary: string;
		resourceSelectedOne: string;
		resourceSelectedMany: string;
		lifetimeAccess: string;
		expires: string;
		setExpirationDate: string;
		unassignedKey: string;
		keySummary: string;
		choosePersonTitle: string;
		choosePersonDescription: string;
		searchPerson: string;
		noContacts: string;
		noContactsMatch: string;
		enterAsNewContact: string;
		checklistEmpty: string;
		checklistResources: string;
		checklistSelectAll: string;
		checklistScopesOne: string;
		checklistScopesMany: string;
		checklistPageOne: string;
		checklistPageMany: string;
		checklistThisProject: string;
		checklistNotInProject: string;
	};

	const DEFAULT_COPY: AccessKeyEditorCopy = {
		back: '← Access',
		titleCreate: 'Grant Access',
		titleEditGrant: 'Edit access',
		titleEditKey: 'Edit key',
		descriptionResult: 'Key created. Copy it now — the secret is shown only once.',
		descriptionCreate:
			'Create an access key with selected resources. Optionally assign it to a person.',
		descriptionEditGrant:
			'Choose one of this person’s keys, then update the resources it unlocks.',
		descriptionEditKey:
			'Update which resources this key unlocks, and optionally assign it to a person.',
		creating: 'Creating key…',
		saving: 'Saving…',
		createKey: 'Create key',
		saveChanges: 'Save changes',
		personStep: '{{step}}. Person',
		personStepOptional: '{{step}}. Person (Optional)',
		personLockedDescription:
			'Person is fixed for this grant. Pick a key below to edit its resources.',
		personCreateDescription:
			'Leave empty to create an unassigned key, or link an Audience contact.',
		personEditDescription: 'Assign this key to a person, or clear to leave it unassigned.',
		person: 'Person',
		noPersonUnassigned: 'No person — unassigned key',
		unassigned: 'Unassigned',
		clear: 'Clear',
		change: 'Change',
		choosePerson: 'Choose person',
		newPerson: 'New person',
		selectKeyStep: '{{step}}. Select key',
		selectKeyDescription: 'This person may have multiple keys. Choose which one to update.',
		noKeys: 'No keys for this person yet. Create one via Grant Access.',
		keysAria: 'Keys',
		resourceOne: '1 resource',
		resourceMany: '{{count}} resources',
		keyStep: '{{step}}. Key',
		issuedKey: 'Issued key',
		accessKey: 'Access key',
		assignedTo: 'Assigned to {{name}}',
		assignedToBefore: 'Assigned to',
		assignedToAfter: '',
		copied: 'Copied',
		copyKey: 'Copy key',
		done: 'Done',
		selectResourcesStep: '{{step}}. Select Resources',
		selectResourcesDescription:
			'Access scopes you defined. Scopes may already include project pages, or none yet.',
		durationStep: '{{step}}. Access Duration',
		durationAria: 'Access duration',
		lifetime: 'Lifetime',
		setExpiration: 'Set expiration date',
		expiresOn: 'Expires on',
		reasonStep: '{{step}}. Reason (Optional)',
		reason: 'Reason',
		reasonPlaceholder: 'e.g. Early supporter, complimentary access…',
		summaryAria: 'Access summary',
		summary: 'Access summary',
		resourceSelectedOne: '1 Resource selected',
		resourceSelectedMany: '{{count}} Resources selected',
		lifetimeAccess: 'Lifetime access',
		expires: 'Expires {{date}}',
		setExpirationDate: 'Set an expiration date',
		unassignedKey: 'Unassigned key',
		keySummary: 'Key · {{name}}',
		choosePersonTitle: 'Choose person',
		choosePersonDescription:
			'Search Audience contacts, or type a full email to assign a new contact.',
		searchPerson: 'Search name or email',
		noContacts: 'No Audience contacts yet. Type an email to continue.',
		noContactsMatch: 'No contacts match that search.',
		enterAsNewContact: 'Enter as new contact',
		checklistEmpty: 'No Access scopes yet. Create scopes under Access, then return here.',
		checklistResources: 'Resources',
		checklistSelectAll: 'Select all',
		checklistScopesOne: '1 scope in catalog',
		checklistScopesMany: '{{count}} scopes in catalog',
		checklistPageOne: '1 page',
		checklistPageMany: '{{count}} pages',
		checklistThisProject: 'This project',
		checklistNotInProject: 'Not in project'
	};

	interface Props {
		mode?: AccessKeyEditorMode;
		/** page = Grant Access full page; panel = sheet body */
		variant?: 'page' | 'panel';
		resources?: AccessResourceChoice[];
		people?: AccessPersonSuggestion[];
		/** edit-grant: person's keys. edit-key: usually a single locked key. */
		keys?: AccessKeyChoice[];
		/** Seed draft when opening edit modes (or remount). */
		initial?: Partial<AccessKeyEditorDraft> | null;
		busy?: boolean;
		error?: string;
		result?: GrantAccessResult | null;
		class?: string;
		copy?: Partial<AccessKeyEditorCopy>;
		checklistCopy?: Partial<ProductResourceChecklistCopy>;
		onBack?: () => void;
		onSubmit?: (draft: AccessKeyEditorDraft) => void | Promise<void>;
		onCopySecret?: (secret: string) => void | Promise<void>;
		onDone?: () => void;
		/** Open Business Audience create (owned by audience UI). */
		onCreatePerson?: () => void;
		/** After a new audience is created, parent assigns them here. */
		assignPerson?: AccessPersonSuggestion | null;
	}

	let {
		mode = 'create',
		variant = 'page',
		resources = [],
		people = [],
		keys = [],
		initial = null,
		busy = false,
		error = '',
		result = null,
		class: className,
		copy,
		checklistCopy,
		onBack,
		onSubmit,
		onCopySecret,
		onDone,
		onCreatePerson,
		assignPerson = null
	}: Props = $props();

	const labels = $derived({ ...DEFAULT_COPY, ...copy });

	let draft = $state<AccessKeyEditorDraft>(emptyAccessKeyEditorDraft());
	let copied = $state(false);
	let personPickerOpen = $state(false);
	let seedKey = $state('');
	let assignedEmail = $state('');

	$effect(() => {
		if (result) return;
		const nextSeed = `${mode}:${initial?.keyId ?? ''}:${initial?.personEmail ?? ''}:${keys.map((k) => k.id).join(',')}`;
		if (nextSeed === seedKey) return;
		seedKey = nextSeed;
		copied = false;
		personPickerOpen = false;
		assignedEmail = '';

		if (mode === 'create') {
			draft = emptyAccessKeyEditorDraft(initial ?? undefined);
			return;
		}

		if (mode === 'edit-grant') {
			const first = keys[0];
			const keyId = initial?.keyId || first?.id || '';
			const selected = keys.find((k) => k.id === keyId) ?? first;
			draft = emptyAccessKeyEditorDraft({
				personEmail: initial?.personEmail ?? '',
				personName: initial?.personName ?? '',
				keyId: selected?.id ?? '',
				resourceIds: selected ? [...selected.resourceIds] : []
			});
			return;
		}

		if (mode === 'edit-key') {
			const locked = keys.find((k) => k.id === initial?.keyId) ?? keys[0];
			draft = emptyAccessKeyEditorDraft({
				personEmail: initial?.personEmail ?? '',
				personName: initial?.personName ?? '',
				keyId: locked?.id ?? initial?.keyId ?? '',
				resourceIds: initial?.resourceIds
					? [...initial.resourceIds]
					: locked
						? [...locked.resourceIds]
						: []
			});
		}
	});

	$effect(() => {
		const email = assignPerson?.email?.trim().toLowerCase() ?? '';
		if (!email || email === assignedEmail) return;
		assignedEmail = email;
		draft = {
			...draft,
			personEmail: email,
			personName: assignPerson?.name ?? ''
		};
	});

	const isCreate = $derived(mode === 'create');
	const personLocked = $derived(mode === 'edit-grant');
	const personEditable = $derived(mode === 'create' || mode === 'edit-key');
	const showKeyPicker = $derived(mode === 'edit-grant');
	const showKeyLocked = $derived(mode === 'edit-key');
	const showDuration = $derived(mode === 'create');
	const showReason = $derived(mode === 'create');

	const selectedPersonLabel = $derived.by(() => {
		if (!draft.personEmail) return '';
		return draft.personName.trim() || draft.personEmail;
	});

	const lockedKey = $derived(keys.find((k) => k.id === draft.keyId) ?? keys[0] ?? null);

	const personItems = $derived(
		people.map((p) => ({
			id: p.id,
			label: p.name?.trim() || p.email,
			meta: p.name?.trim() ? p.email : undefined
		}))
	);

	const emailCustomChoice = $derived.by((): ListSearchCustomChoice => ({
		enabled: (query) => {
			const email = query.trim().toLowerCase();
			if (!email.includes('@') || email.indexOf('@') === 0) return false;
			return !people.some((p) => p.email.toLowerCase() === email);
		},
		id: (query) => `email:${query.trim().toLowerCase()}`,
		label: (query) => query.trim().toLowerCase(),
		meta: () => labels.enterAsNewContact
	}));

	const selectedCount = $derived(draft.resourceIds.length);

	const summaryDuration = $derived(
		draft.duration === 'lifetime'
			? labels.lifetimeAccess
			: draft.expiresAt
				? labels.expires.replace('{{date}}', draft.expiresAt)
				: labels.setExpirationDate
	);

	const title = $derived.by(() => {
		if (mode === 'create') return labels.titleCreate;
		if (mode === 'edit-grant') return selectedPersonLabel || labels.titleEditGrant;
		return lockedKey?.label || labels.titleEditKey;
	});

	const description = $derived.by(() => {
		if (result) return labels.descriptionResult;
		if (mode === 'create') {
			return labels.descriptionCreate;
		}
		if (mode === 'edit-grant') {
			return labels.descriptionEditGrant;
		}
		return labels.descriptionEditKey;
	});

	const submitLabel = $derived.by(() => {
		if (busy) {
			if (mode === 'create') return labels.creating;
			return labels.saving;
		}
		if (mode === 'create') return labels.createKey;
		return labels.saveChanges;
	});

	const canSubmit = $derived.by(() => {
		if (busy) return false;
		if (selectedCount === 0) return false;
		if (mode === 'create') {
			if (draft.personEmail && !draft.personEmail.includes('@')) return false;
			if (draft.duration === 'expires' && !draft.expiresAt) return false;
			return true;
		}
		if (mode === 'edit-grant') return Boolean(draft.keyId);
		return Boolean(draft.keyId);
	});

	function resourceCountLabel(count: number) {
		return count === 1
			? labels.resourceOne
			: labels.resourceMany.replace('{{count}}', String(count));
	}

	function selectKey(keyId: string) {
		const key = keys.find((k) => k.id === keyId);
		if (!key) return;
		draft = {
			...draft,
			keyId: key.id,
			resourceIds: [...key.resourceIds]
		};
	}

	function openPersonPicker() {
		personPickerOpen = true;
	}

	function onPickPerson(item: ListSearchItem) {
		const person = people.find((p) => p.id === item.id);
		if (person) {
			draft = {
				...draft,
				personEmail: person.email,
				personName: person.name ?? ''
			};
			return;
		}
		if (item.id.startsWith('email:')) {
			draft = {
				...draft,
				personEmail: item.id.slice('email:'.length),
				personName: ''
			};
		}
	}

	function clearPerson() {
		if (personLocked) return;
		draft = { ...draft, personEmail: '', personName: '' };
	}

	function toggleResource(id: string, checked: boolean) {
		const next = checked
			? [...new Set([...draft.resourceIds, id])]
			: draft.resourceIds.filter((x) => x !== id);
		draft = { ...draft, resourceIds: next };
	}

	function toggleSelectAll(checked: boolean) {
		draft = {
			...draft,
			resourceIds: checked ? resources.map((r) => r.id) : []
		};
	}

	async function submit() {
		if (!canSubmit) return;
		await onSubmit?.({
			...draft,
			personEmail: draft.personEmail.trim().toLowerCase(),
			personName: draft.personName.trim()
		});
	}

	async function copySecret() {
		if (!result?.secret) return;
		await onCopySecret?.(result.secret);
		copied = true;
	}

	/** Stable section numbers per mode (avoid mutating during render). */
	const steps = $derived.by(() => {
		if (mode === 'create') {
			return { person: 1, key: 0, resources: 2, duration: 3, reason: 4 };
		}
		if (mode === 'edit-grant') {
			return { person: 1, key: 2, resources: 3, duration: 0, reason: 0 };
		}
		return { person: 2, key: 1, resources: 3, duration: 0, reason: 0 };
	});
</script>

{#snippet personBlock(step: number)}
	<SettingsSection
		title={mode === 'create'
			? labels.personStepOptional.replace('{{step}}', String(step))
			: labels.personStep.replace('{{step}}', String(step))}
		description={personLocked
			? labels.personLockedDescription
			: mode === 'create'
				? labels.personCreateDescription
				: labels.personEditDescription}
		gap="0.75rem"
	>
		<div class="mdf-ake__field">
			<span>{labels.person}</span>
			<div class="mdf-ake__person-row">
				<p class="mdf-ake__person-value">
					{#if selectedPersonLabel}
						<strong>{selectedPersonLabel}</strong>
						{#if draft.personName.trim()}
							<span>{draft.personEmail}</span>
						{/if}
					{:else}
						{mode === 'create' ? labels.noPersonUnassigned : labels.unassigned}
					{/if}
				</p>
				{#if personEditable}
					<div class="mdf-ake__person-actions">
						{#if draft.personEmail}
							<Button
								type="button"
								variant="ghost"
								class="rounded-full shrink-0"
								onclick={clearPerson}
							>
								{labels.clear}
							</Button>
						{/if}
						<Button
							type="button"
							variant="outline"
							class="rounded-full shrink-0"
							onclick={openPersonPicker}
						>
							{draft.personEmail ? labels.change : labels.choosePerson}
						</Button>
						{#if onCreatePerson}
							<Button
								type="button"
								variant="outline"
								class="rounded-full shrink-0"
								onclick={() => onCreatePerson?.()}
							>
								{labels.newPerson}
							</Button>
						{/if}
					</div>
				{/if}
			</div>
		</div>
	</SettingsSection>
{/snippet}

{#snippet keyBlock(step: number)}
	{#if showKeyPicker}
		<SettingsSection
			title={labels.selectKeyStep.replace('{{step}}', String(step))}
			description={labels.selectKeyDescription}
			gap="0.75rem"
		>
			{#if keys.length === 0}
				<p class="mdf-ake__empty">{labels.noKeys}</p>
			{:else}
				<div class="mdf-ake__key-list" role="radiogroup" aria-label={labels.keysAria}>
					{#each keys as key (key.id)}
						<label class="mdf-ake__key-row">
							<input
								type="radio"
								name="ake-key"
								value={key.id}
								checked={draft.keyId === key.id}
								onchange={() => selectKey(key.id)}
							/>
							<span class="mdf-ake__key-copy">
								<span class="mdf-ake__key-name">{accessKeyChoiceLabel(key)}</span>
								<span class="mdf-ake__key-meta">
									{resourceCountLabel(key.resourceIds.length)}
									{#if key.expiresAtLabel}
										· {key.expiresAtLabel}
									{/if}
								</span>
							</span>
						</label>
					{/each}
				</div>
			{/if}
		</SettingsSection>
	{:else if showKeyLocked && lockedKey}
		<SettingsSection title={labels.keyStep.replace('{{step}}', String(step))} gap="0.5rem">
			<p class="mdf-ake__locked-key">
				<strong>{lockedKey.label}</strong>
				{#if lockedKey.secretHint}
					<span>•••• {lockedKey.secretHint}</span>
				{/if}
			</p>
		</SettingsSection>
	{/if}
{/snippet}

<section
	class={cn('mdf-ake', variant === 'panel' && 'mdf-ake--panel', className)}
	aria-labelledby="ake-heading"
	data-slot="access-key-editor"
	data-mode={mode}
>
	{#if variant === 'page' && onBack}
		<button type="button" class="mdf-ake__back" onclick={onBack}>{labels.back}</button>
	{/if}

	{#if variant === 'page'}
		<header class="mdf-ake__header">
			<h1 id="ake-heading" class="mdf-ake__title">{title}</h1>
			<p class="mdf-ake__desc">{description}</p>
		</header>
	{:else}
		<p id="ake-heading" class="sr-only">{title}</p>
	{/if}

	{#if error}
		<p class="mdf-ake__error" role="alert">{error}</p>
	{/if}

	{#if result && isCreate}
		<section class="mdf-ake__issued" aria-label={labels.issuedKey}>
			<p class="mdf-ake__label">{labels.accessKey}</p>
			<p class="mdf-ake__secret" aria-live="polite">
				{result.secretGrouped || result.secret}
			</p>
			<p class="mdf-ake__hint">
				{#if result.personEmail}
					{labels.assignedToBefore} <strong>{result.personName || result.personEmail}</strong>{labels.assignedToAfter}
					·
				{:else}
					<strong>{labels.unassigned}</strong> ·
				{/if}
				{resourceCountLabel(result.resourceCount)}
				· {result.durationLabel}
			</p>
			{#if result.grantsSummary.length}
				<p class="mdf-ake__hint">{result.grantsSummary.join(' · ')}</p>
			{/if}
			<div class="mdf-ake__footer">
				<Button
					type="button"
					size="lg"
					class="rounded-full font-semibold"
					onclick={() => void copySecret()}
				>
					{#if copied}
						<CheckIcon class="size-4" aria-hidden="true" />
						{labels.copied}
					{:else}
						<CopyIcon class="size-4" aria-hidden="true" />
						{labels.copyKey}
					{/if}
				</Button>
				<Button
					type="button"
					variant="outline"
					size="lg"
					class="rounded-full font-semibold"
					onclick={() => onDone?.()}
				>
					{labels.done}
				</Button>
			</div>
		</section>
	{:else}
		<div class="mdf-ake__stack">
			{#if mode === 'edit-key'}
				{@render keyBlock(steps.key)}
				<hr class="mdf-ake__rule" />
				{@render personBlock(steps.person)}
			{:else}
				{@render personBlock(steps.person)}
				{#if showKeyPicker || showKeyLocked}
					<hr class="mdf-ake__rule" />
					{@render keyBlock(steps.key)}
				{/if}
			{/if}

			<hr class="mdf-ake__rule" />

			<SettingsSection
				title={labels.selectResourcesStep.replace('{{step}}', String(steps.resources))}
				description={labels.selectResourcesDescription}
				gap="0.75rem"
			>
				<ProductResourceChecklist
					{resources}
					selectedIds={draft.resourceIds}
					disabled={mode === 'edit-grant' && !draft.keyId}
					copy={{
						empty: labels.checklistEmpty,
						resources: labels.checklistResources,
						selectAll: labels.checklistSelectAll,
						scopesOne: labels.checklistScopesOne,
						scopesMany: labels.checklistScopesMany,
						pageOne: labels.checklistPageOne,
						pageMany: labels.checklistPageMany,
						thisProject: labels.checklistThisProject,
						notInProject: labels.checklistNotInProject,
						...checklistCopy
					}}
					onToggle={toggleResource}
					onToggleAll={toggleSelectAll}
				/>
			</SettingsSection>

			{#if showDuration}
				<hr class="mdf-ake__rule" />
				<SettingsSection title={labels.durationStep.replace('{{step}}', String(steps.duration))} gap="0.75rem">
					<div class="mdf-ake__radios" role="radiogroup" aria-label={labels.durationAria}>
						<label class="mdf-ake__radio">
							<input
								type="radio"
								name="ake-duration"
								value="lifetime"
								checked={draft.duration === 'lifetime'}
								onchange={() => (draft = { ...draft, duration: 'lifetime' })}
							/>
							<span>{labels.lifetime}</span>
						</label>
						<label class="mdf-ake__radio">
							<input
								type="radio"
								name="ake-duration"
								value="expires"
								checked={draft.duration === 'expires'}
								onchange={() => (draft = { ...draft, duration: 'expires' })}
							/>
							<span>{labels.setExpiration}</span>
						</label>
					</div>
					{#if draft.duration === 'expires'}
						<label class="mdf-ake__field">
							<span>{labels.expiresOn}</span>
							<Input
								class="h-10 rounded-full w-full"
								type="date"
								value={draft.expiresAt}
								oninput={(e) =>
									(draft = { ...draft, expiresAt: e.currentTarget.value })}
							/>
						</label>
					{/if}
				</SettingsSection>
			{/if}

			{#if showReason}
				<hr class="mdf-ake__rule" />
				<SettingsSection title={labels.reasonStep.replace('{{step}}', String(steps.reason))} gap="0.75rem">
					<label class="mdf-ake__field">
						<span>{labels.reason}</span>
						<Input
							class="h-10 rounded-full w-full"
							placeholder={labels.reasonPlaceholder}
							value={draft.reason}
							oninput={(e) => (draft = { ...draft, reason: e.currentTarget.value })}
						/>
					</label>
				</SettingsSection>
			{/if}

			<section class="mdf-ake__summary" aria-label={labels.summaryAria}>
				<p class="mdf-ake__summary-label">{labels.summary}</p>
				<p class="mdf-ake__summary-value">
					{selectedCount === 1
						? labels.resourceSelectedOne
						: labels.resourceSelectedMany.replace('{{count}}', String(selectedCount))}
				</p>
				{#if isCreate}
					<p class="mdf-ake__summary-value">{summaryDuration}</p>
					<p class="mdf-ake__summary-value">
						{draft.personEmail
							? labels.assignedTo.replace('{{name}}', selectedPersonLabel)
							: labels.unassignedKey}
					</p>
				{:else if draft.keyId && lockedKey}
					<p class="mdf-ake__summary-value">{labels.keySummary.replace('{{name}}', lockedKey.label)}</p>
				{/if}
			</section>

			<div class="mdf-ake__footer">
				<Button
					type="button"
					size="lg"
					class="rounded-full font-semibold"
					disabled={!canSubmit}
					onclick={() => void submit()}
				>
					{#if busy}
						<LoaderCircleIcon class="mdf-save-spinner size-4" aria-hidden="true" />
					{/if}
					{submitLabel}
				</Button>
			</div>
		</div>
	{/if}
</section>

{#if personEditable}
	<ListSearchDialog
		bind:open={personPickerOpen}
		title={labels.choosePersonTitle}
		description={labels.choosePersonDescription}
		placeholder={labels.searchPerson}
		emptyText={labels.noContacts}
		noMatchText={labels.noContactsMatch}
		items={personItems}
		customChoice={emailCustomChoice}
		onSelect={onPickPerson}
	/>
{/if}

<style>
	:global(.mdf-save-spinner) {
		animation: mdf-save-spin 0.8s linear infinite;
	}

	@keyframes mdf-save-spin {
		to {
			transform: rotate(360deg);
		}
	}

	.mdf-ake {
		display: flex;
		flex-direction: column;
		gap: 1.15rem;
		max-width: 40rem;
	}

	.mdf-ake--panel {
		max-width: none;
		gap: 1rem;
	}

	.mdf-ake__back {
		border: 0;
		background: transparent;
		padding: 0;
		margin: 0;
		font: inherit;
		font-size: 0.875rem;
		color: var(--mdf-muted-foreground);
		cursor: pointer;
		align-self: flex-start;
	}

	.mdf-ake__back:hover {
		color: var(--mdf-foreground);
		text-decoration: underline;
	}

	.mdf-ake__header {
		display: flex;
		flex-direction: column;
		gap: 0.4rem;
	}

	.mdf-ake__title {
		margin: 0;
		font-size: 1.75rem;
		font-weight: 600;
		letter-spacing: -0.03em;
	}

	.mdf-ake__desc {
		margin: 0;
		max-width: 36rem;
		font-size: 0.9375rem;
		color: var(--mdf-muted-foreground);
		line-height: 1.5;
	}

	.mdf-ake__stack {
		display: flex;
		flex-direction: column;
		gap: 1.15rem;
	}

	.mdf-ake__rule {
		margin: 0;
		border: 0;
		border-top: 1px solid var(--mdf-border);
	}

	.mdf-ake__field {
		display: flex;
		flex-direction: column;
		gap: 0.35rem;
		font-size: 0.8125rem;
		font-weight: 600;
		color: var(--mdf-muted-foreground);
	}

	.mdf-ake__person-row {
		display: flex;
		align-items: center;
		justify-content: space-between;
		gap: 0.75rem;
		flex-wrap: wrap;
	}

	.mdf-ake__person-value {
		margin: 0;
		display: flex;
		flex-direction: column;
		gap: 0.1rem;
		min-width: 0;
		font-size: 0.875rem;
		font-weight: 500;
		color: var(--mdf-muted-foreground);
	}

	.mdf-ake__person-value strong {
		font-weight: 650;
		color: var(--mdf-foreground);
	}

	.mdf-ake__person-value span {
		font-size: 0.75rem;
		font-weight: 500;
		color: var(--mdf-muted-foreground);
	}

	.mdf-ake__person-actions {
		display: flex;
		align-items: center;
		gap: 0.35rem;
		flex-shrink: 0;
	}

	.mdf-ake__key-list {
		display: flex;
		flex-direction: column;
		border: 1px solid var(--mdf-border);
		border-radius: 0.75rem;
		overflow: hidden;
		background: var(--mdf-background);
	}

	.mdf-ake__key-row {
		display: flex;
		align-items: flex-start;
		gap: 0.65rem;
		margin: 0;
		padding: 0.75rem 0.9rem;
		border-bottom: 1px solid var(--mdf-border);
		font-size: 0.875rem;
		cursor: pointer;
	}

	.mdf-ake__key-row:last-child {
		border-bottom: 0;
	}

	.mdf-ake__key-row input {
		margin-top: 0.2rem;
		flex-shrink: 0;
		accent-color: var(--mdf-primary);
	}

	.mdf-ake__key-copy {
		display: flex;
		flex-direction: column;
		gap: 0.12rem;
		min-width: 0;
	}

	.mdf-ake__key-name {
		font-weight: 600;
		color: var(--mdf-foreground);
	}

	.mdf-ake__key-meta {
		font-size: 0.75rem;
		font-weight: 500;
		color: var(--mdf-muted-foreground);
	}

	.mdf-ake__locked-key {
		margin: 0;
		display: flex;
		flex-direction: column;
		gap: 0.15rem;
		font-size: 0.875rem;
		color: var(--mdf-muted-foreground);
	}

	.mdf-ake__locked-key strong {
		font-weight: 650;
		color: var(--mdf-foreground);
	}

	.mdf-ake__label {
		margin: 0;
		font-size: 0.8125rem;
		font-weight: 650;
		color: var(--mdf-foreground);
	}

	.mdf-ake__hint {
		margin: 0;
		font-size: 0.8125rem;
		color: var(--mdf-muted-foreground);
		line-height: 1.45;
	}

	.mdf-ake__radios {
		display: flex;
		flex-direction: column;
		gap: 0.45rem;
	}

	.mdf-ake__radio {
		display: flex;
		align-items: center;
		gap: 0.5rem;
		margin: 0;
		font-size: 0.875rem;
		font-weight: 500;
		color: var(--mdf-foreground);
		cursor: pointer;
	}

	.mdf-ake__radio input {
		accent-color: var(--mdf-primary);
	}

	.mdf-ake__summary {
		padding: 0.85rem 1rem;
		border: 1px solid var(--mdf-border);
		border-radius: 0.75rem;
		background: var(--mdf-surface);
	}

	.mdf-ake__summary-label {
		margin: 0 0 0.35rem;
		font-size: 0.7rem;
		font-weight: 650;
		letter-spacing: 0.06em;
		text-transform: uppercase;
		color: var(--mdf-muted-foreground);
	}

	.mdf-ake__summary-value {
		margin: 0;
		font-size: 0.9375rem;
		font-weight: 650;
		color: var(--mdf-foreground);
	}

	.mdf-ake__issued {
		display: flex;
		flex-direction: column;
		gap: 0.65rem;
	}

	.mdf-ake__secret {
		margin: 0;
		padding: 0.85rem 1rem;
		border: 1px solid var(--mdf-border);
		border-radius: 0.75rem;
		background: var(--mdf-muted);
		font-family: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace;
		font-size: 1rem;
		font-weight: 650;
		letter-spacing: 0.04em;
		word-break: break-all;
		color: var(--mdf-foreground);
	}

	.mdf-ake__footer {
		display: flex;
		flex-wrap: wrap;
		gap: 0.55rem;
	}

	.mdf-ake__empty {
		margin: 0;
		padding: 1rem;
		border: 1px dashed var(--mdf-border);
		border-radius: 0.75rem;
		font-size: 0.8125rem;
		color: var(--mdf-muted-foreground);
		text-align: center;
	}

	.mdf-ake__error {
		margin: 0;
		padding: 0.65rem 0.75rem;
		border-radius: 0.55rem;
		background: color-mix(in oklch, var(--mdf-danger) 12%, var(--mdf-background));
		color: var(--mdf-danger);
		font-size: 0.8125rem;
	}
</style>
