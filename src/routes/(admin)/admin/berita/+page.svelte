<script lang="ts">
	import { enhance } from '$app/forms';
	import { Newspaper, Pencil, Plus, Search, Sparkles, Trash2, Upload } from '@lucide/svelte';
	import type { PageProps } from './$types';
	import ConfirmDialog from '#lib/components/admin/ConfirmDialog.svelte';
	import ToastBanner from '#lib/components/admin/ToastBanner.svelte';
	import type { ArticleRecord } from '#lib/types/cms.js';
	import { formatDateId, slugify } from '#lib/utils/format.js';

	let { data, form }: PageProps = $props();

	let searchQuery = $state('');
	let statusFilter = $state<'all' | 'published' | 'draft'>('all');
	let categoryFilter = $state('all');
	let currentPage = $state(1);
	const PAGE_SIZE = 10;
	let editingArticle = $state<Partial<ArticleRecord> | null>(null);
	let deleteTarget = $state<{ id: string; title: string } | null>(null);
	let deleteFormEl = $state<HTMLFormElement | null>(null);
	let showCategoryBox = $state(false);

	let filteredArticles = $derived.by(() => {
		const q = searchQuery.trim().toLowerCase();
		return data.articles.filter((a) => {
			if (statusFilter !== 'all' && a.status !== statusFilter) return false;
			if (categoryFilter !== 'all' && a.category_id !== categoryFilter) return false;
			if (!q) return true;
			return a.title.toLowerCase().includes(q) || a.excerpt.toLowerCase().includes(q);
		});
	});

	let totalPages = $derived(Math.max(1, Math.ceil(filteredArticles.length / PAGE_SIZE)));
	let safePage = $derived(Math.min(currentPage, totalPages));
	let pagedArticles = $derived(
		filteredArticles.slice((safePage - 1) * PAGE_SIZE, safePage * PAGE_SIZE)
	);

	function startCreate() {
		editingArticle = {
			id: '',
			title: '',
			slug: '',
			category_id: data.categories[0]?.id ?? '',
			excerpt: '',
			content: '',
			featured_image_url: '',
			author_name: 'Redaksi GIN',
			status: 'draft',
			show_on_home: false,
			published_at: new Date().toISOString().slice(0, 16),
			seo_title: '',
			seo_description: ''
		};
	}

	function startEdit(article: ArticleRecord) {
		editingArticle = {
			...article,
			published_at: article.published_at ? article.published_at.slice(0, 16) : ''
		};
	}
</script>

<svelte:head>
	<title>Kelola Berita — GIN CMS</title>
</svelte:head>

