<script lang="ts">
	import GlobeIcon from '@lucide/svelte/icons/globe';
	import EyeIcon from '@lucide/svelte/icons/eye';
	import UsersIcon from '@lucide/svelte/icons/users';
	import LayersIcon from '@lucide/svelte/icons/layers';
	import BellIcon from '@lucide/svelte/icons/bell';
	import type { Component } from 'svelte';
	import { ManagePanel } from '@mdfriday/ui/manage-panel';
	import { SettingsSection } from '@mdfriday/ui/settings-section';
	import { ProjectSummary } from '@mdfriday/ui/project-summary';
	import { SettingsNavCard } from '@mdfriday/ui/settings-nav-card';
	import {
		MANAGE_HUB_CARDS,
		MANAGE_PROJECT,
		type ManagePageKey,
		type ManageProjectFixture
	} from '../../fixtures/manage.js';

	type IconComponent = Component<{ class?: string; 'aria-hidden'?: boolean | 'true' | 'false' }>;

	const ICONS: Record<(typeof MANAGE_HUB_CARDS)[number]['icon'], IconComponent> = {
		globe: GlobeIcon,
		eye: EyeIcon,
		users: UsersIcon,
		layers: LayersIcon,
		bell: BellIcon
	};

	interface Props {
		project?: ManageProjectFixture;
		favorited?: boolean;
		onClose?: () => void;
		onFavorite?: () => void;
		onOpen?: (page: ManagePageKey) => void;
	}

	let {
		project = MANAGE_PROJECT,
		favorited = false,
		onClose,
		onFavorite,
		onOpen
	}: Props = $props();

	function openCard(id: ManagePageKey) {
		// Hub cards that already have detail pages in the playground.
		if (id === 'name-address' || id === 'notifications' || id === 'general' || id === 'branding') {
			onOpen?.(id);
		}
	}
</script>

<ManagePanel title="Manage" showIntro={false} breadcrumbs={[{ label: 'Manage' }]} {onClose}>
	<ProjectSummary
		name={project.name}
		liveLabel={project.liveLabel}
		folderPath={project.folderPath}
		previewSrc={project.previewSrc}
		{favorited}
		{onFavorite}
	/>

	<SettingsSection
		title="Your app"
		description="Settings that affect how the app looks, who can use it, and how it gets updated."
	>
		<div class="mdf-manage-hub__grid">
			{#each MANAGE_HUB_CARDS as card (card.id)}
				<SettingsNavCard
					icon={ICONS[card.icon]}
					title={card.title}
					description={card.description}
					status={card.status}
					onclick={() => openCard(card.id)}
				/>
			{/each}
		</div>
	</SettingsSection>
</ManagePanel>

<style>
	.mdf-manage-hub__grid {
		display: grid;
		grid-template-columns: 1fr;
		gap: 0.75rem;
	}

	@media (min-width: 720px) {
		.mdf-manage-hub__grid {
			grid-template-columns: repeat(2, minmax(0, 1fr));
		}
	}
</style>
