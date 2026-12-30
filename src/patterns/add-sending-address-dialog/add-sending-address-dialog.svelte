<script lang="ts">
	import {
		Dialog,
		DialogContent,
		DialogDescription,
		DialogHeader,
		DialogTitle
	} from '../../primitives/dialog/index.js';
	import { Button } from '../../primitives/button/index.js';
	import { Input } from '../../primitives/input/index.js';
	import {
		AddDomainFlow,
		type AddDomainChoice,
		type AddDomainFlowCopy,
		type AddDomainResult,
		type AddDomainStage,
		type AddDomainStepOutcome
	} from '../add-domain-flow/index.js';
	import {
		formatCampaignFromAddress,
		type CampaignSenderOption
	} from '../campaigns-shared/index.js';
	import type { BuildProgressCopy } from '../build-progress/index.js';
	import type {
		DomainAutoPhase,
		DomainCredentialDraft,
		DomainDnsProvider,
		DomainDnsRecord
	} from '../domains-shared/index.js';
	import { cn } from '../../lib/utils.js';

	export type AddSendingAddressDialogCopy = {
		title: string;
		description: string;
		domainReadyBefore: string;
		domainReadyMiddle: string;
		domainReadyAfter: string;
		defaultMailbox: string;
		mailboxName: string;
		displayName: string;
		replyTo: string;
		replyToPlaceholder: string;
		fromAddress: string;
		back: string;
		useAddress: string;
	};

	const DEFAULT_COPY: AddSendingAddressDialogCopy = {
		title: 'Add sending address',
		description: 'Verify an email domain, then choose the mailbox name used in From.',
		domainReadyBefore: 'Domain',
		domainReadyMiddle: ' is ready. Set the local part (defaults to',
		domainReadyAfter: ').',
		defaultMailbox: 'newsletter',
		mailboxName: 'Mailbox name',
		displayName: 'Display name',
		replyTo: 'Default reply-to (optional)',
		replyToPlaceholder: 'you@company.com',
		fromAddress: 'From address:',
		back: 'Back',
		useAddress: 'Use this address'
	};

	interface Props {
		open?: boolean;
		class?: string;
		copy?: Partial<AddSendingAddressDialogCopy>;
		addDomainCopy?: Partial<AddDomainFlowCopy>;
		progressCopy?: Partial<BuildProgressCopy>;
		savedCredentials?: Partial<Record<DomainDnsProvider, DomainCredentialDraft>>;
		/** Fake/real domain setup state — host page drives these */
		domainStage?: AddDomainStage;
		hostname?: string;
		ownershipRecords?: DomainDnsRecord[];
		autoPhases?: DomainAutoPhase[];
		autoPercentage?: number;
		autoMessage?: string;
		verifyingCredential?: boolean;
		busy?: boolean;
		error?: string;
		onVerifyCredential?: (choice: AddDomainChoice) => void | Promise<void>;
		onContinue?: (choice: AddDomainChoice) => void;
		onRegisterDomain?: (
			hostname: string,
			choice: AddDomainChoice
		) => AddDomainStepOutcome | Promise<AddDomainStepOutcome>;
		onVerifyOwnership?: () => AddDomainStepOutcome | Promise<AddDomainStepOutcome>;
		onDomainDone?: (result: AddDomainResult) => void;
		onComplete?: (sender: CampaignSenderOption) => void;
		/** Close after domain setup; mailbox is chosen on the campaign form. */
		finishOnDomainReady?: boolean;
	}

	let {
		open = $bindable(false),
		class: className,
		copy,
		addDomainCopy,
		progressCopy,
		savedCredentials = {},
		domainStage = $bindable<'choose' | 'configure' | 'done'>('choose'),
		hostname = $bindable(''),
		ownershipRecords = [],
		autoPhases = [],
		autoPercentage = 0,
		autoMessage = '',
		verifyingCredential = false,
		busy = false,
		error = '',
		onVerifyCredential,
		onContinue,
		onRegisterDomain,
		onVerifyOwnership,
		onDomainDone,
		onComplete,
		finishOnDomainReady = false
	}: Props = $props();

	const labels = $derived({ ...DEFAULT_COPY, ...copy });

	type Step = 'domain' | 'mailbox';

	let step = $state<Step>('domain');
	let domainHost = $state('');
	let localPart = $state('newsletter');
	let fromName = $state('Newsletter');
	let replyTo = $state('');

	const previewAddress = $derived(formatCampaignFromAddress(localPart, domainHost));

	$effect(() => {
		if (!open) {
			step = 'domain';
			domainStage = 'choose';
			hostname = '';
			domainHost = '';
			localPart = 'newsletter';
			fromName = 'Newsletter';
			replyTo = '';
		}
	});

	function handleDomainDone(result: AddDomainResult) {
		domainHost = result.hostname;
		onDomainDone?.(result);
		if (finishOnDomainReady) {
			open = false;
			return;
		}
		step = 'mailbox';
	}

	function finish() {
		if (!domainHost || !localPart.trim() || !fromName.trim()) return;
		onComplete?.({
			id: `sender-${Date.now()}`,
			fromEmail: previewAddress,
			fromName: fromName.trim(),
			replyTo: replyTo.trim() || undefined,
			domainHost
		});
		open = false;
	}
