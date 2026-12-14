#!/usr/bin/env node
/**
 * Rewrite `$lib/...` imports to relative paths so published package consumers
 * do not resolve against their own `$lib`.
 */
import { readFileSync, writeFileSync, readdirSync, statSync } from 'node:fs';
import { dirname, join, relative, extname } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const libRoot = join(root, 'src/lib');

function walk(dir, out = []) {
	for (const name of readdirSync(dir)) {
		const p = join(dir, name);
		if (statSync(p).isDirectory()) walk(p, out);
		else if (/\.(svelte|ts|js)$/.test(name)) out.push(p);
	}
	return out;
}

function toRelative(fromFile, absTarget) {
	let rel = relative(dirname(fromFile), absTarget).replaceAll('\\', '/');
	if (!rel.startsWith('.')) rel = `./${rel}`;
	return rel;
}

let changed = 0;
for (const file of walk(libRoot)) {
	const src = readFileSync(file, 'utf8');
	const next = src.replaceAll(/from\s+["']\$lib\/([^"']+)["']/g, (full, spec) => {
		const cleaned = spec.replace(/\.js$/, '');
		const candidates = [
			join(libRoot, `${cleaned}.ts`),
			join(libRoot, `${cleaned}.js`),
			join(libRoot, cleaned, 'index.ts'),
			join(libRoot, cleaned, 'index.js'),
			join(libRoot, cleaned)
		];
		const hit = candidates.find((c) => {
			try {
				return statSync(c).isFile();
			} catch {
				return false;
			}
		});
		if (!hit) {
			throw new Error(`Cannot resolve $lib/${spec} from ${file}`);
		}
		// Keep .js extension in import for TypeScript/bundler ESM resolution of .ts sources
		let rel = toRelative(file, hit);
		if (extname(rel) === '.ts') rel = rel.replace(/\.ts$/, '.js');
		if (extname(rel) === '') {
			// directory index
			rel = `${rel}/index.js`;
		}
		changed += 1;
		return `from "${rel}"`;
	});
	if (next !== src) writeFileSync(file, next);
}

console.log(`Rewrote ${changed} $lib import(s) to relative paths`);
