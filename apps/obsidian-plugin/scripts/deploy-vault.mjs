import { cpSync, mkdirSync, rmSync, existsSync, writeFileSync, readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const appDir = join(dirname(fileURLToPath(import.meta.url)), '..');
const distDir = join(appDir, 'dist');
const vaultPluginDir = join(appDir, 'vault/.obsidian/plugins/mdfriday-ui-playground');

if (!existsSync(join(distDir, 'main.js'))) {
	console.error('Missing dist/main.js. Run `pnpm build` in apps/obsidian-plugin first.');
	process.exit(1);
}

mkdirSync(vaultPluginDir, { recursive: true });
rmSync(join(vaultPluginDir, 'main.js'), { force: true });
rmSync(join(vaultPluginDir, 'styles.css'), { force: true });
rmSync(join(vaultPluginDir, 'manifest.json'), { force: true });

cpSync(join(distDir, 'main.js'), join(vaultPluginDir, 'main.js'));
cpSync(join(appDir, 'manifest.json'), join(vaultPluginDir, 'manifest.json'));

const stylesFromDist = join(distDir, 'styles.css');
if (existsSync(stylesFromDist)) {
	cpSync(stylesFromDist, join(vaultPluginDir, 'styles.css'));
} else {
	writeFileSync(join(vaultPluginDir, 'styles.css'), '/* no extracted css */\n');
}

const communityPlugins = join(appDir, 'vault/.obsidian/community-plugins.json');
mkdirSync(dirname(communityPlugins), { recursive: true });
let enabled = [];
if (existsSync(communityPlugins)) {
	enabled = JSON.parse(readFileSync(communityPlugins, 'utf8'));
}
if (!enabled.includes('mdfriday-ui-playground')) {
	enabled.push('mdfriday-ui-playground');
	writeFileSync(communityPlugins, `${JSON.stringify(enabled, null, 2)}\n`);
}

console.log(`Deployed plugin to ${vaultPluginDir}`);
console.log('Open apps/obsidian-plugin/vault in Obsidian to test.');
