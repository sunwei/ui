<script lang="ts">
	import { AccessKeyEditor } from '../access-key-editor/index.js';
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
	{onBack}
	onSubmit={onGrant}
	{onCopySecret}
	{onDone}
/>
