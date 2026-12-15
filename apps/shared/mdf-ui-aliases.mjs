import path from 'node:path';
import { fileURLToPath } from 'node:url';

const uiRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');

/** Local-dev aliases: playgrounds compile `src/` directly (HMR / watch). Production builds use package exports → `dist`. */
export function mdfUiSrcAliases() {
	return {
		'@mdfriday/ui/themes/default.css': path.join(uiRoot, 'src/themes/default.css'),
		'@mdfriday/ui/themes/glass.css': path.join(uiRoot, 'src/themes/glass.css'),
		'@mdfriday/ui/themes/slate.css': path.join(uiRoot, 'src/themes/slate.css'),
		'@mdfriday/ui/themes/zinc.css': path.join(uiRoot, 'src/themes/zinc.css'),
		'@mdfriday/ui/themes/stone.css': path.join(uiRoot, 'src/themes/stone.css'),
		'@mdfriday/ui/themes/neutral.css': path.join(uiRoot, 'src/themes/neutral.css'),
		'@mdfriday/ui/adapters/obsidian.css': path.join(uiRoot, 'src/adapters/obsidian/index.css'),
		'@mdfriday/ui/style.css': path.join(uiRoot, 'src/style.css'),
		'@mdfriday/ui/app.css': path.join(uiRoot, 'src/app.css'),
		'@mdfriday/ui/button': path.join(uiRoot, 'src/primitives/button/index.ts'),
		'@mdfriday/ui/button-group': path.join(uiRoot, 'src/primitives/button-group/index.ts'),
		'@mdfriday/ui/card': path.join(uiRoot, 'src/primitives/card/index.ts'),
		'@mdfriday/ui/input': path.join(uiRoot, 'src/primitives/input/index.ts'),
		'@mdfriday/ui/badge': path.join(uiRoot, 'src/primitives/badge/index.ts'),
		'@mdfriday/ui/dialog': path.join(uiRoot, 'src/primitives/dialog/index.ts'),
		'@mdfriday/ui/sheet': path.join(uiRoot, 'src/primitives/sheet/index.ts'),
		'@mdfriday/ui/avatar': path.join(uiRoot, 'src/primitives/avatar/index.ts'),
		'@mdfriday/ui/dropdown-menu': path.join(uiRoot, 'src/primitives/dropdown-menu/index.ts'),
		'@mdfriday/ui/app-card': path.join(uiRoot, 'src/patterns/app-card/index.ts'),
		'@mdfriday/ui/skeleton': path.join(uiRoot, 'src/primitives/skeleton/index.ts'),
		'@mdfriday/ui/setup-steps': path.join(uiRoot, 'src/patterns/setup-steps/index.ts'),
		'@mdfriday/ui/nameserver-list': path.join(uiRoot, 'src/patterns/nameserver-list/index.ts'),
		'@mdfriday/ui/domain-table': path.join(uiRoot, 'src/patterns/domain-table/index.ts'),
		'@mdfriday/ui/textarea': path.join(uiRoot, 'src/primitives/textarea/index.ts'),
		'@mdfriday/ui/segmented-control': path.join(uiRoot, 'src/patterns/segmented-control/index.ts'),
		'@mdfriday/ui/dropped-files-status': path.join(uiRoot, 'src/patterns/dropped-files-status/index.ts'),
		'@mdfriday/ui/live-site-card': path.join(uiRoot, 'src/patterns/live-site-card/index.ts'),
		'@mdfriday/ui/next-step-callout': path.join(uiRoot, 'src/patterns/next-step-callout/index.ts'),
		'@mdfriday/ui/agent-prompt-composer': path.join(uiRoot, 'src/patterns/agent-prompt-composer/index.ts'),
		'@mdfriday/ui/browser-frame': path.join(uiRoot, 'src/patterns/browser-frame/index.ts'),
		'@mdfriday/ui/phone-frame': path.join(uiRoot, 'src/patterns/phone-frame/index.ts'),
		'@mdfriday/ui/deploy-preview-panel': path.join(uiRoot, 'src/patterns/deploy-preview-panel/index.ts'),
		'@mdfriday/ui/studio-canvas': path.join(uiRoot, 'src/patterns/studio-canvas/index.ts'),
		'@mdfriday/ui/studio-topbar': path.join(uiRoot, 'src/patterns/studio-topbar/index.ts'),
		'@mdfriday/ui/profile-menu': path.join(uiRoot, 'src/patterns/profile-menu/index.ts'),
		'@mdfriday/ui/split-action-button': path.join(uiRoot, 'src/patterns/split-action-button/index.ts'),
		'@mdfriday/ui/workspace-split': path.join(uiRoot, 'src/patterns/workspace-split/index.ts'),
		'@mdfriday/ui/domains-shared': path.join(uiRoot, 'src/patterns/domains-shared/index.ts'),
		'@mdfriday/ui/manage-panel': path.join(uiRoot, 'src/patterns/manage-panel/index.ts'),
		'@mdfriday/ui/favorite-thumb': path.join(uiRoot, 'src/patterns/favorite-thumb/index.ts'),
		'@mdfriday/ui/project-summary': path.join(uiRoot, 'src/patterns/project-summary/index.ts'),
		'@mdfriday/ui/settings-nav-card': path.join(uiRoot, 'src/patterns/settings-nav-card/index.ts'),
		'@mdfriday/ui/settings-section': path.join(uiRoot, 'src/patterns/settings-section/index.ts'),
		'@mdfriday/ui/settings-item': path.join(uiRoot, 'src/patterns/settings-item/index.ts'),
		'@mdfriday/ui/settings-card': path.join(uiRoot, 'src/patterns/settings-card/index.ts'),
		'@mdfriday/ui/settings-image-field': path.join(uiRoot, 'src/patterns/settings-image-field/index.ts'),
		'@mdfriday/ui/sortable-nav-links': path.join(uiRoot, 'src/patterns/sortable-nav-links/index.ts'),
		'@mdfriday/ui/metric-tile': path.join(uiRoot, 'src/patterns/metric-tile/index.ts'),
		'@mdfriday/ui/insight-card': path.join(uiRoot, 'src/patterns/insight-card/index.ts'),
		'@mdfriday/ui/ranked-bar-list': path.join(uiRoot, 'src/patterns/ranked-bar-list/index.ts'),
		'@mdfriday/ui/chart-frame': path.join(uiRoot, 'src/patterns/chart-frame/index.ts'),
		'@mdfriday/ui/activity-event-card': path.join(uiRoot, 'src/patterns/activity-event-card/index.ts'),
		'@mdfriday/ui/activity-week-group': path.join(uiRoot, 'src/patterns/activity-week-group/index.ts'),
		'@mdfriday/ui/activity-live-card': path.join(uiRoot, 'src/patterns/activity-live-card/index.ts'),
		'@mdfriday/ui/build-log-steps': path.join(uiRoot, 'src/patterns/build-log-steps/index.ts'),
		'@mdfriday/ui/root': path.join(uiRoot, 'src/root/index.ts'),
		'@mdfriday/ui': path.join(uiRoot, 'src/index.ts')
	};
}

export function mdfUiRoot() {
	return uiRoot;
}
