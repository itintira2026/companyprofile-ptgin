<script lang="ts">
	import { enhance } from '$app/forms';
	import { Pencil, Plus, Trash2, Upload } from '@lucide/svelte';
	import type { PageProps } from './$types';
	import ConfirmDialog from '#lib/components/admin/ConfirmDialog.svelte';
	import ToastBanner from '#lib/components/admin/ToastBanner.svelte';
	import type { ManagementRecord } from '#lib/types/cms.js';

	let { data, form }: PageProps = $props();

	let activeTab = $state<'profil' | 'milestone' | 'nilai' | 'manajemen'>('profil');
	let missionsText = $state('');
	let deleteRequest = $state<{ action: string; id: string; label: string } | null>(null);
	let deleteFormEl = $state<HTMLFormElement | null>(null);

	let mgmtEditing = $state<Partial<ManagementRecord>>({
		id: '',
		name: '',
		role: '',
		photo_url: '',
		sort_order: 1,
		is_published: true
	});

	function resetMgmtForm() {
		mgmtEditing = {
			id: '',
			name: '',
			role: '',
			photo_url: '',
			sort_order: data.management.length + 1,
			is_published: true
		};
	}

	function startEditMgmt(person: ManagementRecord) {
		mgmtEditing = { ...person };
	}

	$effect(() => {
		missionsText = (data.profile.missions ?? []).join('\n');
	});
</script>

<svelte:head>
	<title>Tentang Kami CMS — GIN CMS</title>
</svelte:head>

