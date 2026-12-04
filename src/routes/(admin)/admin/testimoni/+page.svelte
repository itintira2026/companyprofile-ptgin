<script lang="ts">
	import { enhance } from '$app/forms';
	import { CheckCircle2, Clock, EyeOff, Star, Trash2 } from '@lucide/svelte';
	import type { PageProps } from './$types';
	import ConfirmDialog from '#lib/components/admin/ConfirmDialog.svelte';
	import ToastBanner from '#lib/components/admin/ToastBanner.svelte';
	import type { TestimonialRecord } from '#lib/types/cms.js';

	let { data, form }: PageProps = $props();

	let filter = $state<'all' | 'pending' | 'published'>('all');
	let deleteTarget = $state<TestimonialRecord | null>(null);
	let deleteFormEl = $state<HTMLFormElement | null>(null);

	let pendingCount = $derived(data.testimonials.filter((t) => !t.is_published).length);
	let publishedCount = $derived(data.testimonials.filter((t) => t.is_published).length);

	let filteredTestimonials = $derived(
		data.testimonials.filter((t) => {
			if (filter === 'pending') return !t.is_published;
			if (filter === 'published') return t.is_published;
			return true;
		})
	);

	function confirmDelete() {
		if (deleteFormEl) {
			deleteFormEl.requestSubmit();
		}
		deleteTarget = null;
	}

	function formatDate(dateStr?: string): string {
		if (!dateStr) return '-';
		try {
			return new Intl.DateTimeFormat('id-ID', {
				day: '2-digit',
				month: 'short',
				year: 'numeric',
				hour: '2-digit',
				minute: '2-digit'
			}).format(new Date(dateStr));
		} catch {
			return dateStr;
		}
	}
</script>

<svelte:head>
	<title>Kelola Testimoni — GIN CMS</title>
</svelte:head>

