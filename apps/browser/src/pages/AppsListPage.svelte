<script lang="ts">
	import { AppCard, type AppCardStatus } from '@mdfriday/ui/app-card';

	export type AppsListItem = {
		id: string;
		name: string;
		url: string;
		published: string;
		previewSrc?: string;
		favorited: boolean;
		status: AppCardStatus;
	};

	interface Props {
		apps: AppsListItem[];
		onFavorite: (id: string) => void;
		onOpen: (id: string) => void;
		onNewVersion?: (id: string) => void;
		emptyMessage?: string;
	}

	let { apps, onFavorite, onOpen, onNewVersion, emptyMessage }: Props = $props();
</script>

<section class="apps" aria-labelledby="apps-heading">
	<h1 id="apps-heading" class="apps__title">Apps</h1>
	{#if apps.length === 0 && emptyMessage}
		<p class="apps__empty">{emptyMessage}</p>
	{:else}
		<ul class="apps__grid">
			{#each apps as app (app.id)}
				<li>
					<AppCard
						name={app.name}
						url={app.url}
						published={app.published}
						previewSrc={app.previewSrc}
						status={app.status}
						favorited={app.favorited}
						href={`#/apps/${app.id}/new-version`}
						newVersionHref={`#/apps/${app.id}/new-version`}
						liveLabel="Live"
						localLabel="Local"
						newVersionLabel="New version"
						favoriteLabel={`Favorite ${app.name}`}
						unfavoriteLabel={`Unfavorite ${app.name}`}
						openLabel={`Open ${app.name}`}
						openUrlLabel={`Open ${app.url} in a new tab`}
						moreLabel={`More actions for ${app.name}`}
						onFavorite={() => onFavorite(app.id)}
						onOpen={() => onOpen(app.id)}
						onNewVersion={() => onNewVersion?.(app.id)}
						onMore={() => {}}
					/>
				</li>
			{/each}
		</ul>
	{/if}
</section>

<style>
	.apps__title {
		margin: 0 0 1.5rem;
		font-size: 1.125rem;
		font-weight: 600;
		letter-spacing: -0.01em;
		color: var(--mdf-foreground);
	}

	.apps__empty {
		margin: 0;
		color: var(--mdf-muted-foreground);
		font-size: 0.9375rem;
	}

	.apps__grid {
		display: grid;
		grid-template-columns: repeat(auto-fill, minmax(17.5rem, 1fr));
		gap: 1.25rem;
		margin: 0;
		padding: 0;
		list-style: none;
	}

	@media (min-width: 768px) {
		.apps__grid {
			grid-template-columns: repeat(auto-fill, minmax(19rem, 1fr));
			gap: 1.5rem;
		}
	}
</style>
