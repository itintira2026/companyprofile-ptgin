<script lang="ts">
	import { AlertTriangle, X } from '@lucide/svelte';

	interface Props {
		open: boolean;
		title: string;
		message: string;
		confirmLabel?: string;
		cancelLabel?: string;
		variant?: 'danger' | 'warning';
		onConfirm: () => void;
		onCancel: () => void;
	}

	let {
		open,
		title,
		message,
		confirmLabel = 'Konfirmasi',
		cancelLabel = 'Batal',
		variant = 'danger',
		onConfirm,
		onCancel
	}: Props = $props();
</script>

{#if open}
	<div
		class="fixed inset-0 z-50 flex items-center justify-center bg-[#171b19]/50 p-4 backdrop-blur-xs"
		role="dialog"
		aria-modal="true"
		aria-labelledby="confirm-dialog-title"
	>
		<div
			class="max-h-[90dvh] w-full max-w-md overflow-y-auto rounded-2xl border border-[#171b19]/10 bg-white p-6 shadow-2xl"
		>
			<div class="flex items-start justify-between gap-4">
				<div class="flex items-center gap-3">
					<div
						class="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl {variant ===
						'danger'
							? 'bg-red-50 text-red-700'
							: 'bg-[#f5efe2] text-[#8c6b2d]'}"
					>
						<AlertTriangle class="h-5 w-5" />
					</div>
					<h3 id="confirm-dialog-title" class="text-base font-bold text-[#171b19]">
						{title}
					</h3>
				</div>
				<button
					type="button"
					onclick={onCancel}
					aria-label="Tutup dialog"
					class="rounded-lg p-1 text-[#58635e] hover:bg-[#f6f8f7] hover:text-[#171b19]"
				>
					<X class="h-4 w-4" />
				</button>
			</div>

			<p class="mt-3 text-sm leading-relaxed text-[#58635e]">
				{message}
			</p>

			<div class="mt-6 flex items-center justify-end gap-2.5">
				<button
					type="button"
					onclick={onCancel}
					class="rounded-xl border border-[#171b19]/15 px-4 py-2 text-xs font-semibold text-[#171b19] hover:bg-[#f6f8f7]"
				>
					{cancelLabel}
				</button>
				<button
					type="button"
					onclick={onConfirm}
					class="rounded-xl px-4 py-2 text-xs font-semibold text-white transition-colors {variant ===
					'danger'
						? 'bg-red-700 hover:bg-red-800'
						: 'bg-[#1e6b50] hover:bg-[#15513c]'}"
				>
					{confirmLabel}
				</button>
			</div>
		</div>
	</div>
{/if}
