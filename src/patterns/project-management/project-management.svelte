<script lang="ts">
	import Trash2Icon from '@lucide/svelte/icons/trash-2';
	import { Button } from '../../primitives/button/index.js';
	import { Input } from '../../primitives/input/index.js';
	import {
		Dialog,
		DialogContent,
		DialogDescription,
		DialogFooter,
		DialogHeader,
		DialogTitle
	} from '../../primitives/dialog/index.js';
	import { SettingsSection } from '../settings-section/index.js';

	export type ProjectManagementAction = 'disable' | 'delete';

	export type ProjectManagementCopy = {
		title: string;
		disableTitle: string;
		disableDescription: string;
		disableButton: string;
		deleteTitle: string;
		deleteDescription: string;
		deleteButton: string;
		disableDialogTitle: string;
		disableDialogDescription: string;
		deleteDialogTitle: string;
		deleteDialogDescription: string;
		confirmPrompt: string;
		cancel: string;
		confirmDisable: string;
		confirmDelete: string;
	};

	const DEFAULT_COPY: ProjectManagementCopy = {
		title: 'Disable or delete',
		disableTitle: 'Disable {{name}}',
		disableDescription: 'Takes it offline without deleting anything. Publish it again any time.',
		disableButton: 'Disable',
		deleteTitle: 'Delete {{name}}',
		deleteDescription:
			'Removes the app, its versions, history, and data. Its address stops working. This can’t be undone.',
		deleteButton: 'Delete app',
		disableDialogTitle: 'Disable {{name}}',
		disableDialogDescription: 'The live version will be taken offline. Enter the project name to confirm.',
		deleteDialogTitle: 'Delete {{name}}',
		deleteDialogDescription:
			'The project will be deleted online and from the local workspace. Enter the project name to confirm.',
		confirmPrompt: 'Project name',
		cancel: 'Cancel',
		confirmDisable: 'Disable',
		confirmDelete: 'Delete app'
	};

	interface Props {
		projectName: string;
		disabled?: boolean;
		busy?: boolean;
		error?: string;
		copy?: Partial<ProjectManagementCopy>;
		onConfirm?: (action: ProjectManagementAction) => void | boolean | Promise<void | boolean>;
	}

	let {
		projectName,
		disabled = false,
		busy = false,
		error = '',
		copy,
		onConfirm
	}: Props = $props();

	const labels = $derived({ ...DEFAULT_COPY, ...copy });
	let open = $state(false);
	let action = $state<ProjectManagementAction>('disable');
	let typedName = $state('');

	const matches = $derived(typedName === projectName);

	function fill(template: string): string {
		return template.replaceAll('{{name}}', projectName);
	}

	function openDialog(next: ProjectManagementAction) {
		action = next;
		typedName = '';
		open = true;
	}

	async function confirm() {
		if (!matches || busy) return;
		const result = await onConfirm?.(action);
		if (result !== false) open = false;
	}
</script>

<SettingsSection title={labels.title} class="mdf-project-management">
	<div class="mdf-project-management__box">
		<div class="mdf-project-management__row">
			<div class="mdf-project-management__copy">
				<p class="mdf-project-management__label">{fill(labels.disableTitle)}</p>
				<p class="mdf-project-management__hint">{labels.disableDescription}</p>
			</div>
			<Button
				type="button"
				variant="outline"
				class="mdf-project-management__danger"
				disabled={disabled || busy}
				onclick={() => openDialog('disable')}
			>
				{labels.disableButton}
			</Button>
		</div>
		<div class="mdf-project-management__row">
			<div class="mdf-project-management__copy">
				<p class="mdf-project-management__label">{fill(labels.deleteTitle)}</p>
				<p class="mdf-project-management__hint">{labels.deleteDescription}</p>
			</div>
			<Button
				type="button"
				variant="outline"
				class="mdf-project-management__danger"
				disabled={busy}
				onclick={() => openDialog('delete')}
			>
				<Trash2Icon class="size-4" aria-hidden="true" />
				{labels.deleteButton}
			</Button>
		</div>
	</div>
</SettingsSection>

<Dialog bind:open>
	<DialogContent class="mdf-ui mdf-project-management__dialog">
		<DialogHeader>
			<DialogTitle>
				{fill(action === 'disable' ? labels.disableDialogTitle : labels.deleteDialogTitle)}
			</DialogTitle>
			<DialogDescription>
				{action === 'disable' ? labels.disableDialogDescription : labels.deleteDialogDescription}
			</DialogDescription>
		</DialogHeader>
		<label class="mdf-project-management__field">
			<span>{labels.confirmPrompt}</span>
			<Input
				bind:value={typedName}
				placeholder={projectName}
				autocomplete="off"
				aria-label={labels.confirmPrompt}
				onkeydown={(event: KeyboardEvent) => {
					if (event.key === 'Enter') void confirm();
				}}
			/>
		</label>
		{#if error}
			<p class="mdf-project-management__error" role="alert">{error}</p>
		{/if}
		<DialogFooter>
			<Button type="button" variant="outline" disabled={busy} onclick={() => (open = false)}>
				{labels.cancel}
			</Button>
			<Button
				type="button"
				variant="destructive"
				disabled={!matches || busy}
				onclick={() => void confirm()}
			>
				{action === 'disable' ? labels.confirmDisable : labels.confirmDelete}
			</Button>
		</DialogFooter>
	</DialogContent>
</Dialog>

<style>
	:global(.mdf-project-management) {
		margin-top: 2rem;
	}

	.mdf-project-management__box {
		border: 1px solid color-mix(in srgb, var(--mdf-destructive, #dc2626) 28%, transparent);
		border-radius: 0.75rem;
		background: var(--mdf-background);
		overflow: hidden;
	}

	.mdf-project-management__row {
		display: flex;
		align-items: center;
		justify-content: space-between;
		gap: 1rem;
		padding: 1rem 1.25rem;
	}

	.mdf-project-management__row + .mdf-project-management__row {
		border-top: 1px solid var(--mdf-border);
	}

	.mdf-project-management__copy {
		min-width: 0;
	}

	.mdf-project-management__label {
		margin: 0;
		font-weight: 600;
		color: var(--mdf-foreground);
	}

	.mdf-project-management__hint {
		margin: 0.2rem 0 0;
		color: var(--mdf-muted-foreground);
		font-size: 0.875rem;
	}

	.mdf-project-management__box :global(.mdf-project-management__danger) {
		color: var(--mdf-destructive, #dc2626);
		border-color: color-mix(in srgb, var(--mdf-destructive, #dc2626) 35%, transparent);
		border-radius: 999px;
		flex-shrink: 0;
	}

	.mdf-project-management__field {
		display: flex;
		flex-direction: column;
		gap: 0.4rem;
	}

	.mdf-project-management__error {
		margin: 0;
		color: var(--mdf-destructive, #dc2626);
	}
</style>
