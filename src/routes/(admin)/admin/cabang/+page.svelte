<script lang="ts">
	import { enhance } from '$app/forms';
	import { ExternalLink, MapPin, Pencil, Plus, Search, Trash2, Upload } from '@lucide/svelte';
	import type { PageProps } from './$types';
	import ConfirmDialog from '#lib/components/admin/ConfirmDialog.svelte';
	import ToastBanner from '#lib/components/admin/ToastBanner.svelte';
	import type { BranchRecord } from '#lib/types/cms.js';
	import { slugify } from '#lib/utils/format.js';

	let { data, form }: PageProps = $props();

	let searchQuery = $state('');
	let statusFilter = $state<'all' | 'published' | 'draft'>('all');
	let editingBranch = $state<Partial<BranchRecord> | null>(null);
	let deleteTarget = $state<{ id: string; name: string } | null>(null);
	let deleteFormEl = $state<HTMLFormElement | null>(null);
	let previewUrl = $state<string>('');

	let filteredBranches = $derived.by(() => {
		const q = searchQuery.trim().toLowerCase();
		return data.branches.filter((b) => {
			if (statusFilter === 'published' && !b.is_published) return false;
			if (statusFilter === 'draft' && b.is_published) return false;
			if (!q) return true;
			return (
				b.name.toLowerCase().includes(q) ||
				b.short_name.toLowerCase().includes(q) ||
				b.city.toLowerCase().includes(q) ||
				(b.address ?? '').toLowerCase().includes(q)
			);
		});
	});

	function startCreate() {
		editingBranch = {
			id: '',
			short_name: '',
			name: '',
			slug: '',
			address: '',
			city: 'Banjarmasin & Sekitarnya',
			latitude: null,
			longitude: null,
			maps_url: '',
			phone: '',
			whatsapp: '',
			operating_hours: '',
			image_url: '/foto-cabang/perdagangan.jpg',
			is_published: true,
			sort_order: data.branches.length + 1
		};
		previewUrl = '/foto-cabang/perdagangan.jpg';
	}

	function startEdit(branch: BranchRecord) {
		editingBranch = { ...branch };
		previewUrl = branch.image_url;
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
	<title>Kelola Cabang — GIN CMS</title>
</svelte:head>

<div class="space-y-6">
	<div class="flex flex-wrap items-center justify-between gap-4">
		<div>
			<h1 class="text-2xl font-bold tracking-tight text-[#171b19]">Manajemen Cabang</h1>
			<p class="mt-1 text-sm text-[#58635e]">
				Kelola lokasi cabang, foto, koordinat, kontak telepon/WhatsApp, dan status publikasi.
			</p>
		</div>
		<button
			type="button"
			onclick={startCreate}
			class="inline-flex items-center gap-2 rounded-full bg-[#1e6b50] px-5 py-2.5 text-xs font-semibold text-white hover:bg-[#15513c]"
		>
			<Plus class="h-4 w-4" />
			<span>Tambah Cabang</span>
		</button>
	</div>

	<ToastBanner type="success" message={form?.success} />
	<ToastBanner type="error" message={form?.error} />

	{#if editingBranch}
		<form
			method="POST"
			action="?/save"
			enctype="multipart/form-data"
			use:enhance={() => {
				return async ({ result, update }) => {
					await update();
					if (result.type === 'success') {
						editingBranch = null;
					}
				};
			}}
			class="rounded-2xl border border-[#1e6b50]/20 bg-white p-6 shadow-sm"
		>
			<div class="mb-5 flex items-center justify-between border-b border-[#171b19]/10 pb-4">
				<h2 class="text-lg font-bold text-[#171b19]">
					{editingBranch.id ? `Edit Cabang: ${editingBranch.name}` : 'Tambah Cabang Baru'}
				</h2>
				<button
					type="button"
					onclick={() => (editingBranch = null)}
					class="text-xs font-semibold text-[#58635e] hover:text-[#171b19]"
				>
					Tutup Form
				</button>
			</div>

			<input type="hidden" name="id" value={editingBranch.id ?? ''} />

			<div class="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
				<div>
					<label for="b-short" class="mb-1 block text-xs font-semibold">Nama Singkat</label>
					<input
						id="b-short"
						name="short_name"
						type="text"
						required
						bind:value={editingBranch.short_name}
						oninput={() => {
							if (editingBranch && !editingBranch.id) {
								editingBranch.slug = slugify(editingBranch.short_name || '');
							}
						}}
						class="w-full rounded-xl border border-[#171b19]/15 text-sm"
					/>
				</div>

				<div>
					<label for="b-name" class="mb-1 block text-xs font-semibold">Nama Lengkap Cabang</label>
					<input
						id="b-name"
						name="name"
						type="text"
						required
						bind:value={editingBranch.name}
						class="w-full rounded-xl border border-[#171b19]/15 text-sm"
					/>
				</div>

				<div>
					<label for="b-slug" class="mb-1 block text-xs font-semibold">Slug URL</label>
					<input
						id="b-slug"
						name="slug"
						type="text"
						required
						bind:value={editingBranch.slug}
						class="w-full rounded-xl border border-[#171b19]/15 text-sm"
					/>
				</div>

				<div>
					<label for="b-city" class="mb-1 block text-xs font-semibold">Kota / Wilayah</label>
					<input
						id="b-city"
						name="city"
						type="text"
						required
						bind:value={editingBranch.city}
						class="w-full rounded-xl border border-[#171b19]/15 text-sm"
					/>
				</div>

				<div class="sm:col-span-2">
					<label for="b-addr" class="mb-1 block text-xs font-semibold">Alamat Lengkap</label>
					<input
						id="b-addr"
						name="address"
						type="text"
						bind:value={editingBranch.address}
						placeholder="Opsional — isi alamat jalan resmi cabang"
						class="w-full rounded-xl border border-[#171b19]/15 text-sm"
					/>
				</div>

				<div>
					<label for="b-phone" class="mb-1 block text-xs font-semibold">Telepon</label>
					<input
						id="b-phone"
						name="phone"
						type="text"
						required
						bind:value={editingBranch.phone}
						class="w-full rounded-xl border border-[#171b19]/15 text-sm"
					/>
				</div>

				<div>
					<label for="b-wa" class="mb-1 block text-xs font-semibold">WhatsApp (628...)</label>
					<input
						id="b-wa"
						name="whatsapp"
						type="text"
						required
						bind:value={editingBranch.whatsapp}
						class="w-full rounded-xl border border-[#171b19]/15 text-sm"
					/>
				</div>

				<div>
					<label for="b-hours" class="mb-1 block text-xs font-semibold">Jam Operasional</label>
					<input
						id="b-hours"
						name="operating_hours"
						type="text"
						bind:value={editingBranch.operating_hours}
						placeholder="Contoh: Senin–Sabtu 08.30–17.00 WITA"
						class="w-full rounded-xl border border-[#171b19]/15 text-sm"
					/>
				</div>

				<div>
					<label for="b-lat" class="mb-1 block text-xs font-semibold">Latitude (Pin Peta)</label>
					<input
						id="b-lat"
						name="latitude"
						type="number"
						step="any"
						placeholder="-3.3198734"
						bind:value={editingBranch.latitude}
						class="w-full rounded-xl border border-[#171b19]/15 text-sm"
					/>
					<p class="mt-1 text-[11px] text-[#58635e]">Dipakai untuk posisi pin pada peta beranda.</p>
				</div>

				<div>
					<label for="b-lng" class="mb-1 block text-xs font-semibold">Longitude (Pin Peta)</label>
					<input
						id="b-lng"
						name="longitude"
						type="number"
						step="any"
						placeholder="114.6220278"
						bind:value={editingBranch.longitude}
						class="w-full rounded-xl border border-[#171b19]/15 text-sm"
					/>
					<p class="mt-1 text-[11px] text-[#58635e]">Contoh Banjarmasin: 114.58 - 114.63.</p>
				</div>

				<div>
					<label for="b-sort" class="mb-1 block text-xs font-semibold">Urutan Tampil</label>
					<input
						id="b-sort"
						name="sort_order"
						type="number"
						min="0"
						bind:value={editingBranch.sort_order}
						class="w-full rounded-xl border border-[#171b19]/15 text-sm"
					/>
				</div>

				<div class="sm:col-span-2">
					<label for="b-maps" class="mb-1 block text-xs font-semibold">Tautan Google Maps</label>
					<div class="flex gap-2">
						<input
							id="b-maps"
							name="maps_url"
							type="url"
							required
							bind:value={editingBranch.maps_url}
							class="w-full rounded-xl border border-[#171b19]/15 text-sm"
						/>
						{#if editingBranch.maps_url}
							<a
								href={editingBranch.maps_url}
								target="_blank"
								rel="noreferrer noopener"
								class="inline-flex shrink-0 items-center gap-1 rounded-xl border border-[#171b19]/15 px-3 text-xs font-semibold text-[#1e6b50]"
							>
								<ExternalLink class="h-3.5 w-3.5" />
								Uji
							</a>
						{/if}
					</div>
				</div>

				<div class="flex items-end pb-2">
					<label class="inline-flex items-center gap-2 text-xs font-semibold text-[#171b19]">
						<input
							type="checkbox"
							name="is_published"
							checked={editingBranch.is_published ?? true}
							class="rounded border-[#171b19]/25 text-[#1e6b50] focus:ring-[#1e6b50]"
						/>
						<span>Publikasikan di Website</span>
					</label>
				</div>

				<div class="sm:col-span-2">
					<label for="b-img" class="mb-1 block text-xs font-semibold">URL Foto Cabang</label>
					<input
						id="b-img"
						name="image_url"
						type="text"
						required
						bind:value={editingBranch.image_url}
						oninput={() => (previewUrl = editingBranch?.image_url || '')}
						class="w-full rounded-xl border border-[#171b19]/15 text-sm"
					/>
					<label
						class="mt-2 inline-flex cursor-pointer items-center gap-2 rounded-xl border border-[#1e6b50]/25 bg-[#eef5f2] px-3 py-2 text-xs font-semibold text-[#1e6b50] hover:bg-[#1e6b50] hover:text-white"
					>
						<Upload class="h-3.5 w-3.5" />
						<span>Atau Unggah Foto Baru (JPG/PNG/WebP, maks 5MB)</span>
						<input
							type="file"
							name="image_file"
							accept="image/jpeg,image/png,image/webp,image/avif"
							onchange={handleFileChange}
							class="sr-only"
						/>
					</label>
				</div>

				<div>
					{#if previewUrl}
						<p class="mb-1 text-xs font-semibold">Pratinjau Foto</p>
						<img
							src={previewUrl}
							alt="Pratinjau foto cabang"
							class="h-28 w-44 rounded-xl border border-[#171b19]/10 object-cover"
						/>
					{/if}
				</div>
			</div>

			<div class="mt-6 flex justify-end gap-3 border-t border-[#171b19]/10 pt-4">
				<button
					type="button"
					onclick={() => (editingBranch = null)}
					class="rounded-full border border-[#171b19]/15 px-5 py-2.5 text-xs font-semibold"
				>
					Batal
				</button>
				<button
					type="submit"
					class="rounded-full bg-[#1e6b50] px-6 py-2.5 text-xs font-semibold text-white hover:bg-[#15513c]"
				>
					Simpan Cabang
				</button>
			</div>
		</form>
	{/if}

	<!-- Filter bar -->
	<div
		class="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[#171b19]/10 bg-white p-4"
	>
		<div class="flex flex-1 items-center gap-2 rounded-xl border border-[#171b19]/12 px-3 py-2">
			<Search class="h-4 w-4 text-[#58635e]" />
			<input
				type="search"
				bind:value={searchQuery}
				placeholder="Cari cabang..."
				class="w-full border-0 p-0 text-sm focus:ring-0"
			/>
		</div>
		<div class="flex gap-1.5">
			{#each [{ id: 'all', label: 'Semua' }, { id: 'published', label: 'Publik' }, { id: 'draft', label: 'Draf' }] as tab (tab.id)}
				<button
					type="button"
					onclick={() => (statusFilter = tab.id as 'all' | 'published' | 'draft')}
					class="rounded-full px-3.5 py-1.5 text-xs font-semibold {statusFilter === tab.id
						? 'bg-[#1e6b50] text-white'
						: 'bg-[#f6f8f7] text-[#58635e]'}"
				>
					{tab.label}
				</button>
			{/each}
		</div>
	</div>

	<!-- Table -->
	<div class="overflow-hidden rounded-2xl border border-[#171b19]/10 bg-white">
		{#if filteredBranches.length === 0}
			<div class="p-10 text-center text-sm text-[#58635e]">
				<MapPin class="mx-auto mb-2 h-6 w-6 text-[#1e6b50]" />
				Belum ada data cabang di database atau tidak cocok dengan pencarian.
			</div>
		{:else}
			<div class="overflow-x-auto">
				<table class="w-full text-left text-sm">
					<thead class="border-b border-[#171b19]/10 bg-[#f6f8f7] text-xs text-[#58635e] uppercase">
						<tr>
							<th class="px-4 py-3">Cabang</th>
							<th class="px-4 py-3">Wilayah / Alamat</th>
							<th class="px-4 py-3">Kontak</th>
							<th class="px-4 py-3">Status</th>
							<th class="px-4 py-3 text-right">Aksi</th>
						</tr>
					</thead>
					<tbody class="divide-y divide-[#171b19]/8">
						{#each filteredBranches as branch (branch.id)}
							<tr class="hover:bg-[#f8faf9]">
								<td class="px-4 py-3">
									<div class="flex items-center gap-3">
										<img
											src={branch.image_url}
											alt={branch.name}
											class="h-10 w-14 rounded-lg object-cover"
										/>
										<div>
											<p class="font-semibold text-[#171b19]">{branch.name}</p>
											<p class="text-xs text-[#58635e]">{branch.short_name}</p>
										</div>
									</div>
								</td>
								<td class="px-4 py-3 text-xs text-[#58635e]">
									<p class="font-medium text-[#171b19]">{branch.city}</p>
									<p>{branch.address || 'Alamat belum diisi'}</p>
									<p class="mt-0.5 font-mono text-[11px] text-[#1e6b50]">
										{#if branch.latitude != null && branch.longitude != null}
											{branch.latitude.toFixed(5)}, {branch.longitude.toFixed(5)}
										{:else}
											<span class="text-amber-700">Koordinat peta belum diisi</span>
										{/if}
									</p>
								</td>
								<td class="px-4 py-3 text-xs text-[#58635e]">
									<p>{branch.phone}</p>
									<a
										href={branch.maps_url}
										target="_blank"
										rel="noreferrer noopener"
										class="text-[#1e6b50] hover:underline"
									>
										Google Maps ↗
									</a>
								</td>
								<td class="px-4 py-3">
									<span
										class="rounded-full px-2.5 py-1 text-[11px] font-semibold {branch.is_published
											? 'bg-[#eef5f2] text-[#1e6b50]'
											: 'bg-[#f6f8f7] text-[#58635e]'}"
									>
										{branch.is_published ? 'Dipublikasikan' : 'Disembunyikan'}
									</span>
								</td>
								<td class="px-4 py-3 text-right">
									<div class="inline-flex items-center gap-1.5">
										<button
											type="button"
											onclick={() => startEdit(branch)}
											class="rounded-lg border border-[#171b19]/12 p-2 text-[#171b19] hover:border-[#1e6b50] hover:text-[#1e6b50]"
											aria-label={`Edit ${branch.name}`}
										>
											<Pencil class="h-3.5 w-3.5" />
										</button>
										<button
											type="button"
											onclick={() => (deleteTarget = { id: branch.id, name: branch.name })}
											class="rounded-lg border border-red-200 p-2 text-red-700 hover:bg-red-50"
											aria-label={`Hapus ${branch.name}`}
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
	<input type="hidden" name="name" value={deleteTarget?.name ?? ''} />
</form>

<ConfirmDialog
	open={Boolean(deleteTarget)}
	title="Hapus Data Cabang?"
	message={`Apakah Anda yakin ingin menghapus cabang "${deleteTarget?.name}"? Tindakan ini tidak dapat dibatalkan.`}
	confirmLabel="Hapus Cabang"
	onCancel={() => (deleteTarget = null)}
	onConfirm={() => {
		deleteFormEl?.requestSubmit();
		deleteTarget = null;
	}}
/>
