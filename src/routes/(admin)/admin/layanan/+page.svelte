<script lang="ts">
	import { enhance } from '$app/forms';
	import {
		Briefcase,
		ExternalLink,
		Pencil,
		Plus,
		Search,
		Sparkles,
		Trash2,
		Upload
	} from '@lucide/svelte';
	import type { PageProps } from './$types';
	import ConfirmDialog from '#lib/components/admin/ConfirmDialog.svelte';
	import ToastBanner from '#lib/components/admin/ToastBanner.svelte';
	import type { ServiceRecord } from '#lib/types/cms.js';
	import { slugify } from '#lib/utils/format.js';

	let { data, form }: PageProps = $props();

	let searchQuery = $state('');
	let statusFilter = $state<'all' | 'published' | 'draft'>('all');
	let editingService = $state<Partial<ServiceRecord> | null>(null);
	let deleteTarget = $state<{ id: string; title: string } | null>(null);
	let deleteFormEl = $state<HTMLFormElement | null>(null);
	let previewUrl = $state('');

	let filteredServices = $derived.by(() => {
		const q = searchQuery.trim().toLowerCase();
		return data.services.filter((svc) => {
			if (statusFilter === 'published' && !svc.is_published) return false;
			if (statusFilter === 'draft' && svc.is_published) return false;
			if (!q) return true;
			return (
				svc.title.toLowerCase().includes(q) ||
				svc.slug.toLowerCase().includes(q) ||
				svc.short_description.toLowerCase().includes(q)
			);
		});
	});

	function startCreate() {
		editingService = {
			id: '',
			slug: '',
			title: '',
			short_description: '',
			full_description: '',
			notes: 'Emas tidak diterima.',
			image_url: '/gadgetgin.png',
			cta_label: 'Pelajari Selengkapnya',
			cta_href: '/simulasi',
			sort_order: data.services.length + 1,
			is_published: true
		};
		previewUrl = '/gadgetgin.png';
	}

	function startEdit(svc: ServiceRecord) {
		editingService = { ...svc };
		previewUrl = svc.image_url || '';
	}

	function handleFileChange(e: Event) {
		const input = e.currentTarget as HTMLInputElement;
		const file = input.files?.[0];
		if (file) {
			previewUrl = URL.createObjectURL(file);
		}
	}
</script>

<svelte:head>
	<title>Kelola Layanan — GIN CMS</title>
</svelte:head>

