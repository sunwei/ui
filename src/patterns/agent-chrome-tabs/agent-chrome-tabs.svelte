<script lang="ts">
	import SlidersHorizontalIcon from '@lucide/svelte/icons/sliders-horizontal';
	import TrendingUpIcon from '@lucide/svelte/icons/trending-up';
	import { Button } from '../../primitives/button/index.js';

	interface Props {
		manageOpen?: boolean;
		analyticsOpen?: boolean;
		onManage?: () => void;
		onAnalytics?: () => void;
	}

	let {
		manageOpen = false,
		analyticsOpen = false,
		onManage,
		onAnalytics
	}: Props = $props();

	const chromeTabClass = 'mdf-chrome-nav rounded-full gap-1.5 px-3.5 font-medium h-9';
</script>

<Button
	variant={manageOpen ? 'secondary' : 'ghost'}
	size="lg"
	class={chromeTabClass}
	aria-pressed={manageOpen}
	aria-label="Manage"
	title="Manage"
	onclick={() => onManage?.()}
>
	<SlidersHorizontalIcon class="size-4" aria-hidden="true" />
	<span class="mdf-chrome-label">Manage</span>
</Button>
<Button
	variant={analyticsOpen ? 'secondary' : 'ghost'}
	size="lg"
	class={chromeTabClass}
	aria-pressed={analyticsOpen}
	aria-label="Analytics"
	title="Analytics"
	onclick={() => onAnalytics?.()}
>
	<TrendingUpIcon class="size-4" aria-hidden="true" />
	<span class="mdf-chrome-label">Analytics</span>
</Button>
