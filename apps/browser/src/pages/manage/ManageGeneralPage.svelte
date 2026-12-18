<script lang="ts">
	import { ManagePanel } from '@mdfriday/ui/manage-panel';
	import { SettingsSection } from '@mdfriday/ui/settings-section';
	import { SettingsItem } from '@mdfriday/ui/settings-item';
	import { SettingsCard } from '@mdfriday/ui/settings-card';
	import {
		ChecklistGroup,
		ChecklistOption,
		ChecklistSection
	} from '@mdfriday/ui/checklist-group';
	import { Button } from '@mdfriday/ui/button';
	import type { ManageProjectFixture } from '../../fixtures/manage.js';

	interface Props {
		project: ManageProjectFixture;
		onClose?: () => void;
		onBackToHub?: () => void;
		onRename?: () => void;
		onVisibilitySave?: (next: {
			productionVisibility: string;
			previewVisibility: string;
		}) => void;
	}

	let { project, onClose, onBackToHub, onRename, onVisibilitySave }: Props = $props();

	let visibilityMode = $state<'view' | 'edit'>('view');
	/** team = use team default; custom = pick Public/Private */
	let draftScope = $state<'team' | 'custom'>('custom');
	let draftVisibility = $state<'Public' | 'Private'>('Public');

	async function copyId() {
		try {
			await navigator.clipboard.writeText(project.projectId);
		} catch {
			/* ignore */
		}
	}

	function beginVisibilityEdit() {
		draftVisibility =
			project.productionVisibility === 'Private' ? 'Private' : 'Public';
		draftScope = 'custom';
	}

	function saveVisibility() {
		const value = draftScope === 'team' ? 'Private' : draftVisibility;
		onVisibilitySave?.({
			productionVisibility: value,
			previewVisibility: value
		});
	}

	function cancelVisibility() {
		draftVisibility =
			project.productionVisibility === 'Private' ? 'Private' : 'Public';
		draftScope = 'custom';
	}
</script>

<ManagePanel
	title="General"
	description="Name, add-ons, visitor access and who can edit"
	breadcrumbs={[
		{ label: 'Manage', onclick: onBackToHub },
		{ label: 'General' }
	]}
	{onClose}
>
	<SettingsSection title="Project details" description="General information about your project">
		<SettingsItem variant="card" label="Project information">
			{#snippet valueSlot()}
				<dl class="mdf-dl">
					<div><dt>Project name</dt><dd>{project.name}</dd></div>
					<div><dt>Owner</dt><dd>{project.owner}</dd></div>
					<div>
						<dt>Project ID</dt>
						<dd class="mdf-dl__id">
							<code>{project.projectId}</code>
							<Button variant="ghost" size="sm" class="h-7 px-2" onclick={copyId}>Copy</Button>
						</dd>
					</div>
					<div><dt>Created</dt><dd>{project.createdLabel}</dd></div>
					<div><dt>Last update</dt><dd>{project.updatedLabel}</dd></div>
				</dl>
			{/snippet}
			{#snippet actions()}
				<Button
					variant="secondary"
					size="sm"
					class="rounded-full h-8 px-3.5 font-semibold"
					onclick={onRename}
				>
					Change project name
				</Button>
			{/snippet}
		</SettingsItem>
	</SettingsSection>

	<SettingsSection title="Visitor access" description="Restrict access to your project">
		<SettingsCard
			title="Project visibility"
			description="Set the visibility for this project. A private project is visible only to your team until it goes live."
			docsHref="https://docs.netlify.com/"
			docsLabel="Learn more about project visibility in the docs"
			editLabel="Edit visibility"
			bind:mode={visibilityMode}
			onEdit={beginVisibilityEdit}
			onSave={saveVisibility}
			onCancel={cancelVisibility}
		>
			{#snippet view()}
				<dl class="mdf-dl mdf-dl--rows">
					<div>
						<dt>Production visibility:</dt>
						<dd><strong>{project.productionVisibility}</strong></dd>
					</div>
					<div>
						<dt>Deploy Preview visibility:</dt>
						<dd><strong>{project.previewVisibility}</strong></dd>
					</div>
				</dl>
			{/snippet}
			{#snippet edit()}
				<ChecklistGroup bordered={false} ariaLabel="Project visibility">
					<ChecklistSection label="Visibility">
						<ChecklistOption
							name="vis-scope"
							value="team"
							bind:group={draftScope}
							title="Your team's default visibility"
							hint="Currently, this means production and Deploy Previews are private"
						/>
						<ChecklistOption
							name="vis-scope"
							value="custom"
							bind:group={draftScope}
							title="Customize this project's visibility"
							hint="Choose the visibility for this project"
						>
							<ChecklistOption
								name="vis-value"
								value="Public"
								bind:group={draftVisibility}
								title="Public"
								hint="Anyone can visit your project."
							/>
							<ChecklistOption
								name="vis-value"
								value="Private"
								bind:group={draftVisibility}
								title="Private"
								hint="Only members of your team can access your project."
							/>
						</ChecklistOption>
					</ChecklistSection>
					<ChecklistSection
						label="Applies to"
						muted
						disabled={draftScope === 'custom'}
					>
						<ChecklistOption
							name="vis-applies"
							value="all"
							group="all"
							title="Production and previews"
							disabled
						/>
						<ChecklistOption
							name="vis-applies"
							value="previews"
							group="all"
							title="Previews only"
							disabled
						/>
					</ChecklistSection>
				</ChecklistGroup>
			{/snippet}
		</SettingsCard>
	</SettingsSection>

	<SettingsSection title="Project members" description="Collaborate with others on this project">
		<SettingsItem
			variant="card"
			label={`Team: ${project.owner}`}
			value={`${project.memberName} · ${project.memberRole}`}
		>
			{#snippet actions()}
				<Button variant="outline" size="sm" class="rounded-full h-8 px-3.5 font-semibold">
					Go to Team members panel
				</Button>
			{/snippet}
		</SettingsItem>
	</SettingsSection>
</ManagePanel>

<style>
	.mdf-dl {
		display: flex;
		flex-direction: column;
		gap: 0.55rem;
		margin: 0.5rem 0 0;
	}

	.mdf-dl--rows {
		margin: 0.25rem 0 0;
		gap: 0;
	}

	.mdf-dl--rows div {
		padding: 0.55rem 0.35rem;
		border-radius: 0.35rem;
	}

	.mdf-dl--rows div:nth-child(even) {
		background: color-mix(in oklch, var(--muted, #f8fafc) 70%, transparent);
	}

	.mdf-dl div {
		display: grid;
		grid-template-columns: minmax(7rem, 12rem) 1fr;
		gap: 0.5rem;
		font-size: 0.875rem;
	}

	.mdf-dl dt {
		margin: 0;
		color: var(--muted-foreground, #64748b);
	}

	.mdf-dl dd {
		margin: 0;
		color: var(--foreground, #0f172a);
	}

	.mdf-dl__id {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		gap: 0.35rem;
	}

	.mdf-dl__id code {
		font-size: 0.75rem;
		word-break: break-all;
	}

</style>
