<script lang="ts">
	import type { Snippet } from 'svelte';
	import { cn } from '../../lib/utils.js';

	interface Props {
		/** Decorative address text only — not an editable field */
		addressLabel?: string;
		frameLabel?: string;
		class?: string;
		children: Snippet;
	}

	let {
		addressLabel = 'https://example.com',
		frameLabel = 'Browser preview frame',
		class: className,
		children
	}: Props = $props();
</script>

<!-- Decorative desktop browser chrome; no real navigation / clipboard actions. -->
<div
	class={cn('mdf-browser-frame', className)}
	data-slot="browser-frame"
	role="img"
	aria-label={frameLabel}
>
	<div class="mdf-browser-frame__bar" aria-hidden="true">
		<span class="mdf-browser-frame__traffic">
			<span class="mdf-browser-frame__dot mdf-browser-frame__dot--red"></span>
			<span class="mdf-browser-frame__dot mdf-browser-frame__dot--amber"></span>
			<span class="mdf-browser-frame__dot mdf-browser-frame__dot--green"></span>
		</span>
		<div class="mdf-browser-frame__address">
			<span class="mdf-browser-frame__lock"></span>
			<span class="mdf-browser-frame__address-text">{addressLabel}</span>
		</div>
		<span class="mdf-browser-frame__more" title="">
			<span></span><span></span><span></span>
		</span>
	</div>
	<div class="mdf-browser-frame__body">
		{@render children()}
	</div>
</div>

<style>
	/* Surface tokens aligned with StudioSurface (card on StudioCanvas). */
	.mdf-browser-frame {
		display: flex;
		flex-direction: column;
		min-width: 0;
		min-height: 0;
		flex: 1;
		height: 100%;
		width: 100%;
		border: 1px solid var(--mdf-border);
		border-radius: 0.75rem;
		overflow: hidden;
		background: var(--mdf-surface);
		box-shadow: 0 1px 3px color-mix(in oklch, var(--mdf-foreground) 8%, transparent);
		pointer-events: none;
	}

	.mdf-browser-frame__bar {
		display: flex;
		align-items: center;
		gap: 0.55rem;
		padding: 0.5rem 0.65rem;
		border-bottom: 1px solid var(--mdf-border);
		background: var(--mdf-muted);
		flex-shrink: 0;
	}

	.mdf-browser-frame__traffic {
		display: inline-flex;
		align-items: center;
		gap: 0.35rem;
		flex-shrink: 0;
		padding-inline: 0.1rem;
	}

	.mdf-browser-frame__dot {
		width: 0.65rem;
		height: 0.65rem;
		border-radius: 9999px;
	}

	.mdf-browser-frame__dot--red {
		background: var(--mdf-danger);
	}
	.mdf-browser-frame__dot--amber {
		background: color-mix(in oklch, var(--mdf-danger) 45%, var(--mdf-primary));
	}
	.mdf-browser-frame__dot--green {
		background: var(--mdf-primary);
	}

	.mdf-browser-frame__address {
		display: flex;
		align-items: center;
		gap: 0.4rem;
		flex: 1;
		min-width: 0;
		height: 1.7rem;
		padding: 0 0.7rem;
		border-radius: 9999px;
		background: var(--mdf-background);
		border: 1px solid color-mix(in oklch, var(--mdf-foreground) 10%, transparent);
	}

	.mdf-browser-frame__lock {
		width: 0.55rem;
		height: 0.7rem;
		flex-shrink: 0;
		border: 1.5px solid var(--mdf-muted-foreground);
		border-radius: 0.2rem 0.2rem 0.15rem 0.15rem;
		position: relative;
		opacity: 0.75;
	}

	.mdf-browser-frame__lock::before {
		content: '';
		position: absolute;
		left: 50%;
		top: -0.28rem;
		width: 0.4rem;
		height: 0.35rem;
		border: 1.5px solid var(--mdf-muted-foreground);
		border-bottom: 0;
		border-radius: 0.35rem 0.35rem 0 0;
		transform: translateX(-50%);
	}

	.mdf-browser-frame__address-text {
		overflow: hidden;
		text-overflow: ellipsis;
		white-space: nowrap;
		font-size: 0.75rem;
		color: var(--mdf-muted-foreground);
	}

	/* Decorative ⋮ — shape only, not interactive */
	.mdf-browser-frame__more {
		display: inline-flex;
		flex-direction: column;
		align-items: center;
		justify-content: center;
		gap: 0.18rem;
		flex-shrink: 0;
		width: 1rem;
		padding-inline: 0.15rem;
		opacity: 0.45;
		pointer-events: none;
	}

	.mdf-browser-frame__more span {
		display: block;
		width: 0.22rem;
		height: 0.22rem;
		border-radius: 9999px;
		background: var(--mdf-muted-foreground);
	}

	.mdf-browser-frame__body {
		flex: 1;
		min-height: 0;
		background: var(--mdf-background);
		/* Re-enable interaction for preview content (iframe) */
		pointer-events: auto;
	}
</style>
