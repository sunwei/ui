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
	import { Input } from '@mdfriday/ui/input';

	interface Props {
		open?: boolean;
		name: string;
		onSave?: (name: string) => void;
	}

	let { open = $bindable(false), name, onSave }: Props = $props();

	let draft = $state('');

	$effect(() => {
		if (open) draft = name;
	});

	function close() {
		open = false;
	}

	function save() {
		const next = draft.trim();
		if (!next) return;
		onSave?.(next);
		close();
	}
</script>

<Dialog bind:open>
	<DialogContent class="sm:max-w-md z-[200]">
		<DialogHeader>
			<DialogTitle>Rename project</DialogTitle>
			<DialogDescription>This name appears in the dashboard and project switcher.</DialogDescription>
		</DialogHeader>
		<label class="field">
			<span class="field__label">Project name</span>
			<Input bind:value={draft} aria-label="Project name" />
		</label>
		<DialogFooter>
			<Button variant="outline" onclick={close}>Cancel</Button>
			<Button onclick={save}>Save</Button>
		</DialogFooter>
	</DialogContent>
</Dialog>

<style>
	.field {
		display: flex;
		flex-direction: column;
		gap: 0.35rem;
	}

	.field__label {
		font-size: 0.875rem;
		color: var(--muted-foreground, #64748b);
	}
</style>
