<script lang="ts">
	import CopyIcon from '@lucide/svelte/icons/copy';
	import CheckIcon from '@lucide/svelte/icons/check';
	import { Button } from '../../primitives/button/index.js';
	import { Input } from '../../primitives/input/index.js';
	import { SetupSteps } from '../setup-steps/index.js';
	import { BuildLogSteps, type BuildLogStep } from '../build-log-steps/index.js';
	import { BuildProgress, type BuildProgressCopy } from '../build-progress/index.js';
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

	export type AddDomainFlowCopy = {
		ariaLabel: string;
		back: string;
		title: string;
		description: string;
		addingLockedBefore: string;
		addingLockedAfter: string;
		purposeEmailLower: string;
		purposeWebsiteLower: string;
		options: string;
		purpose: string;
		purposeDescription: string;
		purposeWebsite: string;
		purposeWebsiteHint: string;
		purposeEmail: string;
		purposeEmailHint: string;
		configDns: string;
		configDnsDescription: string;
		manual: string;
		manualHint: string;
		automatic: string;
		automaticHint: string;
		dnsProvider: string;
		nameOptional: string;
		verifying: string;
		verified: string;
		verify: string;
		configurationValid: string;
		next: string;
		enterDomain: string;
		enterDomainHint: string;
		domain: string;
		domainPlaceholder: string;
		working: string;
		continue: string;
		verifyOwnership: string;
		verifyOwnershipBefore: string;
		verifyOwnershipAfter: string;
		sslDns: string;
		sslDnsHint: string;
		issuing: string;
		issueCertificate: string;
		certificate: string;
		certificateWaitingBefore: string;
		certificateWaitingAfter: string;
		issuingSsl: string;
		issuingSslDescription: string;
		markAsReady: string;
		ready: string;
		readyBefore: string;
		readyAfter: string;
		purposeSending: string;
		done: string;
		automaticSetup: string;
		automaticEnter: string;
		automaticSettingUpBefore: string;
		automaticSettingUpAfter: string;
		startAutomaticSetup: string;
		settingUp: string;
		automaticWorking: string;
		setupProgress: string;
		domainAdded: string;
		configuredBefore: string;
		configuredAfter: string;
		configuredEmail: string;
		configuredWebsite: string;
		backToDomains: string;
		noRecords: string;
		recordType: string;
		recordName: string;
		recordValue: string;
		copyValue: string;
		providerCloudflare: string;
		providerTencent: string;
		providerAliyun: string;
		providerCloudflareHint: string;
		providerTencentHint: string;
		providerAliyunHint: string;
		fieldApiToken: string;
		fieldSecretId: string;
		fieldSecretKey: string;
		fieldAccessKeyId: string;
		fieldAccessKeySecret: string;
		stepEnterDomain: string;
		stepVerifyOwnership: string;
		stepSslDns: string;
		stepCertificate: string;
		stepReady: string;
		phaseRegister: string;
		phaseRecords: string;
		phaseApply: string;
		phaseVerify: string;
		phaseCert: string;
		phaseReady: string;
		stepsAria: string;
		statusComplete: string;
		statusSkipped: string;
		statusRunning: string;
		statusFailed: string;
		statusPending: string;
	};

	const DEFAULT_COPY: AddDomainFlowCopy = {
		ariaLabel: 'Add domain',
		back: '← Domains',
		title: 'Add a domain',
		description:
			'Connect a domain for your published site, or verify a sending domain for newsletter email. Credentials for automatic DNS stay on this device and are never uploaded to MDFriday.',
		addingLockedBefore: 'Adding a',
		addingLockedAfter: 'domain.',
		purposeEmailLower: 'email',
		purposeWebsiteLower: 'website',
		options: 'Add domain options',
		purpose: 'Purpose',
		purposeDescription: 'Website needs ownership and SSL. Email only verifies ownership for sending.',
		purposeWebsite: 'Website',
		purposeWebsiteHint:
			'Publish on a custom hostname. Ownership DNS plus SSL certificate records.',
		purposeEmail: 'Email',
		purposeEmailHint:
			'Send newsletters from your domain. Ownership verification only — no site SSL step.',
		configDns: 'Config DNS',
		configDnsDescription:
			'Credentials for automatic DNS stay on this device and are never uploaded.',
		manual: 'Manual',
		manualHint: 'Copy DNS records into your registrar or DNS provider yourself.',
		automatic: 'Automatic',
		automaticHint: 'Write DNS through a provider API. Secrets stay local.',
		dnsProvider: 'DNS provider',
		nameOptional: 'Name (optional)',
		verifying: 'Verifying…',
		verified: 'Verified',
		verify: 'Verify',
		configurationValid: 'Configuration looks valid',
		next: 'Next',
		enterDomain: 'Enter the domain',
		enterDomainHint: 'Use an existing hostname you control. We’ll show the DNS records to add next.',
		domain: 'Domain',
		domainPlaceholder: 'blog.example.com',
		working: 'Working…',
		continue: 'Continue',
		verifyOwnership: 'Verify ownership',
		verifyOwnershipBefore: 'Add these records at your DNS provider for',
		verifyOwnershipAfter: ', then verify.',
		sslDns: 'SSL DNS',
		sslDnsHint: 'Add these certificate validation records, then request the certificate.',
		issuing: 'Issuing…',
		issueCertificate: 'Issue certificate',
		certificate: 'Certificate',
		certificateWaitingBefore: 'Waiting for the certificate to become active for',
		certificateWaitingAfter: '.',
		issuingSsl: 'Issuing SSL certificate',
		issuingSslDescription: 'Certificate authority is validating DNS…',
		markAsReady: 'Mark as ready',
		ready: 'Ready',
		readyBefore: '',
		readyAfter: ' is ready to use as a {{purpose}} domain.',
		purposeSending: 'sending',
		done: 'Done',
		automaticSetup: 'Automatic setup',
		automaticEnter: 'Enter the domain, then start the {{provider}} setup for a {{purpose}} domain.',
		automaticSettingUpBefore: 'Setting up',
		automaticSettingUpAfter: ' through {{provider}}.',
		startAutomaticSetup: 'Start automatic setup',
		settingUp: 'Setting up {{hostname}}',
		automaticWorking: 'Working through DNS and verification…',
		setupProgress: 'Domain setup progress',
		domainAdded: 'Domain added',
		configuredBefore: '',
		configuredAfter: ' is configured for {{purpose}}.',
		configuredEmail: 'email sending',
		configuredWebsite: 'your website',
		backToDomains: 'Back to Domains',
		noRecords: 'No DNS records are required right now.',
		recordType: 'Type',
		recordName: 'Name',
		recordValue: 'Value',
		copyValue: 'Copy {{value}}',
		providerCloudflare: 'Cloudflare',
		providerTencent: 'Tencent',
		providerAliyun: 'Aliyun',
		providerCloudflareHint:
			'Create a token limited to the target zone with Zone:Read and DNS:Edit. Kept on this device only.',
		providerTencentHint: 'Use a CAM sub-user with DNSPod permissions only. Kept on this device only.',
		providerAliyunHint: 'Use a RAM sub-account with DNS permissions only. Kept on this device only.',
		fieldApiToken: 'API token',
		fieldSecretId: 'SecretId',
		fieldSecretKey: 'SecretKey',
		fieldAccessKeyId: 'Access Key ID',
		fieldAccessKeySecret: 'Access Key Secret',
		stepEnterDomain: 'Enter domain',
		stepVerifyOwnership: 'Verify ownership',
		stepSslDns: 'SSL DNS',
		stepCertificate: 'Certificate',
		stepReady: 'Ready',
		phaseRegister: 'Register domain',
		phaseRecords: 'Prepare DNS records',
		phaseApply: 'Write DNS records',
		phaseVerify: 'Verify ownership',
		phaseCert: 'Issue certificate',
		phaseReady: 'Ready',
		stepsAria: 'Steps',
		statusComplete: 'Complete',
		statusSkipped: 'Skipped',
		statusRunning: 'Running',
		statusFailed: 'Failed',
		statusPending: 'Pending'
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
		copy?: Partial<AddDomainFlowCopy>;
		progressCopy?: Partial<BuildProgressCopy>;
		/** Credentials previously saved on this device, keyed by provider. */
		savedCredentials?: Partial<Record<DomainDnsProvider, DomainCredentialDraft>>;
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
		copy,
		progressCopy,
		savedCredentials = {},
		onBack,
		onVerifyCredential,
		onContinue,
		onRegisterDomain,
		onVerifyOwnership,
		onIssueCertificate,
		onDone
	}: Props = $props();

	const labels = $derived({ ...DEFAULT_COPY, ...copy });

	let purpose = $state<DomainPurpose>('website');
	let method = $state<DomainSetupMethod>('manual');
	let provider = $state<DomainDnsProvider>('cloudflare');
	let credential = $state<DomainCredentialDraft>(emptyCredentialDraft());
	let credentialVerified = $state(false);
	let credentialTouched = $state(false);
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
	function providerCopyLabel(id: DomainDnsProvider) {
		if (id === 'cloudflare') return labels.providerCloudflare;
		if (id === 'tencent') return labels.providerTencent;
		if (id === 'aliyun') return labels.providerAliyun;
		return providerLabel(id);
	}

	function providerCopyHint(id: DomainDnsProvider) {
		if (id === 'cloudflare') return labels.providerCloudflareHint;
		if (id === 'tencent') return labels.providerTencentHint;
		if (id === 'aliyun') return labels.providerAliyunHint;
		return providerHint(id);
	}

	function fieldCopyLabel(key: string, fallback: string) {
		if (key === 'apiToken') return labels.fieldApiToken;
		if (key === 'secretId') return labels.fieldSecretId;
		if (key === 'secretKey') return labels.fieldSecretKey;
		if (key === 'accessKeyId') return labels.fieldAccessKeyId;
		if (key === 'accessKeySecret') return labels.fieldAccessKeySecret;
		return fallback;
	}

	function stepCopyLabel(id: string, fallback: string) {
		if (id === 'domain') return labels.stepEnterDomain;
		if (id === 'ownership') return labels.stepVerifyOwnership;
		if (id === 'ssl') return labels.stepSslDns;
		if (id === 'cert') return labels.stepCertificate;
		if (id === 'ready') return labels.stepReady;
		return fallback;
	}

	function phaseCopyLabel(id: string, fallback: string) {
		if (id === 'register') return labels.phaseRegister;
		if (id === 'records') return labels.phaseRecords;
		if (id === 'apply') return labels.phaseApply;
		if (id === 'verify') return labels.phaseVerify;
		if (id === 'cert') return labels.phaseCert;
		if (id === 'ready') return labels.phaseReady;
		return fallback;
	}

	const manualSteps = $derived(
		manualStepsFor(purpose).map((step) => ({
			...step,
			label: stepCopyLabel(step.id, step.label)
		}))
	);
	const autoLogSteps = $derived.by((): BuildLogStep[] =>
		(autoPhases.length ? autoPhases : automaticPhasesFor(purpose)).map((phase) => ({
			id: phase.id,
			label: autoPhases.length ? phase.label : phaseCopyLabel(phase.id, phase.label),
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
	const fields = $derived(
		credentialFieldsFor(provider).map((field) => ({
			...field,
			label: fieldCopyLabel(field.key, field.label)
		}))
	);
	const normalizedHost = $derived(
		hostname
			.trim()
			.toLowerCase()
			.replace(/^https?:\/\//, '')
			.replace(/\/.*$/, '')
			.replace(/\.$/, '')
	);
	const purposeWord = $derived(
		purpose === 'email' ? labels.purposeEmailLower : labels.purposeWebsiteLower
	);
	const domainKind = $derived(purpose === 'email' ? labels.purposeSending : labels.purposeWebsiteLower);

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

	function applySavedCredential(next: DomainDnsProvider) {
		const saved = savedCredentials[next];
		credential = saved
			? { label: saved.label, values: { ...saved.values } }
			: emptyCredentialDraft();
		credentialVerified = false;
		credentialTouched = false;
	}

	$effect(() => {
		if (credentialTouched) return;
		const saved = savedCredentials[provider];
		if (!saved) return;
		if (credentialsComplete(provider, credential)) return;
		credential = { label: saved.label, values: { ...saved.values } };
	});

	function selectProvider(next: DomainDnsProvider) {
		provider = next;
		applySavedCredential(next);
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

<section class="mdf-add-domain" aria-label={labels.ariaLabel}>
	<header class="mdf-add-domain__header">
		{#if onBack}
			<button type="button" class="mdf-add-domain__back" onclick={onBack}>{labels.back}</button>
		{/if}
		<h1 class="mdf-add-domain__title">{labels.title}</h1>
		<p class="mdf-add-domain__desc">
			{labels.description}
		</p>
	</header>

	{#if error}
		<p class="mdf-add-domain__error" role="alert">{error}</p>
	{/if}

	{#if stage === 'choose'}
		{#if !showPurposePicker}
			<p class="mdf-add-domain__locked">
				{labels.addingLockedBefore} <strong>{purposeWord}</strong> {labels.addingLockedAfter}
			</p>
		{/if}

		<ChecklistGroup ariaLabel={labels.options}>
			{#if showPurposePicker}
				<ChecklistSection
					label={labels.purpose}
					description={labels.purposeDescription}
				>
					<ChecklistOption
						name="domain-purpose"
						value="website"
						bind:group={purpose}
						title={labels.purposeWebsite}
						hint={labels.purposeWebsiteHint}
					/>
					<ChecklistOption
						name="domain-purpose"
						value="email"
						bind:group={purpose}
						title={labels.purposeEmail}
						hint={labels.purposeEmailHint}
					/>
				</ChecklistSection>
			{/if}

			<ChecklistSection
				label={labels.configDns}
				description={labels.configDnsDescription}
				muted={showPurposePicker}
			>
				<ChecklistOption
					name="domain-method"
					value="manual"
					bind:group={method}
					title={labels.manual}
					hint={labels.manualHint}
					onchange={() => selectMethod('manual')}
				/>
				<ChecklistOption
					name="domain-method"
					value="automatic"
					bind:group={method}
					title={labels.automatic}
					hint={labels.automaticHint}
					onchange={() => selectMethod('automatic')}
				>
					<label class="mdf-add-domain__field">
						<span>{labels.dnsProvider}</span>
						<select
							class="mdf-add-domain__select"
							value={provider}
							onchange={(e) => selectProvider(e.currentTarget.value as DomainDnsProvider)}
						>
							{#each DOMAIN_DNS_PROVIDERS as item (item)}
								<option value={item}>{providerCopyLabel(item)}</option>
							{/each}
						</select>
					</label>
					<p class="mdf-add-domain__muted">{providerCopyHint(provider)}</p>
					<div class="mdf-add-domain__fields">
						<label class="mdf-add-domain__field">
							<span>{labels.nameOptional}</span>
							<Input
								class="h-9"
								value={credential.label}
								oninput={(e) => {
									credential = { ...credential, label: e.currentTarget.value };
									credentialVerified = false;
									credentialTouched = true;
								}}
								placeholder={providerCopyLabel(provider)}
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
										credentialTouched = true;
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
							{verifyingCredential ? labels.verifying : credentialVerified ? labels.verified : labels.verify}
						</Button>
						{#if credentialVerified}
							<span class="mdf-add-domain__ok">
								<CheckIcon class="size-3.5" aria-hidden="true" />
								{labels.configurationValid}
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
				{labels.next}
			</Button>
		</div>
	{:else if stage === 'configure'}
		{#if method === 'manual'}
			<SetupSteps
				steps={manualSteps}
				current={Math.min(configureStep, manualSteps.length - 1)}
				ariaLabel={labels.stepsAria}
			/>

			{#if configureStep === 0}
				<section class="mdf-add-domain__block">
					<h2 class="mdf-add-domain__h2">{labels.enterDomain}</h2>
					<p class="mdf-add-domain__muted">
						{labels.enterDomainHint}
					</p>
					<label class="mdf-add-domain__field">
						<span>{labels.domain}</span>
						<Input class="h-9" placeholder={labels.domainPlaceholder} bind:value={hostname} />
					</label>
					<div class="mdf-add-domain__footer">
						<Button
							type="button"
							size="lg"
							class="rounded-full font-semibold"
							disabled={!normalizedHost || busy}
							onclick={() => void registerDomain()}
						>
							{busy ? labels.working : labels.continue}
						</Button>
					</div>
				</section>
			{:else if configureStep === 1}
				<section class="mdf-add-domain__block">
					<h2 class="mdf-add-domain__h2">{labels.verifyOwnership}</h2>
					<p class="mdf-add-domain__muted">
						{labels.verifyOwnershipBefore} <strong>{normalizedHost}</strong>{labels.verifyOwnershipAfter}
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
							{busy ? labels.verifying : labels.verifyOwnership}
						</Button>
					</div>
				</section>
			{:else if purpose === 'website' && configureStep === 2}
				<section class="mdf-add-domain__block">
					<h2 class="mdf-add-domain__h2">{labels.sslDns}</h2>
					<p class="mdf-add-domain__muted">
						{labels.sslDnsHint}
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
							{busy ? labels.issuing : labels.issueCertificate}
						</Button>
					</div>
				</section>
			{:else if purpose === 'website' && configureStep === 3}
				<section class="mdf-add-domain__block">
					<h2 class="mdf-add-domain__h2">{labels.certificate}</h2>
					<p class="mdf-add-domain__muted">
						{labels.certificateWaitingBefore} <strong>{normalizedHost}</strong>{labels.certificateWaitingAfter}
					</p>
					<BuildProgress
						kind="publish"
						title={labels.issuingSsl}
						description={labels.issuingSslDescription}
						percentage={Math.max(autoPercentage, 72)}
						copy={progressCopy}
					/>
					<div class="mdf-add-domain__footer">
						<Button type="button" size="lg" class="rounded-full font-semibold" onclick={finish}>
							{labels.markAsReady}
						</Button>
					</div>
				</section>
			{:else}
				<section class="mdf-add-domain__block">
					<h2 class="mdf-add-domain__h2">{labels.ready}</h2>
					<p class="mdf-add-domain__muted">
						{#if labels.readyBefore}{labels.readyBefore} {/if}<strong>{normalizedHost}</strong>{labels.readyAfter.replace(
							'{{purpose}}',
							domainKind
						)}
					</p>
					<div class="mdf-add-domain__footer">
						<Button type="button" size="lg" class="rounded-full font-semibold" onclick={finish}>
							{labels.done}
						</Button>
					</div>
				</section>
			{/if}
		{:else}
			<section class="mdf-add-domain__block">
				<h2 class="mdf-add-domain__h2">{labels.automaticSetup}</h2>
				<p class="mdf-add-domain__muted">
					{#if !normalizedHost}
						{labels.automaticEnter
							.replace('{{provider}}', providerCopyLabel(provider))
							.replace('{{purpose}}', domainKind)}
					{:else}
						{labels.automaticSettingUpBefore} <strong>{normalizedHost}</strong>{labels.automaticSettingUpAfter.replace(
							'{{provider}}',
							providerCopyLabel(provider)
						)}
					{/if}
				</p>
				{#if configureStep === 0}
					<label class="mdf-add-domain__field">
						<span>{labels.domain}</span>
						<Input class="h-9" placeholder={labels.domainPlaceholder} bind:value={hostname} />
					</label>
					<div class="mdf-add-domain__footer">
						<Button
							type="button"
							size="lg"
							class="rounded-full font-semibold"
							disabled={!normalizedHost || busy}
							onclick={() => void registerDomain()}
						>
							{labels.startAutomaticSetup}
						</Button>
					</div>
				{:else}
					<BuildProgress
						kind="publish"
						title={labels.settingUp.replace('{{hostname}}', normalizedHost)}
						description={autoMessage || labels.automaticWorking}
						percentage={autoPercentage}
						copy={progressCopy}
					/>
					<div class="mdf-add-domain__log">
						<BuildLogSteps
							steps={autoLogSteps}
							ariaLabel={labels.setupProgress}
							statusCopy={{
								complete: labels.statusComplete,
								skipped: labels.statusSkipped,
								running: labels.statusRunning,
								failed: labels.statusFailed,
								pending: labels.statusPending
							}}
						/>
					</div>
					{#if autoPhases.some((phase) => phase.id === 'ready' && phase.status === 'complete')}
						<div class="mdf-add-domain__footer">
							<Button type="button" size="lg" class="rounded-full font-semibold" onclick={finish}>
								{labels.done}
							</Button>
						</div>
					{/if}
				{/if}
			</section>
		{/if}
	{:else}
		<section class="mdf-add-domain__block">
			<h2 class="mdf-add-domain__h2">{labels.domainAdded}</h2>
			<p class="mdf-add-domain__muted">
				{#if labels.configuredBefore}{labels.configuredBefore} {/if}<strong>{normalizedHost}</strong>{labels.configuredAfter.replace(
					'{{purpose}}',
					purpose === 'email' ? labels.configuredEmail : labels.configuredWebsite
				)}
			</p>
			<div class="mdf-add-domain__footer">
				{#if onBack}
					<Button type="button" size="lg" class="rounded-full font-semibold" onclick={onBack}>
						{labels.backToDomains}
					</Button>
				{/if}
			</div>
		</section>
	{/if}
</section>

{#snippet recordsTable(records: DomainDnsRecord[], key: string)}
	{#if records.length === 0}
		<p class="mdf-add-domain__muted">{labels.noRecords}</p>
	{:else}
		<div class="mdf-add-domain__table-wrap">
			<table class="mdf-add-domain__table">
				<thead>
					<tr>
						<th>{labels.recordType}</th>
						<th>{labels.recordName}</th>
						<th>{labels.recordValue}</th>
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
									aria-label={labels.copyValue.replace('{{value}}', record.value)}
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
		color: var(--mdf-muted-foreground);
		cursor: pointer;
	}

	.mdf-add-domain__back:hover {
		color: var(--mdf-foreground);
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
		color: var(--mdf-muted-foreground);
	}

	.mdf-add-domain__error {
		margin: 0;
		padding: 0.7rem 0.85rem;
		border-radius: 0.65rem;
		background: color-mix(in oklch, var(--mdf-danger) 12%, var(--mdf-background));
		color: var(--mdf-danger);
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
		color: var(--mdf-foreground);
	}

	.mdf-add-domain__select {
		height: 2.25rem;
		width: 100%;
		max-width: 24rem;
		padding: 0 0.7rem;
		border: 1px solid var(--mdf-border);
		border-radius: 0.55rem;
		background: var(--mdf-background);
		color: var(--mdf-foreground);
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
		color: color-mix(in oklch, var(--mdf-primary) 75%, var(--mdf-foreground));
		font-weight: 600;
	}

	.mdf-add-domain__log {
		margin-top: 0.35rem;
	}

	.mdf-add-domain__table-wrap {
		overflow: auto;
		border: 1px solid var(--mdf-border);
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
		border-bottom: 1px solid var(--mdf-border);
		text-align: left;
		vertical-align: middle;
	}

	.mdf-add-domain__table th {
		font-size: 0.72rem;
		font-weight: 600;
		color: var(--mdf-muted-foreground);
		background: var(--mdf-muted);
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
		color: var(--mdf-muted-foreground);
		cursor: pointer;
	}
</style>