<div class="space-y-6">
	<div class="flex flex-wrap items-center justify-between gap-4">
		<div>
			<h1 class="text-2xl font-bold tracking-tight text-[#171b19]">Manajemen Layanan</h1>
			<p class="mt-1 text-sm text-[#58635e]">
				Kelola daftar layanan gadai resmi yang tampil pada beranda dan halaman produk GIN.
			</p>
		</div>

		<div class="flex flex-wrap items-center gap-2.5">
			<form method="POST" action="?/seedVerifiedServices" use:enhance>
				<button
					type="submit"
					class="inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-[#1e6b50]/25 bg-[#eef5f2] px-4 py-2.5 text-xs font-semibold text-[#1e6b50] transition-colors hover:bg-[#1e6b50] hover:text-white"
				>
					<Sparkles class="h-3.5 w-3.5" />
					<span>Sinkronkan Layanan Resmi</span>
				</button>
			</form>
			<button
				type="button"
				onclick={startCreate}
				class="inline-flex cursor-pointer items-center gap-2 rounded-full bg-[#1e6b50] px-5 py-2.5 text-xs font-semibold text-white hover:bg-[#15513c]"
			>
				<Plus class="h-4 w-4" />
				<span>Tambah Layanan</span>
			</button>
		</div>
	</div>

	<ToastBanner type="success" message={form?.success} />
	<ToastBanner type="error" message={form?.error || data.dbError} />

	{#if editingService}
		<form
			method="POST"
			action="?/save"
			enctype="multipart/form-data"
			use:enhance={() => {
				return async ({ result, update }) => {
					await update();
					if (result.type === 'success') {
						editingService = null;
					}
				};
			}}
			class="space-y-4 rounded-2xl border border-[#1e6b50]/20 bg-white p-6 shadow-sm"
		>
			<div class="flex items-center justify-between border-b border-[#171b19]/10 pb-3">
				<h2 class="text-lg font-bold text-[#171b19]">
					{editingService.id ? `Edit Layanan: ${editingService.title}` : 'Tambah Layanan Baru'}
				</h2>
				<button
					type="button"
					onclick={() => (editingService = null)}
					class="cursor-pointer text-xs font-semibold text-[#58635e] hover:text-[#171b19]"
				>
					Tutup Form
				</button>
			</div>

			<input type="hidden" name="id" value={editingService.id ?? ''} />

			<div class="grid gap-4 sm:grid-cols-2">
				<div>
					<label for="svc-title" class="mb-1 block text-xs font-semibold">Nama Layanan</label>
					<input
						id="svc-title"
						name="title"
						type="text"
						required
						bind:value={editingService.title}
						oninput={() => {
							if (editingService && !editingService.id) {
								editingService.slug = slugify(editingService.title || '');
							}
						}}
						placeholder="Contoh: Gadai Elektronik"
						class="w-full rounded-xl border border-[#171b19]/15 text-sm"
					/>
					{#if form?.fieldErrors?.title}
						<p class="mt-1 text-xs text-red-600">{form.fieldErrors.title}</p>
					{/if}
				</div>

				<div>
					<label for="svc-slug" class="mb-1 block text-xs font-semibold">Slug Layanan</label>
					<input
						id="svc-slug"
						name="slug"
						type="text"
						required
						bind:value={editingService.slug}
						placeholder="gadai-elektronik"
						class="w-full rounded-xl border border-[#171b19]/15 text-sm"
					/>
					{#if form?.fieldErrors?.slug}
						<p class="mt-1 text-xs text-red-600">{form.fieldErrors.slug}</p>
					{/if}
				</div>

				<div class="sm:col-span-2">
					<label for="svc-short" class="mb-1 block text-xs font-semibold">
						Deskripsi Singkat (Tampil di Kartu Beranda)
					</label>
					<textarea
						id="svc-short"
						name="short_description"
						rows="2"
						required
						bind:value={editingService.short_description}
						class="w-full rounded-xl border border-[#171b19]/15 text-sm"></textarea>
					{#if form?.fieldErrors?.short_description}
						<p class="mt-1 text-xs text-red-600">{form.fieldErrors.short_description}</p>
					{/if}
				</div>

				<div class="sm:col-span-2">
					<label for="svc-full" class="mb-1 block text-xs font-semibold">
						Deskripsi Lengkap (Tampil di Halaman Produk)
					</label>
					<textarea
						id="svc-full"
						name="full_description"
						rows="3"
						required
						bind:value={editingService.full_description}
						class="w-full rounded-xl border border-[#171b19]/15 text-sm"></textarea>
					{#if form?.fieldErrors?.full_description}
						<p class="mt-1 text-xs text-red-600">{form.fieldErrors.full_description}</p>
					{/if}
				</div>

				<div>
					<label for="svc-cta-label" class="mb-1 block text-xs font-semibold">
						Label Tombol CTA
					</label>
					<input
						id="svc-cta-label"
						name="cta_label"
						type="text"
						required
						bind:value={editingService.cta_label}
						class="w-full rounded-xl border border-[#171b19]/15 text-sm"
					/>
				</div>

				<div>
					<label for="svc-cta-href" class="mb-1 block text-xs font-semibold">Tautan CTA</label>
					<input
						id="svc-cta-href"
						name="cta_href"
						type="text"
						required
						bind:value={editingService.cta_href}
						placeholder="/simulasi?kategori=elektronik"
						class="w-full rounded-xl border border-[#171b19]/15 text-sm"
					/>
					{#if form?.fieldErrors?.cta_href}
						<p class="mt-1 text-xs text-red-600">{form.fieldErrors.cta_href}</p>
					{/if}
				</div>

				<div>
					<label for="svc-notes" class="mb-1 block text-xs font-semibold">
						Catatan Kebijakan (Opsional)
					</label>
					<input
						id="svc-notes"
						name="notes"
						type="text"
						bind:value={editingService.notes}
						placeholder="Emas tidak diterima."
						class="w-full rounded-xl border border-[#171b19]/15 text-sm"
					/>
				</div>

				<div class="grid grid-cols-2 gap-3">
					<div>
						<label for="svc-order" class="mb-1 block text-xs font-semibold">Urutan Tampil</label>
						<input
							id="svc-order"
							name="sort_order"
							type="number"
							min="0"
							bind:value={editingService.sort_order}
							class="w-full rounded-xl border border-[#171b19]/15 text-sm"
						/>
					</div>
					<div class="flex items-end pb-2">
						<label
							class="inline-flex cursor-pointer items-center gap-2 text-xs font-semibold text-[#171b19]"
						>
							<input
								type="checkbox"
								name="is_published"
								bind:checked={editingService.is_published}
								class="rounded border-[#171b19]/25 text-[#1e6b50] focus:ring-[#1e6b50]"
							/>
							<span>Publikasikan</span>
						</label>
					</div>
				</div>

				<div class="sm:col-span-2">
					<label for="svc-img" class="mb-1 block text-xs font-semibold">URL Gambar Layanan</label>
					<input
						id="svc-img"
						name="image_url"
						type="text"
						bind:value={editingService.image_url}
						oninput={() => (previewUrl = editingService?.image_url || '')}
						placeholder="/gadgetgin.png atau /mobildanmotor.png"
						class="w-full rounded-xl border border-[#171b19]/15 text-sm"
					/>
					<div class="mt-2 flex flex-wrap items-center gap-4">
						<label
							class="inline-flex cursor-pointer items-center gap-2 rounded-xl border border-[#1e6b50]/25 bg-[#eef5f2] px-3 py-2 text-xs font-semibold text-[#1e6b50] hover:bg-[#1e6b50] hover:text-white"
						>
							<Upload class="h-3.5 w-3.5" />
							<span>Atau Unggah Gambar Baru (maks 5MB)</span>
							<input
								type="file"
								name="image_file"
								accept="image/jpeg,image/png,image/webp,image/avif"
								onchange={handleFileChange}
								class="sr-only"
							/>
						</label>
						{#if previewUrl}
							<img
								src={previewUrl}
								alt="Pratinjau gambar layanan"
								class="h-16 w-28 rounded-xl border border-[#171b19]/10 bg-[#f6f8f7] object-contain p-1"
							/>
						{/if}
					</div>
				</div>
			</div>

			<div class="flex justify-end gap-3 border-t border-[#171b19]/10 pt-4">
				<button
					type="button"
					onclick={() => (editingService = null)}
					class="cursor-pointer rounded-full border border-[#171b19]/15 px-5 py-2 text-xs font-semibold"
				>
					Batal
				</button>
				<button
					type="submit"
					class="cursor-pointer rounded-full bg-[#1e6b50] px-6 py-2 text-xs font-semibold text-white hover:bg-[#15513c]"
				>
					Simpan Layanan
				</button>
			</div>
		</form>
	{/if}

	<!-- Filter & Search -->
	<div
		class="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[#171b19]/10 bg-white p-4"
	>
		<div
			class="flex min-w-[200px] flex-1 items-center gap-2 rounded-xl border border-[#171b19]/12 px-3 py-2"
		>
			<Search class="h-4 w-4 text-[#58635e]" />
			<input
				type="search"
				bind:value={searchQuery}
				placeholder="Cari nama atau deskripsi layanan..."
				class="w-full border-0 p-0 text-sm focus:ring-0"
			/>
		</div>
		<div class="flex gap-1.5">
			{#each [{ id: 'all', label: 'Semua' }, { id: 'published', label: 'Publik' }, { id: 'draft', label: 'Draf' }] as tab (tab.id)}
				<button
					type="button"
					onclick={() => (statusFilter = tab.id as 'all' | 'published' | 'draft')}
					class="cursor-pointer rounded-full px-3.5 py-1.5 text-xs font-semibold {statusFilter ===
					tab.id
						? 'bg-[#1e6b50] text-white'
						: 'bg-[#f6f8f7] text-[#58635e]'}"
				>
					{tab.label}
				</button>
			{/each}
		</div>
	</div>

	<!-- Services Table -->
	<div class="overflow-hidden rounded-2xl border border-[#171b19]/10 bg-white">
		{#if filteredServices.length === 0}
			<div class="p-10 text-center text-sm text-[#58635e]">
				<Briefcase class="mx-auto mb-2 h-6 w-6 text-[#1e6b50]" />
				<p>Belum ada data layanan yang sesuai.</p>
			</div>
		{:else}
			<div class="overflow-x-auto">
				<table class="w-full text-left text-sm">
					<thead class="border-b border-[#171b19]/10 bg-[#f6f8f7] text-xs text-[#58635e] uppercase">
						<tr>
							<th class="px-4 py-3">Layanan</th>
							<th class="px-4 py-3">Deskripsi Singkat</th>
							<th class="px-4 py-3">CTA</th>
							<th class="px-4 py-3">Status</th>
							<th class="px-4 py-3 text-right">Aksi</th>
						</tr>
					</thead>
					<tbody class="divide-y divide-[#171b19]/8">
						{#each filteredServices as svc (svc.id)}
							<tr class="hover:bg-[#f8faf9]">
								<td class="px-4 py-3">
									<div class="flex items-center gap-3">
										{#if svc.image_url}
											<img
												src={svc.image_url}
												alt={svc.title}
												class="h-11 w-16 shrink-0 rounded-lg border border-[#171b19]/10 bg-[#f6f8f7] object-contain p-1"
											/>
										{/if}
										<div>
											<p class="font-semibold text-[#171b19]">{svc.title}</p>
											<p class="font-mono text-xs text-[#58635e]">
												/{svc.slug} • #{svc.sort_order}
											</p>
										</div>
									</div>
								</td>
								<td class="max-w-md px-4 py-3 text-xs text-[#58635e]">
									<p class="line-clamp-2">{svc.short_description}</p>
								</td>
								<td class="px-4 py-3 text-xs text-[#58635e]">
									<a
										href={svc.cta_href}
										target="_blank"
										rel="noreferrer noopener"
										class="inline-flex items-center gap-1 font-medium text-[#1e6b50] hover:underline"
									>
										<span>{svc.cta_label}</span>
										<ExternalLink class="h-3 w-3" />
									</a>
								</td>
								<td class="px-4 py-3">
									<span
										class="rounded-full px-2.5 py-1 text-[11px] font-semibold {svc.is_published
											? 'bg-[#eef5f2] text-[#1e6b50]'
											: 'bg-[#f5efe2] text-[#8c6b2d]'}"
									>
										{svc.is_published ? 'Dipublikasikan' : 'Disembunyikan'}
									</span>
								</td>
								<td class="px-4 py-3 text-right">
									<div class="inline-flex items-center gap-1.5">
										<button
											type="button"
											onclick={() => startEdit(svc)}
											class="cursor-pointer rounded-lg border border-[#171b19]/12 p-2 text-[#171b19] hover:border-[#1e6b50] hover:text-[#1e6b50]"
											aria-label={`Edit ${svc.title}`}
										>
											<Pencil class="h-3.5 w-3.5" />
										</button>
										<button
											type="button"
											onclick={() => (deleteTarget = { id: svc.id, title: svc.title })}
											class="cursor-pointer rounded-lg border border-red-200 p-2 text-red-700 hover:bg-red-50"
											aria-label={`Hapus ${svc.title}`}
										>
											<Trash2 class="h-3.5 w-3.5" />
										</button>
									</div>
								</td>
							</tr>
						{/each}
					</tbody>
				</table>
			</div>
		{/if}
	</div>
</div>

<form method="POST" action="?/delete" use:enhance bind:this={deleteFormEl} class="hidden">
	<input type="hidden" name="id" value={deleteTarget?.id ?? ''} />
	<input type="hidden" name="title" value={deleteTarget?.title ?? ''} />
</form>

<ConfirmDialog
	open={Boolean(deleteTarget)}
	title="Hapus Layanan?"
	message={`Apakah Anda yakin ingin menghapus layanan "${deleteTarget?.title}"?`}
	confirmLabel="Hapus Layanan"
	onCancel={() => (deleteTarget = null)}
	onConfirm={() => {
		deleteFormEl?.requestSubmit();
		deleteTarget = null;
	}}
/>
