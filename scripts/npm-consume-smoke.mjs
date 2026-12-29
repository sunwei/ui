#!/usr/bin/env node
/**
 * After publish: install @mdfriday/ui from the public registry into a temp app and build.
 */
import { execSync } from 'node:child_process';
import { mkdtempSync, mkdirSync, writeFileSync, rmSync, existsSync, readFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const pkg = JSON.parse(readFileSync(join(root, 'package.json'), 'utf8'));
const version = process.env.MDF_UI_VERSION || pkg.version;
const tempDir = mkdtempSync(join(tmpdir(), 'mdfriday-ui-consume-'));

function run(cmd) {
	console.log(`$ ${cmd}`);
	execSync(cmd, { cwd: tempDir, stdio: 'inherit' });
}

try {
	writeFileSync(
		join(tempDir, 'package.json'),
		JSON.stringify(
			{
				name: 'mdfriday-ui-consume-smoke',
				private: true,
				type: 'module',
				scripts: { build: 'vite build' },
				dependencies: {
					'@mdfriday/ui': version,
					svelte: pkg.devDependencies.svelte
				},
				devDependencies: {
					'@sveltejs/vite-plugin-svelte': pkg.devDependencies['@sveltejs/vite-plugin-svelte'],
					'@tailwindcss/vite': pkg.devDependencies['@tailwindcss/vite'],
					vite: pkg.devDependencies.vite,
					typescript: pkg.devDependencies.typescript
				}
			},
			null,
			2
		)
	);

	writeFileSync(
		join(tempDir, 'vite.config.ts'),
		`import { defineConfig } from 'vite';
import { svelte } from '@sveltejs/vite-plugin-svelte';
import tailwindcss from '@tailwindcss/vite';
export default defineConfig({
  plugins: [tailwindcss(), svelte()],
  resolve: { conditions: ['svelte', 'browser', 'import', 'module', 'default'] },
  optimizeDeps: { exclude: ['@mdfriday/ui'] }
});
`
	);
	writeFileSync(
		join(tempDir, 'svelte.config.js'),
		`import { vitePreprocess } from '@sveltejs/vite-plugin-svelte';
export default { preprocess: vitePreprocess(), compilerOptions: { runes: true } };
`
	);
	writeFileSync(
		join(tempDir, 'index.html'),
		`<!doctype html><html><body><div id="app"></div><script type="module" src="/src/main.ts"></script></body></html>`
	);
	mkdirSync(join(tempDir, 'src'), { recursive: true });
	writeFileSync(
		join(tempDir, 'src/main.ts'),
		`import { mount } from 'svelte';
import App from './App.svelte';
import '@mdfriday/ui/themes/default.css';
import '@mdfriday/ui/adapters/obsidian.css';
mount(App, { target: document.getElementById('app')! });
`
	);
	writeFileSync(
		join(tempDir, 'src/App.svelte'),
		`<script lang="ts">
  import { MdfUI } from '@mdfriday/ui/root';
  import { Button } from '@mdfriday/ui/button';
  import { Sheet } from '@mdfriday/ui/sheet';
  let open = $state(false);
</script>
<MdfUI theme="default">
  <Button onclick={() => (open = true)}>From npm</Button>
  <Sheet bind:open title="Registry smoke">published package works</Sheet>
</MdfUI>
`
	);

	run('npm install');
	run('npm run build');
	if (!existsSync(join(tempDir, 'dist'))) throw new Error('consume smoke missing dist/');
	console.log(`npm consume smoke OK for @mdfriday/ui@${version}`);
} finally {
	rmSync(tempDir, { recursive: true, force: true });
}
