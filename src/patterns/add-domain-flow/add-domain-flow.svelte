<script lang="ts">
	import CopyIcon from '@lucide/svelte/icons/copy';
	import CheckIcon from '@lucide/svelte/icons/check';
	import { Button } from '../../primitives/button/index.js';
	import { Input } from '../../primitives/input/index.js';
	import { SetupSteps } from '../setup-steps/index.js';
	import { BuildLogSteps, type BuildLogStep } from '../build-log-steps/index.js';
	import { BuildProgress } from '../build-progress/index.js';
	import {
		ChecklistGroup,
		ChecklistOption,
		ChecklistSection
	} from '../checklist-group/index.js';
	import {
		DOMAIN_DNS_PROVIDERS,
		automaticPhasesFor,
		credentialFieldsFor,
		credentialsComplete,
		emptyCredentialDraft,
		manualStepsFor,
		providerHint,
		providerLabel,
		type DomainAutoPhase,
		type DomainCredentialDraft,
		type DomainDnsProvider,
		type DomainDnsRecord,
		type DomainPurpose,
		type DomainSetupMethod
	} from '../domains-shared/index.js';

	export type AddDomainStage = 'choose' | 'configure' | 'done';

	export type AddDomainChoice = {
		purpose: DomainPurpose;
		method: DomainSetupMethod;
		provider: DomainDnsProvider;
		credential: DomainCredentialDraft;
		credentialVerified: boolean;
	};

	export type AddDomainResult = {
		purpose: DomainPurpose;
		method: DomainSetupMethod;
		hostname: string;
	};

	interface Props {
		/** Lock purpose when reused from another flow (e.g. newsletter email domain). */
		lockedPurpose?: DomainPurpose | null;
		purposes?: DomainPurpose[];
		stage?: AddDomainStage;
		hostname?: string;
		ownershipRecords?: DomainDnsRecord[];
		sslRecords?: DomainDnsRecord[];
		autoPhases?: DomainAutoPhase[];
		autoPercentage?: number;
		autoMessage?: string;
		verifyingCredential?: boolean;
		busy?: boolean;
		error?: string;
		onBack?: () => void;
		onVerifyCredential?: (choice: AddDomainChoice) => void | Promise<void>;
		onContinue?: (choice: AddDomainChoice) => void;
		onRegisterDomain?: (hostname: string, choice: AddDomainChoice) => void | Promise<void>;
		onVerifyOwnership?: () => void | Promise<void>;
		onIssueCertificate?: () => void | Promise<void>;
		onDone?: (result: AddDomainResult) => void;
	}

	let {
		lockedPurpose = null,
		purposes = ['website', 'email'],
		stage = $bindable<'choose' | 'configure' | 'done'>('choose'),
		hostname = $bindable(''),
		ownershipRecords = [],
		sslRecords = [],
		autoPhases = [],
		autoPercentage = 0,
		autoMessage = '',
		verifyingCredential = false,
		busy = false,
		error = '',
		onBack,
		onVerifyCredential,
		onContinue,
		onRegisterDomain,
		onVerifyOwnership,
		onIssueCertificate,
		onDone
	}: Props = $props();

	let purpose = $state<DomainPurpose>('website');
	let method = $state<DomainSetupMethod>('manual');
	let provider = $state<DomainDnsProvider>('cloudflare');
	let credential = $state<DomainCredentialDraft>(emptyCredentialDraft());
	let credentialVerified = $state(false);
	let configureStep = $state(0);
	let copiedKey = $state('');
	let purposeSeeded = $state(false);

	const showPurposePicker = $derived(!lockedPurpose && purposes.length > 1);
	const currentChoice = $derived.by(
		(): AddDomainChoice => ({
			purpose,
			method,
			provider,
			credential: {
				label: credential.label,
				values: { ...credential.values }
			},
			credentialVerified
		})
	);
	const canVerifyCredential = $derived(
		method === 'automatic' && credentialsComplete(provider, credential) && !verifyingCredential
	);
	const canContinue = $derived(
		method === 'manual' || (method === 'automatic' && credentialVerified)
	);
	const manualSteps = $derived(manualStepsFor(purpose));
	const autoLogSteps = $derived.by((): BuildLogStep[] =>
		(autoPhases.length ? autoPhases : automaticPhasesFor(purpose)).map((phase) => ({
			id: phase.id,
			label: phase.label,
			status:
				phase.status === 'complete'
					? 'complete'
					: phase.status === 'running'
						? 'running'
						: phase.status === 'failed'
							? 'failed'
							: phase.status === 'skipped'
								? 'skipped'
								: 'pending'
		}))
	);
	const fields = $derived(credentialFieldsFor(provider));
	const normalizedHost = $derived(
		hostname
			.trim()
			.toLowerCase()
			.replace(/^https?:\/\//, '')
			.replace(/\/.*$/, '')
			.replace(/\.$/, '')
	);

	$effect(() => {
		if (lockedPurpose) {
			purpose = lockedPurpose;
			purposeSeeded = true;
			return;
		}
		if (!purposeSeeded && purposes.length > 0) {
			purpose = purposes[0] ?? 'website';
			purposeSeeded = true;
		}
	});

	function selectProvider(next: DomainDnsProvider) {
		provider = next;
		credential = emptyCredentialDraft();
		credentialVerified = false;
	}

	function selectMethod(next: DomainSetupMethod) {
		method = next;
		credentialVerified = false;
	}

	async function verifyCredential() {
		if (!canVerifyCredential) return;
		try {
			await onVerifyCredential?.(currentChoice);
			credentialVerified = true;
		} catch {
			credentialVerified = false;
		}
	}

	function continueToConfigure() {
		if (!canContinue) return;
		configureStep = 0;
		onContinue?.(currentChoice);
		stage = 'configure';
	}

	async function registerDomain() {
		if (!normalizedHost || busy) return;
		hostname = normalizedHost;
		// Automatic: enter progress immediately. Manual: advance after records arrive.
		if (method === 'automatic') configureStep = Math.max(configureStep, 1);
		await onRegisterDomain?.(normalizedHost, currentChoice);
		if (method === 'manual') configureStep = Math.max(configureStep, 1);
	}

	async function verifyOwnership() {
		if (busy) return;
		await onVerifyOwnership?.();
		configureStep = purpose === 'website' ? Math.max(configureStep, 2) : Math.max(configureStep, 2);
	}

	async function issueCertificate() {
		if (busy) return;
		await onIssueCertificate?.();
		configureStep = Math.max(configureStep, 3);
	}

	function finish() {
		stage = 'done';
		onDone?.({
			purpose,
			method,
			hostname: normalizedHost
		});
	}

	async function copyValue(value: string, key: string) {
		try {
			await navigator.clipboard.writeText(value);
			copiedKey = key;
			window.setTimeout(() => {
				if (copiedKey === key) copiedKey = '';
			}, 1200);
		} catch {
			/* ignore */
		}
	}
</script>

<section class="mdf-add-domain" aria-label="Add domain">
	<header class="mdf-add-domain__header">
		{#if onBack}
			<button type="button" class="mdf-add-domain__back" onclick={onBack}>← Domains</button>
		{/if}
		<h1 class="mdf-add-domain__title">Add a domain</h1>
		<p class="mdf-add-domain__desc">
			Connect a domain for your published site, or verify a sending domain for newsletter email.
			Credentials for automatic DNS stay on this device and are never uploaded to MDFriday.
		</p>
	</header>

	{#if error}
		<p class="mdf-add-domain__error" role="alert">{error}</p>
	{/if}

	{#if stage === 'choose'}
		{#if !showPurposePicker}
			<p class="mdf-add-domain__locked">
				Adding a <strong>{purpose === 'email' ? 'email' : 'website'}</strong> domain.
			</p>
		{/if}

		<ChecklistGroup ariaLabel="Add domain options">
			{#if showPurposePicker}
				<ChecklistSection
					label="Purpose"
					description="Website needs ownership and SSL. Email only verifies ownership for sending."
				>
					<ChecklistOption
						name="domain-purpose"
						value="website"
						bind:group={purpose}
						title="Website"
						hint="Publish on a custom hostname. Ownership DNS plus SSL certificate records."
					/>
					<ChecklistOption
						name="domain-purpose"
						value="email"
						bind:group={purpose}
						title="Email"
						hint="Send newsletters from your domain. Ownership verification only — no site SSL step."
					/>
				</ChecklistSection>
			{/if}

			<ChecklistSection
				label="Config DNS"
				description="Credentials for automatic DNS stay on this device and are never uploaded."
				muted={showPurposePicker}
			>
				<ChecklistOption
					name="domain-method"
					value="manual"
					bind:group={method}
					title="Manual"
					hint="Copy DNS records into your registrar or DNS provider yourself."
					onchange={() => selectMethod('manual')}
				/>
				<ChecklistOption
					name="domain-method"
					value="automatic"
					bind:group={method}
					title="Automatic"
					hint="Write DNS through a provider API. Secrets stay local."
					onchange={() => selectMethod('automatic')}
				>
					<label class="mdf-add-domain__field">
						<span>DNS provider</span>
						<select
							class="mdf-add-domain__select"
							value={provider}
							onchange={(e) => selectProvider(e.currentTarget.value as DomainDnsProvider)}
						>
							{#each DOMAIN_DNS_PROVIDERS as item (item)}
								<option value={item}>{providerLabel(item)}</option>
							{/each}
						</select>
					</label>
					<p class="mdf-add-domain__muted">{providerHint(provider)}</p>
					<div class="mdf-add-domain__fields">
						<label class="mdf-add-domain__field">
							<span>Name (optional)</span>
							<Input
								class="h-9"
								value={credential.label}
								oninput={(e) => {
									credential = { ...credential, label: e.currentTarget.value };
									credentialVerified = false;
								}}
								placeholder={providerLabel(provider)}
							/>
						</label>
						{#each fields as field (field.key)}
							<label class="mdf-add-domain__field">
								<span>{field.label}</span>
								<Input
									class="h-9"
									type={field.secret ? 'password' : 'text'}
									autocomplete="off"
									spellcheck={false}
									value={credential.values[field.key] ?? ''}
									oninput={(e) => {
										credential = {
											...credential,
											values: { ...credential.values, [field.key]: e.currentTarget.value }
										};
										credentialVerified = false;
									}}
								/>
							</label>
						{/each}
					</div>
					<div class="mdf-add-domain__inline-actions">
						<Button
							type="button"
							variant="outline"
							class="rounded-full"
							disabled={!canVerifyCredential}
							onclick={() => void verifyCredential()}
						>
							{verifyingCredential ? 'Verifying…' : credentialVerified ? 'Verified' : 'Verify'}
						</Button>
						{#if credentialVerified}
							<span class="mdf-add-domain__ok">
								<CheckIcon class="size-3.5" aria-hidden="true" />
								Configuration looks valid
							</span>
						{/if}
					</div>
				</ChecklistOption>
			</ChecklistSection>
		</ChecklistGroup>

		<div class="mdf-add-domain__footer">
			<Button
				type="button"
				size="lg"
				class="rounded-full font-semibold"
				disabled={!canContinue}
				onclick={continueToConfigure}
			>
				Next
			</Button>
		</div>
	{:else if stage === 'configure'}
		{#if method === 'manual'}
			<SetupSteps steps={manualSteps} current={Math.min(configureStep, manualSteps.length - 1)} />

			{#if configureStep === 0}
				<section class="mdf-add-domain__block">
					<h2 class="mdf-add-domain__h2">Enter the domain</h2>
					<p class="mdf-add-domain__muted">
						Use an existing hostname you control. We’ll show the DNS records to add next.
					</p>
					<label class="mdf-add-domain__field">
						<span>Domain</span>
						<Input class="h-9" placeholder="blog.example.com" bind:value={hostname} />
					</label>
					<div class="mdf-add-domain__footer">
						<Button
							type="button"
							size="lg"
							class="rounded-full font-semibold"
							disabled={!normalizedHost || busy}
							onclick={() => void registerDomain()}
						>
							{busy ? 'Working…' : 'Continue'}
						</Button>
					</div>
				</section>
			{:else if configureStep === 1}
				<section class="mdf-add-domain__block">
					<h2 class="mdf-add-domain__h2">Verify ownership</h2>
					<p class="mdf-add-domain__muted">
						Add these records at your DNS provider for <strong>{normalizedHost}</strong>, then
						verify.
					</p>
					{@render recordsTable(ownershipRecords, 'ownership')}
					<div class="mdf-add-domain__footer">
						<Button
							type="button"
							size="lg"
							class="rounded-full font-semibold"
							disabled={busy}
							onclick={() => void verifyOwnership()}
						>
							{busy ? 'Verifying…' : 'Verify ownership'}
						</Button>
					</div>
				</section>
			{:else if purpose === 'website' && configureStep === 2}
				<section class="mdf-add-domain__block">
					<h2 class="mdf-add-domain__h2">SSL DNS</h2>
					<p class="mdf-add-domain__muted">
						Add these certificate validation records, then request the certificate.
					</p>
					{@render recordsTable(sslRecords, 'ssl')}
					<div class="mdf-add-domain__footer">
						<Button
							type="button"
							size="lg"
							class="rounded-full font-semibold"
							disabled={busy}
							onclick={() => void issueCertificate()}
						>
							{busy ? 'Issuing…' : 'Issue certificate'}
						</Button>
					</div>
				</section>
			{:else if purpose === 'website' && configureStep === 3}
				<section class="mdf-add-domain__block">
					<h2 class="mdf-add-domain__h2">Certificate</h2>
					<p class="mdf-add-domain__muted">
						Waiting for the certificate to become active for <strong>{normalizedHost}</strong>.
					</p>
					<BuildProgress
						kind="publish"
						title="Issuing SSL certificate"
						description="Certificate authority is validating DNS…"
						percentage={Math.max(autoPercentage, 72)}
					/>
					<div class="mdf-add-domain__footer">
						<Button type="button" size="lg" class="rounded-full font-semibold" onclick={finish}>
							Mark as ready
						</Button>
					</div>
				</section>
			{:else}
				<section class="mdf-add-domain__block">
					<h2 class="mdf-add-domain__h2">Ready</h2>
					<p class="mdf-add-domain__muted">
						<strong>{normalizedHost}</strong> is ready to use as a
						{purpose === 'email' ? 'sending' : 'website'} domain.
					</p>
					<div class="mdf-add-domain__footer">
						<Button type="button" size="lg" class="rounded-full font-semibold" onclick={finish}>
							Done
						</Button>
					</div>
				</section>
			{/if}
		{:else}
			<section class="mdf-add-domain__block">
				<h2 class="mdf-add-domain__h2">Automatic setup</h2>
				<p class="mdf-add-domain__muted">
					{#if !normalizedHost}
						Enter the domain, then start the {providerLabel(provider)} setup for a
						{purpose === 'email' ? 'sending' : 'website'} domain.
					{:else}
						Setting up <strong>{normalizedHost}</strong> through {providerLabel(provider)}.
					{/if}
				</p>
				{#if configureStep === 0}
					<label class="mdf-add-domain__field">
						<span>Domain</span>
						<Input class="h-9" placeholder="blog.example.com" bind:value={hostname} />
					</label>
					<div class="mdf-add-domain__footer">
						<Button
							type="button"
							size="lg"
							class="rounded-full font-semibold"
							disabled={!normalizedHost || busy}
							onclick={() => void registerDomain()}
						>
							Start automatic setup
						</Button>
					</div>
				{:else}
					<BuildProgress
						kind="publish"
						title={`Setting up ${normalizedHost}`}
						description={autoMessage || 'Working through DNS and verification…'}
						percentage={autoPercentage}
					/>
					<div class="mdf-add-domain__log">
						<BuildLogSteps steps={autoLogSteps} ariaLabel="Domain setup progress" />
					</div>
					{#if autoPhases.some((phase) => phase.id === 'ready' && phase.status === 'complete')}
						<div class="mdf-add-domain__footer">
							<Button type="button" size="lg" class="rounded-full font-semibold" onclick={finish}>
								Done
							</Button>
						</div>
					{/if}
				{/if}
			</section>
		{/if}
	{:else}
		<section class="mdf-add-domain__block">
			<h2 class="mdf-add-domain__h2">Domain added</h2>
			<p class="mdf-add-domain__muted">
				<strong>{normalizedHost}</strong> is configured for
				{purpose === 'email' ? 'email sending' : 'your website'}.
			</p>
			<div class="mdf-add-domain__footer">
				{#if onBack}
					<Button type="button" size="lg" class="rounded-full font-semibold" onclick={onBack}>
						Back to Domains
					</Button>
				{/if}
			</div>
		</section>
	{/if}
</section>

{#snippet recordsTable(records: DomainDnsRecord[], key: string)}
	{#if records.length === 0}
		<p class="mdf-add-domain__muted">No DNS records are required right now.</p>
	{:else}
		<div class="mdf-add-domain__table-wrap">
			<table class="mdf-add-domain__table">
				<thead>
					<tr>
						<th>Type</th>
						<th>Name</th>
						<th>Value</th>
						<th></th>
					</tr>
				</thead>
				<tbody>
					{#each records as record, index (key + index + record.value)}
						<tr>
							<td>{record.type}</td>
							<td><code>{record.name}</code></td>
							<td><code>{record.value}</code></td>
							<td>
								<button
									type="button"
									class="mdf-add-domain__copy"
									aria-label={`Copy ${record.value}`}
									onclick={() => void copyValue(record.value, `${key}-${index}`)}
								>
									{#if copiedKey === `${key}-${index}`}
										<CheckIcon class="size-3.5" aria-hidden="true" />
									{:else}
										<CopyIcon class="size-3.5" aria-hidden="true" />
									{/if}
								</button>
							</td>
						</tr>
					{/each}
				</tbody>
			</table>
		</div>
	{/if}
{/snippet}

<style>
	.mdf-add-domain {
		display: flex;
		flex-direction: column;
		gap: 1.5rem;
		max-width: 52rem;
	}

	.mdf-add-domain__back {
		border: 0;
		background: transparent;
		padding: 0;
		margin: 0 0 0.75rem;
		font: inherit;
		font-size: 0.875rem;
		color: var(--muted-foreground, #64748b);
		cursor: pointer;
	}

	.mdf-add-domain__back:hover {
		color: var(--foreground, #0f172a);
		text-decoration: underline;
	}

	.mdf-add-domain__title {
		margin: 0 0 0.45rem;
		font-size: 1.75rem;
		font-weight: 600;
		letter-spacing: -0.03em;
	}

	.mdf-add-domain__h2 {
		margin: 0 0 0.4rem;
		font-size: 1.1rem;
		font-weight: 600;
	}

	.mdf-add-domain__desc,
	.mdf-add-domain__muted,
	.mdf-add-domain__locked {
		margin: 0;
		max-width: 42rem;
		font-size: 0.9375rem;
		color: var(--muted-foreground, #64748b);
	}

	.mdf-add-domain__error {
		margin: 0;
		padding: 0.7rem 0.85rem;
		border-radius: 0.65rem;
		background: color-mix(in oklch, var(--destructive, #dc2626) 12%, white);
		color: var(--destructive, #dc2626);
		font-size: 0.875rem;
	}

	.mdf-add-domain__block {
		display: flex;
		flex-direction: column;
		gap: 0.85rem;
	}

	.mdf-add-domain__fields {
		display: flex;
		flex-direction: column;
		gap: 0.75rem;
		max-width: 24rem;
	}

	.mdf-add-domain__field {
		display: flex;
		flex-direction: column;
		gap: 0.35rem;
		font-size: 0.8125rem;
		font-weight: 600;
		color: var(--foreground, #0f172a);
	}

	.mdf-add-domain__select {
		height: 2.25rem;
		width: 100%;
		max-width: 24rem;
		padding: 0 0.7rem;
		border: 1px solid var(--border, #e2e8f0);
		border-radius: 0.55rem;
		background: var(--background, #fff);
		color: var(--foreground, #0f172a);
		font: inherit;
		font-size: 0.875rem;
		font-weight: 500;
	}

	.mdf-add-domain__inline-actions,
	.mdf-add-domain__footer {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		gap: 0.75rem;
	}

	.mdf-add-domain__ok {
		display: inline-flex;
		align-items: center;
		gap: 0.3rem;
		font-size: 0.8125rem;
		color: #166534;
		font-weight: 600;
	}

	.mdf-add-domain__log {
		margin-top: 0.35rem;
	}

	.mdf-add-domain__table-wrap {
		overflow: auto;
		border: 1px solid var(--border, #e2e8f0);
		border-radius: 0.75rem;
	}

	.mdf-add-domain__table {
		width: 100%;
		border-collapse: collapse;
		font-size: 0.8125rem;
	}

	.mdf-add-domain__table th,
	.mdf-add-domain__table td {
		padding: 0.65rem 0.75rem;
		border-bottom: 1px solid var(--border, #e2e8f0);
		text-align: left;
		vertical-align: middle;
	}

	.mdf-add-domain__table th {
		font-size: 0.72rem;
		font-weight: 600;
		color: var(--muted-foreground, #64748b);
		background: var(--muted, #f8fafc);
	}

	.mdf-add-domain__table tr:last-child td {
		border-bottom: 0;
	}

	.mdf-add-domain__table code {
		font-size: 0.75rem;
		word-break: break-all;
	}

	.mdf-add-domain__copy {
		display: inline-flex;
		align-items: center;
		justify-content: center;
		width: 1.7rem;
		height: 1.7rem;
		padding: 0;
		border: 0;
		border-radius: 9999px;
		background: transparent;
		color: var(--muted-foreground, #64748b);
		cursor: pointer;
	}
</style>
