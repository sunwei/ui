<script lang="ts">
	import StarIcon from '@lucide/svelte/icons/star';
	import ChevronsUpDownIcon from '@lucide/svelte/icons/chevrons-up-down';
	import { Button } from '../../primitives/button/index.js';
	import {
		DropdownMenu,
		DropdownMenuContent,
		DropdownMenuItem,
		DropdownMenuLabel,
		DropdownMenuSeparator,
		DropdownMenuTrigger
	} from '../../primitives/dropdown-menu/index.js';
	import { cn } from '../../lib/utils.js';

	export type ProjectSwitcherOption = {
		id: string;
		name: string;
	};

	interface Props {
		projectId: string;
		projectName: string;
		projects?: ProjectSwitcherOption[];
		favorited?: boolean;
		showFavorite?: boolean;
		class?: string;
		onSelect?: (id: string) => void;
		onToggleFavorite?: () => void;
		switchLabel?: string;
		favoriteLabel?: string;
		unfavoriteLabel?: string;
	}

	let {
		projectId,
		projectName,
		projects = [],
		favorited = false,
		showFavorite = true,
		class: className,
		onSelect,
		onToggleFavorite,
		switchLabel = 'Switch project',
		favoriteLabel = 'Add to favorites',
		unfavoriteLabel = 'Remove from favorites'
	}: Props = $props();

	const projectList = $derived(
		projects.length ? projects : [{ id: projectId, name: projectName }]
	);
</script>

<div class={cn('mdf-project-switcher', className)} data-slot="project-switcher">
	<DropdownMenu>
		<DropdownMenuTrigger>
			{#snippet child({ props })}
				<Button
					{...props}
					variant="ghost"
					size="sm"
					class="rounded-[9px] h-9 gap-2 px-2"
					aria-label={`${projectName}, ${switchLabel}`}
				>
					<span class="mdf-project-switcher__mark" aria-hidden="true">{projectName.slice(0, 1)}</span>
					<span class="mdf-project-switcher__name">{projectName}</span>
					<ChevronsUpDownIcon class="size-3.5 opacity-60 shrink-0" aria-hidden="true" />
				</Button>
			{/snippet}
		</DropdownMenuTrigger>
		<DropdownMenuContent align="start" class="w-64">
			<DropdownMenuLabel>{switchLabel}</DropdownMenuLabel>
			<DropdownMenuSeparator />
			{#each projectList as p (p.id)}
				<DropdownMenuItem
					class={p.id === projectId ? 'font-medium' : undefined}
					onclick={() => onSelect?.(p.id)}
				>
					{p.name}
				</DropdownMenuItem>
			{/each}
		</DropdownMenuContent>
	</DropdownMenu>

	{#if showFavorite}
		<Button
			type="button"
			variant="ghost"
			size="icon-sm"
			class={favorited ? 'mdf-project-switcher__fav--on' : ''}
			aria-label={favorited ? unfavoriteLabel : favoriteLabel}
			aria-pressed={favorited}
			onclick={onToggleFavorite}
		>
			<StarIcon class={`size-4 ${favorited ? 'fill-current' : ''}`} aria-hidden="true" />
		</Button>
	{/if}
</div>

<style>
	.mdf-project-switcher {
		display: inline-flex;
		align-items: center;
		gap: 0.15rem;
		min-width: 0;
	}

	.mdf-project-switcher__mark {
		display: inline-grid;
		place-items: center;
		width: 1.5rem;
		height: 1.5rem;
		border-radius: 0.25rem;
		background: var(--mdf-primary);
		color: var(--mdf-primary-foreground);
		font-size: 0.75rem;
		font-weight: 700;
		text-transform: lowercase;
	}

	.mdf-project-switcher :global(.mdf-project-switcher__fav--on) {
		color: var(--mdf-primary);
	}

	.mdf-project-switcher__name {
		max-width: 12rem;
		overflow: hidden;
		text-overflow: ellipsis;
		white-space: nowrap;
		font-weight: 600;
	}
</style>
