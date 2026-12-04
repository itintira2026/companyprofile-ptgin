<script lang="ts">
	import { AlertCircle, CheckCircle2, X } from '@lucide/svelte';

	interface Props {
		type?: 'success' | 'error';
		message: string | null | undefined;
	}

	let { type = 'success', message }: Props = $props();
	let dismissed = $state(false);

	$effect(() => {
		if (message) {
			dismissed = false;
		}
	});
</script>

{#if message && !dismissed}
	<div
		role={type === 'error' ? 'alert' : 'status'}
		class="mb-5 flex items-start justify-between gap-3 rounded-xl border px-4 py-3 text-sm {type ===
		'error'
			? 'border-red-200 bg-red-50 text-red-800'
			: 'border-[#1e6b50]/25 bg-[#eef5f2] text-[#15513c]'}"
	>
		<div class="flex items-start gap-2.5">
			{#if type === 'error'}
				<AlertCircle class="mt-0.5 h-4 w-4 shrink-0" />
			{:else}
				<CheckCircle2 class="mt-0.5 h-4 w-4 shrink-0" />
			{/if}
			<span>{message}</span>
		</div>
		<button
			type="button"
			onclick={() => (dismissed = true)}
			aria-label="Tutup notifikasi"
			class="rounded p-0.5 opacity-70 hover:opacity-100"
		>
			<X class="h-4 w-4" />
		</button>
	</div>
{/if}
