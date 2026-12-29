#!/usr/bin/env node
/**
 * Compare consumer bundle sizes: button-only vs button+dialog+sheet+card.
 * Validates tree-shaking / on-demand import impact at a coarse level.
 */
import { execSync } from 'node:child_process';
import { mkdtempSync, mkdirSync, writeFileSync, readFileSync, rmSync, readdirSync, existsSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
if (!existsSync(join(root, 'dist/index.js'))) {
	console.error('dist/ missing. Run `pnpm build` first.');
	process.exit(1);
}

const pkg = JSON.parse(readFileSync(join(root, 'package.json'), 'utf8'));
const tempRoot = mkdtempSync(join(tmpdir(), 'mdfriday-ui-bundle-'));

function writeConsumer(dir, appSource) {
	mkdirSync(join(dir, 'src'), { recursive: true });
	writeFileSync(
		join(dir, 'package.json'),
		JSON.stringify(
			{
				name: 'bundle-compare',
				private: true,
				type: 'module',
				scripts: { build: 'vite build' },
				dependencies: {
					'@mdfriday/ui': `file:${root}`,
					svelte: pkg.devDependencies.svelte
				},
				devDependencies: {
					'@sveltejs/vite-plugin-svelte': pkg.devDependencies['@sveltejs/vite-plugin-svelte'],
					'@tailwindcss/vite': pkg.devDependencies['@tailwindcss/vite'],
					vite: pkg.devDependencies.vite
				}
			},
			null,
			2
		)
	);
	writeFileSync(
		join(dir, 'vite.config.ts'),
		`import { defineConfig } from 'vite';
import { svelte } from '@sveltejs/vite-plugin-svelte';
import tailwindcss from '@tailwindcss/vite';
export default defineConfig({
  plugins: [tailwindcss(), svelte()],
  resolve: { conditions: ['svelte', 'browser', 'import', 'module', 'default'] },
  optimizeDeps: { exclude: ['@mdfriday/ui'] },
  build: { minify: true }
});
`
	);
	writeFileSync(
		join(dir, 'svelte.config.js'),
		`import { vitePreprocess } from '@sveltejs/vite-plugin-svelte';
export default { preprocess: vitePreprocess(), compilerOptions: { runes: true } };
`
	);
	writeFileSync(
		join(dir, 'index.html'),
		`<!doctype html><html><body><div id="app"></div><script type="module" src="/src/main.ts"></script></body></html>`
	);
	writeFileSync(
		join(dir, 'src/main.ts'),
		`import { mount } from 'svelte';
import App from './App.svelte';
import '@mdfriday/ui/themes/default.css';
mount(App, { target: document.getElementById('app')! });
`
	);
	writeFileSync(join(dir, 'src/App.svelte'), appSource);
}

function jsSize(dir) {
	const assets = join(dir, 'dist/assets');
	const file = readdirSync(assets).find((f) => f.endsWith('.js'));
	if (!file) throw new Error(`No JS asset in ${assets}`);
	return readFileSync(join(assets, file)).byteLength;
}

const buttonOnly = `<script lang="ts">
  import { MdfUI } from '@mdfriday/ui/root';
  import { Button } from '@mdfriday/ui/button';
</script>
<MdfUI theme="default"><Button>Only</Button></MdfUI>
`;

const fuller = `<script lang="ts">
  import { MdfUI } from '@mdfriday/ui/root';
  import { Button } from '@mdfriday/ui/button';
  import { Card } from '@mdfriday/ui/card';
  import { Dialog } from '@mdfriday/ui/dialog';
  import { Sheet } from '@mdfriday/ui/sheet';
  let open = $state(false);
</script>
<MdfUI theme="default">
  <Card title="More"><Button onclick={() => (open = true)}>Open</Button></Card>
  <Dialog bind:open title="D">x</Dialog>
  <Sheet bind:open title="S">y</Sheet>
</MdfUI>
`;

try {
	const a = join(tempRoot, 'button-only');
	const b = join(tempRoot, 'fuller');
	writeConsumer(a, buttonOnly);
	writeConsumer(b, fuller);

	execSync('npm install && npm run build', { cwd: a, stdio: 'inherit' });
	execSync('npm install && npm run build', { cwd: b, stdio: 'inherit' });

	const sizeA = jsSize(a);
	const sizeB = jsSize(b);
	console.log(`button-only JS: ${sizeA} bytes`);
	console.log(`button+card+dialog+sheet JS: ${sizeB} bytes`);
	console.log(`delta: ${sizeB - sizeA} bytes`);

	if (sizeB <= sizeA) {
		throw new Error('Expected fuller import graph to produce a larger JS bundle');
	}
	if (sizeA > sizeB * 0.98) {
		console.warn('Warning: sizes are very close; tree-shaking may be weak');
	}
	console.log('bundle compare OK');
} finally {
	rmSync(tempRoot, { recursive: true, force: true });
}
