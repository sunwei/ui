<script lang="ts">
	import { Button } from '@mdfriday/ui/button';
	import {
		Card,
		CardContent,
		CardFooter,
		CardHeader,
		CardTitle
	} from '@mdfriday/ui/card';
	import { NameserverList } from '@mdfriday/ui/nameserver-list';
	import type { DomainItem } from '@mdfriday/ui/domains-shared';

	interface Props {
		domain: DomainItem;
		onBack?: () => void;
		onDelete?: () => void;
		onAddRecord?: () => void;
	}

	let { domain, onBack, onDelete, onAddRecord }: Props = $props();
</script>

<section class="detail" aria-label="DNS">
	<button type="button" class="detail__back" onclick={onBack}>← Domains</button>

	<div class="detail__hero">
		<Card class="detail__hero-card">
			<CardHeader>
				<CardTitle class="text-xl font-semibold tracking-tight">{domain.name}</CardTitle>
			</CardHeader>
			<CardContent class="text-muted-foreground text-sm flex flex-col gap-1">
				<p class="m-0">{domain.providerNote}</p>
				<p class="m-0">{domain.addedAtLabel}</p>
				<p class="m-0">{domain.recordCount} DNS records.</p>
			</CardContent>
		</Card>

		<div class="detail__promo">
			<h2 class="detail__promo-title">Enable IPv6 on your domain</h2>
			<p class="detail__promo-desc">
				Route your project’s traffic through our IPv6 network.
				<a href="https://docs.netlify.com/" target="_blank" rel="noreferrer">Learn more</a>
			</p>
			<div class="detail__promo-actions">
				<Button size="lg" class="font-semibold">Enable IPv6</Button>
			</div>
		</div>
	</div>

	<section class="detail__section" aria-labelledby="dns-settings-heading">
		<header class="detail__section-head">
			<h2 id="dns-settings-heading">DNS settings</h2>
			<p>Manage the Domain Name System (DNS) settings for this domain.</p>
		</header>

		<Card class="detail__settings gap-0 py-0 overflow-hidden">
			<div class="detail__settings-head">
				<h3>DNS records</h3>
				<Button size="sm" disabled>Download records</Button>
			</div>
			<p class="detail__empty" role="status">No DNS records set up yet.</p>
			<CardFooter class="justify-start">
				<Button variant="secondary" onclick={onAddRecord}>Add new record</Button>
			</CardFooter>
		</Card>

		<div class="detail__ns">
			<NameserverList
				nameservers={domain.nameservers}
				title="Name servers"
				description="Point your domain’s name servers to MDFriday"
			/>
			<p class="detail__ns-hint">
				To use MDFriday DNS, go to your domain registrar and change your domain’s name servers to the
				following custom hostnames assigned to your DNS zone.
			</p>
		</div>
	</section>

	<section class="detail__danger" aria-labelledby="danger-heading">
		<header class="detail__section-head">
			<h2 id="danger-heading">Danger zone</h2>
			<p>Irreversible actions</p>
		</header>
		<Card class="max-w-xl">
			<CardHeader>
				<CardTitle>Delete DNS zone</CardTitle>
			</CardHeader>
			<CardContent class="text-sm text-muted-foreground flex flex-col gap-2">
				<p class="m-0 font-medium text-foreground">This action is irreversible.</p>
				<p class="m-0">
					Make sure to configure your domain with another DNS provider before deleting this zone.
				</p>
			</CardContent>
			<CardFooter>
				<Button variant="destructive" onclick={onDelete}>Delete DNS zone</Button>
			</CardFooter>
		</Card>
	</section>
</section>

<style>
	.detail__back {
		border: 0;
		background: transparent;
		padding: 0;
		margin: 0 0 1rem;
		font-size: 0.875rem;
		color: var(--muted-foreground, #64748b);
		cursor: pointer;
	}

	.detail__back:hover {
		color: var(--foreground, #0f172a);
		text-decoration: underline;
	}

	.detail__hero {
		display: grid;
		gap: 1rem;
		margin-bottom: 2rem;
	}

	@media (min-width: 900px) {
		.detail__hero {
			grid-template-columns: 1.2fr 1fr;
			align-items: stretch;
		}
	}

	.detail__promo {
		display: flex;
		flex-direction: column;
		gap: 0.5rem;
		padding: 1rem 1.5rem 1.5rem;
		border-radius: 0.75rem;
		border-top: 8px solid color-mix(in oklch, var(--primary, #0f172a) 35%, #5eead4);
		background: var(--muted, #f1f5f9);
	}

	.detail__promo-title {
		margin: 0;
		font-size: 1.25rem;
		font-weight: 600;
	}

	.detail__promo-desc {
		margin: 0;
		font-size: 0.875rem;
		color: var(--muted-foreground, #64748b);
	}

	.detail__promo-actions {
		margin-top: auto;
		padding-top: 0.75rem;
	}

	.detail__section-head h2 {
		margin: 0 0 0.25rem;
		font-size: 1.25rem;
		font-weight: 600;
	}

	.detail__section-head p {
		margin: 0 0 1rem;
		font-size: 0.875rem;
		color: var(--muted-foreground, #64748b);
	}

	.detail__settings-head {
		display: flex;
		align-items: center;
		justify-content: space-between;
		gap: 0.75rem;
		padding: 0.75rem 1.25rem;
		border-bottom: 1px solid var(--border, #e2e8f0);
	}

	.detail__settings-head h3 {
		margin: 0;
		font-size: 1.125rem;
		font-weight: 600;
	}

	.detail__empty {
		margin: 0;
		padding: 1rem 1.25rem;
		text-align: center;
		color: var(--muted-foreground, #64748b);
		font-size: 0.875rem;
	}

	.detail__ns {
		margin-top: 1.25rem;
		max-width: 28rem;
	}

	.detail__ns-hint {
		margin: 0.75rem 0 0;
		font-size: 0.8125rem;
		color: var(--muted-foreground, #64748b);
	}

	.detail__danger {
		margin-top: 2.5rem;
	}
</style>
