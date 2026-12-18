<script lang="ts">
	import type { Snippet } from 'svelte';
	import { cn } from '../../lib/utils.js';

	interface Props {
		title?: string;
		description?: string;
		docsHref?: string;
		docsLabel?: string;
		id?: string;
		class?: string;
		/**
		 * Vertical gap between body children. Default `0` keeps stacked SettingsItem
		 * borders flush; form-style sections should pass e.g. `0.85rem`.
		 */
		gap?: string;
		/** Extra header actions (docs already covered by docsHref) */
		headerEnd?: Snippet;
		children: Snippet;
	}

	let {
		title,
		description,
		docsHref,
		docsLabel = 'Learn more in the docs',
		id,
		class: className,
		gap = '0',
		headerEnd,
		children
	}: Props = $props();
</script>

<section class={cn('mdf-settings-section', className)} {id} data-slot="settings-section">
	{#if title || description || docsHref || headerEnd}
		<header class="mdf-settings-section__head">
			<div class="mdf-settings-section__copy">
				{#if title}
					<h2 class="mdf-settings-section__title">{title}</h2>
				{/if}
				{#if description}
					<p class="mdf-settings-section__desc">{description}</p>
				{/if}
				{#if docsHref}
					<p class="mdf-settings-section__docs">
						<a href={docsHref} target="_blank" rel="noreferrer">{docsLabel}</a>
					</p>
				{/if}
			</div>
			{#if headerEnd}
				<div class="mdf-settings-section__end">
					{@render headerEnd()}
				</div>
			{/if}
		</header>
	{/if}

	<div class="mdf-settings-section__body" style:gap={gap}>
		{@render children()}
	</div>
</section>

<style>
	.mdf-settings-section__head {
		display: flex;
		flex-wrap: wrap;
		align-items: flex-start;
		justify-content: space-between;
		gap: 0.75rem;
		margin-bottom: 0.75rem;
	}

	.mdf-settings-section__title {
		margin: 0 0 0.25rem;
		font-size: 1.05rem;
		font-weight: 600;
	}

	.mdf-settings-section__desc {
		margin: 0;
		max-width: 40rem;
		font-size: 0.875rem;
		color: var(--muted-foreground, #64748b);
	}

	.mdf-settings-section__docs {
		margin: 0.4rem 0 0;
		font-size: 0.8125rem;
		font-weight: 600;
	}

	.mdf-settings-section__docs a {
		color: inherit;
	}

	.mdf-settings-section__end {
		flex-shrink: 0;
	}

	.mdf-settings-section__body {
		display: flex;
		flex-direction: column;
		gap: 0;
	}
</style>
