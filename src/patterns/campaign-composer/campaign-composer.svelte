<script lang="ts">
	import CheckIcon from '@lucide/svelte/icons/check';
	import { Button } from '../../primitives/button/index.js';
	import { Input } from '../../primitives/input/index.js';
	import { SettingsSection } from '../settings-section/index.js';
	import { ListSearchDialog, type ListSearchItem } from '../list-search-dialog/index.js';
	import { EmailPreviewPanel } from '../email-preview-panel/index.js';
	import { CampaignSendProgress } from '../campaign-send-progress/index.js';
	import {
		type CampaignDeliveryStats,
		type CampaignDraft,
		type CampaignFileOption,
		type CampaignFormOption,
		type CampaignSendPhase,
		type CampaignSenderOption,
		type CampaignThemeOption
	} from '../campaigns-shared/index.js';
	import { cn } from '../../lib/utils.js';

	export type CampaignComposerMode = 'edit' | 'sending' | 'done';

	interface Props {
		draft?: CampaignDraft;
		forms?: CampaignFormOption[];
		themes?: CampaignThemeOption[];
		files?: CampaignFileOption[];
		senders?: CampaignSenderOption[];
		/** Local preview URL after note+theme build (Agent-style). */
		previewSrc?: string;
		previewBuilding?: boolean;
		previewPercentage?: number;
		previewMessage?: string;
		previewError?: string;
		mode?: CampaignComposerMode;
		sendPhases?: CampaignSendPhase[];
		sendPercentage?: number;
		sendMessage?: string;
		sendDelivery?: CampaignDeliveryStats | null;
		busy?: boolean;
		testing?: boolean;
		error?: string;
		class?: string;
		onBack?: () => void;
		/** Leave send running and return to the campaigns list. */
		onRunInBackground?: () => void;
		onDraftChange?: (draft: CampaignDraft) => void;
		onAddSender?: () => void;
		onTestSend?: () => void | Promise<void>;
		onSend?: () => void | Promise<void>;
		onDone?: () => void;
	}

	let {
		draft = $bindable({
			name: '',
			subject: '',
			formId: '',
			fileId: '',
			themeId: '',
			senderId: '',
			replyTo: '',
			testEmail: ''
		}),
		forms = [],
		themes = [],
		files = [],
		senders = [],
		previewSrc = '',
		previewBuilding = false,
		previewPercentage = 0,
		previewMessage = '',
		previewError = '',
		mode = $bindable<'edit' | 'sending' | 'done'>('edit'),
		sendPhases = [],
		sendPercentage = 0,
		sendMessage = '',
		sendDelivery = null,
		busy = false,
		testing = false,
		error = '',
		class: className,
		onBack,
		onRunInBackground,
		onDraftChange,
		onAddSender,
		onTestSend,
		onSend,
		onDone
	}: Props = $props();

	let filePickerOpen = $state(false);

	const selectedForm = $derived(forms.find((f) => f.id === draft.formId) ?? null);
	const selectedFile = $derived(files.find((f) => f.id === draft.fileId) ?? null);
	const selectedSender = $derived(senders.find((s) => s.id === draft.senderId) ?? null);
	const selectedTheme = $derived(themes.find((t) => t.id === draft.themeId) ?? null);

	const fileItems = $derived.by(
		(): ListSearchItem[] =>
			files.map((file) => ({
				id: file.id,
				label: file.title || file.path.split('/').pop() || file.path,
				meta: file.path
			}))
	);

	const canSend = $derived(
		Boolean(
			draft.name.trim() &&
				draft.subject.trim() &&
				draft.formId &&
				draft.fileId &&
				draft.themeId &&
				draft.senderId &&
				draft.replyTo.trim()
		)
	);

	function patch(partial: Partial<CampaignDraft>) {
		draft = { ...draft, ...partial };
		onDraftChange?.(draft);
	}

	function onPickFile(item: ListSearchItem) {
		patch({ fileId: item.id });
	}
</script>

<section
	class={cn('mdf-campaign-composer', className)}
	aria-label="New campaign"
	data-slot="campaign-composer"
