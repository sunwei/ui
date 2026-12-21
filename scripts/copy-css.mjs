import { cpSync, mkdirSync, existsSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const src = join(root, 'src');
const dist = join(root, 'dist');

function copyFile(fromRel, toRel) {
	const from = join(src, fromRel);
	const to = join(dist, toRel);
	mkdirSync(dirname(to), { recursive: true });
	cpSync(from, to);
}

const files = [
	['app.css', 'app.css'],
	['style.css', 'style.css'],
	['tokens/semantic.css', 'tokens/semantic.css'],
	['tokens/component.css', 'tokens/component.css'],
	['themes/_theme-base.css', 'themes/_theme-base.css'],
	['themes/default.css', 'themes/default.css'],
	['themes/glass.css', 'themes/glass.css'],
	['themes/slate.css', 'themes/slate.css'],
	['themes/zinc.css', 'themes/zinc.css'],
	['themes/stone.css', 'themes/stone.css'],
	['themes/neutral.css', 'themes/neutral.css'],
	['adapters/obsidian/index.css', 'adapters/obsidian/index.css'],
	['adapters/obsidian/colors.css', 'adapters/obsidian/colors.css'],
	['adapters/obsidian/typography.css', 'adapters/obsidian/typography.css'],
	['adapters/obsidian/components.css', 'adapters/obsidian/components.css'],
	['adapters/obsidian/fallbacks.css', 'adapters/obsidian/fallbacks.css'],
	['adapters/obsidian/sheets.css', 'adapters/obsidian/sheets.css']
];

for (const [fromRel, toRel] of files) {
	if (!existsSync(join(src, fromRel))) {
		throw new Error(`Missing CSS source: src/${fromRel}`);
	}
	copyFile(fromRel, toRel);
}

// Ensure adapter index uses relative imports that work from dist.
const adapterIndex = join(dist, 'adapters/obsidian/index.css');
writeFileSync(
	adapterIndex,
	readFileSync(adapterIndex, 'utf8'),
	'utf8'
);

console.log('Copied theme/adapter CSS into dist/');
