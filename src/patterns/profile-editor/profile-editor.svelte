<script lang="ts">
	import LoaderCircleIcon from '@lucide/svelte/icons/loader-circle';
	import { Button } from '../../primitives/button/index.js';
	import { Input } from '../../primitives/input/index.js';
	import { Textarea } from '../../primitives/textarea/index.js';
	import {
		SettingsImagePicker,
		type SettingsImagePickerCopy
	} from '../settings-image-picker/index.js';
	import type { ImageSearchItem } from '../image-search-dialog/index.js';

	export type ProfileSocialPlatform = {
		id: string;
		label: string;
		prefixLabel: string;
		placeholder: string;
	};

	export type ProfileEditorValue = {
		displayName: string;
		bio: string;
		avatar: string;
		/** Postal address for email footers. The field is shown only when defined. */
		postalAddress?: string;
		/** Editable suffix for each social platform, keyed by platform id. */
		socials: Record<string, string>;
	};

	export type ProfileEditorCopy = {
		title: string;
		description: string;
		profileSection: string;
		displayName: string;
		displayNamePlaceholder: string;
		bio: string;
		bioPlaceholder: string;
		postalAddress: string;
		postalAddressPlaceholder: string;
		postalAddressHint: string;
		avatar: string;
		addPhoto: string;
		replacePhoto: string;
		clear: string;
		notSet: string;
		socials: string;
		dialogDescription: string;
		dialogPlaceholder: string;
		dialogEmpty: string;
		dialogNoMatch: string;
		cancel: string;
		save: string;
		saving: string;
	};

	const DEFAULT_COPY: ProfileEditorCopy = {
		title: 'Profile',
		description: 'Shown on your store page and author cards after you publish.',
		profileSection: 'Profile',
		displayName: 'Display name',
		displayNamePlaceholder: 'Your name',
		bio: 'Bio',
		bioPlaceholder: 'A short line about you',
		postalAddress: 'Postal address',
		postalAddressPlaceholder: 'Street, city, postal code',
		postalAddressHint: 'Optional. Shown only in the footer of your campaign emails.',
		avatar: 'Avatar',
		addPhoto: 'Add photo',
		replacePhoto: 'Replace photo',
		clear: 'Clear',
		notSet: 'Not set',
		socials: 'Social links',
		dialogDescription: 'Search vault images by path.',
		dialogPlaceholder: 'Search images in the vault',
		dialogEmpty: 'No images in the vault',
		dialogNoMatch: 'No images match that search',
		cancel: 'Cancel',
		save: 'Save',
		saving: 'Saving…'
	};

	interface Props {
		value: ProfileEditorValue;
		platforms?: ProfileSocialPlatform[];
		avatarSrc?: string | null;
		images?: ImageSearchItem[];
		saving?: boolean;
		error?: string;
		copy?: Partial<ProfileEditorCopy>;
		onChange?: (value: ProfileEditorValue) => void;
		onSave?: () => void | Promise<void>;
		onCancel?: () => void;
	}

	let {
		value,
		platforms = [],
		avatarSrc = null,
		images = [],
		saving = false,
		error = '',
		copy,
		onChange,
		onSave,
		onCancel
	}: Props = $props();

	const labels = $derived({ ...DEFAULT_COPY, ...copy });

	const imageCopy = $derived<Partial<SettingsImagePickerCopy>>({
		label: labels.avatar,
		chooseLabel: value.avatar ? labels.replacePhoto : labels.addPhoto,
		clearLabel: labels.clear,
		emptyLabel: labels.notSet,
		dialogTitle: labels.avatar,
		dialogDescription: labels.dialogDescription,
		dialogPlaceholder: labels.dialogPlaceholder,
		dialogEmpty: labels.dialogEmpty,
		dialogNoMatch: labels.dialogNoMatch
	});

	function patch(next: Partial<ProfileEditorValue>) {
		onChange?.({ ...value, ...next });
	}

	function setSocial(id: string, suffix: string) {
		patch({ socials: { ...value.socials, [id]: suffix } });
	}
</script>

