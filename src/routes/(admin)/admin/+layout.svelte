<script lang="ts">
	import type { LayoutProps } from './$types';
	import AdminShell from '#lib/components/admin/AdminShell.svelte';

	let { data, children }: LayoutProps = $props();
</script>

<svelte:head>
	<meta name="robots" content="noindex, nofollow" />
</svelte:head>

{#if data.isLoginPage || !data.profile}
	{@render children()}
{:else}
	<AdminShell profile={data.profile} dbReady={data.dbReady}>
		{@render children()}
	</AdminShell>
{/if}
