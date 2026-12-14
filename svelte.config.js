import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { vitePreprocess } from '@sveltejs/vite-plugin-svelte';

const root = path.dirname(fileURLToPath(import.meta.url));

/** @type {import('@sveltejs/vite-plugin-svelte').SvelteConfig} */
const config = {
	preprocess: vitePreprocess(),
	compilerOptions: {
		runes: true
	},
	kit: {
		// Used by shadcn-svelte CLI alias resolution; this is not a SvelteKit app.
		files: {
			lib: 'src/lib'
		},
		alias: {
			$lib: path.join(root, 'src/lib')
		}
	}
};

export default config;
