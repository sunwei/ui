<script lang="ts">
	import type { Component } from 'svelte';
	import PaletteIcon from '@lucide/svelte/icons/palette';
	import ImageIcon from '@lucide/svelte/icons/image';
	import ClipboardListIcon from '@lucide/svelte/icons/clipboard-list';
	import LayersIcon from '@lucide/svelte/icons/layers';
	import KeyRoundIcon from '@lucide/svelte/icons/key-round';
	import StoreIcon from '@lucide/svelte/icons/store';
	import { ManagePanel } from '../manage-panel/index.js';
	import { ProjectSummary } from '../project-summary/index.js';
	import { SettingsSection } from '../settings-section/index.js';
	import { SettingsNavCard } from '../settings-nav-card/index.js';

	type IconComponent = Component<{ class?: string; 'aria-hidden'?: boolean | 'true' | 'false' }>;

	export type ManageHubCardId =
		| 'branding'
		| 'theme'
		| 'forms'
		| 'resources'
		| 'access'
		| 'store';

	export type ManageHubCard = {
		id: ManageHubCardId;
		title: string;
		description: string;
		status: string;
	};

	interface Props {
		name: string;
		liveLabel?: string;
		folderPath: string;
		previewSrc?: string;
		favorited?: boolean;
		cards?: ManageHubCard[];
		onClose?: () => void;
		onFavorite?: () => void;
		onOpen?: (id: ManageHubCardId) => void;
	}

	const DEFAULT_CARDS: ManageHubCard[] = [
		{
			id: 'branding',
			title: 'Branding',
			description: 'Title, logo, favicon, and navigation links',
			status: 'Not set'
		},
		{
			id: 'theme',
			title: 'Theme',
			description: 'The look visitors see on this site',
			status: 'Not set'
		},
		{
			id: 'forms',
			title: 'Forms',
			description: 'Create forms that collect visitor contacts',
			status: 'Off'
		},
		{
			id: 'resources',
			title: 'Resources',
			description: 'Named access groups for protected pages and products',
			status: 'Off'
		},
		{
			id: 'access',
			title: 'Access',
			description: 'Create keys, choose resources, and assign optional Audience contacts',
			status: 'Off'
		},
		{
			id: 'store',
			title: 'Store',
			description: 'Sell products and digital goods from this site',
			status: 'Off'
		}
	];

	const ICONS: Record<ManageHubCardId, IconComponent> = {
		branding: ImageIcon,
		theme: PaletteIcon,
		forms: ClipboardListIcon,
		resources: LayersIcon,
		access: KeyRoundIcon,
		store: StoreIcon
	};

	let {
		name,
		liveLabel = 'Live',
		folderPath,
		previewSrc,
		favorited = false,
		cards,
		onClose,
		onFavorite,
		onOpen
	}: Props = $props();

	const items = $derived(cards?.length ? cards : DEFAULT_CARDS);
</script>

<div class="mdf-manage-hub">
	<ManagePanel
		title="Manage"
		showIntro={false}
		showSearch={false}
		breadcrumbs={[{ label: 'Manage' }]}
		{onClose}
	>
		<ProjectSummary {name} {liveLabel} {folderPath} {previewSrc} {favorited} {onFavorite} />

		<SettingsSection
			title="Your app"
			description="Branding, theme, forms, resources, access, and store settings for this site."
		>
			<div class="mdf-manage-hub__grid">
				{#each items as card (card.id)}
					<SettingsNavCard
						icon={ICONS[card.id]}
						title={card.title}
						description={card.description}
						status={card.status}
						onclick={() => onOpen?.(card.id)}
					/>
				{/each}
			</div>
		</SettingsSection>
	</ManagePanel>
</div>

<style>
	.mdf-manage-hub {
		display: flex;
		flex-direction: column;
		height: 100%;
		min-height: 0;
	}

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
