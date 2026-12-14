<script lang="ts">
	import { MdfUI } from '@mdfriday/ui/root';
	import { StudioTopbar } from '@mdfriday/ui/studio-topbar';
	import { DEFAULT_NAMESERVERS, type DomainItem } from '@mdfriday/ui/domains-shared';
	import AppsListPage from './pages/AppsListPage.svelte';
	import DomainsListPage from './pages/DomainsListPage.svelte';
	import DomainSetupPage from './pages/DomainSetupPage.svelte';
	import DomainDetailsPage from './pages/DomainDetailsPage.svelte';
	import AgentRunPage from './pages/AgentRunPage.svelte';
	import {
		APPS_FIXTURES,
		APPS_FIXTURE_LABELS,
		SAMPLE_DOMAINS,
		DOMAINS_FIXTURE_LABELS,
		AGENT_RUN_FIXTURES,
		AGENT_RUN_FIXTURE_LABELS,
		type AppsFixtureKey,
		type DomainsFixtureKey,
		type AgentRunFixtureKey
	} from './fixtures/index.js';

	const webThemes = ['default', 'slate', 'zinc', 'stone', 'neutral', 'glass'] as const;
	type WebTheme = (typeof webThemes)[number];
	type NavKey = 'apps' | 'domains';
	type AppsView = { name: 'list' } | { name: 'agent-run'; appId: string };
	type DomainsView =
		| { name: 'list' }
		| { name: 'setup' }
		| { name: 'setupVerified'; domain: string }
		| { name: 'setupDns'; domain: string }
		| { name: 'details'; domainId: string };

	let theme = $state<WebTheme>('slate');
	let nav = $state<NavKey>('apps');
	let appsView = $state<AppsView>({ name: 'list' });
	let domainsView = $state<DomainsView>({ name: 'list' });

	let appsFixture = $state<AppsFixtureKey>('populated');
	let domainsFixture = $state<DomainsFixtureKey>('empty');
	let agentFixture = $state<AgentRunFixtureKey>('publishOff');

	let apps = $state(structuredClone(APPS_FIXTURES.populated));
	let domains = $state<DomainItem[]>([]);
	let domainsLoading = $state(false);

	let prompt = $state(AGENT_RUN_FIXTURES.publishOff.prompt);
	let showCallout = $state(AGENT_RUN_FIXTURES.publishOff.showCallout);
	let chatCollapsed = $state(AGENT_RUN_FIXTURES.publishOff.chatCollapsed);

	const themeOptions = webThemes.map((id) => ({
		id,
		label: id[0].toUpperCase() + id.slice(1)
	}));

	const activeApp = $derived(
		appsView.name === 'agent-run' ? apps.find((a) => a.id === appsView.appId) : undefined
	);
	const activeDomain = $derived(
		domainsView.name === 'details'
			? domains.find((d) => d.id === domainsView.domainId)
			: undefined
	);
	const inAgentRun = $derived(nav === 'apps' && appsView.name === 'agent-run' && !!activeApp);
	const agentUi = $derived(AGENT_RUN_FIXTURES[agentFixture]);

	function applyAppsFixture(key: AppsFixtureKey) {
		appsFixture = key;
		apps = structuredClone(APPS_FIXTURES[key]);
		appsView = { name: 'list' };
		nav = 'apps';
	}

	function applyDomainsFixture(key: DomainsFixtureKey) {
		domainsFixture = key;
		nav = 'domains';
		domainsView = { name: 'list' };
		if (key === 'loading') {
			domains = structuredClone(SAMPLE_DOMAINS);
			domainsLoading = true;
			window.setTimeout(() => {
				if (domainsFixture === 'loading') {
					domainsLoading = false;
					domainsFixture = 'populated';
				}
			}, 1400);
			return;
		}
		domainsLoading = false;
		domains = key === 'empty' ? [] : structuredClone(SAMPLE_DOMAINS);
	}

	function applyAgentFixture(key: AgentRunFixtureKey) {
		agentFixture = key;
		const fx = AGENT_RUN_FIXTURES[key];
		prompt = fx.prompt;
		showCallout = fx.showCallout;
		chatCollapsed = fx.chatCollapsed;
		if (!apps.length) apps = structuredClone(APPS_FIXTURES.single);
		const id = apps[0]?.id ?? 'genuine-nasturtium-0513ac';
		nav = 'apps';
		appsView = { name: 'agent-run', appId: id };
	}

	function toggleFavorite(id: string) {
		apps = apps.map((app) =>
			app.id === id ? { ...app, favorited: !app.favorited } : app
		);
	}

	function goDomains() {
		nav = 'domains';
		appsView = { name: 'list' };
		if (domainsFixture === 'empty' && domains.length === 0) {
			domainsLoading = true;
			window.setTimeout(() => {
				domainsLoading = false;
			}, 900);
		}
		domainsView = { name: 'list' };
	}

	function goApps() {
		nav = 'apps';
		appsView = { name: 'list' };
	}

	function openAgentRun(appId: string) {
		nav = 'apps';
		appsView = { name: 'agent-run', appId };
		const fx = AGENT_RUN_FIXTURES[agentFixture];
		prompt = fx.prompt;
		showCallout = fx.showCallout;
		chatCollapsed = fx.chatCollapsed;
	}

	function addDomainFromSetup(name: string) {
		const id = name;
		if (!domains.some((d) => d.id === id)) {
			domains = [
				...domains,
				{
					id,
					name,
					type: 'DNS only',
					status: '',
					nameservers: [...DEFAULT_NAMESERVERS],
					recordCount: 0,
					addedAtLabel: 'Added to MDFriday just now',
					providerNote: 'Registered through an external provider.'
				}
			];
		}
		domainsFixture = 'populated';
		domainsView = { name: 'list' };
		nav = 'domains';
	}

	function deleteDomain(id: string) {
		domains = domains.filter((d) => d.id !== id);
		domainsView = { name: 'list' };
		if (domains.length === 0) domainsFixture = 'empty';
	}

	async function copyPreview(url: string) {
		try {
			await navigator.clipboard.writeText(url);
		} catch {
			/* ignore */
		}
	}