<div class="space-y-6">
	<div>
		<h1 class="text-2xl font-bold tracking-tight text-[#171b19]">Tentang Kami &amp; Manajemen</h1>
		<p class="mt-1 text-sm text-[#58635e]">
			Kelola profil perusahaan, sejarah, visi misi, nilai, milestone, struktur organisasi, dan
			manajemen GIN.
		</p>
	</div>

	<ToastBanner type="success" message={form?.success} />
	<ToastBanner type="error" message={form?.error} />

	<!-- Tabs -->
	<div class="flex flex-wrap gap-2 border-b border-[#171b19]/10 pb-3">
		{#each [{ id: 'profil', label: 'Profil, Sejarah, Visi & Misi' }, { id: 'milestone', label: `Milestone (${data.milestones.length})` }, { id: 'nilai', label: `Nilai Perusahaan (${data.values.length})` }, { id: 'manajemen', label: `Manajemen & Organisasi (${data.management.length})` }] as tab (tab.id)}
			<button
				type="button"
				onclick={() => (activeTab = tab.id as 'profil' | 'milestone' | 'nilai' | 'manajemen')}
				class="rounded-full px-4 py-2 text-xs font-semibold transition-colors {activeTab === tab.id
					? 'bg-[#1e6b50] text-white'
					: 'bg-white text-[#58635e] hover:text-[#171b19]'}"
			>
				{tab.label}
			</button>
		{/each}
	</div>

	{#if activeTab === 'profil'}
		<form
			method="POST"
			action="?/saveProfile"
			enctype="multipart/form-data"
			use:enhance
			class="space-y-4 rounded-2xl border border-[#171b19]/10 bg-white p-6"
		>
			<input type="hidden" name="id" value={data.profile.id} />

			<div class="grid gap-4 sm:grid-cols-2">
				<div>
					<label for="cp-name" class="mb-1 block text-xs font-semibold">Nama Perusahaan</label>
					<input
						id="cp-name"
						name="company_name"
						type="text"
						required
						value={data.profile.company_name}
						class="w-full rounded-xl border border-[#171b19]/15 text-sm"
					/>
				</div>
				<div>
					<label for="cp-short" class="mb-1 block text-xs font-semibold">Singkatan</label>
					<input
						id="cp-short"
						name="short_name"
						type="text"
						required
						value={data.profile.short_name}
						class="w-full rounded-xl border border-[#171b19]/15 text-sm"
					/>
				</div>
				<div class="sm:col-span-2">
					<label for="cp-legal" class="mb-1 block text-xs font-semibold">Entitas Hukum Resmi</label>
					<input
						id="cp-legal"
						name="legal_entities"
						type="text"
						required
						value={data.profile.legal_entities}
						class="w-full rounded-xl border border-[#171b19]/15 text-sm"
					/>
				</div>
				<div class="sm:col-span-2">
					<label for="cp-tagline" class="mb-1 block text-xs font-semibold">Tagline</label>
					<input
						id="cp-tagline"
						name="tagline"
						type="text"
						required
						value={data.profile.tagline}
						class="w-full rounded-xl border border-[#171b19]/15 text-sm"
					/>
				</div>
				<div class="sm:col-span-2">
					<label for="cp-desc" class="mb-1 block text-xs font-semibold">Deskripsi Singkat</label>
					<textarea
						id="cp-desc"
						name="short_description"
						rows="3"
						required
						class="w-full rounded-xl border border-[#171b19]/15 text-sm"
						>{data.profile.short_description}</textarea
					>
				</div>
				<div class="sm:col-span-2">
					<label for="cp-history" class="mb-1 block text-xs font-semibold">
						Sejarah Perusahaan
					</label>
					<textarea
						id="cp-history"
						name="history"
						rows="4"
						placeholder="Isi sejarah resmi perusahaan bila sudah terverifikasi"
						class="w-full rounded-xl border border-[#171b19]/15 text-sm"
						>{data.profile.history ?? ''}</textarea
					>
				</div>
				<div>
					<label for="cp-year" class="mb-1 block text-xs font-semibold">Tahun Berdiri</label>
					<input
						id="cp-year"
						name="establishment_year"
						type="number"
						value={data.profile.establishment_year ?? ''}
						class="w-full rounded-xl border border-[#171b19]/15 text-sm"
					/>
				</div>
				<div>
					<label for="cp-date" class="mb-1 block text-xs font-semibold">Tanggal Berdiri</label>
					<input
						id="cp-date"
						name="establishment_date"
						type="date"
						value={data.profile.establishment_date ?? ''}
						class="w-full rounded-xl border border-[#171b19]/15 text-sm"
					/>
				</div>
				<div class="sm:col-span-2">
					<label for="cp-vision" class="mb-1 block text-xs font-semibold">Visi</label>
					<textarea
						id="cp-vision"
						name="vision"
						rows="2"
						required
						class="w-full rounded-xl border border-[#171b19]/15 text-sm"
						>{data.profile.vision}</textarea
					>
				</div>
				<div class="sm:col-span-2">
					<label for="cp-missions" class="mb-1 block text-xs font-semibold">
						Daftar Misi (1 baris per poin)
					</label>
					<textarea
						id="cp-missions"
						name="missions_text"
						rows="6"
						required
						bind:value={missionsText}
						class="w-full rounded-xl border border-[#171b19]/15 text-sm"></textarea>
				</div>
				<div>
					<label for="cp-img" class="mb-1 block text-xs font-semibold">
						URL Gambar Section Tentang
					</label>
					<input
						id="cp-img"
						name="about_image_url"
						type="text"
						value={data.profile.about_image_url ?? ''}
						class="w-full rounded-xl border border-[#171b19]/15 text-sm"
					/>
					<label
						class="mt-2 inline-flex cursor-pointer items-center gap-1.5 rounded-xl border border-[#1e6b50]/25 bg-[#eef5f2] px-3 py-1.5 text-xs font-semibold text-[#1e6b50]"
					>
						<Upload class="h-3.5 w-3.5" />
						<span>Unggah Gambar Baru</span>
						<input type="file" name="about_image_file" accept="image/*" class="sr-only" />
					</label>
				</div>
				<div>
					<label for="cp-video" class="mb-1 block text-xs font-semibold">
						URL Video Profil (Opsional)
					</label>
					<input
						id="cp-video"
						name="about_video_url"
						type="url"
						value={data.profile.about_video_url ?? ''}
						placeholder="https://..."
						class="w-full rounded-xl border border-[#171b19]/15 text-sm"
					/>
				</div>
				<div class="sm:col-span-2">
					<label for="cp-orgchart" class="mb-1 block text-xs font-semibold">
						URL Gambar Diagram Struktur Organisasi
					</label>
					<input
						id="cp-orgchart"
						name="org_chart_image_url"
						type="text"
						value={data.profile.org_chart_image_url ?? ''}
						placeholder="/struktur-organisasi.png atau URL dari Media Library"
						class="w-full rounded-xl border border-[#171b19]/15 text-sm"
					/>
					<div class="mt-2 flex flex-wrap items-center gap-4">
						<label
							class="inline-flex cursor-pointer items-center gap-1.5 rounded-xl border border-[#1e6b50]/25 bg-[#eef5f2] px-3 py-1.5 text-xs font-semibold text-[#1e6b50]"
						>
							<Upload class="h-3.5 w-3.5" />
							<span>Unggah Diagram Struktur Organisasi</span>
							<input type="file" name="org_chart_image_file" accept="image/*" class="sr-only" />
						</label>
						{#if data.profile.org_chart_image_url}
							<img
								src={data.profile.org_chart_image_url}
								alt="Pratinjau diagram struktur organisasi"
								class="h-14 rounded-lg border border-[#171b19]/10 object-contain"
							/>
						{/if}
					</div>
				</div>
			</div>

			<div class="flex justify-end pt-2">
				<button
					type="submit"
					class="rounded-full bg-[#1e6b50] px-6 py-2.5 text-xs font-semibold text-white hover:bg-[#15513c]"
				>
					Simpan Profil Perusahaan
				</button>
			</div>
		</form>
	{:else if activeTab === 'milestone'}
		<div class="grid gap-6 lg:grid-cols-12">
			<form
				method="POST"
				action="?/saveMilestone"
				use:enhance
				class="space-y-3 rounded-2xl border border-[#171b19]/10 bg-white p-5 lg:col-span-5"
			>
				<h2 class="text-base font-bold text-[#171b19]">Tambah Milestone Baru</h2>
				<div>
					<label for="ms-year" class="mb-1 block text-xs font-semibold">Tahun</label>
					<input
						id="ms-year"
						name="year"
						type="text"
						required
						class="w-full rounded-xl border border-[#171b19]/15 text-sm"
					/>
				</div>
				<div>
					<label for="ms-title" class="mb-1 block text-xs font-semibold">Judul</label>
					<input
						id="ms-title"
						name="title"
						type="text"
						required
						class="w-full rounded-xl border border-[#171b19]/15 text-sm"
					/>
				</div>
				<div>
					<label for="ms-desc" class="mb-1 block text-xs font-semibold">Deskripsi</label>
					<textarea
						id="ms-desc"
						name="description"
						rows="3"
						required
						class="w-full rounded-xl border border-[#171b19]/15 text-sm"></textarea>
				</div>
				<div class="flex items-center justify-between">
					<label class="inline-flex items-center gap-2 text-xs font-semibold">
						<input type="checkbox" name="is_published" checked class="rounded text-[#1e6b50]" />
						<span>Publikasikan</span>
					</label>
					<button
						type="submit"
						class="inline-flex items-center gap-1.5 rounded-full bg-[#1e6b50] px-5 py-2 text-xs font-semibold text-white"
					>
						<Plus class="h-3.5 w-3.5" />
						<span>Simpan</span>
					</button>
				</div>
			</form>

			<div class="space-y-3 lg:col-span-7">
				{#if data.milestones.length === 0}
					<div
						class="rounded-2xl border border-dashed border-[#171b19]/15 bg-white p-8 text-center text-sm text-[#58635e]"
					>
						Belum ada milestone yang tercatat.
					</div>
				{:else}
					{#each data.milestones as item (item.id)}
						<div
							class="flex items-start justify-between gap-4 rounded-2xl border border-[#171b19]/10 bg-white p-4"
						>
							<div>
								<span
									class="rounded-full bg-[#eef5f2] px-2.5 py-0.5 text-xs font-bold text-[#1e6b50]"
								>
									{item.year}
								</span>
								<h3 class="mt-2 font-bold text-[#171b19]">{item.title}</h3>
								<p class="mt-1 text-xs text-[#58635e]">{item.description}</p>
							</div>
							<button
								type="button"
								onclick={() =>
									(deleteRequest = {
										action: '?/deleteMilestone',
										id: item.id,
										label: item.title
									})}
								class="rounded-lg border border-red-200 p-2 text-red-700 hover:bg-red-50"
								aria-label={`Hapus ${item.title}`}
							>
								<Trash2 class="h-4 w-4" />
							</button>
						</div>
					{/each}
				{/if}
			</div>
		</div>
	{:else if activeTab === 'nilai'}
		<div class="grid gap-6 lg:grid-cols-12">
			<form
				method="POST"
				action="?/saveValue"
				use:enhance
				class="space-y-3 rounded-2xl border border-[#171b19]/10 bg-white p-5 lg:col-span-5"
			>
				<h2 class="text-base font-bold text-[#171b19]">Tambah Nilai Perusahaan</h2>
				<div>
					<label for="val-title" class="mb-1 block text-xs font-semibold">
						Judul / Pernyataan Nilai
					</label>
					<input
						id="val-title"
						name="title"
						type="text"
						required
						class="w-full rounded-xl border border-[#171b19]/15 text-sm"
					/>
				</div>
				<div>
					<label for="val-desc" class="mb-1 block text-xs font-semibold">Deskripsi</label>
					<textarea
						id="val-desc"
						name="description"
						rows="3"
						required
						class="w-full rounded-xl border border-[#171b19]/15 text-sm"></textarea>
				</div>
				<div class="flex items-center gap-4">
					<label class="inline-flex items-center gap-2 text-xs font-semibold">
						<input type="checkbox" name="is_primary" class="rounded text-[#1e6b50]" />
						<span>Nilai Utama</span>
					</label>
					<label class="inline-flex items-center gap-2 text-xs font-semibold">
						<input type="checkbox" name="is_published" checked class="rounded text-[#1e6b50]" />
						<span>Publikasikan</span>
					</label>
				</div>
				<button
					type="submit"
					class="rounded-full bg-[#1e6b50] px-5 py-2 text-xs font-semibold text-white"
				>
					Simpan Nilai
				</button>
			</form>

			<div class="space-y-3 lg:col-span-7">
				{#each data.values as val (val.id)}
					<div
						class="flex items-start justify-between gap-4 rounded-2xl border border-[#171b19]/10 bg-white p-4"
					>
						<div>
							<p class="font-bold text-[#171b19]">{val.title}</p>
							<p class="mt-1 text-xs text-[#58635e]">{val.description}</p>
						</div>
						<button
							type="button"
							onclick={() =>
								(deleteRequest = { action: '?/deleteValue', id: val.id, label: val.title })}
							class="rounded-lg border border-red-200 p-2 text-red-700 hover:bg-red-50"
							aria-label={`Hapus ${val.title}`}
						>
							<Trash2 class="h-4 w-4" />
						</button>
					</div>
				{/each}
			</div>
		</div>
	{:else}
		<div class="grid gap-6 lg:grid-cols-12">
			<div class="space-y-6 lg:col-span-5">
				<form
					method="POST"
					action="?/saveManagement"
					enctype="multipart/form-data"
					use:enhance={() => {
						return async ({ result, update }) => {
							await update();
							if (result.type === 'success') {
								resetMgmtForm();
							}
						};
					}}
					class="space-y-3 rounded-2xl border border-[#171b19]/10 bg-white p-5"
				>
					<div class="flex items-center justify-between">
						<h2 class="text-base font-bold text-[#171b19]">
							{mgmtEditing.id ? 'Edit Anggota Organisasi' : 'Tambah Anggota Organisasi'}
						</h2>
						{#if mgmtEditing.id}
							<button
								type="button"
								onclick={resetMgmtForm}
								class="text-xs font-semibold text-[#1e6b50] hover:underline"
							>
								Batal Edit
							</button>
						{/if}
					</div>
					<input type="hidden" name="id" value={mgmtEditing.id ?? ''} />
					<div>
						<label for="mg-name" class="mb-1 block text-xs font-semibold">Nama Lengkap</label>
						<input
							id="mg-name"
							name="name"
							type="text"
							required
							bind:value={mgmtEditing.name}
							placeholder="Contoh: Azhar Ali atau Vacant"
							class="w-full rounded-xl border border-[#171b19]/15 text-sm"
						/>
					</div>
					<div>
						<label for="mg-role" class="mb-1 block text-xs font-semibold">Jabatan</label>
						<input
							id="mg-role"
							name="role"
							type="text"
							required
							bind:value={mgmtEditing.role}
							placeholder="Contoh: Director"
							class="w-full rounded-xl border border-[#171b19]/15 text-sm"
						/>
					</div>
					<div>
						<label for="mg-photo" class="mb-1 block text-xs font-semibold">
							URL Foto atau Unggah (Rasio Portrait 3:4)
						</label>
						<input
							id="mg-photo"
							name="photo_url"
							type="text"
							bind:value={mgmtEditing.photo_url}
							placeholder="/foto-anggota/azhar.png"
							class="w-full rounded-xl border border-[#171b19]/15 text-sm"
						/>
						<input
							type="file"
							name="photo_file"
							accept="image/*"
							class="mt-2 block w-full text-xs"
						/>
					</div>
					<div class="grid grid-cols-2 gap-3">
						<div>
							<label for="mg-sort" class="mb-1 block text-xs font-semibold">Urutan Tampil</label>
							<input
								id="mg-sort"
								name="sort_order"
								type="number"
								min="0"
								bind:value={mgmtEditing.sort_order}
								class="w-full rounded-xl border border-[#171b19]/15 text-sm"
							/>
						</div>
						<div class="flex items-end pb-2">
							<label class="inline-flex items-center gap-2 text-xs font-semibold">
								<input
									type="checkbox"
									name="is_published"
									bind:checked={mgmtEditing.is_published}
									class="rounded text-[#1e6b50]"
								/>
								<span>Publikasikan</span>
							</label>
						</div>
					</div>
					<button
						type="submit"
						class="block w-full rounded-full bg-[#1e6b50] px-5 py-2.5 text-xs font-semibold text-white hover:bg-[#15513c]"
					>
						{mgmtEditing.id ? 'Simpan Perubahan' : 'Simpan Anggota'}
					</button>
				</form>

				<form
					method="POST"
					action="?/saveOrgUnit"
					use:enhance
					class="space-y-3 rounded-2xl border border-[#171b19]/10 bg-white p-5"
				>
					<h2 class="text-base font-bold text-[#171b19]">Tambah Unit Struktur Organisasi</h2>
					<div>
						<label for="ou-name" class="mb-1 block text-xs font-semibold">Nama Unit / Divisi</label>
						<input
							id="ou-name"
							name="unit_name"
							type="text"
							required
							class="w-full rounded-xl border border-[#171b19]/15 text-sm"
						/>
					</div>
					<div>
						<label for="ou-parent" class="mb-1 block text-xs font-semibold">
							Induk Unit (Opsional)
						</label>
						<input
							id="ou-parent"
							name="parent_unit"
							type="text"
							class="w-full rounded-xl border border-[#171b19]/15 text-sm"
						/>
					</div>
					<label class="inline-flex items-center gap-2 text-xs font-semibold">
						<input type="checkbox" name="is_published" checked class="rounded text-[#1e6b50]" />
						<span>Publikasikan</span>
					</label>
					<button
						type="submit"
						class="block rounded-full bg-[#1e6b50] px-5 py-2 text-xs font-semibold text-white"
					>
						Simpan Unit
					</button>
				</form>
			</div>

			<div class="space-y-4 lg:col-span-7">
				<div class="rounded-2xl border border-[#171b19]/10 bg-white p-5">
					<h2 class="mb-3 text-base font-bold text-[#171b19]">Daftar Manajemen</h2>
					<div class="divide-y divide-[#171b19]/8">
						{#each data.management as person (person.id)}
							<div class="flex items-center justify-between gap-3 py-3">
								<div class="flex min-w-0 items-center gap-3">
									{#if person.photo_url}
										<img
											src={person.photo_url}
											alt={person.name}
											class="h-12 w-9 shrink-0 rounded-lg border border-[#171b19]/10 object-cover"
										/>
									{:else}
										<div
											class="flex h-12 w-9 shrink-0 items-center justify-center rounded-lg bg-[#eef5f2] text-[10px] font-bold text-[#1e6b50]"
										>
											#{person.sort_order}
										</div>
									{/if}
									<div class="min-w-0">
										<p class="truncate font-semibold text-[#171b19]">
											{person.name}
											<span class="ml-1 font-mono text-[11px] font-normal text-[#58635e]">
												(#{person.sort_order})
											</span>
										</p>
										<p class="truncate text-xs text-[#58635e]">{person.role}</p>
									</div>
								</div>
								<div class="flex shrink-0 items-center gap-1.5">
									<button
										type="button"
										onclick={() => startEditMgmt(person)}
										class="rounded-lg border border-[#171b19]/12 p-2 text-[#171b19] hover:border-[#1e6b50] hover:text-[#1e6b50]"
										aria-label={`Edit ${person.name}`}
									>
										<Pencil class="h-4 w-4" />
									</button>
									<button
										type="button"
										onclick={() =>
											(deleteRequest = {
												action: '?/deleteManagement',
												id: person.id,
												label: person.name
											})}
										class="rounded-lg border border-red-200 p-2 text-red-700 hover:bg-red-50"
										aria-label={`Hapus ${person.name}`}
									>
										<Trash2 class="h-4 w-4" />
									</button>
								</div>
							</div>
						{/each}
					</div>
				</div>

				{#if data.organizationUnits.length > 0}
					<div class="rounded-2xl border border-[#171b19]/10 bg-white p-5">
						<h2 class="mb-3 text-base font-bold text-[#171b19]">Unit Struktur Organisasi</h2>
						<div class="divide-y divide-[#171b19]/8">
							{#each data.organizationUnits as unit (unit.id)}
								<div class="flex items-center justify-between gap-3 py-3">
									<div>
										<p class="font-semibold text-[#171b19]">{unit.unit_name}</p>
										{#if unit.parent_unit}
											<p class="text-xs text-[#58635e]">Induk: {unit.parent_unit}</p>
										{/if}
									</div>
									<button
										type="button"
										onclick={() =>
											(deleteRequest = {
												action: '?/deleteOrgUnit',
												id: unit.id,
												label: unit.unit_name
											})}
										class="rounded-lg border border-red-200 p-2 text-red-700 hover:bg-red-50"
									>
										<Trash2 class="h-4 w-4" />
									</button>
								</div>
							{/each}
						</div>
					</div>
				{/if}
			</div>
		</div>
	{/if}
</div>

<form method="POST" action={deleteRequest?.action ?? ''} bind:this={deleteFormEl} class="hidden">
	<input type="hidden" name="id" value={deleteRequest?.id ?? ''} />
</form>

<ConfirmDialog
	open={Boolean(deleteRequest)}
	title="Konfirmasi Hapus"
	message={`Hapus "${deleteRequest?.label}" dari database?`}
	confirmLabel="Hapus"
	onCancel={() => (deleteRequest = null)}
	onConfirm={() => {
		deleteFormEl?.requestSubmit();
		deleteRequest = null;
	}}
/>
