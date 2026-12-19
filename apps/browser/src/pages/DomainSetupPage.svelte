<script lang="ts">
	import ChevronDownIcon from '@lucide/svelte/icons/chevron-down';
	import { Button } from '@mdfriday/ui/button';
	import { Input } from '@mdfriday/ui/input';
	import { SetupSteps } from '@mdfriday/ui/setup-steps';
	import { NameserverList } from '@mdfriday/ui/nameserver-list';
	import {
		DEFAULT_NAMESERVERS,
		SETUP_STEPS,
		type DomainSetupPhase
	} from '@mdfriday/ui/domains-shared';

	interface Props {
		phase: DomainSetupPhase;
		domain?: string;
		onBackToList?: () => void;
		onVerified?: (domain: string) => void;
		onTryAnother?: () => void;
		onAddDomain?: (domain: string) => void;
		onDone?: (domain: string) => void;
		onStepEnter?: () => void;
	}

	let {
		phase,
		domain = '',
		onBackToList,
		onVerified,
		onTryAnother,
		onAddDomain,
		onDone,
		onStepEnter
	}: Props = $props();

	let inputValue = $state('');
	let buyOpen = $state(false);

	$effect(() => {
		inputValue = domain;
	});

	const stepIndex = $derived(phase === 'nameservers' ? 1 : 0);
	const steps = $derived(
		SETUP_STEPS.map((s, i) => ({
			id: s.id,
			label: s.label,
			href: i === 0 && phase === 'nameservers' ? '#/domains/setup' : undefined
		}))
	);

	function verify() {
		const value = inputValue.trim().toLowerCase();
		if (!value) return;
		onVerified?.(value);
	}
</script>

