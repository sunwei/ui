<script lang="ts">
	import ChevronRightIcon from '@lucide/svelte/icons/chevron-right';
	import EllipsisIcon from '@lucide/svelte/icons/ellipsis';
	import { Button } from '../../primitives/button/index.js';
	import { Badge } from '../../primitives/badge/index.js';
	import { Input } from '../../primitives/input/index.js';
	import { Skeleton } from '../../primitives/skeleton/index.js';
	import {
		DropdownMenu,
		DropdownMenuContent,
		DropdownMenuItem,
		DropdownMenuSeparator,
		DropdownMenuTrigger
	} from '../../primitives/dropdown-menu/index.js';
	import { MetricTile } from '../metric-tile/index.js';
	import { SegmentedControl } from '../segmented-control/index.js';
	import { SettingsSection } from '../settings-section/index.js';
	import {
		accessGrantStatusLabel,
		accessKeyAssignedLabel,
		accessKeyIsAssigned,
		accessKeyStatusLabel,
		accessPersonPrimary,
		type AccessGrantRow,
		type AccessKeyAction,
		type AccessKeyRow,
		type AccessMetric,
		type AccessViewTab
	} from '../access-shared/index.js';
	import { cn } from '../../lib/utils.js';

	export type AccessHomeCopy = {
		title: string;
		description: string;
		grantAccess: string;
		views: string;
		tabGrants: string;
		tabKeys: string;
		grants: string;
		grantsDescription: string;
		grantsSearch: string;
		grantsSearchPlaceholder: string;
		grantsLoading: string;
		grantsEmpty: string;
		grantsNoMatch: string;
		keys: string;
		keysDescription: string;
		keysSearch: string;
		keysSearchPlaceholder: string;
		keysLoading: string;
		keysEmpty: string;
		keysNoMatch: string;
		person: string;
		resources: string;
		keysCol: string;
		source: string;
		granted: string;
		open: string;
		key: string;
		assigned: string;
		status: string;
		scopes: string;
		expires: string;
		actions: string;
		unassigned: string;
		copy: string;
		editGrants: string;
		never: string;
		pause: string;
		resume: string;
		extend: string;
		reissue: string;
		assign: string;
		revoke: string;
		keysOne: string;
		keysMany: string;
		openGrant: string;
		more: string;
	};

	const DEFAULT_COPY: AccessHomeCopy = {
		title: 'Access',
		description: 'Manage access permissions and keys across all your Apps.',
		grantAccess: '+ Grant Access',
		views: 'Access views',
		tabGrants: 'Grants',
		tabKeys: 'Keys',
		grants: 'Grants',
		grantsDescription:
			'People-first view: who can reach which resources, and how many keys they hold.',
		grantsSearch: 'Search grants by email or name',
		grantsSearchPlaceholder: 'Search by email or name…',
		grantsLoading: 'Loading grants',
		grantsEmpty: 'No grants yet. Grant access to get started.',
		grantsNoMatch: 'No grants match that search.',
		keys: 'Access keys',
		keysDescription:
			'Key-first view: see whether each key is assigned to a person (best practice) or still unassigned.',
		keysSearch: 'Search access keys',
		keysSearchPlaceholder: 'Search by key, hint, or assignee…',
		keysLoading: 'Loading keys',
		keysEmpty: 'No access keys yet. Create or grant access to issue a key.',
		keysNoMatch: 'No keys match that search.',
		person: 'Person',
		resources: 'Resources',
		keysCol: 'Keys',
		source: 'Source',
		granted: 'Granted',
		open: 'Open',
		key: 'Key',
		assigned: 'Assigned to',
		status: 'Status',
		scopes: 'Scopes',
		expires: 'Expires',
		actions: 'Actions',
		unassigned: 'Unassigned',
		copy: 'Copy',
		editGrants: 'Edit grants',
		never: 'Never',
		pause: 'Pause',
		resume: 'Resume',
		extend: 'Extend +30 days',
		reissue: 'Reissue',
		assign: 'Assign person',
		revoke: 'Revoke',
		keysOne: '1 key',
		keysMany: '{{count}} keys',
		openGrant: 'Open grant for {{name}}',
		more: 'More actions for {{name}}'
	};

	interface Props {
		metrics?: AccessMetric[];
		grants?: AccessGrantRow[];
		keys?: AccessKeyRow[];
		loading?: boolean;
		tab?: AccessViewTab;
		class?: string;
		copy?: Partial<AccessHomeCopy>;
		showIntro?: boolean;
		onTabChange?: (tab: AccessViewTab) => void;
		onGrantAccess?: () => void;
		onSelectGrant?: (grant: AccessGrantRow) => void;
		onSelectKey?: (key: AccessKeyRow) => void;
		onKeyAction?: (action: AccessKeyAction, key: AccessKeyRow) => void;
	}

	let {
		metrics = [],
		grants = [],
		keys = [],
		loading = false,
		tab = $bindable<AccessViewTab>('grants'),
		class: className,
		copy,
		showIntro = true,
		onTabChange,
		onGrantAccess,
		onSelectGrant,
		onSelectKey,
		onKeyAction
	}: Props = $props();

	const labels = $derived({ ...DEFAULT_COPY, ...copy });

	let grantQuery = $state('');
	let keyQuery = $state('');

	const filteredGrants = $derived.by(() => {
		const q = grantQuery.trim().toLowerCase();
		if (!q) return grants;
		return grants.filter((g) => {
			if (g.personEmail.toLowerCase().includes(q)) return true;
			if ((g.personName ?? '').toLowerCase().includes(q)) return true;
			if (g.resourcesTitle.toLowerCase().includes(q)) return true;
			return g.resourcesDetail.toLowerCase().includes(q);
		});
	});

	const filteredKeys = $derived.by(() => {
		const q = keyQuery.trim().toLowerCase();
		if (!q) return keys;
		return keys.filter((k) => {
			if (k.id.toLowerCase().includes(q)) return true;
			if (k.label.toLowerCase().includes(q)) return true;
			if ((k.secretHint ?? '').toLowerCase().includes(q)) return true;
			if ((k.assignedEmail ?? '').toLowerCase().includes(q)) return true;
			if ((k.assignedName ?? '').toLowerCase().includes(q)) return true;
			return k.grantsSummary.some((s) => s.toLowerCase().includes(q));
		});
	});

	function setTab(next: string) {
		const value = next === 'keys' ? 'keys' : 'grants';
		tab = value;
		onTabChange?.(value);
	}

	function keyAction(action: AccessKeyAction, key: AccessKeyRow, e?: Event) {
		e?.preventDefault();
		e?.stopPropagation();
		onKeyAction?.(action, key);
	}
