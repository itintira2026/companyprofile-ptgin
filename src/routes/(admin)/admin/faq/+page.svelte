<script lang="ts">
	import { enhance } from '$app/forms';
	import { AlertTriangle, Pencil, Plus, Search, Sparkles, Trash2 } from '@lucide/svelte';
	import type { PageProps } from './$types';
	import ConfirmDialog from '#lib/components/admin/ConfirmDialog.svelte';
	import ToastBanner from '#lib/components/admin/ToastBanner.svelte';
	import type { FaqRecord } from '#lib/types/cms.js';

	let { data, form }: PageProps = $props();

	let searchQuery = $state('');
	let editingId = $state('');
	let question = $state('');
	let answer = $state('');
	let sortOrder = $state(0);
	let isPublished = $state(true);

	let deleteTarget = $state<FaqRecord | null>(null);
	let deleteFormEl = $state<HTMLFormElement | null>(null);

	let filteredFaqs = $derived.by(() => {
		const q = searchQuery.trim().toLowerCase();
		if (!q) return data.faqs;
		return data.faqs.filter(
			(f) => f.question.toLowerCase().includes(q) || f.answer.toLowerCase().includes(q)
		);
	});

	function startNew() {
		editingId = '';
		question = '';
		answer = '';
		sortOrder = data.faqs.length + 1;
		isPublished = true;
	}

	function startEdit(faq: FaqRecord) {
		editingId = faq.id;
		question = faq.question;
		answer = faq.answer;
		sortOrder = faq.sort_order;
		isPublished = faq.is_published;
	}

	function confirmDelete() {
		if (deleteFormEl) {
			deleteFormEl.requestSubmit();
		}
		deleteTarget = null;
	}
</script>

<svelte:head>
	<title>Kelola FAQ — GIN CMS</title>
</svelte:head>

