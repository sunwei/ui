<script lang="ts">
	import PlusIcon from '@lucide/svelte/icons/plus';
	import MicIcon from '@lucide/svelte/icons/mic';
	import ArrowUpIcon from '@lucide/svelte/icons/arrow-up';
	import { Button } from '../../primitives/button/index.js';
	import { Textarea } from '../../primitives/textarea/index.js';
	import {
		DropdownMenu,
		DropdownMenuContent,
		DropdownMenuItem,
		DropdownMenuTrigger
	} from '../../primitives/dropdown-menu/index.js';
	import { cn } from '../../lib/utils.js';

	interface Props {
		value?: string;
		placeholder?: string;
		agentLabel?: string;
		modeLabel?: string;
		class?: string;
		onSubmit?: (value: string) => void;
		onAttachFiles?: () => void;
		onVoice?: () => void;
	}

	let {
		value = $bindable(''),
		placeholder = 'Ask an agent to create a new page, build a dashboard, update an article, etc. Review, iterate and share.',
		agentLabel = 'Claude Code',
		modeLabel = 'Build',
		class: className,
		onSubmit,
		onAttachFiles,
		onVoice
	}: Props = $props();

	function submit() {
		const next = value.trim();
		if (!next) return;
		onSubmit?.(next);
	}
</script>

<div class={cn('mdf-prompt-composer', className)} data-slot="agent-prompt-composer">
	<Textarea
		class="mdf-prompt-composer__input min-h-20 border-0 bg-transparent shadow-none focus-visible:ring-0 resize-none px-3 py-3"
		bind:value
		{placeholder}
		aria-label="Describe the task you want to run"
		onkeydown={(e) => {
			if (e.key === 'Enter' && (e.metaKey || e.ctrlKey)) {
				e.preventDefault();
				submit();
			}
		}}
	/>

	<div class="mdf-prompt-composer__toolbar">
		<div class="mdf-prompt-composer__left">
			<DropdownMenu>
				<DropdownMenuTrigger>
					{#snippet child({ props })}
						<Button
							{...props}
							type="button"
							variant="ghost"
							size="icon-sm"
							class="rounded-full"
							aria-label="Add to your prompt. Open menu"
						>
							<PlusIcon class="size-4" aria-hidden="true" />
						</Button>
					{/snippet}
				</DropdownMenuTrigger>
				<DropdownMenuContent align="start" class="w-56">
					<DropdownMenuItem onclick={onAttachFiles}>Attach files</DropdownMenuItem>
					<DropdownMenuItem>Prompt templates</DropdownMenuItem>
					<DropdownMenuItem>Connect my agent</DropdownMenuItem>
					<DropdownMenuItem>Upload a new version</DropdownMenuItem>
				</DropdownMenuContent>
			</DropdownMenu>

			<Button type="button" variant="ghost" size="sm" class="rounded-full h-7 px-2 text-xs font-semibold">
				Agent: {agentLabel}
			</Button>
			<Button type="button" variant="ghost" size="sm" class="rounded-full h-7 px-2 text-xs font-semibold">
				Mode: {modeLabel}
			</Button>
		</div>

		<div class="mdf-prompt-composer__right">
			<Button
				type="button"
				variant="ghost"
				size="icon-sm"
				class="rounded-full"
				aria-label="Start voice input"
				onclick={onVoice}
			>
				<MicIcon class="size-4" aria-hidden="true" />
			</Button>
			<Button
				type="button"
				size="icon"
				class="rounded-full"
				aria-label="Run task"
				onclick={submit}
			>
				<ArrowUpIcon class="size-4" aria-hidden="true" />
			</Button>
		</div>
	</div>
</div>

<style>
	.mdf-prompt-composer {
		display: flex;
		flex-direction: column;
		border: 1px solid var(--border, #e2e8f0);
		border-radius: 1rem;
		background: var(--card, #fff);
		overflow: hidden;
	}

	.mdf-prompt-composer__toolbar {
		display: flex;
		align-items: center;
		justify-content: space-between;
		gap: 0.5rem;
		padding: 0.4rem 0.5rem 0.55rem;
		border-top: 1px solid color-mix(in oklch, var(--border, #e2e8f0) 80%, transparent);
	}

	.mdf-prompt-composer__left,
	.mdf-prompt-composer__right {
		display: flex;
		align-items: center;
		gap: 0.15rem;
		min-width: 0;
	}
</style>
