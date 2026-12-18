<script lang="ts">
	import { ManagePanel } from '@mdfriday/ui/manage-panel';
	import { SettingsSection } from '@mdfriday/ui/settings-section';
	import { SettingsCard } from '@mdfriday/ui/settings-card';
	import { Input } from '@mdfriday/ui/input';

	type NotificationItem = {
		id: string;
		how: string;
		when: string;
		url: string;
	};

	interface Props {
		onClose?: () => void;
		onBackToHub?: () => void;
	}

	let { onClose, onBackToHub }: Props = $props();

	let mode = $state<'view' | 'edit'>('view');
	let items = $state<NotificationItem[]>([]);

	let draftHow = $state('HTTP POST');
	let draftWhen = $state('A version is waiting for approval');
	let draftUrl = $state('');
	let draftSecret = $state('');

	const howOptions = ['HTTP POST', 'Email', 'Slack webhook'] as const;
	const whenOptions = [
		'A version is waiting for approval',
		'Deploy started',
		'Deploy failed',
		'Deploy went live'
	] as const;

	function resetDraft() {
		draftHow = 'HTTP POST';
		draftWhen = 'A version is waiting for approval';
		draftUrl = '';
		draftSecret = '';
	}

	function save() {
		if (!draftUrl.trim()) return false;
		items = [
			...items,
			{
				id: crypto.randomUUID().slice(0, 8),
				how: draftHow,
				when: draftWhen,
				url: draftUrl.trim()
			}
		];
		resetDraft();
	}

	function cancel() {
		resetDraft();
	}
</script>

<ManagePanel
	title="Emails and webhooks"
	description="Send an email or a request to another service when a deploy starts, fails or goes live."
	breadcrumbs={[
		{ label: 'Manage', onclick: onBackToHub },
		{ label: 'Emails and webhooks' }
	]}
	{onClose}
>
	<SettingsSection>
		{#snippet headerEnd()}
			<a class="mdf-docs" href="https://docs.netlify.com/" target="_blank" rel="noreferrer">
				Deploy notification docs ↗
			</a>
		{/snippet}

		<SettingsCard
			title="Notifications"
			description="Hooks fire on deploy lifecycle events for this app."
			editLabel="Add a notification"
			saveLabel="Add notification"
			bind:mode
			onSave={save}
			onCancel={cancel}
		>
			{#snippet view()}
				{#if items.length === 0}
					<p class="mdf-empty">
						Add an email, Slack webhook or HTTP POST for this app's deploys.
					</p>
				{:else}
					<ul class="mdf-list">
						{#each items as item (item.id)}
							<li>
								<strong>{item.how}</strong>
								<span class="mdf-list__meta">{item.when}</span>
								<code>{item.url}</code>
							</li>
						{/each}
					</ul>
				{/if}
			{/snippet}
			{#snippet edit()}
				<div class="mdf-form">
					<label class="mdf-field">
						<span class="mdf-field__label">How</span>
						<select class="mdf-field__select" bind:value={draftHow} aria-label="How">
							{#each howOptions as opt}
								<option value={opt}>{opt}</option>
							{/each}
						</select>
					</label>
					<label class="mdf-field">
						<span class="mdf-field__label">When</span>
						<select class="mdf-field__select" bind:value={draftWhen} aria-label="When">
							{#each whenOptions as opt}
								<option value={opt}>{opt}</option>
							{/each}
						</select>
					</label>
					<label class="mdf-field">
						<span class="mdf-field__label">URL</span>
						<Input
							bind:value={draftUrl}
							placeholder="https://example.com/hooks/netlify"
							aria-label="Webhook URL"
						/>
					</label>
					<label class="mdf-field">
						<span class="mdf-field__label">JWS secret token (optional)</span>
						<Input bind:value={draftSecret} aria-label="JWS secret token" />
					</label>
				</div>
			{/snippet}
		</SettingsCard>
	</SettingsSection>
</ManagePanel>

<style>
	.mdf-docs {
		font-size: 0.8125rem;
		font-weight: 600;
		color: var(--primary, #0d9488);
		text-decoration: none;
	}

	.mdf-docs:hover {
		text-decoration: underline;
	}

	.mdf-empty {
		margin: 0;
		padding: 0.75rem 0.25rem;
		font-size: 0.875rem;
		color: var(--muted-foreground, #64748b);
	}

	.mdf-list {
		margin: 0;
		padding: 0;
		list-style: none;
		display: flex;
		flex-direction: column;
		gap: 0.55rem;
	}

	.mdf-list li {
		display: flex;
		flex-direction: column;
		gap: 0.15rem;
		padding: 0.55rem 0.4rem;
		border-radius: 0.45rem;
		background: color-mix(in oklch, var(--muted, #f8fafc) 65%, transparent);
		font-size: 0.875rem;
	}

	.mdf-list__meta {
		color: var(--muted-foreground, #64748b);
		font-size: 0.8125rem;
	}

	.mdf-list code {
		font-size: 0.75rem;
		word-break: break-all;
	}

	.mdf-form {
		display: flex;
		flex-direction: column;
		gap: 0.85rem;
	}

	.mdf-field {
		display: flex;
		flex-direction: column;
		gap: 0.35rem;
	}

	.mdf-field__label {
		font-size: 0.75rem;
		font-weight: 500;
		color: var(--muted-foreground, #64748b);
	}

	.mdf-field__select {
		height: 2rem;
		border-radius: 0.5rem;
		border: 1px solid var(--border, #e2e8f0);
		background: var(--background, #fff);
		padding: 0 0.65rem;
		font-size: 0.875rem;
	}
</style>