>
	<header class="mdf-campaign-composer__header">
		{#if onBack}
			<button type="button" class="mdf-campaign-composer__back" onclick={onBack}>
				← Campaigns
			</button>
		{/if}
		<h1 class="mdf-campaign-composer__title">
			{mode === 'done' ? 'Campaign sent' : mode === 'sending' ? 'Sending campaign' : 'New campaign'}
		</h1>
		<p class="mdf-campaign-composer__desc">
			{#if mode === 'edit'}
				Fill in the left panel. Note + theme builds like Agent preview; subject syncs to the
				simulator title.
			{:else if mode === 'sending'}
				Delivery is a long-running queue. You can return to the list and reopen progress anytime.
			{:else}
				Your campaign finished. Stats below show sent, delivered, and failed counts.
			{/if}
		</p>
	</header>

	{#if error}
		<p class="mdf-campaign-composer__error" role="alert">{error}</p>
	{/if}

	{#if mode === 'sending' || mode === 'done'}
		<section class="mdf-campaign-composer__progress">
			<CampaignSendProgress
				title={draft.name || 'Campaign'}
				message={sendMessage}
				percentage={sendPercentage}
				phases={sendPhases}
				delivery={sendDelivery ?? undefined}
			/>
			<div class="mdf-campaign-composer__footer">
				{#if mode === 'sending' && onRunInBackground}
					<Button
						type="button"
						variant="outline"
						size="lg"
						class="rounded-full font-semibold"
						onclick={onRunInBackground}
					>
						Continue in background
					</Button>
				{/if}
				{#if mode === 'done'}
					<Button type="button" size="lg" class="rounded-full font-semibold" onclick={onDone}>
						Back to Campaigns
					</Button>
				{/if}
			</div>
		</section>
	{:else}
		<div class="mdf-campaign-composer__layout">
			<div class="mdf-campaign-composer__form">
				<SettingsSection
					title="1. Campaign details"
					description="Internal name and the subject line subscribers see."
					gap="0.85rem"
				>
					<label class="mdf-campaign-composer__field">
						<span>Campaign name</span>
						<Input
							class="h-9"
							placeholder="April issue"
							value={draft.name}
							oninput={(e) => patch({ name: e.currentTarget.value })}
						/>
					</label>
					<label class="mdf-campaign-composer__field">
						<span>Email subject</span>
						<Input
							class="h-9"
							placeholder="What’s new this week"
							value={draft.subject}
							oninput={(e) => patch({ subject: e.currentTarget.value })}
						/>
					</label>
				</SettingsSection>

				<SettingsSection
					title="2. Recipients"
					description="One subscribe form from Manage → Forms. Counts are active subscribers."
					gap="0.85rem"
				>
					<label class="mdf-campaign-composer__field">
						<span>Audience form</span>
						<select
							class="mdf-campaign-composer__select"
							value={draft.formId}
							onchange={(e) => patch({ formId: e.currentTarget.value })}
						>
							<option value="">Select a form…</option>
							{#each forms as form (form.id)}
								<option value={form.id}>
									{form.title}
									{form.siteLabel ? ` · ${form.siteLabel}` : ''}
									({form.subscriberCount})
								</option>
							{/each}
						</select>
					</label>
					{#if selectedForm}
						<p class="mdf-campaign-composer__hint">
							{selectedForm.subscriberCount.toLocaleString()} recipients from
							<strong>{selectedForm.title}</strong>
						</p>
					{/if}
				</SettingsSection>

				<SettingsSection
					title="3. Content"
					description="Pick a vault Markdown note and a newsletter theme for rendering."
					gap="0.85rem"
				>
					<div class="mdf-campaign-composer__field">
						<span>Markdown note</span>
						<div class="mdf-campaign-composer__file-row">
							<p class="mdf-campaign-composer__file-value">
								{selectedFile
									? selectedFile.title || selectedFile.path
									: 'No note selected'}
							</p>
							<Button
								type="button"
								variant="outline"
								class="rounded-full shrink-0"
								onclick={() => (filePickerOpen = true)}
							>
								Choose note
							</Button>
						</div>
						{#if selectedFile}
							<p class="mdf-campaign-composer__hint">{selectedFile.path}</p>
						{/if}
					</div>
					<label class="mdf-campaign-composer__field">
						<span>Theme</span>
						<select
							class="mdf-campaign-composer__select"
							value={draft.themeId}
							onchange={(e) => patch({ themeId: e.currentTarget.value })}
						>
							<option value="">Select a theme…</option>
							{#each themes as theme (theme.id)}
								<option value={theme.id}>{theme.label}</option>
							{/each}
						</select>
					</label>
				</SettingsSection>

				<SettingsSection
					title="4. Sending identity"
					description="From address uses a verified email domain. Reply-to reaches your inbox."
					gap="0.85rem"
				>
					<label class="mdf-campaign-composer__field">
						<span>From address</span>
						<select
							class="mdf-campaign-composer__select"
							value={draft.senderId}
							onchange={(e) => {
								const next = e.currentTarget.value;
								const sender = senders.find((s) => s.id === next);
								patch({
									senderId: next,
									replyTo: draft.replyTo || sender?.replyTo || ''
								});
							}}
						>
							<option value="">Select a sender…</option>
							{#each senders as sender (sender.id)}
								<option value={sender.id}>
									{sender.fromName} &lt;{sender.fromEmail}&gt;
								</option>
							{/each}
						</select>
					</label>
					<div class="mdf-campaign-composer__inline">
						<Button
							type="button"
							variant="outline"
							class="rounded-full"
							onclick={() => onAddSender?.()}
						>
							+ Add sending address
						</Button>
						{#if selectedSender}
							<span class="mdf-campaign-composer__ok">
								<CheckIcon class="size-3.5" aria-hidden="true" />
								{selectedSender.fromEmail}
							</span>
						{/if}
					</div>
					<label class="mdf-campaign-composer__field">
						<span>Reply-to</span>
						<Input
							class="h-9"
							type="email"
							placeholder="you@company.com"
							value={draft.replyTo}
							oninput={(e) => patch({ replyTo: e.currentTarget.value })}
						/>
					</label>
				</SettingsSection>

				<SettingsSection
					title="5. Test & send"
					description="Send yourself a real test, then dispatch to the form audience."
					gap="0.85rem"
				>
					<label class="mdf-campaign-composer__field">
						<span>Test email</span>
						<div class="mdf-campaign-composer__file-row">
							<Input
								class="h-9 flex-1"
								type="email"
								placeholder="you@example.com"
								value={draft.testEmail}
								oninput={(e) => patch({ testEmail: e.currentTarget.value })}
							/>
							<Button
								type="button"
								variant="outline"
								class="rounded-full shrink-0"
								disabled={!draft.testEmail.trim() || testing || busy || !canSend}
								onclick={() => void onTestSend?.()}
							>
								{testing ? 'Sending…' : 'Send test'}
							</Button>
						</div>
					</label>
					<div class="mdf-campaign-composer__footer">
						<Button
							type="button"
							size="lg"
							class="rounded-full font-semibold"
							disabled={!canSend || busy}
							onclick={() => void onSend?.()}
						>
							{busy
								? 'Starting…'
								: `Send to ${selectedForm?.subscriberCount.toLocaleString() ?? 0} recipients`}
						</Button>
					</div>
				</SettingsSection>
			</div>

			<div class="mdf-campaign-composer__preview">
				<EmailPreviewPanel
					fromLabel={selectedSender?.fromEmail || 'newsletter@example.com'}
					toLabel={draft.testEmail.trim() || 'subscriber@example.com'}
					subject={draft.subject || 'Subject line'}
					{previewSrc}
					building={previewBuilding}
					buildPercentage={previewPercentage}
					buildMessage={previewMessage}
					buildError={previewError}
					emptyText={
						selectedFile && selectedTheme
							? 'Waiting for local preview build…'
							: 'Choose a note and theme to build a local preview.'
					}
				/>
			</div>
		</div>
	{/if}
</section>

<ListSearchDialog
	bind:open={filePickerOpen}
	title="Choose Markdown note"
	description="Search vault notes by name or path. The note is rendered with the selected theme."
	placeholder="Search notes"
	emptyText="No Markdown notes found."
	noMatchText="No notes match that search."
	items={fileItems}
	onSelect={onPickFile}
/>

<style>
	.mdf-campaign-composer {
		display: flex;
		flex-direction: column;
		gap: 1.25rem;
		max-width: 72rem;
	}

	.mdf-campaign-composer__back {
		border: 0;
		background: transparent;
		padding: 0;
		margin: 0 0 0.75rem;
		font: inherit;
		font-size: 0.875rem;
		color: var(--muted-foreground, #64748b);
		cursor: pointer;
	}

	.mdf-campaign-composer__back:hover {
		color: var(--foreground, #0f172a);
		text-decoration: underline;
	}

	.mdf-campaign-composer__title {
		margin: 0 0 0.4rem;
		font-size: 1.75rem;
		font-weight: 600;
		letter-spacing: -0.03em;
	}

	.mdf-campaign-composer__desc {
		margin: 0;
		max-width: 40rem;
		font-size: 0.9375rem;
		color: var(--muted-foreground, #64748b);
	}

	.mdf-campaign-composer__error {
		margin: 0;
		padding: 0.7rem 0.85rem;
		border-radius: 0.65rem;
		background: color-mix(in oklch, var(--destructive, #dc2626) 12%, white);
		color: var(--destructive, #dc2626);
		font-size: 0.875rem;
	}

	.mdf-campaign-composer__layout {
		display: grid;
		grid-template-columns: minmax(0, 1.05fr) minmax(0, 0.95fr);
		gap: 1.25rem;
		align-items: start;
	}

	.mdf-campaign-composer__form {
		display: flex;
		flex-direction: column;
		gap: 1.25rem;
		min-width: 0;
	}

	.mdf-campaign-composer__preview {
		position: sticky;
		top: 0.5rem;
		min-width: 0;
		min-height: 28rem;
	}

	.mdf-campaign-composer__field {
		display: flex;
		flex-direction: column;
		gap: 0.35rem;
		font-size: 0.8125rem;
		font-weight: 600;
		color: var(--foreground, #0f172a);
	}

	.mdf-campaign-composer__select {
		height: 2.25rem;
		width: 100%;
		padding: 0 0.7rem;
		border: 1px solid var(--border, #e2e8f0);
		border-radius: 0.55rem;
		background: var(--background, #fff);
		color: var(--foreground, #0f172a);
		font: inherit;
		font-size: 0.875rem;
		font-weight: 500;
	}

	.mdf-campaign-composer__hint {
		margin: 0;
		font-size: 0.8125rem;
		font-weight: 500;
		color: var(--muted-foreground, #64748b);
	}

	.mdf-campaign-composer__file-row,
	.mdf-campaign-composer__inline,
	.mdf-campaign-composer__footer {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		gap: 0.65rem;
	}

	.mdf-campaign-composer__file-value {
		flex: 1;
		min-width: 0;
		margin: 0;
		padding: 0.45rem 0.7rem;
		border: 1px solid var(--border, #e2e8f0);
		border-radius: 0.55rem;
		font-size: 0.875rem;
		font-weight: 500;
		color: var(--muted-foreground, #64748b);
		overflow-wrap: anywhere;
	}

	.mdf-campaign-composer__ok {
		display: inline-flex;
		align-items: center;
		gap: 0.3rem;
		font-size: 0.8125rem;
		font-weight: 600;
		color: var(--primary);
	}

	.mdf-campaign-composer__progress {
		display: flex;
		flex-direction: column;
		gap: 1rem;
		max-width: 36rem;
	}

	.mdf-campaign-composer__log {
		margin-top: 0.15rem;
	}

	@media (max-width: 960px) {
		.mdf-campaign-composer__layout {
			grid-template-columns: 1fr;
		}

		.mdf-campaign-composer__preview {
			position: static;
		}
	}
</style>
