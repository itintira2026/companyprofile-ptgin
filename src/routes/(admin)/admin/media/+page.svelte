<script lang="ts">
	import { enhance } from '$app/forms';
	import { Check, Copy, Image as ImageIcon, Search, Trash2, Upload } from '@lucide/svelte';
	import type { PageProps } from './$types';
	import ConfirmDialog from '#lib/components/admin/ConfirmDialog.svelte';
	import ToastBanner from '#lib/components/admin/ToastBanner.svelte';
	import { formatDateId, formatFileSize } from '#lib/utils/format.js';

	let { data, form }: PageProps = $props();

	let searchQuery = $state('');
	let copiedId = $state<string | null>(null);
	let deleteTarget = $state<{ id: string; storage_path: string; file_name: string } | null>(null);
	let deleteFormEl = $state<HTMLFormElement | null>(null);

	let filteredMedia = $derived.by(() => {
		const q = searchQuery.trim().toLowerCase();
		if (!q) return data.items;
		return data.items.filter(
			(item) =>
				item.file_name.toLowerCase().includes(q) ||
				item.folder.toLowerCase().includes(q) ||
				(item.alt_text ?? '').toLowerCase().includes(q)
		);
	});

	async function copyUrl(id: string, url: string) {
		await navigator.clipboard.writeText(url);
		copiedId = id;
		setTimeout(() => {
			if (copiedId === id) copiedId = null;
		}, 1800);
	}
</script>

<svelte:head>
	<title>Media Library — GIN CMS</title>
</svelte:head>

<div class="space-y-6">
	<div>
		<h1 class="text-2xl font-bold tracking-tight text-[#171b19]">
			Media Library (Supabase Storage)
		</h1>
		<p class="mt-1 text-sm text-[#58635e]">
			Unggah gambar aman (JPG, PNG, WebP, AVIF, maks 5 MB) ke bucket <code class="font-mono">
				gin-media
			</code>.
		</p>
	</div>

	<ToastBanner type="success" message={form?.success} />
	<ToastBanner type="error" message={form?.error} />

	<form
		method="POST"
		action="?/upload"
		enctype="multipart/form-data"
		use:enhance
		class="grid gap-4 rounded-2xl border border-[#171b19]/10 bg-white p-5 sm:grid-cols-12 sm:items-end"
	>
		<div class="sm:col-span-5">
			<label for="media-file" class="mb-1 block text-xs font-semibold">Pilih Berkas Gambar</label>
			<input
				id="media-file"
				name="file"
				type="file"
				required
				accept="image/jpeg,image/png,image/webp,image/avif"
				class="block w-full text-xs text-[#58635e]"
			/>
		</div>
		<div class="sm:col-span-3">
			<label for="media-folder" class="mb-1 block text-xs font-semibold">Folder</label>
			<select
				id="media-folder"
				name="folder"
				class="w-full rounded-xl border border-[#171b19]/15 text-sm"
			>
				<option value="uploads">uploads</option>
				<option value="branches">branches</option>
				<option value="news">news</option>
				<option value="company">company</option>
				<option value="management">management</option>
			</select>
		</div>
		<div class="sm:col-span-2">
			<label for="media-alt" class="mb-1 block text-xs font-semibold">Alt Text</label>
			<input
				id="media-alt"
				name="alt_text"
				type="text"
				placeholder="Deskripsi gambar"
				class="w-full rounded-xl border border-[#171b19]/15 text-sm"
			/>
		</div>
		<div class="sm:col-span-2">
			<button
				type="submit"
				class="inline-flex w-full items-center justify-center gap-1.5 rounded-full bg-[#1e6b50] px-4 py-2.5 text-xs font-semibold text-white hover:bg-[#15513c]"
			>
				<Upload class="h-3.5 w-3.5" />
				<span>Unggah</span>
			</button>
		</div>
	</form>

	<div class="flex items-center gap-2 rounded-2xl border border-[#171b19]/10 bg-white px-4 py-2.5">
		<Search class="h-4 w-4 text-[#58635e]" />
		<input
			type="search"
			bind:value={searchQuery}
			placeholder="Cari nama berkas, folder, atau alt text..."
			class="w-full border-0 p-0 text-sm focus:ring-0"
		/>
	</div>

	{#if filteredMedia.length === 0}
		<div
			class="rounded-2xl border border-dashed border-[#171b19]/15 bg-white p-12 text-center text-sm text-[#58635e]"
		>
			<ImageIcon class="mx-auto mb-2 h-7 w-7 text-[#1e6b50]" />
			Belum ada berkas media yang diunggah ke Supabase Storage.
		</div>
	{:else}
		<div class="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
			{#each filteredMedia as item (item.id)}
				<article
					class="flex flex-col overflow-hidden rounded-2xl border border-[#171b19]/10 bg-white"
				>
					<img
						src={item.public_url}
						alt={item.alt_text || item.file_name}
						loading="lazy"
						class="aspect-[4/3] w-full bg-[#eef5f2] object-cover"
					/>
					<div class="flex flex-1 flex-col p-3.5 text-xs">
						<p class="truncate font-semibold text-[#171b19]" title={item.file_name}>
							{item.file_name}
						</p>
						<p class="mt-0.5 text-[11px] text-[#58635e]">
							{item.folder} • {formatFileSize(item.size_bytes)} • {formatDateId(item.created_at)}
						</p>

						<div
							class="mt-3 flex items-center justify-between gap-2 border-t border-[#171b19]/8 pt-2"
						>
							<button
								type="button"
								onclick={() => copyUrl(item.id, item.public_url)}
								class="inline-flex items-center gap-1 rounded-lg border border-[#171b19]/12 px-2.5 py-1.5 text-[11px] font-semibold hover:border-[#1e6b50] hover:text-[#1e6b50]"
							>
								{#if copiedId === item.id}
									<Check class="h-3 w-3 text-[#1e6b50]" />
									<span>Tersalin</span>
								{:else}
									<Copy class="h-3 w-3" />
									<span>Salin URL</span>
								{/if}
							</button>

							<button
								type="button"
								onclick={() =>
									(deleteTarget = {
										id: item.id,
										storage_path: item.storage_path,
										file_name: item.file_name
									})}
								class="rounded-lg border border-red-200 p-1.5 text-red-700 hover:bg-red-50"
								aria-label={`Hapus ${item.file_name}`}
							>
								<Trash2 class="h-3.5 w-3.5" />
							</button>
						</div>
					</div>
				</article>
			{/each}
		</div>
	{/if}
</div>

<form method="POST" action="?/delete" use:enhance bind:this={deleteFormEl} class="hidden">
	<input type="hidden" name="id" value={deleteTarget?.id ?? ''} />
	<input type="hidden" name="storage_path" value={deleteTarget?.storage_path ?? ''} />
	<input type="hidden" name="file_name" value={deleteTarget?.file_name ?? ''} />
</form>

<ConfirmDialog
	open={Boolean(deleteTarget)}
	title="Hapus Berkas Media?"
	message={`Hapus "${deleteTarget?.file_name}" dari Supabase Storage? Pastikan tidak digunakan di halaman publik.`}
	confirmLabel="Hapus Berkas"
	onCancel={() => (deleteTarget = null)}
	onConfirm={() => {
		deleteFormEl?.requestSubmit();
		deleteTarget = null;
	}}
/>
