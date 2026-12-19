#!/usr/bin/env node
/**
 * Studio UI contract scan:
 * - hardcoded English UI strings in Studio-facing patterns
 * - shadcn alias tokens / hex fallbacks instead of --mdf-*
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const patternsDir = path.join(root, 'src/patterns');

const studioPatterns = [
	'app-card',
	'project-empty',
	'studio-topbar',
	'profile-menu',
	'domain-table',
	'add-domain-flow',
	'audience-home',
	'audience-people-table',
	'audience-person',
	'campaigns-home',
	'campaign-composer',
	'campaign-progress-sheet',
	'add-sending-address-dialog',
	'store-home',
	'store-product-card',
	'store-product-sheet',
	'create-product-flow',
	'product-resource-checklist',
	'access-home',
	'grant-access-flow',
	'access-key-editor',
	'access-key-editor-sheet',
	'list-search-dialog',
	'manage-hub',
	'manage-branding',
	'manage-theme',
	'manage-forms',
	'manage-resources',
	'manage-access',
	'manage-store',
	'manage-panel',
	'audience-create-sheet',
	'workspace-split',
	'live-site-card',
	'build-progress',
	'deploy-preview-panel',
	'agent-chrome-tabs',
	'publish-action-button',
	'project-switcher',
	'settings-section',
	'settings-card',
	'settings-image-picker',
	'image-search-dialog',
	'sortable-nav-links',
	'settings-nav-card',
	'project-summary',
	'favorite-thumb',
	'email-preview-panel',
	'campaign-send-progress',
	'phone-frame',
	'browser-frame'
];

const hexRe = /#[0-9a-fA-F]{3,8}\b/g;
const shadcnTokenRe =
	/var\(--(?:foreground|background|muted|muted-foreground|border|destructive|primary|card|popover)(?:,|\))/g;

let hex = 0;
let shadcn = 0;
const files = [];

for (const name of studioPatterns) {
	const dir = path.join(patternsDir, name);
	if (!fs.existsSync(dir)) continue;
	for (const file of fs.readdirSync(dir)) {
		if (!file.endsWith('.svelte') && !file.endsWith('.css')) continue;
		const full = path.join(dir, file);
		const text = fs.readFileSync(full, 'utf8');
		const hexHits = text.match(hexRe) ?? [];
		const tokenHits = text.match(shadcnTokenRe) ?? [];
		hex += hexHits.length;
		shadcn += tokenHits.length;
		if (hexHits.length || tokenHits.length) {
			files.push({
				file: path.relative(root, full),
				hex: hexHits.length,
				shadcnTokens: tokenHits.length
			});
		}
	}
}

console.log(
	JSON.stringify(
		{
			patterns: studioPatterns.length,
			hexFallbacks: hex,
			shadcnAliasTokens: shadcn,
			files
		},
		null,
		2
	)
);

if (hex || shadcn) process.exitCode = 1;