<div class="space-y-6">
	<div class="flex flex-wrap items-center justify-between gap-4">
		<div>
			<h1 class="text-2xl font-bold tracking-tight text-[#171b19]">
				Manajemen Berita &amp; Artikel
			</h1>
			<p class="mt-1 text-sm text-[#58635e]">
				Tulis, sunting, jadwalkan, atau publikasikan artikel resmi Gadai Intira Nusantara.
			</p>
		</div>

		<div class="flex gap-2">
			<button
				type="button"
				onclick={() => (showCategoryBox = !showCategoryBox)}
				class="rounded-full border border-[#171b19]/15 bg-white px-4 py-2 text-xs font-semibold text-[#171b19]"
			>
				+ Kategori
			</button>
			<button
				type="button"
				onclick={startCreate}
				class="inline-flex items-center gap-2 rounded-full bg-[#1e6b50] px-5 py-2.5 text-xs font-semibold text-white hover:bg-[#15513c]"
			>
				<Plus class="h-4 w-4" />
				<span>Tulis Berita</span>
			</button>
		</div>
	</div>

	<ToastBanner type="success" message={form?.success} />
	<ToastBanner type="error" message={form?.error} />

	{#if showCategoryBox}
		<div class="space-y-3 rounded-2xl border border-[#171b19]/10 bg-white p-4">
			<form
				method="POST"
				action="?/saveCategory"
				use:enhance
				class="flex flex-wrap items-end gap-3"
			>
				<div class="min-w-[200px] flex-1">
					<label for="cat-name" class="mb-1 block text-xs font-semibold">Nama Kategori</label>
					<input
						id="cat-name"
						name="name"
						type="text"
						required
						class="w-full rounded-xl border border-[#171b19]/15 text-sm"
					/>
				</div>
				<div class="min-w-[180px] flex-1">
					<label for="cat-slug" class="mb-1 block text-xs font-semibold">Slug (opsional)</label>
					<input
						id="cat-slug"
						name="slug"
						type="text"
						class="w-full rounded-xl border border-[#171b19]/15 text-sm"
					/>
				</div>
				<button
					type="submit"
					class="rounded-full bg-[#1e6b50] px-5 py-2.5 text-xs font-semibold text-white"
				>
					Simpan Kategori
				</button>
			</form>

			{#if data.categories.length > 0}
				<div class="flex flex-wrap items-center gap-2 border-t border-[#171b19]/8 pt-3">
					<span class="text-xs font-semibold text-[#58635e]">Kategori aktif:</span>
					{#each data.categories as cat (cat.id)}
						<form
							method="POST"
							action="?/deleteCategory"
							use:enhance
							class="inline-flex items-center gap-1 rounded-full border border-[#171b19]/12 bg-[#f6f8f7] py-1 pr-1.5 pl-3 text-xs font-medium text-[#171b19]"
						>
							<input type="hidden" name="id" value={cat.id} />
							<input type="hidden" name="name" value={cat.name} />
							<span>{cat.name}</span>
							<button
								type="submit"
								title={`Hapus kategori ${cat.name}`}
								aria-label={`Hapus kategori ${cat.name}`}
								class="rounded-full p-0.5 text-[#58635e] hover:bg-red-100 hover:text-red-700"
							>
								<Trash2 class="h-3 w-3" />
							</button>
						</form>
					{/each}
				</div>
			{/if}
		</div>
	{/if}

	{#if editingArticle}
		<form
			method="POST"
			action="?/saveArticle"
			enctype="multipart/form-data"
			use:enhance={() => {
				return async ({ result, update }) => {
					await update();
					if (result.type === 'success') editingArticle = null;
				};
			}}
			class="space-y-4 rounded-2xl border border-[#1e6b50]/20 bg-white p-6"
		>
			<div class="flex items-center justify-between border-b border-[#171b19]/10 pb-3">
				<h2 class="text-lg font-bold text-[#171b19]">
					{editingArticle.id ? 'Edit Artikel' : 'Artikel Baru'}
				</h2>
				<button
					type="button"
					onclick={() => (editingArticle = null)}
					class="text-xs font-semibold text-[#58635e]"
				>
					Tutup Form
				</button>
			</div>

			<input type="hidden" name="id" value={editingArticle.id ?? ''} />

			<div class="grid gap-4 sm:grid-cols-2">
				<div class="sm:col-span-2">
					<label for="art-title" class="mb-1 block text-xs font-semibold">Judul Artikel</label>
					<input
						id="art-title"
						name="title"
						type="text"
						required
						bind:value={editingArticle.title}
						oninput={() => {
							if (editingArticle && !editingArticle.id) {
								editingArticle.slug = slugify(editingArticle.title || '');
							}
						}}
						class="w-full rounded-xl border border-[#171b19]/15 text-sm"
					/>
				</div>

				<div>
					<label for="art-slug" class="mb-1 block text-xs font-semibold">Slug URL</label>
					<input
						id="art-slug"
						name="slug"
						type="text"
						required
						bind:value={editingArticle.slug}
						class="w-full rounded-xl border border-[#171b19]/15 text-sm"
					/>
				</div>

				<div>
					<label for="art-cat" class="mb-1 block text-xs font-semibold">Kategori</label>
					<select
						id="art-cat"
						name="category_id"
						bind:value={editingArticle.category_id}
						class="w-full rounded-xl border border-[#171b19]/15 text-sm"
					>
						<option value="">Tanpa Kategori</option>
						{#each data.categories as cat (cat.id)}
							<option value={cat.id}>{cat.name}</option>
						{/each}
					</select>
				</div>

				<div>
					<label for="art-author" class="mb-1 block text-xs font-semibold">Penulis</label>
					<input
						id="art-author"
						name="author_name"
						type="text"
						required
						bind:value={editingArticle.author_name}
						class="w-full rounded-xl border border-[#171b19]/15 text-sm"
					/>
				</div>

				<div class="grid grid-cols-2 gap-3">
					<div>
						<label for="art-status" class="mb-1 block text-xs font-semibold">Status</label>
						<select
							id="art-status"
							name="status"
							bind:value={editingArticle.status}
							onchange={() => {
								if (editingArticle && editingArticle.status !== 'published') {
									editingArticle.show_on_home = false;
								}
							}}
							class="w-full rounded-xl border border-[#171b19]/15 text-sm"
						>
							<option value="draft">Draf</option>
							<option value="published">Dipublikasikan</option>
						</select>
					</div>
					<div>
						<label for="art-pub" class="mb-1 block text-xs font-semibold">Tanggal Publikasi</label>
						<input
							id="art-pub"
							name="published_at"
							type="datetime-local"
							bind:value={editingArticle.published_at}
							class="w-full rounded-xl border border-[#171b19]/15 text-sm"
						/>
					</div>
				</div>

				<div class="sm:col-span-2">
					<label
						class="flex items-start gap-3 rounded-xl border border-[#1e6b50]/20 bg-[#f6faf8] p-3.5 {editingArticle.status !==
						'published'
							? 'cursor-not-allowed opacity-60'
							: 'cursor-pointer'}"
					>
						<input
							type="checkbox"
							name="show_on_home"
							bind:checked={editingArticle.show_on_home}
							disabled={editingArticle.status !== 'published'}
							class="mt-0.5 h-4 w-4 rounded border-[#1e6b50]/40 text-[#1e6b50] focus:ring-[#1e6b50]"
						/>
						<div class="space-y-0.5">
							<span class="flex items-center gap-1.5 text-xs font-bold text-[#171b19]">
								<Sparkles class="h-3.5 w-3.5 text-[#1e6b50]" />
								Tampilkan di Halaman Utama (Popup What's New)
							</span>
							<p class="text-[11px] leading-relaxed text-[#58635e]">
								Hanya 1 artikel berstatus <strong>Dipublikasikan</strong> yang tampil sebagai popup What's
								New saat pengunjung pertama kali membuka beranda. Mengaktifkan opsi ini akan otomatis
								menggantikan artikel utama sebelumnya.
							</p>
						</div>
					</label>
				</div>

				<div class="sm:col-span-2">
					<label for="art-excerpt" class="mb-1 block text-xs font-semibold">
						Ringkasan (Excerpt)
					</label>
					<textarea
						id="art-excerpt"
						name="excerpt"
						rows="2"
						required
						bind:value={editingArticle.excerpt}
						class="w-full rounded-xl border border-[#171b19]/15 text-sm"></textarea>
				</div>

				<div class="sm:col-span-2">
					<label for="art-content" class="mb-1 block text-xs font-semibold">
						Isi Artikel (pisahkan paragraf dengan baris kosong)
					</label>
					<textarea
						id="art-content"
						name="content"
						rows="8"
						required
						bind:value={editingArticle.content}
						class="w-full rounded-xl border border-[#171b19]/15 text-sm"></textarea>
				</div>

				<div class="sm:col-span-2">
					<label for="art-img" class="mb-1 block text-xs font-semibold">URL Gambar Utama</label>
					<input
						id="art-img"
						name="featured_image_url"
						type="text"
						bind:value={editingArticle.featured_image_url}
						class="w-full rounded-xl border border-[#171b19]/15 text-sm"
					/>
					<label
						class="mt-2 inline-flex cursor-pointer items-center gap-2 rounded-xl border border-[#1e6b50]/25 bg-[#eef5f2] px-3 py-2 text-xs font-semibold text-[#1e6b50]"
					>
						<Upload class="h-3.5 w-3.5" />
						<span>Atau Unggah Gambar Utama (maks 5MB)</span>
						<input type="file" name="featured_image_file" accept="image/*" class="sr-only" />
					</label>
				</div>

				<div>
					<label for="art-seo-title" class="mb-1 block text-xs font-semibold">
						SEO Title (Opsional)
					</label>
					<input
						id="art-seo-title"
						name="seo_title"
						type="text"
						bind:value={editingArticle.seo_title}
						class="w-full rounded-xl border border-[#171b19]/15 text-sm"
					/>
				</div>

				<div>
					<label for="art-seo-desc" class="mb-1 block text-xs font-semibold">
						SEO Description (Opsional)
					</label>
					<input
						id="art-seo-desc"
						name="seo_description"
						type="text"
						bind:value={editingArticle.seo_description}
						class="w-full rounded-xl border border-[#171b19]/15 text-sm"
					/>
				</div>
			</div>

			<div class="flex justify-end gap-3 border-t border-[#171b19]/10 pt-4">
				<button
					type="button"
					onclick={() => (editingArticle = null)}
					class="rounded-full border border-[#171b19]/15 px-5 py-2 text-xs font-semibold"
				>
					Batal
				</button>
				<button
					type="submit"
					class="rounded-full bg-[#1e6b50] px-6 py-2 text-xs font-semibold text-white hover:bg-[#15513c]"
				>
					Simpan Artikel
				</button>
			</div>
		</form>
	{/if}

	<!-- Filter bar -->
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
				oninput={() => (currentPage = 1)}
				placeholder="Cari berita..."
				class="w-full border-0 p-0 text-sm focus:ring-0"
			/>
		</div>
		{#if data.categories.length > 0}
			<select
				bind:value={categoryFilter}
				onchange={() => (currentPage = 1)}
				aria-label="Filter kategori berita"
				class="rounded-xl border border-[#171b19]/15 px-3 py-2 text-xs font-semibold text-[#171b19]"
			>
				<option value="all">Semua Kategori</option>
				{#each data.categories as cat (cat.id)}
					<option value={cat.id}>{cat.name}</option>
				{/each}
			</select>
		{/if}
		<div class="flex gap-1.5">
			{#each [{ id: 'all', label: 'Semua' }, { id: 'published', label: 'Terbit' }, { id: 'draft', label: 'Draf' }] as tab (tab.id)}
				<button
					type="button"
					onclick={() => {
						statusFilter = tab.id as 'all' | 'published' | 'draft';
						currentPage = 1;
					}}
					class="rounded-full px-3.5 py-1.5 text-xs font-semibold {statusFilter === tab.id
						? 'bg-[#1e6b50] text-white'
						: 'bg-[#f6f8f7] text-[#58635e]'}"
				>
					{tab.label}
				</button>
			{/each}
		</div>
	</div>

	<!-- Articles table -->
	<div class="overflow-hidden rounded-2xl border border-[#171b19]/10 bg-white">
		{#if filteredArticles.length === 0}
			<div class="p-10 text-center text-sm text-[#58635e]">
				<Newspaper class="mx-auto mb-2 h-6 w-6 text-[#1e6b50]" />
				<p>Belum ada artikel berita yang tersimpan.</p>
				{#if data.articles.length === 0}
					<form method="POST" action="?/seedDummyArticles" use:enhance class="mt-4">
						<button
							type="submit"
							class="inline-flex items-center gap-2 rounded-full bg-[#1e6b50] px-5 py-2.5 text-xs font-semibold text-white transition-colors hover:bg-[#17543f]"
						>
							<Sparkles class="h-3.5 w-3.5" />
							<span>Muat 3 Berita Dummy</span>
						</button>
					</form>
				{/if}
			</div>
		{:else}
			<div class="overflow-x-auto">
				<table class="w-full text-left text-sm">
					<thead class="border-b border-[#171b19]/10 bg-[#f6f8f7] text-xs text-[#58635e] uppercase">
						<tr>
							<th class="px-4 py-3">Judul</th>
							<th class="px-4 py-3">Kategori</th>
							<th class="px-4 py-3">Tanggal</th>
							<th class="px-4 py-3">Status</th>
							<th class="px-4 py-3 text-right">Aksi</th>
						</tr>
					</thead>
					<tbody class="divide-y divide-[#171b19]/8">
						{#each pagedArticles as article (article.id)}
							<tr class="hover:bg-[#f8faf9]">
								<td class="px-4 py-3">
									<p class="font-semibold text-[#171b19]">{article.title}</p>
									<p class="text-xs text-[#58635e]">/{article.slug}</p>
								</td>
								<td class="px-4 py-3 text-xs text-[#58635e]">
									{article.category?.name || '—'}
								</td>
								<td class="px-4 py-3 text-xs text-[#58635e]">
									{formatDateId(article.published_at || article.created_at)}
								</td>
								<td class="px-4 py-3">
									<div class="flex flex-wrap items-center gap-1.5">
										<span
											class="rounded-full px-2.5 py-1 text-[11px] font-semibold {article.status ===
											'published'
												? 'bg-[#eef5f2] text-[#1e6b50]'
												: 'bg-[#f5efe2] text-[#8c6b2d]'}"
										>
											{article.status === 'published' ? 'Terbit' : 'Draf'}
										</span>
										{#if article.status === 'published' && article.show_on_home}
											<span
												class="inline-flex items-center gap-1 rounded-full bg-[#1e6b50] px-2.5 py-1 text-[11px] font-semibold text-white"
											>
												<Sparkles class="h-3 w-3" />
												Tampil di Beranda
											</span>
										{/if}
									</div>
								</td>
								<td class="px-4 py-3 text-right">
									<div class="inline-flex items-center gap-1.5">
										<form method="POST" action="?/toggleHomeFeature" use:enhance>
											<input type="hidden" name="id" value={article.id} />
											<input
												type="hidden"
												name="enable"
												value={article.show_on_home ? 'false' : 'true'}
											/>
											<button
												type="submit"
												disabled={article.status !== 'published'}
												title={article.status !== 'published'
													? 'Publikasikan artikel terlebih dahulu untuk tampil di halaman utama'
													: article.show_on_home
														? 'Nonaktifkan dari Halaman Utama'
														: "Tampilkan di Halaman Utama (What's New)"}
												aria-label={article.show_on_home
													? `Nonaktifkan ${article.title} dari Halaman Utama`
													: `Tampilkan ${article.title} di Halaman Utama`}
												class="rounded-lg border p-2 transition-colors {article.status !==
												'published'
													? 'cursor-not-allowed border-[#171b19]/10 text-[#58635e]/40'
													: article.show_on_home
														? 'border-[#1e6b50] bg-[#eef5f2] text-[#1e6b50]'
														: 'border-[#171b19]/12 text-[#58635e] hover:border-[#1e6b50] hover:text-[#1e6b50]'}"
											>
												<Sparkles class="h-3.5 w-3.5" />
											</button>
										</form>
										<button
											type="button"
											onclick={() => startEdit(article)}
											class="rounded-lg border border-[#171b19]/12 p-2 hover:border-[#1e6b50] hover:text-[#1e6b50]"
											aria-label={`Edit ${article.title}`}
										>
											<Pencil class="h-3.5 w-3.5" />
										</button>
										<button
											type="button"
											onclick={() => (deleteTarget = { id: article.id, title: article.title })}
											class="rounded-lg border border-red-200 p-2 text-red-700 hover:bg-red-50"
											aria-label={`Hapus ${article.title}`}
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
			{#if totalPages > 1}
				<div
					class="flex items-center justify-between border-t border-[#171b19]/10 px-4 py-3 text-xs text-[#58635e]"
				>
					<span>Halaman {safePage} dari {totalPages} ({filteredArticles.length} artikel)</span>
					<div class="flex gap-2">
						<button
							type="button"
							disabled={safePage <= 1}
							onclick={() => (currentPage = Math.max(1, safePage - 1))}
							class="rounded-full border border-[#171b19]/15 px-3 py-1 font-semibold disabled:opacity-40"
						>
							← Sebelumnya
						</button>
						<button
							type="button"
							disabled={safePage >= totalPages}
							onclick={() => (currentPage = Math.min(totalPages, safePage + 1))}
							class="rounded-full border border-[#171b19]/15 px-3 py-1 font-semibold disabled:opacity-40"
						>
							Berikutnya →
						</button>
					</div>
				</div>
			{/if}
		{/if}
	</div>
</div>

<form method="POST" action="?/deleteArticle" use:enhance bind:this={deleteFormEl} class="hidden">
	<input type="hidden" name="id" value={deleteTarget?.id ?? ''} />
	<input type="hidden" name="title" value={deleteTarget?.title ?? ''} />
</form>

<ConfirmDialog
	open={Boolean(deleteTarget)}
	title="Hapus Artikel?"
	message={`Hapus artikel "${deleteTarget?.title}" secara permanen?`}
	confirmLabel="Hapus Artikel"
	onCancel={() => (deleteTarget = null)}
	onConfirm={() => {
		deleteFormEl?.requestSubmit();
		deleteTarget = null;
	}}
/>
