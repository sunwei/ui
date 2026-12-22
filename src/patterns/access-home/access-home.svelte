<script lang="ts">
	import ChevronRightIcon from '@lucide/svelte/icons/chevron-right';
	import EllipsisIcon from '@lucide/svelte/icons/ellipsis';
	import LoaderCircleIcon from '@lucide/svelte/icons/loader-circle';
	import CopyIcon from '@lucide/svelte/icons/copy';
	import { Button } from '../../primitives/button/index.js';
	import {
		Dialog,
		DialogContent,
		DialogDescription,
		DialogFooter,
		DialogHeader,
		DialogTitle
	} from '../../primitives/dialog/index.js';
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
		suspend: string;
		resume: string;
		extend: string;
		reissue: string;
		assign: string;
		revoke: string;
		keysOne: string;
		keysMany: string;
		openGrant: string;
		more: string;
		extendTitle: string;
		extendDescription: string;
		expiresOn: string;
		extendConfirm: string;
		extendDateInvalid: string;
		reissueTitle: string;
		reissueDescription: string;
		reissueConfirm: string;
		revokeTitle: string;
		revokeDescription: string;
		revokeConfirm: string;
		issuedTitle: string;
		issuedDescription: string;
		copyKey: string;
		copied: string;
		done: string;
		cancel: string;
		working: string;
		actionFailed: string;
		copyFailed: string;
		statusActive: string;
		statusPending: string;
		statusExpired: string;
		statusRevoked: string;
		statusExpiring: string;
		statusPaused: string;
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
		suspend: 'Suspend',
		resume: 'Resume',
		extend: 'Extend',
		reissue: 'Reissue',
		assign: 'Assign person',
		revoke: 'Revoke',
		keysOne: '1 key',
		keysMany: '{{count}} keys',
		openGrant: 'Open grant for {{name}}',
		more: 'More actions for {{name}}',
		extendTitle: 'Extend expiry',
		extendDescription: 'Choose the new expiration date for {{name}}.',
		expiresOn: 'Expires on',
		extendConfirm: 'Extend',
		extendDateInvalid: 'Choose today or a later date.',
		reissueTitle: 'Reissue key?',
		reissueDescription:
			'The current key stops working immediately and is replaced by a new key. Resources and assignment stay the same.',
		reissueConfirm: 'Reissue',
		revokeTitle: 'Revoke key?',
		revokeDescription: 'This cannot be undone. {{name}} will no longer unlock its resources.',
		revokeConfirm: 'Revoke',
		issuedTitle: 'New key issued',
		issuedDescription: 'Copy the new key now.',
		copyKey: 'Copy key',
		copied: 'Copied',
		done: 'Done',
		cancel: 'Cancel',
		working: 'Working…',
		actionFailed: 'The action could not be completed.',
		copyFailed: 'Could not copy the key.',
		statusActive: 'Active',
		statusPending: 'Pending',
		statusExpired: 'Expired',
		statusRevoked: 'Revoked',
		statusExpiring: 'Expiring soon',
		statusPaused: 'Paused'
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
		onKeyAction?: (action: AccessKeyAction, key: AccessKeyRow) => void | Promise<unknown>;
		onExtendKey?: (
			key: AccessKeyRow,
			expiresOn: string
		) => Promise<AccessKeyActionResult> | AccessKeyActionResult;
		onReissueKey?: (key: AccessKeyRow) => Promise<AccessKeyReissueResult> | AccessKeyReissueResult;
		onRevokeKey?: (key: AccessKeyRow) => Promise<AccessKeyActionResult> | AccessKeyActionResult;
	}

	export type AccessKeyActionResult = { ok: true } | { ok: false; message?: string };
	export type AccessKeyReissueResult =
		| { ok: true; secret?: string; secretGrouped?: string }
		| { ok: false; message?: string };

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
		onKeyAction,
		onExtendKey,
		onReissueKey,
		onRevokeKey
	}: Props = $props();

	const labels = $derived({ ...DEFAULT_COPY, ...copy });
	const statusCopy = $derived({
		active: labels.statusActive,
		pending: labels.statusPending,
		expired: labels.statusExpired,
		revoked: labels.statusRevoked,
		expiring_soon: labels.statusExpiring,
		paused: labels.statusPaused
	});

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
		void onKeyAction?.(action, key);
	}

	let dialogAction = $state<'extend' | 'reissue' | 'revoke' | 'issued' | null>(null);
	let dialogKey = $state<AccessKeyRow | null>(null);
	let extendDate = $state('');
	let actionBusy = $state(false);
	let actionError = $state('');
	let issuedSecret = $state('');
	let issuedGrouped = $state('');
	let issuedCopied = $state(false);
	let dialogOpen = $state(false);

	const today = $derived.by(() => {
		const now = new Date();
		const month = String(now.getMonth() + 1).padStart(2, '0');
		const day = String(now.getDate()).padStart(2, '0');
		return `${now.getFullYear()}-${month}-${day}`;
	});

	function dateInputValue(timestamp?: number | null): string {
		if (!timestamp) return '';
		const date = new Date(timestamp);
		if (Number.isNaN(date.getTime())) return '';
		const month = String(date.getMonth() + 1).padStart(2, '0');
		const day = String(date.getDate()).padStart(2, '0');
		return `${date.getFullYear()}-${month}-${day}`;
	}

	function openAction(action: 'extend' | 'reissue' | 'revoke', key: AccessKeyRow) {
		dialogAction = action;
		dialogKey = key;
		actionError = '';
		issuedSecret = '';
		issuedGrouped = '';
		issuedCopied = false;
		if (action === 'extend') {
			const current = dateInputValue(key.expiresAt);
			if (current && current >= today) {
				extendDate = current;
			} else {
				const next = new Date();
				next.setDate(next.getDate() + 30);
				extendDate = dateInputValue(next.getTime());
			}
		}
		dialogOpen = true;
	}

	function closeDialog() {
		if (actionBusy) return;
		dialogOpen = false;
		dialogAction = null;
		dialogKey = null;
	}

	async function confirmDialog() {
		const key = dialogKey;
		const action = dialogAction;
		if (!key || !action || actionBusy) return;
		if (action === 'extend' && (!extendDate || extendDate < today)) {
			actionError = labels.extendDateInvalid;
			return;
		}
		actionBusy = true;
		actionError = '';
		try {
			if (action === 'extend') {
				const result = await onExtendKey?.(key, extendDate);
				if (result && result.ok === false) {
					actionError = result.message || labels.actionFailed;
					return;
				}
				dialogOpen = false;
			} else if (action === 'reissue') {
				const result = await onReissueKey?.(key);
				if (result && result.ok === false) {
					actionError = result.message || labels.actionFailed;
					return;
				}
				if (result && result.ok && result.secret) {
					issuedSecret = result.secret;
					issuedGrouped = result.secretGrouped || result.secret;
					dialogAction = 'issued';
					return;
				}
				dialogOpen = false;
			} else if (action === 'revoke') {
				const result = await onRevokeKey?.(key);
				if (result && result.ok === false) {
					actionError = result.message || labels.actionFailed;
					return;
				}
				dialogOpen = false;
			}
		} catch (error) {
			actionError = error instanceof Error ? error.message : labels.actionFailed;
		} finally {
			actionBusy = false;
		}
	}

	async function copyIssued() {
		if (!issuedSecret) return;
		try {
			await navigator.clipboard.writeText(issuedSecret);
			issuedCopied = true;
		} catch {
			actionError = labels.copyFailed;
		}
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
											{accessGrantStatusLabel(grant.status, statusCopy)}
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
											{accessKeyStatusLabel(key.status, statusCopy)}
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
												variant="secondary"
												size="sm"
												class="mdf-access__action-button rounded-full h-8 px-3 font-semibold"
												disabled={key.status === 'revoked' || actionBusy}
												onclick={(e) => keyAction('copy', key, e)}
											>
												{labels.copy}
											</Button>
											<DropdownMenu>
												<DropdownMenuTrigger>
													{#snippet child({ props })}
														<Button
															{...props}
															type="button"
															variant="secondary"
															size="icon-sm"
															class="mdf-access__action-button rounded-full size-8"
															disabled={key.status === 'revoked' || actionBusy}
															aria-label={labels.more.replace('{{name}}', key.label)}
															onclick={(e) => e.stopPropagation()}
														>
															<EllipsisIcon class="size-4" aria-hidden="true" />
														</Button>
													{/snippet}
												</DropdownMenuTrigger>
												<DropdownMenuContent align="end" class="w-44 p-1.5">
													<DropdownMenuItem
														disabled={key.status === 'revoked'}
														onclick={() => openAction('extend', key)}
													>
														{labels.extend}
													</DropdownMenuItem>
													{#if key.status === 'paused'}
														<DropdownMenuItem onclick={() => keyAction('resume', key)}>
															{labels.resume}
														</DropdownMenuItem>
													{:else}
														<DropdownMenuItem
															disabled={key.status === 'revoked'}
															onclick={() => keyAction('pause', key)}
														>
															{labels.suspend}
														</DropdownMenuItem>
													{/if}
													<DropdownMenuItem
														disabled={key.status === 'revoked'}
														onclick={() => openAction('reissue', key)}
													>
														{labels.reissue}
													</DropdownMenuItem>
													<DropdownMenuSeparator />
													<DropdownMenuItem
														variant="destructive"
														disabled={key.status === 'revoked'}
														onclick={() => openAction('revoke', key)}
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

	<Dialog
		bind:open={dialogOpen}
		onOpenChange={(next) => {
			if (!next && actionBusy) {
				dialogOpen = true;
				return;
			}
			if (!next) {
				dialogAction = null;
				dialogKey = null;
			}
		}}
	>
		<DialogContent class="mdf-access-dialog" showCloseButton={!actionBusy}>
			{#if dialogAction === 'extend'}
				<DialogHeader>
					<DialogTitle>{labels.extendTitle}</DialogTitle>
					<DialogDescription>
						{labels.extendDescription.replace('{{name}}', dialogKey?.label ?? '')}
					</DialogDescription>
				</DialogHeader>
				<label class="mdf-access-dialog__field">
					<span>{labels.expiresOn}</span>
					<Input
						class="h-10 rounded-full w-full"
						type="date"
						min={today}
						value={extendDate}
						disabled={actionBusy}
						oninput={(e) => (extendDate = e.currentTarget.value)}
					/>
				</label>
			{:else if dialogAction === 'reissue'}
				<DialogHeader>
					<DialogTitle>{labels.reissueTitle}</DialogTitle>
					<DialogDescription>{labels.reissueDescription}</DialogDescription>
				</DialogHeader>
			{:else if dialogAction === 'revoke'}
				<DialogHeader>
					<DialogTitle>{labels.revokeTitle}</DialogTitle>
					<DialogDescription>
						{labels.revokeDescription.replace('{{name}}', dialogKey?.label ?? '')}
					</DialogDescription>
				</DialogHeader>
			{:else if dialogAction === 'issued'}
				<DialogHeader>
					<DialogTitle>{labels.issuedTitle}</DialogTitle>
					<DialogDescription>{labels.issuedDescription}</DialogDescription>
				</DialogHeader>
				<div class="mdf-access-dialog__secret">
					<code>{issuedGrouped}</code>
					<Button
						type="button"
						variant="secondary"
						size="sm"
						class="rounded-full"
						onclick={() => void copyIssued()}
					>
						<CopyIcon class="size-4" aria-hidden="true" />
						{issuedCopied ? labels.copied : labels.copyKey}
					</Button>
				</div>
			{/if}
			{#if actionError}
				<p class="mdf-access-dialog__error" role="alert">{actionError}</p>
			{/if}
			<DialogFooter class="mdf-access-dialog__footer">
				{#if dialogAction === 'issued'}
					<Button type="button" class="rounded-full" onclick={() => (dialogOpen = false)}>
						{labels.done}
					</Button>
				{:else}
					<Button
						type="button"
						variant="secondary"
						class="rounded-full"
						disabled={actionBusy}
						onclick={closeDialog}
					>
						{labels.cancel}
					</Button>
					<Button
						type="button"
						variant={dialogAction === 'revoke' ? 'destructive' : 'default'}
						class="rounded-full"
						disabled={actionBusy || (dialogAction === 'extend' && !extendDate)}
						aria-busy={actionBusy}
						onclick={() => void confirmDialog()}
					>
						{#if actionBusy}
							<LoaderCircleIcon class="mdf-access-dialog__spinner size-4" aria-hidden="true" />
							{labels.working}
						{:else if dialogAction === 'extend'}
							{labels.extendConfirm}
						{:else if dialogAction === 'reissue'}
							{labels.reissueConfirm}
						{:else}
							{labels.revokeConfirm}
						{/if}
					</Button>
				{/if}
			</DialogFooter>
		</DialogContent>
	</Dialog>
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

	.mdf-access__key-actions :global(.mdf-access__action-button) {
		background-color: var(--mdf-surface-secondary) !important;
		color: var(--mdf-foreground) !important;
		border-color: var(--mdf-border) !important;
		box-shadow: none !important;
	}

	.mdf-access__key-actions :global(.mdf-access__action-button:hover),
	.mdf-access__key-actions :global(.mdf-access__action-button[aria-expanded='true']) {
		background-color: var(--mdf-hover-background, var(--mdf-surface-secondary)) !important;
		color: var(--mdf-foreground) !important;
	}

	.mdf-access-dialog__field {
		display: flex;
		flex-direction: column;
		gap: 0.4rem;
		color: var(--mdf-foreground);
		font-size: 0.875rem;
	}

	.mdf-access-dialog__secret {
		display: flex;
		align-items: center;
		justify-content: space-between;
		gap: 0.75rem;
		padding: 0.75rem 0.9rem;
		border: 1px solid var(--mdf-border);
		border-radius: 0.75rem;
		background: var(--mdf-surface-secondary);
	}

	.mdf-access-dialog__secret code {
		min-width: 0;
		overflow-wrap: anywhere;
		font-size: 0.9rem;
		color: var(--mdf-foreground);
		background: transparent;
	}

	.mdf-access-dialog__error {
		margin: 0;
		color: var(--mdf-danger, var(--mdf-destructive));
		font-size: 0.875rem;
	}

	:global(.mdf-access-dialog__footer) {
		flex-direction: row;
		justify-content: flex-end;
		gap: 0.5rem;
	}

	:global(.mdf-access-dialog__spinner) {
		animation: mdf-access-dialog-spin 0.8s linear infinite;
	}

	@keyframes mdf-access-dialog-spin {
		to {
			transform: rotate(360deg);
		}
	}

	:global(.mdf-access-dialog [data-slot='dialog-close']),
	:global(.mdf-access-dialog [data-slot='dialog-close']:focus),
	:global(.mdf-access-dialog [data-slot='dialog-close']:focus-visible) {
		background-color: transparent;
		background-image: none;
		box-shadow: none;
		color: var(--mdf-muted-foreground);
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
