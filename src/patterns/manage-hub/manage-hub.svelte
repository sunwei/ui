<script lang="ts">
	import type { Component } from 'svelte';
	import PaletteIcon from '@lucide/svelte/icons/palette';
	import ImageIcon from '@lucide/svelte/icons/image';
	import ClipboardListIcon from '@lucide/svelte/icons/clipboard-list';
	import LayersIcon from '@lucide/svelte/icons/layers';
	import KeyRoundIcon from '@lucide/svelte/icons/key-round';
	import StoreIcon from '@lucide/svelte/icons/store';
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

	export type ManageHubCopy = {
		title: string;
		breadcrumb: string;
		liveLabel: string;
		sectionTitle: string;
		sectionDescription: string;
		closeLabel: string;
		searchPlaceholder: string;
		brandingTitle: string;
		brandingDescription: string;
		brandingStatus: string;
		themeTitle: string;
		themeDescription: string;
		themeStatus: string;
		formsTitle: string;
		formsDescription: string;
		formsStatus: string;
		resourcesTitle: string;
		resourcesDescription: string;
		resourcesStatus: string;
		accessTitle: string;
		accessDescription: string;
		accessStatus: string;
		storeTitle: string;
		storeDescription: string;
		storeStatus: string;
		favoriteLabel: string;
		unfavoriteLabel: string;
	};

	const DEFAULT_COPY: ManageHubCopy = {
		title: 'Manage',
		breadcrumb: 'Manage',
		liveLabel: 'Live',
		sectionTitle: 'Your app',
		sectionDescription:
			'Branding, theme, forms, resources, access, and store settings for this site.',
		closeLabel: 'Back to the preview',
		searchPlaceholder: 'Find a setting',
		brandingTitle: 'Branding',
		brandingDescription: 'Title, logo, favicon, and navigation links',
		brandingStatus: 'Not set',
		themeTitle: 'Theme',
		themeDescription: 'The look visitors see on this site',
		themeStatus: 'Not set',
		formsTitle: 'Forms',
		formsDescription: 'Create forms that collect visitor contacts',
		formsStatus: 'Off',
		resourcesTitle: 'Resources',
		resourcesDescription: 'Named access groups for protected pages and products',
		resourcesStatus: 'Off',
		accessTitle: 'Access',
		accessDescription: 'Create keys, choose resources, and assign optional Audience contacts',
		accessStatus: 'Off',
		storeTitle: 'Store',
		storeDescription: 'Sell products and digital goods from this site',
		storeStatus: 'Off',
		favoriteLabel: 'Add to favorites',
		unfavoriteLabel: 'Remove from favorites'
	};

	interface Props {
		name: string;
		liveLabel?: string;
		folderPath: string;
		previewSrc?: string;
		favorited?: boolean;
		showFavorite?: boolean;
		cards?: ManageHubCard[];
		copy?: Partial<ManageHubCopy>;
		onClose?: () => void;
		onFavorite?: () => void;
		onOpen?: (id: ManageHubCardId) => void;
	}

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
		liveLabel,
		folderPath,
		previewSrc,
		favorited = false,
		showFavorite = true,
		cards,
		copy,
		onClose,
		onFavorite,
		onOpen
	}: Props = $props();

	const labels = $derived({ ...DEFAULT_COPY, ...copy });

	const defaultCards = $derived<ManageHubCard[]>([
		{
			id: 'branding',
			title: labels.brandingTitle,
			description: labels.brandingDescription,
			status: labels.brandingStatus
		},
		{
			id: 'theme',
			title: labels.themeTitle,
			description: labels.themeDescription,
			status: labels.themeStatus
		},
		{
			id: 'forms',
			title: labels.formsTitle,
			description: labels.formsDescription,
			status: labels.formsStatus
		},
		{
			id: 'resources',
			title: labels.resourcesTitle,
			description: labels.resourcesDescription,
			status: labels.resourcesStatus
		},
		{
			id: 'access',
			title: labels.accessTitle,
			description: labels.accessDescription,
			status: labels.accessStatus
		},
		{
			id: 'store',
			title: labels.storeTitle,
			description: labels.storeDescription,
			status: labels.storeStatus
		}
	]);

	const items = $derived(cards?.length ? cards : defaultCards);
	const summaryLive = $derived(liveLabel ?? labels.liveLabel);
</script>

<div class="mdf-manage-hub">
			<ProjectSummary
			{name}
			liveLabel={summaryLive}
			{folderPath}
			{previewSrc}
			{favorited}
			{showFavorite}
			favoriteCopy={{
				favoriteLabel: labels.favoriteLabel,
				unfavoriteLabel: labels.unfavoriteLabel
			}}
			{onFavorite}
		/>

		<SettingsSection
			class="mdf-manage-hub__section"
			title={labels.sectionTitle}
			description={labels.sectionDescription}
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
	
</div>

<style>
	.mdf-manage-hub {
		display: flex;
		flex-direction: column;
		height: 100%;
		min-height: 0;
	}

	.mdf-manage-hub :global(.mdf-manage-hub__section) {
		margin-top: 2rem;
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
