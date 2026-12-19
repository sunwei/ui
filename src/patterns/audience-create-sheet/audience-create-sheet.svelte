<script lang="ts">
	import {
		Sheet,
		SheetContent,
		SheetDescription,
		SheetFooter,
		SheetHeader,
		SheetTitle
	} from '../../primitives/sheet/index.js';
	import { Button } from '../../primitives/button/index.js';
	import { Input } from '../../primitives/input/index.js';
	import type { AudiencePersonDraft } from '../audience-shared/index.js';

	interface Props {
		open?: boolean;
		saving?: boolean;
		error?: string;
		onSave?: (draft: AudiencePersonDraft) => boolean | void | Promise<boolean | void>;
	}

	let { open = $bindable(false), saving = false, error = '', onSave }: Props = $props();

	let email = $state('');
	let name = $state('');
	let localError = $state('');

	$effect(() => {
		if (open) {
			email = '';
			name = '';
			localError = '';
		}
	});

	const canSave = $derived(email.trim().includes('@'));

	async function save() {
		if (saving || !canSave) return;
		const nextEmail = email.trim().toLowerCase();
		if (!nextEmail.includes('@')) {
			localError = 'Enter a valid email.';
			return;
		}
		localError = '';
		const ok = await onSave?.({
			email: nextEmail,
			name: name.trim() || undefined
		});
		if (ok === false) return;
		open = false;
	}
</script>

<Sheet bind:open>
	<SheetContent side="right" class="mdf-audience-create sm:max-w-md gap-0 p-0">
		<SheetHeader class="border-b border-border px-5 py-4 text-left">
			<SheetTitle>New audience</SheetTitle>
			<SheetDescription>
				Add a Business Audience contact. You can assign an access key to them next.
			</SheetDescription>
		</SheetHeader>

		<div class="mdf-audience-create__body">
			{#if error || localError}
				<p class="mdf-audience-create__error" role="alert">{error || localError}</p>
			{/if}

			<label class="mdf-audience-create__field">
				<span>Email</span>
				<Input
					class="h-9"
					type="email"
					bind:value={email}
					placeholder="alex@example.com"
					aria-label="Audience email"
				/>
			</label>

			<label class="mdf-audience-create__field">
				<span>Name (optional)</span>
				<Input
					class="h-9"
					bind:value={name}
					placeholder="Alex Chen"
					aria-label="Audience name"
				/>
			</label>
		</div>

		<SheetFooter class="border-t border-border px-5 py-4">
			<Button type="button" variant="outline" class="rounded-full" onclick={() => (open = false)}>
				Cancel
			</Button>
			<Button
				type="button"
				class="rounded-full"
				disabled={saving || !canSave}
				onclick={() => void save()}
			>
				{saving ? 'Saving…' : 'Create person'}
			</Button>
		</SheetFooter>
	</SheetContent>
</Sheet>

<style>
	.mdf-audience-create__body {
		display: flex;
		flex-direction: column;
		gap: 1rem;
		padding: 1.1rem 1.25rem 1.25rem;
		overflow: auto;
		flex: 1;
		min-height: 0;
	}

	.mdf-audience-create__field {
		display: flex;
		flex-direction: column;
		gap: 0.4rem;
		font-size: 0.8rem;
		font-weight: 600;
		color: var(--foreground, #0f172a);
	}

	.mdf-audience-create__error {
		margin: 0;
		padding: 0.55rem 0.7rem;
		border-radius: 0.55rem;
		background: color-mix(in oklch, var(--destructive, #dc2626) 12%, var(--background, #fff));
		color: var(--destructive, #dc2626);
		font-size: 0.8125rem;
		font-weight: 500;
	}
</style>
