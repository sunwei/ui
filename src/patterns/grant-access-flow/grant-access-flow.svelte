<script lang="ts">
	import { AccessKeyEditor, type AccessKeyEditorCopy } from '../access-key-editor/index.js';
	import type { ProductResourceChecklistCopy } from '../product-resource-checklist/index.js';
	import type {
		AccessKeyEditorDraft,
		AccessPersonSuggestion,
		AccessResourceChoice,
		GrantAccessResult
	} from '../access-shared/index.js';

	interface Props {
		resources?: AccessResourceChoice[];
		people?: AccessPersonSuggestion[];
		busy?: boolean;
		error?: string;
		result?: GrantAccessResult | null;
		class?: string;
		copy?: Partial<AccessKeyEditorCopy>;
		checklistCopy?: Partial<ProductResourceChecklistCopy>;
		onBack?: () => void;
		onGrant?: (draft: AccessKeyEditorDraft) => void | Promise<void>;
		onCopySecret?: (secret: string) => void | Promise<void>;
		onDone?: () => void;
	}

	let {
		resources = [],
		people = [],
		busy = false,
		error = '',
		result = null,
		class: className,
		copy,
		checklistCopy,
		onBack,
		onGrant,
		onCopySecret,
		onDone
	}: Props = $props();
</script>

<AccessKeyEditor
	mode="create"
	variant="page"
	{resources}
	{people}
	{busy}
	{error}
	{result}
	class={className}
	{copy}
	{checklistCopy}
	{onBack}
	onSubmit={onGrant}
	{onCopySecret}
	{onDone}
/>
