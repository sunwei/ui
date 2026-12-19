<script lang="ts">
	import {
		Sheet,
		SheetContent,
		SheetDescription,
		SheetHeader,
		SheetTitle
	} from '../../primitives/sheet/index.js';
	import { AccessKeyEditor, type AccessKeyEditorCopy } from '../access-key-editor/index.js';
	import type { ProductResourceChecklistCopy } from '../product-resource-checklist/index.js';
	import {
		accessPersonPrimary,
		type AccessKeyChoice,
		type AccessKeyEditorDraft,
		type AccessKeyEditorMode,
		type AccessPersonSuggestion,
		type AccessResourceChoice
	} from '../access-shared/index.js';
	import { cn } from '../../lib/utils.js';

	export type AccessKeyEditorSheetLabels = {
		editAccess: string;
		editKey: string;
		descriptionEditGrant: string;
		descriptionEditKey: string;
	};

	export type AccessKeyEditorSheetCopy = AccessKeyEditorSheetLabels & AccessKeyEditorCopy;

	const DEFAULT_COPY: AccessKeyEditorSheetLabels = {
		editAccess: 'Edit access',
		editKey: 'Edit key',
		descriptionEditGrant: 'Select a key for this person and update its resources.',
		descriptionEditKey: 'Update resources and optional person assignment for this key.'
	};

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
		copy?: Partial<AccessKeyEditorSheetCopy>;
		checklistCopy?: Partial<ProductResourceChecklistCopy>;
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
		copy,
		checklistCopy,
		onSubmit
	}: Props = $props();

	const labels = $derived({ ...DEFAULT_COPY, ...copy });

	const title = $derived.by(() => {
		if (mode === 'edit-grant') {
			return accessPersonPrimary({
				personName: initial?.personName,
				personEmail: initial?.personEmail || labels.editAccess
			});
		}
		const key = keys.find((k) => k.id === initial?.keyId) ?? keys[0];
		return key?.label || labels.editKey;
	});

	const description = $derived(
		mode === 'edit-grant' ? labels.descriptionEditGrant : labels.descriptionEditKey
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
					{copy}
					{checklistCopy}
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
