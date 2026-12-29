#!/usr/bin/env node
/**
 * Pack @mdfriday/ui and install the tarball into a temp Vite+Svelte app,
 * then build that app using package exports only (no src aliases).
 */
import { execSync } from 'node:child_process';
import {
	mkdtempSync,
	mkdirSync,
	readFileSync,
	rmSync,
	writeFileSync,
	existsSync,
	readdirSync
} from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const distIndex = join(root, 'dist/index.js');

if (!existsSync(distIndex)) {
	console.error('dist/ missing. Run `pnpm build` first.');
	process.exit(1);
}

const pkg = JSON.parse(readFileSync(join(root, 'package.json'), 'utf8'));
const tempDir = mkdtempSync(join(tmpdir(), 'mdfriday-ui-pack-'));
let packed = '';

function run(cmd, cwd = tempDir) {
	console.log(`$ ${cmd}`);
	execSync(cmd, { cwd, stdio: 'inherit' });
}

try {
	for (const name of readdirSync(root)) {
		if (name.endsWith('.tgz')) rmSync(join(root, name), { force: true });
	}

	run('npm pack', root);
	const tarball = readdirSync(root).find((name) => name.endsWith('.tgz'));
	if (!tarball) throw new Error('npm pack did not produce a tarball');
	packed = join(root, tarball);

	writeFileSync(
		join(tempDir, 'package.json'),
		JSON.stringify(
			{
				name: 'mdfriday-ui-pack-smoke',
				private: true,
				type: 'module',
				scripts: { build: 'vite build' },
				dependencies: {
					'@mdfriday/ui': `file:${packed}`,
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
mount(App, { target: document.getElementById('app')! });
`
	);
	writeFileSync(
		join(tempDir, 'src/App.svelte'),
		`<script lang="ts">
  import { MdfUI } from '@mdfriday/ui/root';
  import { Button } from '@mdfriday/ui/button';
  import { Dialog } from '@mdfriday/ui/dialog';
  let open = $state(false);
</script>
<MdfUI theme="default">
  <Button onclick={() => (open = true)}>Open</Button>
  <Dialog bind:open title="Pack smoke">ok</Dialog>
</MdfUI>
`
	);

	run('npm install');
	run('npm run build');

	const out = join(tempDir, 'dist');
	if (!existsSync(out)) throw new Error('pack smoke build produced no dist/');
	console.log('npm pack smoke OK');
} finally {
	rmSync(tempDir, { recursive: true, force: true });
	if (packed && existsSync(packed)) rmSync(packed, { force: true });
}
