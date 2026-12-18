<script lang="ts">
	import {
		Dialog,
		DialogContent,
		DialogDescription,
		DialogFooter,
		DialogHeader,
		DialogTitle
	} from '@mdfriday/ui/dialog';
	import { Button } from '@mdfriday/ui/button';

	interface Props {
		open?: boolean;
		productionVisibility: string;
		previewVisibility: string;
		onSave?: (next: { productionVisibility: string; previewVisibility: string }) => void;
	}

	let {
		open = $bindable(false),
		productionVisibility,
		previewVisibility,
		onSave
	}: Props = $props();

	let production = $state('Public');
	let preview = $state('Public');

	const options = ['Public', 'Private'] as const;

	$effect(() => {
		if (open) {
			production = productionVisibility;
			preview = previewVisibility;
		}
	});

	function close() {
		open = false;
	}

	function save() {
		onSave?.({ productionVisibility: production, previewVisibility: preview });
		close();
	}
</script>

<Dialog bind:open>
	<DialogContent class="sm:max-w-md z-[200]">
		<DialogHeader>
			<DialogTitle>Edit visibility</DialogTitle>
			<DialogDescription>
				Choose who can see production and deploy previews for this project.
			</DialogDescription>
		</DialogHeader>

		<div class="fields">
			<label class="field">
				<span class="field__label">Production visibility</span>
				<select class="field__select" bind:value={production} aria-label="Production visibility">
					{#each options as opt}
						<option value={opt}>{opt}</option>
					{/each}
				</select>
			</label>
			<label class="field">
				<span class="field__label">Deploy Preview visibility</span>
				<select class="field__select" bind:value={preview} aria-label="Deploy Preview visibility">
					{#each options as opt}
						<option value={opt}>{opt}</option>
					{/each}
				</select>
			</label>
		</div>

		<DialogFooter>
			<Button variant="outline" onclick={close}>Cancel</Button>
			<Button onclick={save}>Save</Button>
		</DialogFooter>
	</DialogContent>
</Dialog>

<style>
	.fields {
		display: flex;
		flex-direction: column;
		gap: 0.85rem;
	}

	.field {
		display: flex;
		flex-direction: column;
		gap: 0.35rem;
	}

	.field__label {
		font-size: 0.875rem;
		color: var(--muted-foreground, #64748b);
	}

	.field__select {
		font: inherit;
		height: 2.25rem;
		padding: 0 0.65rem;
		border-radius: 0.5rem;
		border: 1px solid var(--border, #e2e8f0);
		background: var(--background, #fff);
		color: var(--foreground, #0f172a);
	}
</style>
