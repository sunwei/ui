<script lang="ts">
	import {
		Sheet,
		SheetContent,
		SheetDescription,
		SheetHeader,
		SheetTitle
	} from '@mdfriday/ui/sheet';
	import { Badge } from '@mdfriday/ui/badge';
	import { Button } from '@mdfriday/ui/button';
	import { BuildLogSteps } from '@mdfriday/ui/build-log-steps';
	import type { ActivityDeployFixture } from '../../fixtures/activity.js';

	interface Props {
		open?: boolean;
		deploy: ActivityDeployFixture | null;
	}

	let { open = $bindable(false), deploy }: Props = $props();

	async function copy(text: string) {
		try {
			await navigator.clipboard.writeText(text);
		} catch {
			/* ignore */
		}
	}
</script>

<Sheet bind:open>
	<!-- Wider inspector; list stays visible behind for quick row switches -->
	<SheetContent
		side="right"
		class="w-full sm:max-w-[min(720px,100%)] z-[210] gap-0 p-0 flex flex-col"
		overlayClass="z-[200] pointer-events-none bg-black/20"
		preventBodyPointerEvents={false}
		aria-describedby={undefined}
	>
		{#if deploy}
			<SheetHeader class="shrink-0 space-y-0 border-b border-border px-6 py-4 text-left">
				<div class="pr-16">
					<SheetTitle class="text-xl font-semibold tracking-tight">{deploy.title}</SheetTitle>
					<SheetDescription class="mt-2 flex flex-wrap items-center gap-x-1.5 gap-y-1 text-sm">
						<Badge
							variant="secondary"
							class="border-0 bg-emerald-50 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-200"
						>
							{deploy.status}
						</Badge>
						<span aria-hidden="true">·</span>
						<span>{deploy.publishedLabel}</span>
					</SheetDescription>
				</div>
				<div class="mt-3.5 flex flex-wrap items-center gap-2">
					<Button variant="outline" size="sm" class="rounded-full h-8 px-3.5 font-semibold">
						Ask about this deploy
					</Button>
					<Button variant="outline" size="sm" class="rounded-full h-8 px-3.5 font-semibold">
						Download log
					</Button>
					<Button variant="outline" size="sm" class="rounded-full h-8 px-3.5 font-semibold">
						Browse files
					</Button>
				</div>
			</SheetHeader>

			<div class="min-h-0 flex-1 overflow-y-auto px-6 py-5">
				<dl class="mdf-deploy-sheet__facts">
					<div><dt>Started by</dt><dd>{deploy.source}</dd></div>
					<div><dt>Where</dt><dd>{deploy.where}</dd></div>
					<div><dt>Live for</dt><dd>{deploy.liveFor}</dd></div>
					<div>
						<dt>Deploy ID</dt>
						<dd class="mdf-deploy-sheet__mono">
							<code>{deploy.deployId}</code>
							<Button
								variant="ghost"
								size="sm"
								class="h-7 px-2"
								onclick={() => copy(deploy.deployId)}
							>
								Copy
							</Button>
						</dd>
					</div>
					<div>
						<dt>Permalink</dt>
						<dd>
							<a href={deploy.permalink} target="_blank" rel="noreferrer">{deploy.permalink}</a>
						</dd>
					</div>
				</dl>

				<section class="mdf-deploy-sheet__block">
					<h3 class="mdf-deploy-sheet__block-title">Additional details</h3>
					<dl class="mdf-deploy-sheet__facts">
						<div><dt>Build time</dt><dd>{deploy.buildTime}</dd></div>
					</dl>
				</section>

				<section class="mdf-deploy-sheet__block">
					<div class="mdf-deploy-sheet__block-head">
						<h3 class="mdf-deploy-sheet__block-title">Build log</h3>
						<Button variant="ghost" size="sm" class="rounded-full h-8 px-3 font-semibold">
							Open the full log
						</Button>
					</div>
					<BuildLogSteps steps={deploy.logSteps} />
				</section>
			</div>
		{/if}
	</SheetContent>
</Sheet>

<style>
	.mdf-deploy-sheet__facts {
		display: flex;
		flex-direction: column;
		margin: 0 0 1.25rem;
		border: 1px solid var(--border, #e2e8f0);
		border-radius: 0.65rem;
		overflow: hidden;
	}

	.mdf-deploy-sheet__facts div {
		display: grid;
		grid-template-columns: 8rem 1fr;
		gap: 0.75rem;
		padding: 0.75rem 1rem;
		border-bottom: 1px solid var(--border, #e2e8f0);
		font-size: 0.875rem;
	}

	.mdf-deploy-sheet__facts div:last-child {
		border-bottom: 0;
	}

	.mdf-deploy-sheet__facts dt {
		margin: 0;
		color: var(--muted-foreground, #64748b);
	}

	.mdf-deploy-sheet__facts dd {
		margin: 0;
		min-width: 0;
		word-break: break-all;
	}

	.mdf-deploy-sheet__mono {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		gap: 0.35rem;
	}

	.mdf-deploy-sheet__mono code {
		font-size: 0.75rem;
	}

	.mdf-deploy-sheet__block {
		display: flex;
		flex-direction: column;
		gap: 0.65rem;
		margin-bottom: 1.25rem;
	}

	.mdf-deploy-sheet__block-head {
		display: flex;
		align-items: center;
		justify-content: space-between;
		gap: 0.5rem;
	}

	.mdf-deploy-sheet__block-title {
		margin: 0;
		font-size: 1rem;
		font-weight: 600;
	}
</style>
