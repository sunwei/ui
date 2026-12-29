import path from 'node:path';
import { defineConfig } from 'vite';
import { svelte } from '@sveltejs/vite-plugin-svelte';
import tailwindcss from '@tailwindcss/vite';
import { mdfUiRoot, mdfUiSrcAliases } from '../shared/mdf-ui-aliases.mjs';

export default defineConfig(({ command }) => {
	const localSrc =
		command === 'serve' ||
		process.env.MDF_UI_LOCAL_SRC === '1' ||
		process.env.NODE_ENV === 'development';
	const uiRoot = mdfUiRoot();

	return {
		plugins: [tailwindcss(), svelte()],
		resolve: {
			alias: {
				...(localSrc ? mdfUiSrcAliases() : {}),
				$lib: path.join(uiRoot, 'src/lib')
			},
			conditions: ['svelte', 'browser', 'import', 'module', 'default']
		},
		optimizeDeps: {
			exclude: ['@mdfriday/ui']
		},
		build: {
			rollupOptions: {
				output: {
					manualChunks(id) {
						if (id.includes('/node_modules/')) return 'vendor';
					}
				}
			}
		},
		server: {
			port: 5173,
			fs: {
				allow: [uiRoot]
			}
		}
	};
});