<div class="space-y-6">
	<div class="flex flex-wrap items-center justify-between gap-4">
		<div>
			<h1 class="text-2xl font-bold tracking-tight text-[#171b19]">Kelola FAQ</h1>
			<p class="mt-1 text-sm text-[#58635e]">
				Tambah, ubah, urutkan, atau hapus daftar pertanyaan yang sering diajukan pada halaman utama.
			</p>
		</div>
		<div class="flex flex-wrap items-center gap-2.5">
			<form method="POST" action="?/seedDummyFaqs" use:enhance>
				<button
					type="submit"
					disabled={data.isFallbackPreview}
					class="inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-[#1e6b50]/25 bg-[#eef5f2] px-4 py-2.5 text-xs font-semibold text-[#1e6b50] transition-colors hover:bg-[#1e6b50] hover:text-white disabled:cursor-not-allowed disabled:opacity-50"
				>
					<Sparkles class="h-3.5 w-3.5" />
					<span>Muat 3 FAQ Dummy</span>
				</button>
			</form>
			<button
				type="button"
				onclick={startNew}
				class="inline-flex cursor-pointer items-center gap-2 rounded-full bg-[#1e6b50] px-5 py-2.5 text-xs font-semibold text-white shadow-sm hover:bg-[#15513c]"
			>
				<Plus class="h-4 w-4" />
				<span>Tambah FAQ Baru</span>
			</button>
		</div>
	</div>

	{#if data.dbError}
		<div
			role="alert"
			class="flex items-start gap-3 rounded-2xl border border-amber-300 bg-amber-50 p-4 text-xs leading-relaxed text-amber-900"
		>
			<AlertTriangle class="mt-0.5 h-4 w-4 shrink-0 text-amber-700" />
			<div>
				<p class="font-bold">Perhatian Akses Tabel FAQ Supabase</p>
				<p class="mt-0.5">{data.dbError}</p>
			</div>
		</div>
	{/if}

	<ToastBanner type="success" message={form?.success} />
	<ToastBanner type="error" message={form?.error} />

	<div class="grid gap-6 lg:grid-cols-12">
		<!-- FAQ Form -->
		<form
			method="POST"
			action="?/save"
			use:enhance={() => {
				return async ({ result, update }) => {
					await update();
					if (result.type === 'success') {
						startNew();
					}
				};
			}}
			class="space-y-4 rounded-2xl border border-[#171b19]/10 bg-white p-6 lg:col-span-5"
		>
			<div class="flex items-center justify-between">
				<h2 class="text-lg font-bold text-[#171b19]">
					{editingId ? 'Edit FAQ' : 'Tambah FAQ'}
				</h2>
				{#if editingId}
					<button
						type="button"
						onclick={startNew}
						class="text-xs font-semibold text-[#1e6b50] hover:underline"
					>
						Batal Edit
					</button>
				{/if}
			</div>

			<input type="hidden" name="id" value={editingId} />

			<div>
				<label for="faq-question" class="mb-1 block text-xs font-semibold text-[#171b19]">
					Pertanyaan <span class="text-red-500">*</span>
				</label>
				<input
					id="faq-question"
					name="question"
					type="text"
					required
					minlength="5"
					maxlength="300"
					bind:value={question}
					placeholder="Contoh: Bagaimana prosedur pengajuan gadai di cabang GIN?"
					class="w-full rounded-xl border border-[#171b19]/15 text-sm"
				/>
				{#if form?.fieldErrors?.question}
					<p class="mt-1 text-xs text-red-600">{form.fieldErrors.question}</p>
				{/if}
			</div>

			<div>
				<label for="faq-answer" class="mb-1 block text-xs font-semibold text-[#171b19]">
					Jawaban <span class="text-red-500">*</span>
				</label>
				<textarea
					id="faq-answer"
					name="answer"
					rows="5"
					required
					minlength="10"
					maxlength="3000"
					bind:value={answer}
					placeholder="Tulis jawaban lengkap, jelas, dan transparan untuk nasabah..."
					class="w-full rounded-xl border border-[#171b19]/15 text-sm"></textarea>
				{#if form?.fieldErrors?.answer}
					<p class="mt-1 text-xs text-red-600">{form.fieldErrors.answer}</p>
				{/if}
			</div>

			<div class="grid grid-cols-2 gap-4">
				<div>
					<label for="faq-order" class="mb-1 block text-xs font-semibold text-[#171b19]">
						Urutan Tampil
					</label>
					<input
						id="faq-order"
						name="sort_order"
						type="number"
						min="0"
						max="999"
						bind:value={sortOrder}
						class="w-full rounded-xl border border-[#171b19]/15 text-sm"
					/>
				</div>
				<div class="flex items-end pb-2">
					<label
						class="inline-flex cursor-pointer items-center gap-2 text-xs font-semibold text-[#171b19]"
					>
						<input
							name="is_published"
							type="checkbox"
							bind:checked={isPublished}
							class="rounded border-[#171b19]/25 text-[#1e6b50] focus:ring-[#1e6b50]"
						/>
						<span>Publikasikan di Beranda</span>
					</label>
				</div>
			</div>

			<button
				type="submit"
				class="w-full cursor-pointer rounded-full bg-[#1e6b50] py-2.5 text-xs font-semibold text-white transition-colors hover:bg-[#15513c]"
			>
				{editingId ? 'Simpan Perubahan FAQ' : 'Simpan FAQ Baru'}
			</button>
		</form>

		<!-- FAQ List -->
		<div class="space-y-3 rounded-2xl border border-[#171b19]/10 bg-white p-6 lg:col-span-7">
			<div class="flex flex-wrap items-center justify-between gap-3">
				<h2 class="text-lg font-bold text-[#171b19]">
					Daftar FAQ ({filteredFaqs.length})
					{#if data.isFallbackPreview}
						<span
							class="ml-1 rounded-full bg-amber-100 px-2.5 py-0.5 text-[10px] font-semibold text-amber-800"
						>
							Pratinjau Dummy
						</span>
					{/if}
				</h2>
				<div class="flex items-center gap-2 rounded-xl border border-[#171b19]/12 px-3 py-1.5">
					<Search class="h-3.5 w-3.5 text-[#58635e]" />
					<input
						type="search"
						bind:value={searchQuery}
						placeholder="Cari FAQ..."
						class="w-36 border-0 p-0 text-xs focus:ring-0 sm:w-48"
					/>
				</div>
			</div>

			{#if filteredFaqs.length === 0}
				<div
					class="rounded-xl border border-dashed border-[#171b19]/15 bg-[#f6f8f7] p-6 text-center"
				>
					<p class="text-sm font-semibold text-[#171b19]">Belum ada FAQ yang sesuai</p>
					<p class="mt-1 text-xs text-[#58635e]">
						Tambahkan FAQ menggunakan formulir di samping atau klik tombol Muat 3 FAQ Dummy di atas.
					</p>
				</div>
			{:else}
				<div class="divide-y divide-[#171b19]/8">
					{#each filteredFaqs as faq (faq.id)}
						<div class="flex items-start justify-between gap-4 py-4">
							<div class="min-w-0 flex-1">
								<div class="flex flex-wrap items-center gap-2">
									<span
										class="rounded-md bg-[#eef5f2] px-2 py-0.5 font-mono text-[11px] font-bold text-[#1e6b50]"
									>
										#{faq.sort_order}
									</span>
									<span
										class="rounded-full px-2.5 py-0.5 text-[10px] font-semibold {faq.is_published
											? 'bg-emerald-50 text-emerald-700'
											: 'bg-amber-50 text-amber-700'}"
									>
										{faq.is_published ? 'Dipublikasikan' : 'Draft'}
									</span>
								</div>
								<p class="mt-1.5 text-sm font-bold text-[#171b19]">{faq.question}</p>
								<p class="mt-1 line-clamp-2 text-xs leading-relaxed text-[#58635e]">
									{faq.answer}
								</p>
							</div>

							{#if !data.isFallbackPreview}
								<div class="flex shrink-0 items-center gap-1.5">
									<button
										type="button"
										onclick={() => startEdit(faq)}
										aria-label={`Edit FAQ ${faq.question}`}
										class="cursor-pointer rounded-lg border border-[#171b19]/12 p-2 text-[#171b19] transition-colors hover:border-[#1e6b50] hover:bg-[#eef5f2] hover:text-[#1e6b50]"
									>
										<Pencil class="h-3.5 w-3.5" />
									</button>
									<button
										type="button"
										onclick={() => (deleteTarget = faq)}
										aria-label={`Hapus FAQ ${faq.question}`}
										class="cursor-pointer rounded-lg border border-red-200 p-2 text-red-600 transition-colors hover:bg-red-50"
									>
										<Trash2 class="h-3.5 w-3.5" />
									</button>
								</div>
							{/if}
						</div>
					{/each}
				</div>
			{/if}
		</div>
	</div>
</div>

<!-- Hidden Delete Form -->
<form method="POST" action="?/delete" use:enhance bind:this={deleteFormEl} class="hidden">
	<input type="hidden" name="id" value={deleteTarget?.id ?? ''} />
</form>

<ConfirmDialog
	open={Boolean(deleteTarget)}
	title="Hapus FAQ?"
	message={`FAQ "${deleteTarget?.question ?? ''}" akan dihapus permanen dari database.`}
	confirmLabel="Ya, Hapus"
	onConfirm={confirmDelete}
	onCancel={() => (deleteTarget = null)}
/>
