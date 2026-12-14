import { Plugin, type WorkspaceLeaf } from 'obsidian';
import { MDF_UI_VIEW_TYPE, MdfUIPlaygroundView } from './view';
import './styles.css';

export default class MdfUIPlaygroundPlugin extends Plugin {
	async onload() {
		this.registerView(MDF_UI_VIEW_TYPE, (leaf) => new MdfUIPlaygroundView(leaf));

		this.addRibbonIcon('layout-dashboard', 'Open MDFriday UI Playground', () => {
			void this.activateView();
		});

		this.addCommand({
			id: 'open-mdfriday-ui-playground',
			name: 'Open MDFriday UI Playground',
			callback: () => {
				void this.activateView();
			}
		});
	}

	async activateView() {
		const { workspace } = this.app;
		const existing = workspace.getLeavesOfType(MDF_UI_VIEW_TYPE);
		const leaf: WorkspaceLeaf =
			existing[0] ?? workspace.getLeaf('tab');

		if (existing.length === 0) {
			await leaf.setViewState({ type: MDF_UI_VIEW_TYPE, active: true });
		}

		workspace.revealLeaf(leaf);
	}
}