</script>

<Dialog bind:open>
	<DialogContent
		class={cn('mdf-add-sender sm:max-w-2xl max-h-[90vh] overflow-y-auto', className)}
		showCloseButton={true}
	>
		<DialogHeader>
			<DialogTitle>{labels.title}</DialogTitle>
			<DialogDescription>
				{labels.description}
			</DialogDescription>
		</DialogHeader>

		{#if step === 'domain'}
			<AddDomainFlow
				lockedPurpose="email"
				copy={addDomainCopy}
				{progressCopy}
				{savedCredentials}
				bind:stage={domainStage}
				bind:hostname
				{ownershipRecords}
				{autoPhases}
				{autoPercentage}
				{autoMessage}
				{verifyingCredential}
				{busy}
				{error}
				{onVerifyCredential}
				{onContinue}
				{onRegisterDomain}
				{onVerifyOwnership}
				onDone={handleDomainDone}
			/>
		{:else}
			<div class="mdf-add-sender__mailbox">
				<p class="mdf-add-sender__lead">
					{labels.domainReadyBefore} <strong>{domainHost}</strong>{labels.domainReadyMiddle}
					<code>{labels.defaultMailbox}</code>{labels.domainReadyAfter}
				</p>
				<label class="mdf-add-sender__field">
					<span>{labels.mailboxName}</span>
					<Input class="h-9" value={localPart} oninput={(e) => (localPart = e.currentTarget.value)} />
				</label>
				<label class="mdf-add-sender__field">
					<span>{labels.displayName}</span>
					<Input class="h-9" value={fromName} oninput={(e) => (fromName = e.currentTarget.value)} />
				</label>
				<label class="mdf-add-sender__field">
					<span>{labels.replyTo}</span>
					<Input
						class="h-9"
						type="email"
						placeholder={labels.replyToPlaceholder}
						value={replyTo}
						oninput={(e) => (replyTo = e.currentTarget.value)}
					/>
				</label>
				<p class="mdf-add-sender__preview">
					{labels.fromAddress} <strong>{previewAddress}</strong>
				</p>
				<div class="mdf-add-sender__actions">
					<Button type="button" variant="outline" class="rounded-full" onclick={() => (step = 'domain')}>
						{labels.back}
					</Button>
					<Button
						type="button"
						class="rounded-full font-semibold"
						disabled={!localPart.trim() || !fromName.trim()}
						onclick={finish}
					>
						{labels.useAddress}
					</Button>
				</div>
			</div>
		{/if}
	</DialogContent>
</Dialog>

<style>
	.mdf-add-sender__mailbox {
		display: flex;
		flex-direction: column;
		gap: 0.85rem;
	}

	.mdf-add-sender__lead {
		margin: 0;
		font-size: 0.875rem;
		color: var(--mdf-muted-foreground);
	}

	.mdf-add-sender__field {
		display: flex;
		flex-direction: column;
		gap: 0.35rem;
		font-size: 0.8125rem;
		font-weight: 600;
	}

	.mdf-add-sender__preview {
		margin: 0;
		font-size: 0.875rem;
		color: var(--mdf-muted-foreground);
	}

	.mdf-add-sender__actions {
		display: flex;
		flex-wrap: wrap;
		gap: 0.65rem;
	}
</style>