<div class="mdf-profile-editor">
	<header class="mdf-profile-editor__header">
		<h2 class="mdf-profile-editor__title">{labels.title}</h2>
		<p class="mdf-profile-editor__description">{labels.description}</p>
	</header>

	<div class="mdf-profile-editor__body">
		{#if error}
			<p class="mdf-profile-editor__error" role="alert">{error}</p>
		{/if}

		<section class="mdf-profile-editor__section">
			<p class="mdf-profile-editor__label">{labels.profileSection}</p>
			<SettingsImagePicker
				label={labels.avatar}
				path={value.avatar}
				src={avatarSrc}
				{images}
				copy={imageCopy}
				onChange={(path) => patch({ avatar: path })}
			/>
			<label class="mdf-profile-editor__field">
				<span class="mdf-profile-editor__field-label">{labels.displayName}</span>
				<Input
					value={value.displayName}
					placeholder={labels.displayNamePlaceholder}
					aria-label={labels.displayName}
					oninput={(event) => patch({ displayName: event.currentTarget.value })}
				/>
			</label>
			<label class="mdf-profile-editor__field">
				<span class="mdf-profile-editor__field-label">{labels.bio}</span>
				<Textarea
					value={value.bio}
					rows={3}
					placeholder={labels.bioPlaceholder}
					aria-label={labels.bio}
					oninput={(event) => patch({ bio: event.currentTarget.value })}
				/>
			</label>
			{#if value.postalAddress !== undefined}
				<label class="mdf-profile-editor__field">
					<span class="mdf-profile-editor__field-label">{labels.postalAddress}</span>
					<Input
						value={value.postalAddress}
						placeholder={labels.postalAddressPlaceholder}
						aria-label={labels.postalAddress}
						oninput={(event) => patch({ postalAddress: event.currentTarget.value })}
					/>
					<span class="mdf-profile-editor__hint">{labels.postalAddressHint}</span>
				</label>
			{/if}
		</section>

		{#if platforms.length > 0}
			<section class="mdf-profile-editor__section">
				<p class="mdf-profile-editor__label">{labels.socials}</p>
				<div class="mdf-profile-editor__socials">
					{#each platforms as platform (platform.id)}
						<div class="mdf-profile-editor__social">
							{#if platform.prefixLabel}
								<span class="mdf-profile-editor__prefix">{platform.prefixLabel}</span>
							{/if}
							<Input
								class="mdf-profile-editor__social-input"
								value={value.socials[platform.id] || ''}
								placeholder={platform.placeholder}
								aria-label={platform.label}
								oninput={(event) => setSocial(platform.id, event.currentTarget.value)}
							/>
						</div>
					{/each}
				</div>
			</section>
		{/if}
	</div>

	<footer class="mdf-profile-editor__footer">
		<Button type="button" variant="outline" class="rounded-full" disabled={saving} onclick={() => onCancel?.()}>
			{labels.cancel}
		</Button>
		<Button
			type="button"
			class="rounded-full"
			disabled={saving}
			aria-busy={saving}
			onclick={() => void onSave?.()}
		>
			{#if saving}
				<LoaderCircleIcon class="mdf-profile-editor__spinner size-4" aria-hidden="true" />
			{/if}
			{saving ? labels.saving : labels.save}
		</Button>
	</footer>
</div>

<style>
	.mdf-profile-editor {
		display: flex;
		flex-direction: column;
		min-height: 0;
		color: var(--mdf-foreground);
	}

	.mdf-profile-editor__header {
		padding: 1rem 1.25rem;
		border-bottom: 1px solid var(--mdf-border);
		text-align: left;
	}

	.mdf-profile-editor__title {
		margin: 0;
		font-size: 1rem;
		font-weight: 600;
		color: var(--mdf-foreground);
	}

	.mdf-profile-editor__description {
		margin: 0.25rem 0 0;
		font-size: 0.8125rem;
		color: var(--mdf-muted-foreground);
		line-height: 1.4;
	}

	.mdf-profile-editor__body {
		display: flex;
		flex-direction: column;
		gap: 1.25rem;
		padding: 1.1rem 1.25rem 1.25rem;
		overflow: auto;
		flex: 1;
		min-height: 0;
	}

	.mdf-profile-editor__error {
		margin: 0;
		padding: 0.55rem 0.7rem;
		border-radius: 0.55rem;
		background: color-mix(in oklch, var(--mdf-danger) 12%, var(--mdf-background));
		color: var(--mdf-danger);
		font-size: 0.8125rem;
	}

	.mdf-profile-editor__section {
		display: flex;
		flex-direction: column;
		gap: 0.75rem;
	}

	.mdf-profile-editor__label {
		margin: 0;
		font-size: 0.72rem;
		font-weight: 600;
		letter-spacing: 0.04em;
		text-transform: uppercase;
		color: var(--mdf-muted-foreground);
	}

	.mdf-profile-editor__field {
		display: flex;
		flex-direction: column;
		gap: 0.4rem;
		margin: 0;
	}

	.mdf-profile-editor__field-label {
		font-size: 0.8rem;
		font-weight: 600;
		color: var(--mdf-foreground);
	}

	.mdf-profile-editor__hint {
		font-size: 0.75rem;
		color: var(--mdf-muted-foreground);
	}

	.mdf-profile-editor__socials {
		display: flex;
		flex-direction: column;
		gap: 0.5rem;
	}

	.mdf-profile-editor__social {
		display: flex;
		align-items: center;
		gap: 0;
		min-width: 0;
		padding-left: 0.65rem;
		border: 1px solid var(--mdf-border);
		border-radius: 0.6rem;
		background: var(--mdf-background);
	}

	.mdf-profile-editor__social:focus-within {
		border-color: var(--mdf-ring, var(--mdf-border));
	}

	.mdf-profile-editor__prefix {
		flex: 0 0 auto;
		font-size: 0.8125rem;
		color: var(--mdf-muted-foreground);
		white-space: nowrap;
		user-select: none;
	}

	.mdf-profile-editor__social :global(.mdf-profile-editor__social-input) {
		border: 0 !important;
		box-shadow: none !important;
		background: transparent !important;
	}

	.mdf-profile-editor__footer {
		display: flex;
		justify-content: flex-end;
		gap: 0.5rem;
		padding: 1rem 1.25rem;
		border-top: 1px solid var(--mdf-border);
	}

	:global(.mdf-profile-editor__spinner) {
		animation: mdf-profile-editor-spin 0.8s linear infinite;
	}

	@keyframes mdf-profile-editor-spin {
		to {
			transform: rotate(360deg);
		}
	}
</style>
