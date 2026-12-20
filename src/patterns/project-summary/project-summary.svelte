<script lang="ts">
	import FolderIcon from '@lucide/svelte/icons/folder';
	import { FavoriteThumb, type FavoriteThumbCopy } from '../favorite-thumb/index.js';
	import { cn } from '../../lib/utils.js';

	export type ProjectSummaryCopy = {
		liveLabel: string;
	};

	const DEFAULT_COPY: ProjectSummaryCopy = {
		liveLabel: 'Live'
	};

	interface Props {
		name: string;
		/** e.g. "Live · last published 10h ago" */
		liveLabel?: string;
		folderPath: string;
		previewSrc?: string;
		favorited?: boolean;
		showFavorite?: boolean;
		class?: string;
		copy?: Partial<ProjectSummaryCopy>;
		favoriteCopy?: Partial<FavoriteThumbCopy>;
		onFavorite?: () => void;
	}

	let {
		name,
		liveLabel,
		folderPath,
		previewSrc,
		favorited = false,
		showFavorite = true,
		class: className,
		copy,
		favoriteCopy,
		onFavorite
	}: Props = $props();

	const labels = $derived({
		...DEFAULT_COPY,
		...copy,
		...(liveLabel !== undefined ? { liveLabel } : {})
	});
</script>

<div class={cn('mdf-project-summary', className)} data-slot="project-summary">
	<FavoriteThumb src={previewSrc} alt="" {favorited} {showFavorite} copy={favoriteCopy} {onFavorite} />

	<div class="mdf-project-summary__copy">
		<h2 class="mdf-project-summary__title">{name}</h2>
		<div class="mdf-project-summary__meta">
			<p class="mdf-project-summary__live">
				<span class="mdf-project-summary__live-dot" aria-hidden="true"></span>
				<span>{labels.liveLabel}</span>
			</p>
			<p class="mdf-project-summary__path">
				<FolderIcon class="size-3.5 opacity-70 shrink-0" aria-hidden="true" />
				<span class="mdf-project-summary__path-text" title={folderPath}>{folderPath}</span>
			</p>
		</div>
	</div>
</div>

<style>
	.mdf-project-summary {
		display: flex;
		align-items: flex-start;
		gap: 1rem;
		min-width: 0;
	}

	.mdf-project-summary__copy {
		display: flex;
		flex-direction: column;
		gap: 0.45rem;
		min-width: 0;
		padding-top: 0.15rem;
	}

	.mdf-project-summary__title {
		margin: 0;
		font-size: 1.5rem;
		font-weight: 650;
		letter-spacing: -0.025em;
		line-height: 1.2;
		color: var(--mdf-foreground);
		overflow-wrap: anywhere;
	}

	.mdf-project-summary__meta {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		gap: 0.35rem 1rem;
		font-size: 0.8125rem;
		line-height: 1.35;
		color: var(--mdf-muted-foreground);
	}

	.mdf-project-summary__live {
		display: inline-flex;
		align-items: center;
		gap: 0.4rem;
		margin: 0;
	}

	.mdf-project-summary__live-dot {
		width: 0.45rem;
		height: 0.45rem;
		border-radius: 9999px;
		background: var(--mdf-primary);
		flex-shrink: 0;
	}

	.mdf-project-summary__path {
		display: inline-flex;
		align-items: center;
		gap: 0.35rem;
		margin: 0;
		min-width: 0;
		max-width: 100%;
	}

	.mdf-project-summary__path-text {
		overflow: hidden;
		text-overflow: ellipsis;
		white-space: nowrap;
	}
</style>