<section class="setup" aria-label="DNS setup">
	<header class="setup__header">
		<button type="button" class="setup__back" onclick={onBackToList}>← Domains</button>
		<h1 class="setup__title">Set up domain with MDFriday DNS</h1>
		<p class="setup__desc">
			Choose a domain and we’ll create a DNS zone for it. SSL certificates are provisioned
			automatically when you connect a site.
		</p>
	</header>

	<SetupSteps
		{steps}
		current={stepIndex}
		ariaLabel="Steps"
		onStepClick={(step, index) => {
			if (index === 0) onStepEnter?.();
		}}
	/>

	{#if phase === 'nameservers'}
		<div class="setup__section">
			<h2 class="setup__h2">Update your domain’s name servers</h2>
			<p class="setup__desc">
				To use MDFriday DNS, go to your domain registrar and change your domain’s name servers to
				the following custom hostnames.
			</p>
			<div class="setup__ns">
				<NameserverList nameservers={[...DEFAULT_NAMESERVERS]} title="" />
			</div>
			<p class="setup__hint">
				<a href="https://docs.netlify.com/domains-https/netlify-dns/" target="_blank" rel="noreferrer">
					Learn more about DNS records in the docs
				</a>
			</p>
			<div class="setup__actions">
				<Button size="lg" class="font-semibold" onclick={() => onDone?.(domain)}>Done</Button>
			</div>
		</div>
	{:else}
		<div class="setup__section">
			<h2 class="setup__h2">What domain would you like to use?</h2>
			<p class="setup__desc">Configure an existing domain or buy and register a new domain.</p>
			<p class="setup__hint">
				<a href="https://docs.netlify.com/domains-https/netlify-dns/" target="_blank" rel="noreferrer">
					Learn more about MDFriday DNS
				</a>
			</p>

			<form
				class="setup__form"
				onsubmit={(e) => {
					e.preventDefault();
					if (phase === 'verified') onAddDomain?.(inputValue.trim().toLowerCase());
					else verify();
				}}
			>
				<label class="setup__field">
					<span class="setup__label">Existing domain or subdomain</span>
					<Input
						name="domain"
						placeholder="yourdomain.com"
						bind:value={inputValue}
						disabled={phase === 'verified'}
					/>
				</label>

				<button
					type="button"
					class="setup__buy-toggle"
					aria-expanded={buyOpen}
					onclick={() => (buyOpen = !buyOpen)}
				>
					Buy and register a new domain instead
					<ChevronDownIcon
						class="size-4 transition-transform {buyOpen ? 'rotate-180' : ''}"
						aria-hidden="true"
					/>
				</button>

				{#if buyOpen}
					<div class="setup__buy-panel">
						<ul>
							<li>Includes a free SSL certificate</li>
							<li>Automatic subdomain deploys</li>
							<li>Connected instantly to your project with a DNS zone</li>
						</ul>
						<Button variant="secondary" class="mt-3" type="button">Purchase a domain</Button>
					</div>
				{/if}

				{#if phase === 'verified'}
					<div class="setup__result" aria-live="polite">
						<p>
							<strong>{inputValue.trim().toLowerCase()}</strong> is registered and you can manage it
							with MDFriday DNS.
						</p>
					</div>
					<div class="setup__actions">
						<Button type="submit" size="lg" class="font-semibold">Add domain</Button>
						<Button type="button" variant="secondary" size="lg" onclick={onTryAnother}>
							Try another
						</Button>
					</div>
				{:else}
					<div class="setup__actions">
						<Button type="submit" size="lg" class="font-semibold">Verify</Button>
					</div>
				{/if}
			</form>
		</div>
	{/if}
</section>

<style>
	.setup__back {
		border: 0;
		background: transparent;
		padding: 0;
		margin: 0 0 0.75rem;
		font: inherit;
		font-size: 0.875rem;
		color: var(--muted-foreground, #64748b);
		cursor: pointer;
	}

	.setup__back:hover {
		color: var(--foreground, #0f172a);
		text-decoration: underline;
	}

	.setup__title {
		margin: 0 0 0.5rem;
		font-size: 1.75rem;
		font-weight: 600;
		letter-spacing: -0.03em;
	}

	.setup__h2 {
		margin: 0 0 0.4rem;
		font-size: 1.25rem;
		font-weight: 600;
	}

	.setup__desc {
		margin: 0;
		max-width: 40rem;
		font-size: 0.9375rem;
		color: var(--muted-foreground, #64748b);
	}

	.setup__hint {
		margin: 0.5rem 0 0;
		font-size: 0.875rem;
		font-weight: 600;
	}

	.setup__hint a {
		color: inherit;
	}

	.setup__section {
		margin-top: 0.5rem;
	}

	.setup__form {
		margin-top: 2rem;
		max-width: 26.5rem;
		display: flex;
		flex-direction: column;
		gap: 1rem;
	}

	.setup__field {
		display: flex;
		flex-direction: column;
		gap: 0.35rem;
	}

	.setup__label {
		font-size: 0.875rem;
		color: var(--muted-foreground, #64748b);
	}

	.setup__buy-toggle {
		display: inline-flex;
		align-items: center;
		gap: 0.35rem;
		border: 0;
		background: transparent;
		padding: 0;
		font: inherit;
		font-size: 0.875rem;
		font-weight: 600;
		cursor: pointer;
		color: var(--foreground, #0f172a);
	}

	.setup__buy-panel {
		padding: 0.75rem 1rem;
		border: 1px solid var(--border, #e2e8f0);
		border-radius: 0.75rem;
		background: var(--muted, #f8fafc);
		font-size: 0.875rem;
	}

	.setup__buy-panel ul {
		margin: 0;
		padding-left: 1.1rem;
	}

	.setup__result {
		font-size: 0.9375rem;
	}

	.setup__result p {
		margin: 0;
	}

	.setup__actions {
		display: flex;
		flex-wrap: wrap;
		gap: 0.75rem;
		margin-top: 0.5rem;
	}

	.setup__ns {
		margin-top: 1.25rem;
		max-width: 22rem;
	}
</style>
