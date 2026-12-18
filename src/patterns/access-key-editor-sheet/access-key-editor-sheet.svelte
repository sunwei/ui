<script lang="ts">
	import {
		Sheet,
		SheetContent,
		SheetDescription,
		SheetHeader,
		SheetTitle
	} from '../../primitives/sheet/index.js';
	import { AccessKeyEditor } from '../access-key-editor/index.js';
	import {
		accessPersonPrimary,
		type AccessKeyChoice,
		type AccessKeyEditorDraft,
		type AccessKeyEditorMode,
		type AccessPersonSuggestion,
		type AccessResourceChoice
	} from '../access-shared/index.js';
	import { cn } from '../../lib/utils.js';

	interface Props {
		open?: boolean;
		mode?: Exclude<AccessKeyEditorMode, 'create'>;
		resources?: AccessResourceChoice[];
		people?: AccessPersonSuggestion[];
		keys?: AccessKeyChoice[];
		initial?: Partial<AccessKeyEditorDraft> | null;
		busy?: boolean;
		error?: string;
		class?: string;
		onSubmit?: (draft: AccessKeyEditorDraft) => void | Promise<void>;
	}

	let {
		open = $bindable(false),
		mode = 'edit-key',
		resources = [],
		people = [],
		keys = [],
		initial = null,
		busy = false,
		error = '',
		class: className,
		onSubmit
	}: Props = $props();

	const title = $derived.by(() => {
		if (mode === 'edit-grant') {
			return accessPersonPrimary({
				personName: initial?.personName,
				personEmail: initial?.personEmail || 'Edit access'
			});
		}
		const key = keys.find((k) => k.id === initial?.keyId) ?? keys[0];
		return key?.label || 'Edit key';
	});

	const description = $derived(
		mode === 'edit-grant'
			? 'Select a key for this person and update its resources.'
			: 'Update resources and optional person assignment for this key.'
	);
</script>

<Sheet bind:open>
	<SheetContent
		side="right"
		class={cn(
			'mdf-ake-sheet w-full data-[side=right]:w-[min(100%,36rem)] data-[side=right]:sm:max-w-xl',
			className
		)}
	>
		<SheetHeader>
			<SheetTitle>{title}</SheetTitle>
			<SheetDescription>{description}</SheetDescription>
		</SheetHeader>

		<div class="mdf-ake-sheet__body">
			{#if open}
				<AccessKeyEditor
					{mode}
					variant="panel"
					{resources}
					{people}
					{keys}
					{initial}
					{busy}
					{error}
					{onSubmit}
				/>
			{/if}
		</div>
	</SheetContent>
</Sheet>

<style>
	.mdf-ake-sheet__body {
		display: flex;
		flex-direction: column;
		padding: 0 1rem 1.25rem;
		min-width: 0;
		overflow: auto;
	}
</style>
