<script lang="ts">
	import { ManagePanel } from '@mdfriday/ui/manage-panel';
	import { SettingsSection } from '@mdfriday/ui/settings-section';
	import { SettingsItem } from '@mdfriday/ui/settings-item';
	import { Button } from '@mdfriday/ui/button';
	import { Input } from '@mdfriday/ui/input';
	import { SegmentedControl } from '@mdfriday/ui/segmented-control';
	import type { ManageProjectFixture } from '../../fixtures/manage.js';

	interface Props {
		project: ManageProjectFixture;
		onClose?: () => void;
		onBackToHub?: () => void;
		onRenameSave?: (name: string) => void;
		onAddDomain?: () => void;
	}

	let { project, onClose, onBackToHub, onRenameSave, onAddDomain }: Props = $props();

	let tab = $state('domains');
	/** View → edit: inline fields on this item */
	let renaming = $state(false);
	let draftName = $state('');

	function startRename() {
		draftName = project.name;
		renaming = true;
	}

	function cancelRename() {
		renaming = false;
		draftName = '';
	}

	function saveRename() {
		const next = draftName.trim();
		if (!next) return;
		onRenameSave?.(next);
		renaming = false;
	}
</script>

<ManagePanel
	title="Name and address"
	description="The app’s name and the address people type to reach it."
	breadcrumbs={[
		{ label: 'Manage', onclick: onBackToHub },
		{ label: 'Name and address' }
	]}
	{onClose}
>
	{#snippet toolbar()}
		<SegmentedControl
			bind:value={tab}
			ariaLabel="Name and address"
			options={[
				{ value: 'domains', label: 'Domains' },
				{ value: 'https', label: 'HTTPS' },
				{ value: 'previews', label: 'Preview addresses' }
			]}
		/>
	{/snippet}

	{#if tab === 'domains'}
		<SettingsSection>
			{#if renaming}
				<!-- Edit mode: field components appear in place -->
				<SettingsItem label="App name">
					{#snippet valueSlot()}
						<label class="edit-field">
							<span class="edit-field__label">New name</span>
							<Input bind:value={draftName} aria-label="Project name" />
						</label>
					{/snippet}
					{#snippet actions()}
						<Button variant="outline" size="sm" class="rounded-full h-8 px-3.5 font-semibold" onclick={cancelRename}>
							Cancel
						</Button>
						<Button size="sm" class="rounded-full h-8 px-3.5 font-semibold" onclick={saveRename}>
							Save
						</Button>
					{/snippet}
				</SettingsItem>
			{:else}
				<SettingsItem label="App name" value={project.name}>
					{#snippet actions()}
						<Button
							variant="outline"
							size="sm"
							class="rounded-full h-8 px-3.5 font-semibold"
							onclick={startRename}
						>
							Rename
						</Button>
					{/snippet}
				</SettingsItem>
			{/if}

			<SettingsItem label="Primary domain" value={project.primaryDomain}>
				{#snippet actions()}
					<Button
						variant="outline"
						size="sm"
						class="rounded-full h-8 px-3.5 font-semibold"
						onclick={onAddDomain}
					>
						Add a domain
					</Button>
				{/snippet}
			</SettingsItem>
			<SettingsItem label="DNS and certificates" hint="Records for domains your team owns">
				{#snippet valueSlot()}
					<a class="mdf-chip" href="#/domains">Team domains</a>
				{/snippet}
			</SettingsItem>
		</SettingsSection>
	{:else}
		<p class="mdf-tab-placeholder">
			{tab === 'https' ? 'HTTPS settings' : 'Preview addresses'} — assemble more SettingsItems here.
		</p>
	{/if}
</ManagePanel>

<style>
	.edit-field {
		display: flex;
		flex-direction: column;
		gap: 0.35rem;
		margin-top: 0.35rem;
		max-width: 22rem;
	}

	.edit-field__label {
		font-size: 0.75rem;
		color: var(--muted-foreground, #64748b);
	}

	.mdf-chip {
		display: inline-flex;
		align-items: center;
		padding: 0.15rem 0.55rem;
		border-radius: 9999px;
		border: 1px solid var(--border, #e2e8f0);
		font-size: 0.75rem;
		font-weight: 600;
		color: inherit;
		text-decoration: none;
		background: var(--muted, #f1f5f9);
	}

	.mdf-tab-placeholder {
		margin: 0;
		font-size: 0.875rem;
		color: var(--muted-foreground, #64748b);
	}
</style>