</script>

<section
	class={cn('mdf-access', className)}
	aria-labelledby="access-heading"
	data-slot="access-home"
>
	{#if showIntro}
		<header class="mdf-access__header">
			<div class="mdf-access__intro">
				<h1 id="access-heading" class="mdf-access__title">{labels.title}</h1>
				<p class="mdf-access__desc">{labels.description}</p>
			</div>
			<div class="mdf-access__actions">
				<Button size="lg" class="rounded-full px-4 font-semibold" onclick={onGrantAccess}>
					{labels.grantAccess}
				</Button>
			</div>
		</header>
	{/if}

	<div class="mdf-access__kpis">
		{#each metrics as metric (metric.id)}
			<MetricTile
				label={metric.label}
				value={metric.value}
				hint={metric.hint}
				tone={metric.tone ?? 'neutral'}
			/>
		{/each}
	</div>

	<div class="mdf-access__toolbar">
		<SegmentedControl
			bind:value={tab}
			ariaLabel={labels.views}
			options={[
				{ value: 'grants', label: labels.tabGrants },
				{ value: 'keys', label: labels.tabKeys }
			]}
			onValueChange={setTab}
		/>
	</div>

	{#if tab === 'grants'}
		<SettingsSection
			title={labels.grants}
			description={labels.grantsDescription}
			gap="0.85rem"
		>
			<div class="mdf-access__search">
				<Input
					class="h-9 max-w-md w-full"
					type="search"
					placeholder={labels.grantsSearchPlaceholder}
					value={grantQuery}
					aria-label={labels.grantsSearch}
					disabled={loading}
					oninput={(e) => {
						grantQuery = e.currentTarget.value;
					}}
				/>
			</div>

			<div class="mdf-access__table-wrap">
				{#if loading}
					<div class="flex flex-col gap-3 p-4" aria-busy="true" aria-label={labels.grantsLoading}>
						{#each { length: 4 } as _, i (i)}
							<Skeleton class="h-14 w-full" />
						{/each}
					</div>
				{:else}
					<table class="mdf-access__table">
						<thead>
							<tr>
								<th scope="col">{labels.person}</th>
								<th scope="col">{labels.resources}</th>
								<th scope="col">{labels.keysCol}</th>
								<th scope="col">{labels.source}</th>
								<th scope="col">{labels.granted}</th>
								<th scope="col"><span class="sr-only">{labels.open}</span></th>
							</tr>
						</thead>
						<tbody>
							{#each filteredGrants as grant (grant.id)}
								<tr class="mdf-access__row">
									<th scope="row">
										<button
											type="button"
											class="mdf-access__person"
											onclick={() => onSelectGrant?.(grant)}
										>
											<span class="mdf-access__person-name">
												{accessPersonPrimary(grant)}
											</span>
											{#if grant.personName}
												<span class="mdf-access__person-email">{grant.personEmail}</span>
											{/if}
										</button>
										<Badge
											variant="secondary"
											class={cn(
												'rounded-full px-2 font-medium mt-1',
												grant.status === 'active' && 'mdf-access__badge--ok',
												grant.status === 'expiring_soon' && 'mdf-access__badge--warn',
												(grant.status === 'expired' || grant.status === 'revoked') &&
													'mdf-access__badge--bad'
											)}
										>
											{accessGrantStatusLabel(grant.status)}
										</Badge>
									</th>
									<td>
										<p class="mdf-access__res-title">{grant.resourcesTitle}</p>
										<p class="mdf-access__muted">{grant.resourcesDetail}</p>
									</td>
									<td>
										{grant.keyCount === 1
											? labels.keysOne
											: labels.keysMany.replace('{{count}}', String(grant.keyCount))}
									</td>
									<td class="mdf-access__muted">{grant.sourceLabel}</td>
									<td class="mdf-access__muted">{grant.grantedAtLabel}</td>
									<td class="mdf-access__chevron-cell">
										<button
											type="button"
											class="mdf-access__chevron"
											aria-label={labels.openGrant.replace('{{name}}', accessPersonPrimary(grant))}
											onclick={() => onSelectGrant?.(grant)}
										>
											<ChevronRightIcon class="size-5" aria-hidden="true" />
										</button>
									</td>
								</tr>
							{:else}
								<tr>
									<td colspan="6" class="mdf-access__empty">
										{grants.length === 0 ? labels.grantsEmpty : labels.grantsNoMatch}
									</td>
								</tr>
							{/each}
						</tbody>
					</table>
				{/if}
			</div>
		</SettingsSection>
	{:else}
		<SettingsSection
			title={labels.keys}
			description={labels.keysDescription}
			gap="0.85rem"
		>
			<div class="mdf-access__search">
				<Input
					class="h-9 max-w-md w-full"
					type="search"
					placeholder={labels.keysSearchPlaceholder}
					value={keyQuery}
					aria-label={labels.keysSearch}
					disabled={loading}
					oninput={(e) => {
						keyQuery = e.currentTarget.value;
					}}
				/>
			</div>

			<div class="mdf-access__table-wrap">
				{#if loading}
					<div class="flex flex-col gap-3 p-4" aria-busy="true" aria-label={labels.keysLoading}>
						{#each { length: 4 } as _, i (i)}
							<Skeleton class="h-12 w-full" />
						{/each}
					</div>
				{:else}
					<table class="mdf-access__table">
						<thead>
							<tr>
								<th scope="col">{labels.key}</th>
								<th scope="col">{labels.assigned}</th>
								<th scope="col">{labels.status}</th>
								<th scope="col">{labels.scopes}</th>
								<th scope="col">{labels.expires}</th>
								<th scope="col">{labels.actions}</th>
							</tr>
						</thead>
						<tbody>
							{#each filteredKeys as key (key.id)}
								{@const assigned = accessKeyIsAssigned(key)}
								<tr class="mdf-access__row">
									<th scope="row">
										<button
											type="button"
											class="mdf-access__person"
											onclick={() => onSelectKey?.(key)}
										>
											<span class="mdf-access__person-name">{key.label}</span>
											<span class="mdf-access__person-email">
												{key.secretHint ? `•••• ${key.secretHint}` : key.id}
											</span>
										</button>
									</th>
									<td>
										{#if assigned}
											<span class="mdf-access__assignee">{accessKeyAssignedLabel(key)}</span>
											{#if key.assignedName && key.assignedEmail}
												<span class="mdf-access__muted mdf-access__block">
													{key.assignedEmail}
												</span>
											{/if}
										{:else}
											<Badge variant="secondary" class="rounded-full px-2 font-medium">
												{labels.unassigned}
											</Badge>
										{/if}
									</td>
									<td>
										<Badge
											variant="secondary"
											class={cn(
												'rounded-full px-2 font-medium',
												key.status === 'active' && 'mdf-access__badge--ok',
												key.status === 'paused' && 'mdf-access__badge--warn',
												key.status === 'revoked' && 'mdf-access__badge--bad'
											)}
										>
											{accessKeyStatusLabel(key.status)}
										</Badge>
									</td>
									<td class="mdf-access__muted">
										{key.grantsSummary.length
											? key.grantsSummary.join(' · ')
											: '—'}
									</td>
									<td class="mdf-access__muted">{key.expiresAtLabel || labels.never}</td>
									<td>
										<div class="mdf-access__key-actions">
											<Button
												type="button"
												variant="outline"
												size="sm"
												class="rounded-full h-8 px-3 font-semibold"
												disabled={key.status === 'revoked'}
												onclick={(e) => keyAction('copy', key, e)}
											>
												{labels.copy}
											</Button>
											<Button
												type="button"
												variant="outline"
												size="sm"
												class="rounded-full h-8 px-3 font-semibold"
												disabled={key.status === 'revoked'}
												onclick={(e) => keyAction('edit-grants', key, e)}
											>
												{labels.editGrants}
											</Button>
											<DropdownMenu>
												<DropdownMenuTrigger>
													{#snippet child({ props })}
														<Button
															{...props}
															type="button"
															variant="outline"
															size="icon-sm"
															class="rounded-full size-8"
															aria-label={labels.more.replace('{{name}}', key.label)}
															onclick={(e) => e.stopPropagation()}
														>
															<EllipsisIcon class="size-4" aria-hidden="true" />
														</Button>
													{/snippet}
												</DropdownMenuTrigger>
												<DropdownMenuContent align="end" class="w-44 p-1.5">
													{#if key.status === 'active'}
														<DropdownMenuItem
															onclick={() => keyAction('pause', key)}
														>
															{labels.pause}
														</DropdownMenuItem>
													{:else if key.status === 'paused'}
														<DropdownMenuItem
															onclick={() => keyAction('resume', key)}
														>
															{labels.resume}
														</DropdownMenuItem>
													{/if}
													<DropdownMenuItem
														disabled={key.status === 'revoked'}
														onclick={() => keyAction('extend', key)}
													>
														{labels.extend}
													</DropdownMenuItem>
													<DropdownMenuItem
														disabled={key.status === 'revoked'}
														onclick={() => keyAction('reissue', key)}
													>
														{labels.reissue}
													</DropdownMenuItem>
													{#if !assigned}
														<DropdownMenuItem
															disabled={key.status === 'revoked'}
															onclick={() => keyAction('assign', key)}
														>
															{labels.assign}
														</DropdownMenuItem>
													{/if}
													<DropdownMenuSeparator />
													<DropdownMenuItem
														variant="destructive"
														disabled={key.status === 'revoked'}
														onclick={() => keyAction('revoke', key)}
													>
														{labels.revoke}
													</DropdownMenuItem>
												</DropdownMenuContent>
											</DropdownMenu>
										</div>
									</td>
								</tr>
							{:else}
								<tr>
									<td colspan="6" class="mdf-access__empty">
										{keys.length === 0 ? labels.keysEmpty : labels.keysNoMatch}
									</td>
								</tr>
							{/each}
						</tbody>
					</table>
				{/if}
			</div>
		</SettingsSection>
	{/if}
</section>

<style>
	.mdf-access {
		display: flex;
		flex-direction: column;
		gap: 1.5rem;
		width: 100%;
		max-width: 72rem;
	}

	.mdf-access__header {
		display: flex;
		flex-wrap: wrap;
		align-items: flex-start;
		justify-content: space-between;
		gap: 1rem 1.5rem;
	}

	.mdf-access__title {
		margin: 0 0 0.4rem;
		font-size: 1.75rem;
		font-weight: 600;
		letter-spacing: -0.03em;
		color: var(--mdf-foreground);
	}

	.mdf-access__desc {
		margin: 0;
		max-width: 36rem;
		font-size: 0.9375rem;
		color: var(--mdf-muted-foreground);
	}

	.mdf-access__actions {
		display: flex;
		flex-wrap: wrap;
		gap: 0.5rem;
	}

	.mdf-access__kpis {
		display: grid;
		grid-template-columns: repeat(auto-fit, minmax(10rem, 1fr));
		gap: 0.65rem;
	}

	.mdf-access__toolbar {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		gap: 0.75rem;
	}

	.mdf-access__search {
		width: 100%;
	}

	.mdf-access__table-wrap {
		overflow: auto;
		border: 1px solid var(--mdf-border);
		border-radius: 0.875rem;
		background: var(--mdf-surface);
	}

	.mdf-access__table {
		width: 100%;
		border-collapse: collapse;
		font-size: 0.875rem;
	}

	.mdf-access__table th,
	.mdf-access__table td {
		padding: 0.85rem 1rem;
		text-align: left;
		border-bottom: 1px solid var(--mdf-border);
		vertical-align: middle;
	}

	.mdf-access__table thead th {
		font-weight: 500;
		color: var(--mdf-muted-foreground);
		white-space: nowrap;
	}

	.mdf-access__table tbody th {
		font-weight: 600;
	}

	.mdf-access__table tr:last-child td,
	.mdf-access__table tr:last-child th {
		border-bottom: 0;
	}

	.mdf-access__row:hover {
		background: color-mix(in oklch, var(--mdf-muted) 55%, transparent);
	}

	.mdf-access__person {
		display: flex;
		flex-direction: column;
		gap: 0.1rem;
		align-items: flex-start;
		margin: 0;
		padding: 0;
		border: 0;
		background: transparent;
		font: inherit;
		text-align: left;
		cursor: pointer;
		color: inherit;
	}

	.mdf-access__person-name {
		font-weight: 650;
		color: var(--mdf-foreground);
	}

	.mdf-access__person-email,
	.mdf-access__muted {
		font-size: 0.8125rem;
		font-weight: 500;
		color: var(--mdf-muted-foreground);
	}

	.mdf-access__block {
		display: block;
		margin-top: 0.15rem;
	}

	.mdf-access__res-title {
		margin: 0;
		font-weight: 600;
		color: var(--mdf-foreground);
	}

	.mdf-access__res-title + .mdf-access__muted {
		margin: 0.15rem 0 0;
	}

	.mdf-access__assignee {
		font-weight: 600;
		color: var(--mdf-foreground);
	}

	.mdf-access__chevron-cell {
		width: 2.5rem;
	}

	.mdf-access__chevron {
		display: inline-flex;
		align-items: center;
		justify-content: center;
		width: 2rem;
		height: 2rem;
		border: 0;
		border-radius: 9999px;
		background: transparent;
		color: var(--mdf-muted-foreground);
		opacity: 0.55;
		cursor: pointer;
	}

	.mdf-access__row:hover .mdf-access__chevron {
		opacity: 1;
	}

	.mdf-access__key-actions {
		display: inline-flex;
		flex-wrap: wrap;
		align-items: center;
		gap: 0.4rem;
	}

	.mdf-access__empty {
		text-align: center;
		color: var(--mdf-muted-foreground);
		height: 5rem;
	}

	:global(.mdf-access__badge--ok) {
		color: color-mix(in oklch, var(--mdf-primary) 75%, var(--mdf-foreground));
		background: color-mix(in oklch, var(--mdf-primary) 12%, var(--secondary));
	}

	:global(.mdf-access__badge--warn) {
		color: color-mix(in oklch, var(--mdf-foreground) 70%, var(--mdf-danger));
		background: color-mix(in oklch, var(--mdf-danger) 10%, var(--secondary));
	}

	:global(.mdf-access__badge--bad) {
		color: var(--mdf-danger);
		background: color-mix(in oklch, var(--mdf-danger) 12%, var(--secondary));
	}
</style>
