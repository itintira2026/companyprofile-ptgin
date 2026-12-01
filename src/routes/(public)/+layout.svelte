<script lang="ts">
	import { onMount } from 'svelte';
	import type { LayoutProps } from './$types';
	import SiteFooter from '#lib/components/layout/SiteFooter.svelte';
	import SiteHeader from '#lib/components/layout/SiteHeader.svelte';
	import { initLenis } from '#lib/utils/motion.js';

	let { data, children }: LayoutProps = $props();

	onMount(() => {
		const destroyLenis = initLenis();
		return () => {
			destroyLenis();
		};
	});
</script>

<div id="top" class="flex min-h-screen flex-col bg-white text-[#171b19]">
	<SiteHeader />
	<main class="flex-1">
		{@render children()}
	</main>
	<SiteFooter settings={data.siteSettings} />
</div>
