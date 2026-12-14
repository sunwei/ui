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
		'@mdfriday/ui/card': path.join(uiRoot, 'src/primitives/card/index.ts'),
		'@mdfriday/ui/input': path.join(uiRoot, 'src/primitives/input/index.ts'),
		'@mdfriday/ui/badge': path.join(uiRoot, 'src/primitives/badge/index.ts'),
		'@mdfriday/ui/dialog': path.join(uiRoot, 'src/primitives/dialog/index.ts'),
		'@mdfriday/ui/sheet': path.join(uiRoot, 'src/primitives/sheet/index.ts'),
		'@mdfriday/ui/root': path.join(uiRoot, 'src/root/index.ts'),
		'@mdfriday/ui': path.join(uiRoot, 'src/index.ts')
	};
}

export function mdfUiRoot() {
	return uiRoot;
}
