<script lang="ts">
	import { cn } from '../../lib/utils.js';

	export type SetupStep = {
		id: string;
		label: string;
		href?: string;
	};

	interface Props {
		steps: SetupStep[];
		/** 0-based index of the current step */
		current: number;
		class?: string;
		onStepClick?: (step: SetupStep, index: number) => void;
		ariaLabel?: string;
	}

	let { steps, current, class: className, onStepClick, ariaLabel = 'Steps' }: Props = $props();
</script>

<ol class={cn('mdf-setup-steps', className)} aria-label={ariaLabel}>
	{#each steps as step, i (step.id)}
		{@const done = i < current}
		{@const active = i === current}
		<li
			class="mdf-setup-steps__item"
			class:mdf-setup-steps__item--done={done}
			class:mdf-setup-steps__item--current={active}
			aria-current={active ? 'step' : undefined}
		>
			{#if step.href || (done && onStepClick)}
				<a
					class="mdf-setup-steps__label"
					href={step.href ?? '#'}
					aria-current={active ? 'page' : undefined}
					onclick={(e) => {
						if (onStepClick) {
							e.preventDefault();
							onStepClick(step, i);
						}
					}}
				>
					{step.label}
				</a>
			{:else}
				<span class="mdf-setup-steps__label">{step.label}</span>
			{/if}
		</li>
	{/each}
</ol>

<style>
	.mdf-setup-steps {
		display: flex;
		gap: 0.25rem;
		margin: 0;
		padding: 0 0 2.5rem;
		list-style: none;
		counter-reset: mdf-setup-step;
	}

	.mdf-setup-steps__item {
		position: relative;
		flex: 1 1 0;
		min-width: 0;
		padding: 0;
		margin: 0 0.125rem;
		counter-increment: mdf-setup-step;
	}

	.mdf-setup-steps__item::before {
		content: '';
		display: block;
		height: 0.25rem;
		border-radius: 9999px;
		background: var(--mdf-muted);
	}

	.mdf-setup-steps__item--done::before,
	.mdf-setup-steps__item--current::before {
		background: var(--mdf-primary);
	}

	.mdf-setup-steps__label {
		display: block;
		margin-top: 0.5rem;
		padding: 0.25rem 0;
		font-size: 0.75rem;
		font-weight: 600;
		color: var(--mdf-muted-foreground);
		text-decoration: none;
	}

	.mdf-setup-steps__item--current .mdf-setup-steps__label,
	.mdf-setup-steps__item--done .mdf-setup-steps__label {
		color: var(--mdf-foreground);
	}

	.mdf-setup-steps__label::before {
		content: counter(mdf-setup-step) '. ';
	}
</style>
