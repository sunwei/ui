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

	let title = $state('Workspace view');
	let dialogOpen = $state(false);
	let sheetOpen = $state(false);

	const checklist = [
		'Host ribbon / tab bar / status bar unchanged (Preflight isolation)',
		'Light / Dark / community theme still follow host tokens',
		'Dialog / Sheet portal under MdfUI with full mask',
		'shadcn Button/Card/Input use Tailwind utilities without host reset'
	];
</script>

<div class="mdf-playground">
	<!-- Outside MdfUI on purpose: Obsidian host chrome probe -->
	<p class="host-probe">Host probe outside .mdf-ui — Obsidian chrome must stay native.</p>

	<MdfUI theme="obsidian">
		<div class="mdf-playground__stack">
			<Card>
				<CardHeader>
					<CardTitle>shadcn + Obsidian Adapter</CardTitle>
					<CardDescription>
						Registry components + adapters/obsidian.css only (no Default/Glass theme).
					</CardDescription>
				</CardHeader>
				<CardContent class="flex flex-col gap-4">
					<div class="flex flex-wrap gap-2">
						<Badge>theme: obsidian</Badge>
						<Badge variant="secondary">shadcn-svelte</Badge>
						<Badge variant="outline">no preflight</Badge>
					</div>
					<Input bind:value={title} placeholder="Follows Obsidian input variables" />
					<div class="flex flex-wrap gap-2">
						<Button>Default</Button>
						<Button variant="secondary">Secondary</Button>
						<Button variant="outline">Outline</Button>
						<Button variant="ghost">Ghost</Button>
						<Button disabled>Disabled</Button>
					</div>
					<div class="flex flex-wrap gap-2">
						<Button onclick={() => (dialogOpen = true)}>Open Dialog</Button>
						<Button variant="secondary" onclick={() => (sheetOpen = true)}>Open Sheet</Button>
					</div>
				</CardContent>
				<CardFooter class="justify-between">
					<span class="text-muted-foreground text-sm">{title}</span>
					<Button variant="outline" onclick={() => (title = 'Workspace view')}>Reset</Button>
				</CardFooter>
			</Card>

			<Card>
				<CardHeader>
					<CardTitle>Theme / isolation checklist</CardTitle>
					<CardDescription>Manual verification in Obsidian Appearance</CardDescription>
				</CardHeader>
				<CardContent>
					<ol class="mdf-playground__list">
						{#each checklist as item}
							<li>{item}</li>
						{/each}
					</ol>
				</CardContent>
			</Card>

			<Dialog bind:open={dialogOpen}>
				<DialogContent>
					<DialogHeader>
						<DialogTitle>Obsidian portal dialog</DialogTitle>
						<DialogDescription>
							Portal `to` defaults to MdfUI layer — tokens inherit adapter variables.
						</DialogDescription>
					</DialogHeader>
					<p class="text-muted-foreground text-sm">Confirm mask covers the view and host chrome outside is untouched.</p>
					<DialogFooter>
						<Button variant="outline" onclick={() => (dialogOpen = false)}>Close</Button>
					</DialogFooter>
				</DialogContent>
			</Dialog>

			<Sheet bind:open={sheetOpen}>
				<SheetContent>
					<SheetHeader>
						<SheetTitle>Obsidian portal sheet</SheetTitle>
						<SheetDescription>shadcn Sheet + Obsidian adapter tokens</SheetDescription>
					</SheetHeader>
					<p class="text-muted-foreground text-sm px-4">Title: {title}</p>
					<SheetFooter>
						<Button variant="outline" onclick={() => (sheetOpen = false)}>Close</Button>
					</SheetFooter>
				</SheetContent>
			</Sheet>
		</div>
	</MdfUI>
</div>

<style>
	.mdf-playground {
		padding: 1rem;
		height: 100%;
		min-height: 0;
		overflow: auto;
		box-sizing: border-box;
	}

	.mdf-playground :global(.mdf-ui) {
		min-height: calc(100% - 2.5rem);
	}

	.mdf-playground__stack {
		display: flex;
		flex-direction: column;
		gap: 1rem;
		max-width: 720px;
	}

	.mdf-playground__list {
		margin: 0;
		padding-left: 1.25rem;
	}

	.mdf-playground__list li + li {
		margin-top: 0.35rem;
	}

	.host-probe {
		margin: 0 0 0.75rem;
		font-size: 12px;
		opacity: 0.7;
	}
</style>
