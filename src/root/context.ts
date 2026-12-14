import { getContext, setContext } from 'svelte';

export type MdfTheme =
	| 'default'
	| 'glass'
	| 'slate'
	| 'zinc'
	| 'stone'
	| 'neutral'
	| 'obsidian';

export type MdfUIContext = {
	theme: MdfTheme;
	getLayerEl: () => HTMLElement | null;
};

const MDF_UI_CONTEXT = Symbol('mdf-ui');

export function setMdfUIContext(ctx: MdfUIContext) {
	setContext(MDF_UI_CONTEXT, ctx);
}

export function getMdfUIContext(): MdfUIContext | undefined {
	return getContext<MdfUIContext>(MDF_UI_CONTEXT);
}
