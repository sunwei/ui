<script lang="ts">
	import {
		Sheet,
		SheetContent,
		SheetDescription,
		SheetFooter,
		SheetHeader,
		SheetTitle
	} from '../../primitives/sheet/index.js';
	import LoaderCircleIcon from '@lucide/svelte/icons/loader-circle';
	import { Button } from '../../primitives/button/index.js';
	import { Input } from '../../primitives/input/index.js';
	import type { AudiencePersonDraft } from '../audience-shared/index.js';

	export type AudienceCreateSheetCopy = {
		title: string;
		description: string;
		invalidEmail: string;
		email: string;
		emailPlaceholder: string;
		emailAria: string;
		name: string;
		namePlaceholder: string;
		nameAria: string;
		cancel: string;
		saving: string;
		createPerson: string;
	};

	const DEFAULT_COPY: AudienceCreateSheetCopy = {
		title: 'New audience',
		description: 'Add a Business Audience contact. You can assign an access key to them next.',
		invalidEmail: 'Enter a valid email.',
		email: 'Email',
		emailPlaceholder: 'alex@example.com',
		emailAria: 'Audience email',
		name: 'Name (optional)',
		namePlaceholder: 'Alex Chen',
		nameAria: 'Audience name',
		cancel: 'Cancel',
		saving: 'Saving…',
		createPerson: 'Create person'
	};

	interface Props {
		open?: boolean;
		saving?: boolean;
		error?: string;
		copy?: Partial<AudienceCreateSheetCopy>;
		onSave?: (draft: AudiencePersonDraft) => boolean | void | Promise<boolean | void>;
	}

	let { open = $bindable(false), saving = false, error = '', copy, onSave }: Props = $props();

	const labels = $derived({ ...DEFAULT_COPY, ...copy });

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
			localError = labels.invalidEmail;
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
			<SheetTitle>{labels.title}</SheetTitle>
			<SheetDescription>
				{labels.description}
			</SheetDescription>
		</SheetHeader>

		<div class="mdf-audience-create__body">
			{#if error || localError}
				<p class="mdf-audience-create__error" role="alert">{error || localError}</p>
			{/if}

			<label class="mdf-audience-create__field">
				<span>{labels.email}</span>
				<Input
					class="h-9"
					type="email"
					bind:value={email}
					placeholder={labels.emailPlaceholder}
					aria-label={labels.emailAria}
				/>
			</label>

			<label class="mdf-audience-create__field">
				<span>{labels.name}</span>
				<Input
					class="h-9"
					bind:value={name}
					placeholder={labels.namePlaceholder}
					aria-label={labels.nameAria}
				/>
			</label>
		</div>

		<SheetFooter class="border-t border-border px-5 py-4">
			<Button type="button" variant="outline" class="rounded-full" onclick={() => (open = false)}>
				{labels.cancel}
			</Button>
			<Button
				type="button"
				class="rounded-full"
				disabled={saving || !canSave}
				onclick={() => void save()}
			>
				{#if saving}
					<LoaderCircleIcon class="mdf-save-spinner size-4" aria-hidden="true" />
				{/if}
				{saving ? labels.saving : labels.createPerson}
			</Button>
		</SheetFooter>
	</SheetContent>
</Sheet>

<style>
	:global(.mdf-save-spinner) {
		animation: mdf-save-spin 0.8s linear infinite;
	}

	@keyframes mdf-save-spin {
		to {
			transform: rotate(360deg);
		}
	}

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
		color: var(--mdf-foreground);
	}

	.mdf-audience-create__error {
		margin: 0;
		padding: 0.55rem 0.7rem;
		border-radius: 0.55rem;
		background: color-mix(in oklch, var(--mdf-danger) 12%, var(--mdf-background));
		color: var(--mdf-danger);
		font-size: 0.8125rem;
		font-weight: 500;
	}
</style>
