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
		type AddDomainResult,
		type AddDomainStage
	} from '../add-domain-flow/index.js';
	import {
		formatCampaignFromAddress,
		type CampaignSenderOption
	} from '../campaigns-shared/index.js';
	import type { DomainAutoPhase, DomainDnsRecord } from '../domains-shared/index.js';
	import { cn } from '../../lib/utils.js';

	interface Props {
		open?: boolean;
		class?: string;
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
		onRegisterDomain?: (hostname: string, choice: AddDomainChoice) => void | Promise<void>;
		onVerifyOwnership?: () => void | Promise<void>;
		onDomainDone?: (result: AddDomainResult) => void;
		onComplete?: (sender: CampaignSenderOption) => void;
	}

	let {
		open = $bindable(false),
		class: className,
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
		onComplete
	}: Props = $props();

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
			<DialogTitle>Add sending address</DialogTitle>
			<DialogDescription>
				Verify an email domain, then choose the mailbox name used in From.
			</DialogDescription>
		</DialogHeader>

		{#if step === 'domain'}
			<AddDomainFlow
				lockedPurpose="email"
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
					Domain <strong>{domainHost}</strong> is ready. Set the local part (defaults to
					<code>newsletter</code>).
				</p>
				<label class="mdf-add-sender__field">
					<span>Mailbox name</span>
					<Input class="h-9" value={localPart} oninput={(e) => (localPart = e.currentTarget.value)} />
				</label>
				<label class="mdf-add-sender__field">
					<span>Display name</span>
					<Input class="h-9" value={fromName} oninput={(e) => (fromName = e.currentTarget.value)} />
				</label>
				<label class="mdf-add-sender__field">
					<span>Default reply-to (optional)</span>
					<Input
						class="h-9"
						type="email"
						placeholder="you@company.com"
						value={replyTo}
						oninput={(e) => (replyTo = e.currentTarget.value)}
					/>
				</label>
				<p class="mdf-add-sender__preview">
					From address: <strong>{previewAddress}</strong>
				</p>
				<div class="mdf-add-sender__actions">
					<Button type="button" variant="outline" class="rounded-full" onclick={() => (step = 'domain')}>
						Back
					</Button>
					<Button
						type="button"
						class="rounded-full font-semibold"
						disabled={!localPart.trim() || !fromName.trim()}
						onclick={finish}
					>
						Use this address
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
		color: var(--muted-foreground, #64748b);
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
		color: var(--muted-foreground, #64748b);
	}

	.mdf-add-sender__actions {
		display: flex;
		flex-wrap: wrap;
		gap: 0.65rem;
	}
</style>