<div class="space-y-6">
	<div class="flex flex-wrap items-center justify-between gap-4">
		<div>
			<h1 class="text-2xl font-bold tracking-tight text-[#171b19]">Moderasi Testimoni</h1>
			<p class="mt-1 text-sm text-[#58635e]">
				Setujui testimoni nasabah agar otomatis masuk ke marquee berjalan di halaman utama, keluarkan dari marquee, atau hapus testimoni yang tidak sesuai.
			</p>
		</div>
	</div>

	<ToastBanner type="success" message={form?.success} />
	<ToastBanner type="error" message={form?.error} />

	<!-- Summary Counters & Filter Tabs -->
	<div class="grid gap-4 sm:grid-cols-3">
		<button
			type="button"
			onclick={() => (filter = 'all')}
			class="cursor-pointer rounded-2xl border p-4 text-left transition-all {filter === 'all'
				? 'border-[#1e6b50] bg-[#eef5f2]/70 ring-1 ring-[#1e6b50]/20'
				: 'border-[#171b19]/10 bg-white hover:border-[#1e6b50]/35'}"
		>
			<p class="text-xs font-semibold text-[#58635e]">Semua Testimoni</p>
			<p class="mt-1 text-2xl font-bold text-[#171b19]">{data.testimonials.length}</p>
		</button>

		<button
			type="button"
			onclick={() => (filter = 'pending')}
			class="cursor-pointer rounded-2xl border p-4 text-left transition-all {filter === 'pending'
				? 'border-amber-500 bg-amber-50/70 ring-1 ring-amber-500/20'
				: 'border-[#171b19]/10 bg-white hover:border-amber-400'}"
		>
			<p class="flex items-center gap-1.5 text-xs font-semibold text-amber-700">
				<Clock class="h-3.5 w-3.5" />
				<span>Menunggu Persetujuan</span>
			</p>
			<p class="mt-1 text-2xl font-bold text-[#171b19]">{pendingCount}</p>
		</button>

		<button
			type="button"
			onclick={() => (filter = 'published')}
			class="cursor-pointer rounded-2xl border p-4 text-left transition-all {filter === 'published'
				? 'border-emerald-600 bg-emerald-50/70 ring-1 ring-emerald-600/20'
				: 'border-[#171b19]/10 bg-white hover:border-emerald-500'}"
		>
			<p class="flex items-center gap-1.5 text-xs font-semibold text-emerald-700">
				<CheckCircle2 class="h-3.5 w-3.5" />
				<span>Aktif di Marquee Beranda</span>
			</p>
			<p class="mt-1 text-2xl font-bold text-[#171b19]">{publishedCount}</p>
		</button>
	</div>

	<!-- Testimonial List -->
	<div class="rounded-2xl border border-[#171b19]/10 bg-white p-6">
		{#if filteredTestimonials.length === 0}
			<div class="rounded-xl border border-dashed border-[#171b19]/15 bg-[#f6f8f7] p-8 text-center">
				<p class="text-sm font-semibold text-[#171b19]">Tidak ada testimoni pada kategori ini.</p>
				<p class="mt-1 text-xs text-[#58635e]">
					Testimoni baru yang dikirim pengunjung melalui halaman utama akan muncul di sini untuk
					ditinjau.
				</p>
			</div>
		{:else}
			<div class="divide-y divide-[#171b19]/8">
				{#each filteredTestimonials as item (item.id)}
					<div class="flex flex-col justify-between gap-4 py-5 sm:flex-row sm:items-start">
						<div class="min-w-0 flex-1">
							<div class="flex flex-wrap items-center gap-2">
								<span
									class="inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[11px] font-semibold {item.is_published
										? 'bg-emerald-50 text-emerald-700'
										: 'bg-amber-50 text-amber-800'}"
								>
									{#if item.is_published}
										<CheckCircle2 class="h-3 w-3" />
										<span>Aktif di Marquee</span>
									{:else}
										<Clock class="h-3 w-3" />
										<span>Menunggu Persetujuan</span>
									{/if}
								</span>

								<div class="flex items-center gap-0.5" aria-label={`Rating ${item.rating} dari 5`}>
									{#each [1, 2, 3, 4, 5] as star (star)}
										<Star
											class="h-3.5 w-3.5 {star <= item.rating
												? 'fill-[#c8a96b] text-[#c8a96b]'
												: 'text-[#171b19]/15'}"
										/>
									{/each}
								</div>

								<span class="text-[11px] text-[#58635e]">{formatDate(item.created_at)}</span>
							</div>

							<p class="mt-2 text-sm font-bold text-[#171b19]">
								{item.author_name}
								{#if item.role_or_branch}
									<span class="font-normal text-[#58635e]">— {item.role_or_branch}</span>
								{/if}
							</p>

							<p class="mt-1.5 text-sm leading-relaxed text-[#171b19]/85">
								“{item.message}”
							</p>
						</div>

						<div class="flex shrink-0 flex-wrap items-center gap-2">
							<form method="POST" action="?/setPublished" use:enhance>
								<input type="hidden" name="id" value={item.id} />
								<input type="hidden" name="is_published" value={item.is_published ? 'false' : 'true'} />
								{#if item.is_published}
									<button
										type="submit"
										class="inline-flex cursor-pointer items-center gap-1.5 rounded-xl border border-[#171b19]/15 bg-white px-3.5 py-2 text-xs font-semibold text-[#58635e] transition-colors hover:bg-[#f6f8f7] hover:text-[#171b19]"
									>
										<EyeOff class="h-3.5 w-3.5" />
										<span>Keluarkan dari Marquee</span>
									</button>
								{:else}
									<button
										type="submit"
										class="inline-flex cursor-pointer items-center gap-1.5 rounded-xl bg-[#1e6b50] px-3.5 py-2 text-xs font-semibold text-white shadow-xs transition-colors hover:bg-[#15513c]"
									>
										<CheckCircle2 class="h-3.5 w-3.5 text-[#e6d3a7]" />
										<span>Approve → Masuk Marquee</span>
									</button>
								{/if}
							</form>

							<button
								type="button"
								onclick={() => (deleteTarget = item)}
								aria-label={`Hapus testimoni dari ${item.author_name}`}
								class="inline-flex cursor-pointer items-center gap-1.5 rounded-xl border border-red-200 px-3 py-2 text-xs font-semibold text-red-600 transition-colors hover:bg-red-50"
							>
								<Trash2 class="h-3.5 w-3.5" />
								<span>Hapus</span>
							</button>
						</div>
					</div>
				{/each}
			</div>
		{/if}
	</div>
</div>

<!-- Hidden Delete Form -->
<form method="POST" action="?/delete" use:enhance bind:this={deleteFormEl} class="hidden">
	<input type="hidden" name="id" value={deleteTarget?.id ?? ''} />
</form>

<ConfirmDialog
	open={Boolean(deleteTarget)}
	title="Hapus Testimoni?"
	message={`Testimoni dari "${deleteTarget?.author_name ?? ''}" akan dihapus permanen dari database.`}
	confirmLabel="Ya, Hapus"
	onConfirm={confirmDelete}
	onCancel={() => (deleteTarget = null)}
/>
