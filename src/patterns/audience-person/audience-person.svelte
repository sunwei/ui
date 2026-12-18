<script lang="ts">
	import { Badge } from '../../primitives/badge/index.js';
	import { Avatar, AvatarFallback } from '../../primitives/avatar/index.js';
	import { SettingsSection } from '../settings-section/index.js';
	import {
		audiencePersonInitials,
		audiencePersonPrimaryLabel,
		audiencePersonSecondaryLabel,
		audienceResourceKindLabel,
		audienceTagLabel,
		type AudiencePersonDetail
	} from '../audience-shared/index.js';
	import { cn } from '../../lib/utils.js';

	interface Props {
		person: AudiencePersonDetail;
		class?: string;
		onBack?: () => void;
	}

	let { person, class: className, onBack }: Props = $props();

	const primary = $derived(audiencePersonPrimaryLabel(person));
	const secondary = $derived(audiencePersonSecondaryLabel(person));
	const initials = $derived(audiencePersonInitials(person));
</script>

<section
	class={cn('mdf-audience-person', className)}
	aria-label={primary}
	data-slot="audience-person"
>
	<header class="mdf-audience-person__header">
		{#if onBack}
			<button type="button" class="mdf-audience-person__back" onclick={onBack}>
				← Audience
			</button>
		{/if}

		<div class="mdf-audience-person__identity">
			<Avatar size="lg" class="shrink-0">
				<AvatarFallback class="text-base font-semibold">{initials}</AvatarFallback>
			</Avatar>
			<div class="mdf-audience-person__copy">
				<h1 class="mdf-audience-person__title">{primary}</h1>
				{#if secondary}
					<p class="mdf-audience-person__email">{secondary}</p>
				{/if}
			</div>
		</div>

		{#if person.tags.length > 0}
			<div class="mdf-audience-person__tags" aria-label="Person types">
				{#each person.tags as tag (tag)}
					<Badge variant="secondary">{audienceTagLabel(tag)}</Badge>
				{/each}
			</div>
		{:else}
			<p class="mdf-audience-person__no-tags">No type tags — added manually.</p>
		{/if}
	</header>

	<SettingsSection title="Orders" description="Purchases linked to this contact">
		{#if person.orders.length === 0}
			<p class="mdf-audience-person__empty">No orders yet.</p>
		{:else}
			<div class="mdf-audience-person__table-wrap">
				<table class="mdf-audience-person__table">
					<thead>
						<tr>
							<th scope="col">Order</th>
							<th scope="col">Amount</th>
							<th scope="col">Status</th>
							<th scope="col">Placed</th>
						</tr>
					</thead>
					<tbody>
						{#each person.orders as order (order.id)}
							<tr>
								<td>
									<span class="mdf-audience-person__strong">{order.title}</span>
									<span class="mdf-audience-person__meta">{order.id}</span>
								</td>
								<td>{order.amountLabel}</td>
								<td>{order.statusLabel}</td>
								<td>{order.placedAtLabel}</td>
							</tr>
						{/each}
					</tbody>
				</table>
			</div>
		{/if}
	</SettingsSection>

	<SettingsSection
		title="Access"
		description="Resources granted through membership keys for this person"
	>
		{#if person.resources.length === 0}
			<p class="mdf-audience-person__empty">No resource access yet.</p>
		{:else}
			<div class="mdf-audience-person__table-wrap">
				<table class="mdf-audience-person__table">
					<thead>
						<tr>
							<th scope="col">Resource</th>
							<th scope="col">Type</th>
							<th scope="col">Key</th>
							<th scope="col">Granted</th>
						</tr>
					</thead>
					<tbody>
						{#each person.resources as resource (resource.id)}
							<tr>
								<td>
									<span class="mdf-audience-person__strong">{resource.title}</span>
								</td>
								<td>{audienceResourceKindLabel(resource.kind)}</td>
								<td>{resource.keyLabel}</td>
								<td>{resource.grantedAtLabel}</td>
							</tr>
						{/each}
					</tbody>
				</table>
			</div>
		{/if}
	</SettingsSection>
</section>

<style>
	.mdf-audience-person {
		display: flex;
		flex-direction: column;
		gap: 1.5rem;
		max-width: 52rem;
	}

	.mdf-audience-person__back {
		border: 0;
		background: transparent;
		padding: 0;
		margin: 0 0 0.85rem;
		font: inherit;
		font-size: 0.875rem;
		color: var(--muted-foreground, #64748b);
		cursor: pointer;
	}

	.mdf-audience-person__back:hover {
		color: var(--foreground, #0f172a);
		text-decoration: underline;
	}

	.mdf-audience-person__identity {
		display: flex;
		align-items: center;
		gap: 0.9rem;
		min-width: 0;
	}

	.mdf-audience-person__copy {
		min-width: 0;
	}

	.mdf-audience-person__title {
		margin: 0;
		font-size: 1.5rem;
		font-weight: 600;
		letter-spacing: -0.03em;
		overflow-wrap: anywhere;
	}

	.mdf-audience-person__email {
		margin: 0.2rem 0 0;
		font-size: 0.9375rem;
		color: var(--muted-foreground, #64748b);
		overflow-wrap: anywhere;
	}

	.mdf-audience-person__tags {
		display: flex;
		flex-wrap: wrap;
		gap: 0.35rem;
		margin-top: 0.85rem;
	}

	.mdf-audience-person__no-tags,
	.mdf-audience-person__empty {
		margin: 0.85rem 0 0;
		font-size: 0.875rem;
		color: var(--muted-foreground, #64748b);
	}

	.mdf-audience-person__empty {
		margin: 0;
	}

	.mdf-audience-person__table-wrap {
		overflow: auto;
		border: 1px solid var(--border, #e2e8f0);
		border-radius: 0.75rem;
		background: var(--card, #fff);
	}

	.mdf-audience-person__table {
		width: 100%;
		border-collapse: collapse;
		font-size: 0.875rem;
	}

	.mdf-audience-person__table th,
	.mdf-audience-person__table td {
		padding: 0.7rem 0.9rem;
		text-align: left;
		border-bottom: 1px solid var(--border, #e2e8f0);
		vertical-align: top;
	}

	.mdf-audience-person__table th {
		font-size: 0.75rem;
		font-weight: 600;
		color: var(--muted-foreground, #64748b);
		background: var(--muted, #f8fafc);
	}

	.mdf-audience-person__table tr:last-child td {
		border-bottom: 0;
	}

	.mdf-audience-person__strong {
		display: block;
		font-weight: 600;
	}

	.mdf-audience-person__meta {
		display: block;
		margin-top: 0.15rem;
		font-size: 0.75rem;
		color: var(--muted-foreground, #64748b);
		font-weight: 500;
	}
</style>
