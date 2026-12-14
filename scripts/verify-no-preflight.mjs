#!/usr/bin/env node
/**
 * Ensure our CSS entry never pulls Tailwind Preflight (host-global resets).
 */
import { readFileSync, existsSync, readdirSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const appCss = join(root, 'src/app.css');
const src = readFileSync(appCss, 'utf8');

const banned = [
	/@import\s+["']tailwindcss["']\s*;/,
	/@import\s+["']tailwindcss\/preflight\.css["']/,
	/\bbody\s*\{/
];

const hits = banned.filter((re) => re.test(src)).map((re) => re.toString());
if (hits.length) {
	console.error('Preflight / global host mutation risk in src/app.css:');
	for (const h of hits) console.error(` - matched ${h}`);
	process.exit(1);
}

const builtCssFiles = [];
const obsidianCss = join(root, 'apps/obsidian-plugin/dist/styles.css');
if (existsSync(obsidianCss)) builtCssFiles.push(obsidianCss);
const browserAssets = join(root, 'apps/browser/dist/assets');
if (existsSync(browserAssets)) {
	for (const f of readdirSync(browserAssets)) {
		if (f.endsWith('.css')) builtCssFiles.push(join(browserAssets, f));
	}
}

const classicPreflight = [
	/img,\s*video\s*\{[^}]*max-width:\s*100%/,
	/\b(?:b|strong)\s*\{[^}]*font-weight:\s*bolder/,
	/\bol,\s*ul\s*\{[^}]*list-style:\s*none/
];

for (const file of builtCssFiles) {
	const css = readFileSync(file, 'utf8');
	const found = classicPreflight.filter((re) => re.test(css));
	if (found.length) {
		console.error(`Classic Preflight markers found in ${file}`);
		process.exit(1);
	}
}

console.log('verify-no-preflight OK (no Preflight import; no classic host resets in built CSS)');
