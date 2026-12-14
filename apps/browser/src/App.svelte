<script lang="ts">
	import { MdfUI } from '@mdfriday/ui/root';
	import { Button } from '@mdfriday/ui/button';
	import {
		Card,
		CardContent,
		CardDescription,
		CardFooter,
		CardHeader,
		CardTitle
	} from '@mdfriday/ui/card';
	import { Input } from '@mdfriday/ui/input';
	import { Badge } from '@mdfriday/ui/badge';
	import {
		Dialog,
		DialogContent,
		DialogDescription,
		DialogFooter,
		DialogHeader,
		DialogTitle
	} from '@mdfriday/ui/dialog';
	import {
		Sheet,
		SheetContent,
		SheetDescription,
		SheetFooter,
		SheetHeader,
		SheetTitle
	} from '@mdfriday/ui/sheet';
	const webThemes = ['default', 'slate', 'zinc', 'stone', 'neutral', 'glass'] as const;
	type WebTheme = (typeof webThemes)[number];

	let theme = $state<WebTheme>('slate');
	let name = $state('MDFriday');
	let dialogOpen = $state(false);
	let sheetOpen = $state(false);

	const themeLabel: Record<WebTheme, string> = {
		default: 'Default (indigo)',
		slate: 'Slate',
		zinc: 'Zinc',
		stone: 'Stone',
		neutral: 'Neutral',
		glass: 'Glass'
	};
</script>

<main class="page">
	<header class="page__header">
		<div>
			<h1 class="page__title">MDFriday UI — Browser</h1>
			<p class="page__subtitle">
				shadcn-svelte + Tailwind v4（无 Preflight）。切换主题做视觉对照；本地用
				<code>pnpm dev:browser</code>。
			</p>
		</div>
		<div class="theme-switch" role="group" aria-label="Theme">
			{#each webThemes as t}
				<button type="button" aria-pressed={theme === t} onclick={() => (theme = t)}>
					{themeLabel[t]}
				</button>
			{/each}
		</div>
	</header>

	<!-- Outside .mdf-ui: host chrome must stay unreset by Tailwind Preflight -->
	<p class="host-probe" data-testid="host-probe">
		Host probe (outside .mdf-ui): if Preflight leaked, browser defaults for this paragraph would change
		globally.
	</p>

	<MdfUI {theme}>
		<div class="stack">
			<Card>
				<CardHeader>
					<CardTitle>shadcn primitives</CardTitle>
					<CardDescription>Button / Badge / Input / Card from registry source</CardDescription>
				</CardHeader>
				<CardContent class="flex flex-col gap-4">
					<div class="flex flex-wrap gap-2">
						<Badge>theme: {theme}</Badge>
						<Badge variant="secondary">tailwind v4</Badge>
						<Badge variant="outline">no preflight</Badge>
					</div>
					<Input bind:value={name} placeholder="Type something" />
					<div class="flex flex-wrap gap-2">
						<Button>Default</Button>
						<Button variant="secondary">Secondary</Button>
						<Button variant="outline">Outline</Button>
						<Button variant="ghost">Ghost</Button>
						<Button variant="destructive">Destructive</Button>
						<Button disabled>Disabled</Button>
					</div>
					<div class="flex flex-wrap gap-2">
						<Button onclick={() => (dialogOpen = true)}>Open Dialog</Button>
						<Button variant="secondary" onclick={() => (sheetOpen = true)}>Open Sheet</Button>
					</div>
				</CardContent>
				<CardFooter class="justify-between">
					<span class="text-muted-foreground text-sm">Hello, {name || 'friend'}</span>
					<Button variant="outline" onclick={() => (name = 'MDFriday')}>Reset</Button>
				</CardFooter>
			</Card>

			<Dialog bind:open={dialogOpen}>
				<DialogContent>
					<DialogHeader>
						<DialogTitle>Portal Dialog</DialogTitle>
						<DialogDescription>
							Bits UI portal targets MdfUI layer so tokens stay under .mdf-ui.
						</DialogDescription>
					</DialogHeader>
					<p class="text-muted-foreground text-sm">Name: <strong>{name}</strong></p>
					<DialogFooter>
						<Button variant="outline" onclick={() => (dialogOpen = false)}>Cancel</Button>
						<Button onclick={() => (dialogOpen = false)}>Confirm</Button>
					</DialogFooter>
				</DialogContent>
			</Dialog>

			<Sheet bind:open={sheetOpen}>
				<SheetContent side="right">
					<SheetHeader>
						<SheetTitle>Portal Sheet</SheetTitle>
						<SheetDescription>Side panel via shadcn sheet + MdfUI portal target.</SheetDescription>
					</SheetHeader>
					<p class="text-muted-foreground text-sm px-4">Theme tokens should match {theme}.</p>
					<SheetFooter>
						<Button variant="outline" onclick={() => (sheetOpen = false)}>Close</Button>
					</SheetFooter>
				</SheetContent>
			</Sheet>
		</div>
	</MdfUI>
</main>
