import { cpSync, mkdirSync, existsSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { defineConfig, type Plugin } from 'vite';
import { svelte } from '@sveltejs/vite-plugin-svelte';
import tailwindcss from '@tailwindcss/vite';
import { mdfUiRoot, mdfUiSrcAliases } from '../shared/mdf-ui-aliases.mjs';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const outDir = path.resolve(__dirname, 'dist');
const vaultPluginDir = path.join(__dirname, 'vault/.obsidian/plugins/mdfriday-ui-playground');
const uiRoot = mdfUiRoot();

function copyManifest(): Plugin {
	return {
		name: 'copy-obsidian-manifest',
		closeBundle() {
			cpSync(path.join(__dirname, 'manifest.json'), path.join(outDir, 'manifest.json'));
		}
	};
}

function deployVaultOnBuild(): Plugin {
	return {
		name: 'deploy-obsidian-vault',
		closeBundle() {
			if (process.env.MDF_UI_DEPLOY_VAULT !== '1') return;
			mkdirSync(vaultPluginDir, { recursive: true });
			cpSync(path.join(outDir, 'main.js'), path.join(vaultPluginDir, 'main.js'));
			cpSync(path.join(__dirname, 'manifest.json'), path.join(vaultPluginDir, 'manifest.json'));
			const styles = path.join(outDir, 'styles.css');
			if (existsSync(styles)) {
				cpSync(styles, path.join(vaultPluginDir, 'styles.css'));
			}
			console.log('[mdf-ui] deployed plugin → vault/.obsidian/plugins/mdfriday-ui-playground');
		}
	};
}

export default defineConfig(({ mode }) => {
	const localSrc = mode === 'development' || process.env.MDF_UI_LOCAL_SRC === '1';

	return {
		plugins: [tailwindcss(), svelte(), copyManifest(), deployVaultOnBuild()],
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
		server: {
			fs: {
				allow: [uiRoot]
			}
		},
		build: {
			outDir,
			emptyOutDir: true,
			lib: {
				entry: path.resolve(__dirname, 'src/main.ts'),
				formats: ['cjs'],
				fileName: () => 'main.js'
			},
			rollupOptions: {
				external: ['obsidian', 'electron', '@codemirror/view', '@codemirror/state'],
				output: {
					inlineDynamicImports: true,
					assetFileNames: 'styles.css',
					exports: 'default'
				}
			},
			sourcemap: true,
			minify: mode === 'production',
			target: 'es2022',
			cssCodeSplit: false
		}
	};
});
