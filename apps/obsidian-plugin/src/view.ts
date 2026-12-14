import { ItemView, type WorkspaceLeaf } from 'obsidian';
import { mount, unmount, type Component } from 'svelte';
import DemoApp from './DemoApp.svelte';

export const MDF_UI_VIEW_TYPE = 'mdfriday-ui-playground';

export class MdfUIPlaygroundView extends ItemView {
	private appMount: ReturnType<typeof mount> | null = null;

	constructor(leaf: WorkspaceLeaf) {
		super(leaf);
	}

	getViewType(): string {
		return MDF_UI_VIEW_TYPE;
	}

	getDisplayText(): string {
		return 'MDFriday UI';
	}

	getIcon(): string {
		return 'layout-dashboard';
	}

	async onOpen() {
		this.contentEl.empty();
		this.contentEl.addClass('mdf-ui-playground-view');

		this.appMount = mount(DemoApp as unknown as Component, {
			target: this.contentEl
		});
	}

	async onClose() {
		if (this.appMount) {
			void unmount(this.appMount);
			this.appMount = null;
		}
	}
}
