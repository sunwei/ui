<script lang="ts">
	import CheckIcon from '@lucide/svelte/icons/check';
	import { Button } from '../../primitives/button/index.js';
	import { Input } from '../../primitives/input/index.js';
	import { SettingsSection } from '../settings-section/index.js';
	import { ListSearchDialog, type ListSearchItem } from '../list-search-dialog/index.js';
	import {
		EmailPreviewPanel,
		type EmailPreviewPanelCopy
	} from '../email-preview-panel/index.js';
	import {
		CampaignSendProgress,
		type CampaignSendProgressCopy
	} from '../campaign-send-progress/index.js';
	import {
		type CampaignDeliveryStats,
		type CampaignDraft,
		type CampaignFileOption,
		type CampaignFormOption,
		type CampaignSendPhase,
		type CampaignEmailDomainOption,
		type CampaignThemeOption,
		formatCampaignFromAddress
	} from '../campaigns-shared/index.js';
	import {
		SettingsImagePicker,
		type SettingsImagePickerCopy
	} from '../settings-image-picker/index.js';
	import type { ImageSearchItem } from '../image-search-dialog/index.js';
	import { cn } from '../../lib/utils.js';

	export type CampaignComposerMode = 'edit' | 'sending' | 'done';

	export type CampaignComposerCopy = {
		ariaLabel: string;
		back: string;
		titleNew: string;
		titleSending: string;
		titleDone: string;
		descriptionEdit: string;
		descriptionSending: string;
		descriptionDone: string;
		campaignFallback: string;
		continueInBackground: string;
		backToCampaigns: string;
		detailsTitle: string;
		detailsDescription: string;
		campaignName: string;
		campaignNamePlaceholder: string;
		emailSubject: string;
		emailSubjectPlaceholder: string;
		metaTitle: string;
		metaDescription: string;
		siteName: string;
		siteNamePlaceholder: string;
		siteUrl: string;
		siteUrlPlaceholder: string;
		siteUrlInvalid: string;
		emailDescription: string;
		emailDescriptionPlaceholder: string;
		authorName: string;
		authorNamePlaceholder: string;
		emailDate: string;
		address: string;
		addressPlaceholder: string;
		audienceForm: string;
		selectForm: string;
		recipientsFrom: string;
		markdownNote: string;
		noNoteSelected: string;
		chooseNote: string;
		theme: string;
		selectTheme: string;
		identityTitle: string;
		identityDescription: string;
		fromAddress: string;
		emailDomain: string;
		selectDomain: string;
		mailbox: string;
		mailboxPlaceholder: string;
		addEmailDomain: string;
		replyTo: string;
		replyToPlaceholder: string;
		testSendTitle: string;
		testSendDescription: string;
		testEmail: string;
		testEmailPlaceholder: string;
		sending: string;
		sendTest: string;
		starting: string;
		sendTo: string;
		previewFromFallback: string;
		previewToFallback: string;
		previewSubjectFallback: string;
		previewWaiting: string;
		previewEmpty: string;
		chooseNoteTitle: string;
		chooseNoteDescription: string;
		searchNotes: string;
		noNotes: string;
		noNotesMatch: string;
	};

	const DEFAULT_COPY: CampaignComposerCopy = {
		ariaLabel: 'New campaign',
		back: '← Campaigns',
		titleNew: 'New campaign',
		titleSending: 'Sending campaign',
		titleDone: 'Campaign sent',
		descriptionEdit:
			'Choose your recipients and a note. We fill in the email details for you to review.',
		descriptionSending:
			'Delivery is a long-running queue. You can return to the list and reopen progress anytime.',
		descriptionDone:
			'Your campaign finished. Stats below show sent, delivered, and failed counts.',
		campaignFallback: 'Campaign',
		continueInBackground: 'Continue in background',
		backToCampaigns: 'Back to Campaigns',
		detailsTitle: '1. Campaign details',
		detailsDescription: 'Name the campaign, then choose recipients and content. Counts are active subscribers.',
		campaignName: 'Campaign name',
		campaignNamePlaceholder: 'April issue',
		emailSubject: 'Email subject',
		emailSubjectPlaceholder: 'What’s new this week',
		metaTitle: '2. Email details',
		metaDescription: 'Filled in from your site, note, and profile. Changes apply to this campaign only.',
		siteName: 'Site name',
		siteNamePlaceholder: 'Your site',
		siteUrl: 'Site URL',
		siteUrlPlaceholder: 'https://example.com',
		siteUrlInvalid: 'Enter a full URL starting with https://',
		emailDescription: 'Description',
		emailDescriptionPlaceholder: 'Optional subtitle under the subject',
		authorName: 'Author name',
		authorNamePlaceholder: 'Optional',
		emailDate: 'Date',
		address: 'Postal address',
		addressPlaceholder: 'Optional, shown in the footer',
		audienceForm: 'Audience form',
		selectForm: 'Select a form…',
		recipientsFrom: '{{count}} recipients from',
		markdownNote: 'Markdown note',
		noNoteSelected: 'No note selected',
		chooseNote: 'Choose note',
		theme: 'Theme',
		selectTheme: 'Select a theme…',
		identityTitle: '3. Sending identity',
		identityDescription: 'From address uses a verified email domain. Reply-to reaches your inbox.',
		fromAddress: 'From address',
		emailDomain: 'Email domain',
		selectDomain: 'Select a domain…',
		mailbox: 'Mailbox',
		mailboxPlaceholder: 'newsletter',
		addEmailDomain: '+ Add email domain',
		replyTo: 'Reply-to',
		replyToPlaceholder: 'you@company.com',
		testSendTitle: '4. Test & send',
		testSendDescription: 'Send yourself a real test, then dispatch to the form audience.',
		testEmail: 'Test email',
		testEmailPlaceholder: 'you@example.com',
		sending: 'Sending…',
		sendTest: 'Send test',
		starting: 'Starting…',
		sendTo: 'Send to {{count}} recipients',
		previewFromFallback: 'newsletter@example.com',
		previewToFallback: 'subscriber@example.com',
		previewSubjectFallback: 'Subject line',
		previewWaiting: 'Waiting for local preview build…',
		previewEmpty: 'Choose a note and theme to build a local preview.',
		chooseNoteTitle: 'Choose Markdown note',
		chooseNoteDescription:
			'Search vault notes by name or path. The note is rendered with the selected theme.',
		searchNotes: 'Search notes',
		noNotes: 'No Markdown notes found.',
		noNotesMatch: 'No notes match that search.'
	};

	interface Props {
		draft?: CampaignDraft;
		forms?: CampaignFormOption[];
		themes?: CampaignThemeOption[];
		files?: CampaignFileOption[];
		emailDomains?: CampaignEmailDomainOption[];
		/** Resolved image URL for `draft.authorAvatar`. */
		avatarSrc?: string | null;
		avatarImages?: ImageSearchItem[];
		avatarCopy?: Partial<SettingsImagePickerCopy>;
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
		copy?: Partial<CampaignComposerCopy>;
		previewCopy?: Partial<EmailPreviewPanelCopy>;
		progressCopy?: Partial<CampaignSendProgressCopy>;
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
			senderDomainId: '',
			senderLocalPart: 'newsletter',
			replyTo: '',
			testEmail: ''
		}),
		forms = [],
		themes = [],
		files = [],
		emailDomains = [],
		avatarSrc = null,
		avatarImages = [],
		avatarCopy,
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
		copy,
		previewCopy,
		progressCopy,
		onBack,
		onRunInBackground,
		onDraftChange,
		onAddSender,
		onTestSend,
		onSend,
		onDone
	}: Props = $props();

	const labels = $derived({ ...DEFAULT_COPY, ...copy });

	let filePickerOpen = $state(false);

	const selectedForm = $derived(forms.find((f) => f.id === draft.formId) ?? null);
	const selectedFile = $derived(files.find((f) => f.id === draft.fileId) ?? null);
	const selectedDomain = $derived(
		emailDomains.find((d) => d.id === draft.senderDomainId) ?? null
	);
	const composedFrom = $derived(
		selectedDomain
			? formatCampaignFromAddress(draft.senderLocalPart, selectedDomain.domain)
			: ''
	);
	const selectedTheme = $derived(themes.find((t) => t.id === draft.themeId) ?? null);

	const fileItems = $derived.by(
		(): ListSearchItem[] =>
			files.map((file) => ({
				id: file.id,
				label: file.title || file.path.split('/').pop() || file.path,
				meta: file.path
			}))
	);

	const siteUrlInvalid = $derived.by(() => {
		const raw = (draft.siteUrl ?? '').trim();
		if (!raw) return false;
		if (!/^https?:\/\//i.test(raw)) return true;
		try {
			return !new URL(raw).hostname;
		} catch {
			return true;
		}
	});

	const canSend = $derived(
		!siteUrlInvalid &&
			Boolean(
			draft.name.trim() &&
				draft.subject.trim() &&
				draft.formId &&
				draft.fileId &&
				draft.themeId &&
				draft.senderDomainId &&
				draft.senderLocalPart.trim() &&
				draft.replyTo.trim()
		)
	);

	const pageTitle = $derived(
		mode === 'done' ? labels.titleDone : mode === 'sending' ? labels.titleSending : labels.titleNew
	);

	function patch(partial: Partial<CampaignDraft>) {
		draft = { ...draft, ...partial };
		onDraftChange?.(draft);
	}

	let previewPane = $state<HTMLElement | null>(null);
	let previewHeight = $state<number | null>(null);

	/** Sizes the preview to 85% of the visible scroll area, keeping it fully on screen while stuck. */
	$effect(() => {
		const pane = previewPane;
		const view = pane?.ownerDocument.defaultView;
		if (!pane || !view) return;

		let scroller: HTMLElement | null = pane.parentElement;
		while (scroller && scroller !== pane.ownerDocument.body) {
			if (/auto|scroll|overlay/.test(view.getComputedStyle(scroller).overflowY)) break;
			scroller = scroller.parentElement;
		}
		if (scroller === pane.ownerDocument.body) scroller = null;

		const measure = () => {
			const visible = scroller ? scroller.clientHeight : view.innerHeight;
			if (!visible) return;
			const rem = parseFloat(view.getComputedStyle(pane.ownerDocument.documentElement).fontSize) || 16;
			const style = scroller ? view.getComputedStyle(scroller) : null;
			const inset = style
				? (parseFloat(style.paddingTop) || 0) + (parseFloat(style.paddingBottom) || 0)
				: 0;
			const limit = visible - inset - rem;
			previewHeight = Math.round(Math.min(limit, Math.max(28 * rem, visible * 0.85)));
		};

		measure();
		const observer = new ResizeObserver(measure);
		if (scroller) observer.observe(scroller);
		view.addEventListener('resize', measure);
		return () => {
			observer.disconnect();
			view.removeEventListener('resize', measure);
		};
	});

	function onPickFile(item: ListSearchItem) {
		patch({ fileId: item.id });
	}
</script>

<section
	class={cn('mdf-campaign-composer', className)}
	aria-label={labels.ariaLabel}
	data-slot="campaign-composer"
>
	<header class="mdf-campaign-composer__header">
		{#if onBack}
			<button type="button" class="mdf-campaign-composer__back" onclick={onBack}>
				{labels.back}
			</button>
		{/if}
		<h1 class="mdf-campaign-composer__title">
			{pageTitle}
		</h1>
		<p class="mdf-campaign-composer__desc">
			{#if mode === 'edit'}
				{labels.descriptionEdit}
			{:else if mode === 'sending'}
				{labels.descriptionSending}
			{:else}
				{labels.descriptionDone}
			{/if}
		</p>
	</header>

	{#if error}
		<p class="mdf-campaign-composer__error" role="alert">{error}</p>
	{/if}

	{#if mode === 'sending' || mode === 'done'}
		<section class="mdf-campaign-composer__progress">
			<CampaignSendProgress
				title={draft.name || labels.campaignFallback}
				message={sendMessage}
				percentage={sendPercentage}
				phases={sendPhases}
				delivery={sendDelivery ?? undefined}
				copy={progressCopy}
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
						{labels.continueInBackground}
					</Button>
				{/if}
				{#if mode === 'done'}
					<Button type="button" size="lg" class="rounded-full font-semibold" onclick={onDone}>
						{labels.backToCampaigns}
					</Button>
				{/if}
			</div>
		</section>
	{:else}
		<div class="mdf-campaign-composer__layout">
			<div class="mdf-campaign-composer__form">
				<SettingsSection
					title={labels.detailsTitle}
					description={labels.detailsDescription}
					gap="0.85rem"
				>
					<label class="mdf-campaign-composer__field">
						<span>{labels.campaignName}</span>
						<Input
							class="h-9"
							placeholder={labels.campaignNamePlaceholder}
							value={draft.name}
							oninput={(e) => patch({ name: e.currentTarget.value })}
						/>
					</label>
					<label class="mdf-campaign-composer__field">
						<span>{labels.audienceForm}</span>
						<select
							class="mdf-campaign-composer__select"
							value={draft.formId}
							onchange={(e) => patch({ formId: e.currentTarget.value })}
						>
							<option value="">{labels.selectForm}</option>
							{#each forms as form (form.id)}
								<option value={form.id}>
									{form.title}
									{form.siteLabel ? ` · ${form.siteLabel}` : ''}
									({form.subscriberCount})
								</option>
							{/each}
						</select>
					{#if selectedForm}
						<p class="mdf-campaign-composer__hint">
							{labels.recipientsFrom.replace(
								'{{count}}',
								selectedForm.subscriberCount.toLocaleString()
							)}
							<strong>{selectedForm.title}</strong>
						</p>
					{/if}
					</label>
					<div class="mdf-campaign-composer__field">
						<span>{labels.markdownNote}</span>
						<div class="mdf-campaign-composer__file-row">
							<p class="mdf-campaign-composer__file-value">
								{selectedFile
									? selectedFile.title || selectedFile.path
									: labels.noNoteSelected}
							</p>
							<Button
								type="button"
								variant="outline"
								class="rounded-full shrink-0"
								onclick={() => (filePickerOpen = true)}
							>
								{labels.chooseNote}
							</Button>
						</div>
						{#if selectedFile}
							<p class="mdf-campaign-composer__hint">{selectedFile.path}</p>
						{/if}
					</div>
					<label class="mdf-campaign-composer__field">
						<span>{labels.theme}</span>
						<select
							class="mdf-campaign-composer__select"
							value={draft.themeId}
							onchange={(e) => patch({ themeId: e.currentTarget.value })}
						>
							<option value="">{labels.selectTheme}</option>
							{#each themes as theme (theme.id)}
								<option value={theme.id}>{theme.label}</option>
							{/each}
						</select>
					</label>
				</SettingsSection>

				<SettingsSection
					title={labels.metaTitle}
					description={labels.metaDescription}
					gap="0.85rem"
				>
					<label class="mdf-campaign-composer__field">
						<span>{labels.siteName}</span>
						<Input
							class="h-9"
							placeholder={labels.siteNamePlaceholder}
							value={draft.siteName ?? ''}
							oninput={(e) => patch({ siteName: e.currentTarget.value })}
						/>
					</label>
					<label class="mdf-campaign-composer__field">
						<span>{labels.siteUrl}</span>
						<Input
							class="h-9"
							type="url"
							placeholder={labels.siteUrlPlaceholder}
							aria-invalid={siteUrlInvalid}
							value={draft.siteUrl ?? ''}
							oninput={(e) => patch({ siteUrl: e.currentTarget.value })}
						/>
						{#if siteUrlInvalid}
							<span class="mdf-campaign-composer__invalid" role="alert">{labels.siteUrlInvalid}</span>
						{/if}
					</label>
					<label class="mdf-campaign-composer__field">
						<span>{labels.emailSubject}</span>
						<Input
							class="h-9"
							placeholder={labels.emailSubjectPlaceholder}
							value={draft.subject}
							oninput={(e) => patch({ subject: e.currentTarget.value })}
						/>
					</label>
					<label class="mdf-campaign-composer__field">
						<span>{labels.emailDescription}</span>
						<Input
							class="h-9"
							placeholder={labels.emailDescriptionPlaceholder}
							value={draft.description ?? ''}
							oninput={(e) => patch({ description: e.currentTarget.value })}
						/>
					</label>
					<label class="mdf-campaign-composer__field">
						<span>{labels.authorName}</span>
						<Input
							class="h-9"
							placeholder={labels.authorNamePlaceholder}
							value={draft.authorName ?? ''}
							oninput={(e) => patch({ authorName: e.currentTarget.value })}
						/>
					</label>
					<SettingsImagePicker
						path={draft.authorAvatar ?? ''}
						src={avatarSrc}
						images={avatarImages}
						copy={avatarCopy}
						onChange={(path) => patch({ authorAvatar: path })}
					/>
					<label class="mdf-campaign-composer__field">
						<span>{labels.emailDate}</span>
						<Input
							class="h-9"
							type="date"
							value={draft.date ?? ''}
							oninput={(e) => patch({ date: e.currentTarget.value })}
						/>
					</label>
					<label class="mdf-campaign-composer__field">
						<span>{labels.address}</span>
						<Input
							class="h-9"
							placeholder={labels.addressPlaceholder}
							value={draft.address ?? ''}
							oninput={(e) => patch({ address: e.currentTarget.value })}
						/>
					</label>
				</SettingsSection>

				<SettingsSection
					title={labels.identityTitle}
					description={labels.identityDescription}
					gap="0.85rem"
				>
					<label class="mdf-campaign-composer__field">
						<span>{labels.fromAddress}</span>
						<div class="mdf-campaign-composer__from-row">
							<div class="mdf-campaign-composer__local">
								<Input
									class="h-9"
									aria-label={labels.mailbox}
									placeholder={labels.mailboxPlaceholder}
									value={draft.senderLocalPart}
									oninput={(e) => patch({ senderLocalPart: e.currentTarget.value })}
								/>
							</div>
							<span class="mdf-campaign-composer__at" aria-hidden="true">@</span>
							<select
								class="mdf-campaign-composer__select"
								aria-label={labels.emailDomain}
								value={draft.senderDomainId}
								onchange={(e) => patch({ senderDomainId: e.currentTarget.value })}
							>
								<option value="">{labels.selectDomain}</option>
								{#each emailDomains as domain (domain.id)}
									<option value={domain.id}>{domain.domain}</option>
								{/each}
							</select>
						</div>
					</label>
					<div class="mdf-campaign-composer__inline">
						<Button
							type="button"
							variant="outline"
							class="rounded-full"
							onclick={() => onAddSender?.()}
						>
							{labels.addEmailDomain}
						</Button>
						{#if composedFrom}
							<span class="mdf-campaign-composer__ok">
								<CheckIcon class="size-3.5" aria-hidden="true" />
								{composedFrom}
							</span>
						{/if}
					</div>
					<label class="mdf-campaign-composer__field">
						<span>{labels.replyTo}</span>
						<Input
							class="h-9"
							type="email"
							placeholder={labels.replyToPlaceholder}
							value={draft.replyTo}
							oninput={(e) => patch({ replyTo: e.currentTarget.value })}
						/>
					</label>
				</SettingsSection>

				<SettingsSection
					title={labels.testSendTitle}
					description={labels.testSendDescription}
					gap="0.85rem"
				>
					<label class="mdf-campaign-composer__field">
						<span>{labels.testEmail}</span>
						<div class="mdf-campaign-composer__file-row">
							<Input
								class="h-9 flex-1"
								type="email"
								placeholder={labels.testEmailPlaceholder}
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
								{testing ? labels.sending : labels.sendTest}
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
								? labels.starting
								: labels.sendTo.replace(
										'{{count}}',
										selectedForm?.subscriberCount.toLocaleString() ?? '0'
									)}
						</Button>
					</div>
				</SettingsSection>
			</div>

			<div
				class="mdf-campaign-composer__preview"
				bind:this={previewPane}
				style:height={previewHeight ? `${previewHeight}px` : undefined}
			>
				<EmailPreviewPanel
					fromLabel={composedFrom || labels.previewFromFallback}
					toLabel={draft.testEmail.trim() || labels.previewToFallback}
					subject={draft.subject || labels.previewSubjectFallback}
					{previewSrc}
					building={previewBuilding}
					buildPercentage={previewPercentage}
					buildMessage={previewMessage}
					buildError={previewError}
					emptyText={
						selectedFile && selectedTheme ? labels.previewWaiting : labels.previewEmpty
					}
					copy={previewCopy}
				/>
			</div>
		</div>
	{/if}
</section>

<ListSearchDialog
	bind:open={filePickerOpen}
	title={labels.chooseNoteTitle}
	description={labels.chooseNoteDescription}
	placeholder={labels.searchNotes}
	emptyText={labels.noNotes}
	noMatchText={labels.noNotesMatch}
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
		color: var(--mdf-muted-foreground);
		cursor: pointer;
	}

	.mdf-campaign-composer__back:hover {
		color: var(--mdf-foreground);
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
		color: var(--mdf-muted-foreground);
	}

	.mdf-campaign-composer__error {
		margin: 0;
		padding: 0.7rem 0.85rem;
		border-radius: 0.65rem;
		background: color-mix(in oklch, var(--mdf-danger) 12%, var(--mdf-background));
		color: var(--mdf-danger);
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
		height: max(28rem, 75vh);
	}

	.mdf-campaign-composer__field {
		display: flex;
		flex-direction: column;
		gap: 0.35rem;
		font-size: 0.8125rem;
		font-weight: 600;
		color: var(--mdf-foreground);
	}

	.mdf-campaign-composer__from-row {
		display: flex;
		align-items: center;
		gap: 0.45rem;
		min-width: 0;
	}

	.mdf-campaign-composer__local {
		width: 9.5rem;
		flex: 0 0 9.5rem;
	}

	.mdf-campaign-composer__at {
		flex: 0 0 auto;
		font-size: 0.9375rem;
		font-weight: 600;
		color: var(--mdf-muted-foreground);
	}

	.mdf-campaign-composer__from-row .mdf-campaign-composer__select {
		flex: 1;
		min-width: 0;
	}

	.mdf-campaign-composer__select {
		height: 2.25rem;
		width: 100%;
		padding: 0 0.7rem;
		border: 1px solid var(--mdf-border);
		border-radius: 0.55rem;
		background: var(--mdf-background);
		color: var(--mdf-foreground);
		font: inherit;
		font-size: 0.875rem;
		font-weight: 500;
	}

	.mdf-campaign-composer__hint {
		margin: 0;
		font-size: 0.8125rem;
		font-weight: 500;
		color: var(--mdf-muted-foreground);
	}

	.mdf-campaign-composer__invalid {
		font-size: 0.8125rem;
		font-weight: 500;
		color: var(--mdf-danger);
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
		border: 1px solid var(--mdf-border);
		border-radius: 0.55rem;
		font-size: 0.875rem;
		font-weight: 500;
		color: var(--mdf-muted-foreground);
		overflow-wrap: anywhere;
	}

	.mdf-campaign-composer__ok {
		display: inline-flex;
		align-items: center;
		gap: 0.3rem;
		font-size: 0.8125rem;
		font-weight: 600;
		color: var(--mdf-primary);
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
