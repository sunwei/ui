<script lang="ts">
	import { cn } from '../../lib/utils.js';

	export type BuildProgressKind = 'preview' | 'publish';

	export type BuildProgressCopy = {
		failed: string;
		building: string;
		publishDescription: string;
		previewDescription: string;
	};

	const DEFAULT_COPY: BuildProgressCopy = {
		failed: 'Build failed',
		building: 'Building…',
		publishDescription: 'Publish with MDFriday Digital Garden · uploading',
		previewDescription: 'Local preview · starting local server'
	};

	interface Props {
		kind?: BuildProgressKind;
		title?: string;
		description?: string;
		percentage?: number;
		error?: string;
		class?: string;
		copy?: Partial<BuildProgressCopy>;
	}

	let {
		kind = 'preview',
		title,
		description,
		percentage = 0,
		error,
		class: className,
		copy
	}: Props = $props();

	const labels = $derived({ ...DEFAULT_COPY, ...copy });
	const resolvedTitle = $derived(title ?? (error ? labels.failed : labels.building));
	const resolvedDescription = $derived(
		description ?? (kind === 'publish' ? labels.publishDescription : labels.previewDescription)
	);
	const width = $derived(Math.max(4, Math.min(100, percentage || 0)));
	const busy = $derived(!error && width < 100);
</script>

<div
	class={cn(
		'mdf-build-progress',
		error && 'mdf-build-progress--error',
		!busy && !error && 'mdf-build-progress--done',
		className
	)}
	data-slot="build-progress"
	role="status"
	aria-live="polite"
>
	{#if busy}
		<div class="mdf-build-progress__spinner" aria-hidden="true"></div>
	{/if}
	<p class="mdf-build-progress__title">{resolvedTitle}</p>
	<p class="mdf-build-progress__desc">{error || resolvedDescription}</p>
	{#if !error}
		<div class="mdf-build-progress__track" aria-hidden="true">
			<div class="mdf-build-progress__fill" style={`width: ${width}%`}></div>
		</div>
	{/if}
</div>

<style>
	.mdf-build-progress {
		display: flex;
		flex-direction: column;
		align-items: center;
		gap: 0.55rem;
		padding: 1.25rem 1rem 1.1rem;
		border: 1px solid var(--mdf-border);
		border-radius: 0.85rem;
		background: var(--mdf-background);
		text-align: center;
	}

	.mdf-build-progress__spinner {
		width: 1.35rem;
		height: 1.35rem;
		border: 2px solid color-mix(in oklch, var(--mdf-primary) 18%, transparent);
		border-top-color: var(--mdf-primary);
		border-radius: 9999px;
		animation: mdf-build-progress-spin 0.8s linear infinite;
	}

	.mdf-build-progress__title {
		margin: 0;
		font-size: 0.9375rem;
		font-weight: 650;
		color: var(--mdf-foreground);
	}

	.mdf-build-progress__desc {
		margin: 0;
		font-size: 0.8125rem;
		line-height: 1.4;
		color: var(--mdf-muted-foreground);
	}

	.mdf-build-progress--error .mdf-build-progress__title,
	.mdf-build-progress--error .mdf-build-progress__desc {
		color: var(--mdf-danger);
	}

	.mdf-build-progress__track {
		width: 100%;
		height: 0.4rem;
		overflow: hidden;
		border-radius: 9999px;
		background: var(--mdf-muted);
	}

	.mdf-build-progress__fill {
		height: 100%;
		border-radius: inherit;
		background: var(--mdf-primary);
		transition: width 0.2s ease;
	}

	@keyframes mdf-build-progress-spin {
		to {
			transform: rotate(360deg);
		}
	}

	@media (prefers-reduced-motion: reduce) {
		.mdf-build-progress__spinner {
			animation: none;
		}
	}
</style>