</script>

<MdfUI {theme} class="shell {inAgentRun ? 'shell--workspace' : ''}">
	{#if !inAgentRun}
		<div class="fixtures" role="region" aria-label="Demo fixtures">
			<label>
				Apps
				<select
					value={appsFixture}
					onchange={(e) => applyAppsFixture(e.currentTarget.value as AppsFixtureKey)}
				>
					{#each Object.entries(APPS_FIXTURE_LABELS) as [key, label]}
						<option value={key}>{label}</option>
					{/each}
				</select>
			</label>
			<label>
				Domains
				<select
					value={domainsFixture}
					onchange={(e) => applyDomainsFixture(e.currentTarget.value as DomainsFixtureKey)}
				>
					{#each Object.entries(DOMAINS_FIXTURE_LABELS) as [key, label]}
						<option value={key}>{label}</option>
					{/each}
				</select>
			</label>
			<label>
				Agent run
				<select
					value={agentFixture}
					onchange={(e) => applyAgentFixture(e.currentTarget.value as AgentRunFixtureKey)}
				>
					{#each Object.entries(AGENT_RUN_FIXTURE_LABELS) as [key, label]}
						<option value={key}>{label}</option>
					{/each}
				</select>
			</label>
		</div>
	{/if}

	{#if inAgentRun && activeApp}
		<AgentRunPage
			projectId={activeApp.id}
			projectName={activeApp.name}
			host={activeApp.url}
			favorited={activeApp.favorited}
			projects={apps.map((a) => ({ id: a.id, name: a.name }))}
			previewUrl={agentUi.previewUrl}
			publishEnabled={agentUi.publishEnabled}
			publishHint={agentUi.publishHint}
			creditsLabel={agentUi.creditsLabel}
			themes={themeOptions}
			theme={theme}
			bind:prompt
			bind:showCallout
			bind:chatCollapsed
			onBack={goApps}
			onToggleFavorite={() => toggleFavorite(activeApp.id)}
			onSelectProject={(id) => openAgentRun(id)}
			onCopyLink={() => copyPreview(agentUi.previewUrl)}
			onVisit={() => window.open(`https://${activeApp.url}/`, '_blank', 'noreferrer')}
			onPublish={() => {}}
			onPromptSubmit={() => {}}
			onThemeChange={(id) => {
				if ((webThemes as readonly string[]).includes(id)) theme = id as WebTheme;
			}}
		/>
	{:else}
		<StudioTopbar
			activeNav={nav}
			theme={theme}
			themes={themeOptions}
			userEmail="wayde.sun@gmail.com"
			userInitials="WS"
			onNavigate={(key) => (key === 'domains' ? goDomains() : goApps())}
			onThemeChange={(id) => {
				if ((webThemes as readonly string[]).includes(id)) theme = id as WebTheme;
			}}
		/>

		<main class="main">
			{#if nav === 'apps'}
				<AppsListPage
					{apps}
					emptyMessage="No apps yet. Create or import a project to get started."
					onFavorite={toggleFavorite}
					onOpen={openAgentRun}
					onNewVersion={openAgentRun}
				/>
			{:else if domainsView.name === 'list'}
				<DomainsListPage
					{domains}
					loading={domainsLoading}
					onAddDns={() => (domainsView = { name: 'setup' })}
					onBuy={() => {}}
					onSelect={(d) => (domainsView = { name: 'details', domainId: d.id })}
				/>
			{:else if domainsView.name === 'setup'}
				<DomainSetupPage
					phase="enter"
					onBackToList={() => (domainsView = { name: 'list' })}
					onVerified={(domain) => (domainsView = { name: 'setupVerified', domain })}
				/>
			{:else if domainsView.name === 'setupVerified'}
				<DomainSetupPage
					phase="verified"
					domain={domainsView.domain}
					onBackToList={() => (domainsView = { name: 'list' })}
					onTryAnother={() => (domainsView = { name: 'setup' })}
					onAddDomain={(domain) => (domainsView = { name: 'setupDns', domain })}
				/>
			{:else if domainsView.name === 'setupDns'}
				{@const setupDomain = domainsView.domain}
				<DomainSetupPage
					phase="nameservers"
					domain={setupDomain}
					onBackToList={() => (domainsView = { name: 'list' })}
					onStepEnter={() => (domainsView = { name: 'setupVerified', domain: setupDomain })}
					onDone={addDomainFromSetup}
				/>
			{:else if domainsView.name === 'details' && activeDomain}
				<DomainDetailsPage
					domain={activeDomain}
					onBack={() => (domainsView = { name: 'list' })}
					onDelete={() => deleteDomain(activeDomain.id)}
					onAddRecord={() => {}}
				/>
			{/if}
		</main>
	{/if}
</MdfUI>

<style>
	.fixtures {
		display: flex;
		flex-wrap: wrap;
		gap: 0.65rem 1rem;
		align-items: center;
		padding: 0.45rem 1.25rem;
		border-bottom: 1px dashed color-mix(in oklch, var(--foreground, #0f172a) 18%, transparent);
		background: color-mix(in oklch, var(--muted, #f1f5f9) 70%, #fff);
		font-size: 0.75rem;
	}

	.fixtures label {
		display: inline-flex;
		align-items: center;
		gap: 0.35rem;
		color: var(--muted-foreground, #64748b);
	}

	.fixtures select {
		font: inherit;
		font-size: 0.75rem;
		padding: 0.2rem 0.4rem;
		border-radius: 0.35rem;
		border: 1px solid var(--border, #e2e8f0);
		background: var(--background, #fff);
		color: var(--foreground, #0f172a);
	}
</style>
