<script lang="ts">
	import { enhance } from '$app/forms';
	import { Calculator, CheckCircle2, History, ShieldAlert, Sparkles } from '@lucide/svelte';
	import type { PageProps } from './$types';
	import ConfirmDialog from '#lib/components/admin/ConfirmDialog.svelte';
	import ToastBanner from '#lib/components/admin/ToastBanner.svelte';
	import { formatCurrencyIdr, formatDateId } from '#lib/utils/format.js';

	let { data, form }: PageProps = $props();

	let selectedCategory = $state<'elektronik' | 'kendaraan'>('elektronik');
	let confirmSaveOpen = $state(false);
	let simFormEl = $state<HTMLFormElement | null>(null);

	let existing = $derived(data.configs.find((c) => c.category === selectedCategory) ?? null);

	let title = $state('');
	let description = $state('');
	let minVal = $state<number>(500000);
	let maxVal = $state<number>(50000000);
	let ltvPercent = $state<number>(70);
	let feePercent = $state<number>(5);
	let tenorText = $state('15, 30, 60');
	let disclaimer = $state(
		'Hasil simulasi bersifat estimasi awal. Penerimaan barang dan nilai taksiran akhir ditentukan setelah pemeriksaan fisik di cabang resmi GIN sesuai kebijakan perusahaan.'
	);
	let notes = $state('');
	let isPublished = $state(false);

	$effect(() => {
		if (existing) {
			title = existing.title;
			description = existing.description;
			minVal = Number(existing.min_estimated_value);
			maxVal = Number(existing.max_estimated_value);
			ltvPercent = Number(existing.ltv_percent);
			feePercent = Number(existing.service_fee_percent);
			tenorText = (existing.tenor_options_days ?? [15, 30, 60]).join(', ');
			disclaimer = existing.disclaimer;
			notes = existing.notes ?? '';
			isPublished = existing.is_published;
		} else {
			title =
				selectedCategory === 'elektronik'
					? 'Simulasi Gadai Elektronik'
					: 'Simulasi Gadai Kendaraan';
			description =
				'Masukkan parameter resmi yang telah disetujui manajemen sebelum mempublikasikan.';
			minVal = 0;
			maxVal = 50000000;
			ltvPercent = 70;
			feePercent = 5;
			tenorText = '15, 30, 60';
			notes = '';
			isPublished = false;
		}
	});

	let previewBase = $derived(Math.max(minVal || 1000000, 5000000));
	let previewLoan = $derived(Math.round((previewBase * (ltvPercent || 0)) / 100));
	let previewFee = $derived(Math.round((previewLoan * (feePercent || 0)) / 100));
</script>

<svelte:head>
	<title>Konfigurasi Simulasi Gadai — GIN CMS</title>
</svelte:head>

<div class="space-y-6">
	<div class="flex flex-wrap items-center justify-between gap-4">
		<div>
			<h1 class="text-2xl font-bold tracking-tight text-[#171b19]">Konfigurasi Simulasi Gadai</h1>
			<p class="mt-1 text-sm text-[#58635e]">
				Kelola parameter resmi simulasi gadai ({data.configs.length}/2 kategori tersimpan di
				database).
			</p>
		</div>

		<form method="POST" action="?/seedDefaultConfigs" use:enhance>
			<button
				type="submit"
				class="inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-[#1e6b50]/25 bg-[#eef5f2] px-4 py-2.5 text-xs font-semibold text-[#1e6b50] transition-colors hover:bg-[#1e6b50] hover:text-white"
			>
				<Sparkles class="h-3.5 w-3.5" />
				<span>Muat Parameter Standar (2 Kategori)</span>
			</button>
		</form>
	</div>

	<ToastBanner type="success" message={form?.success} />
	<ToastBanner type="error" message={form?.error} />

	<div
		class="rounded-2xl border border-[#c8a96b]/45 bg-[#f5efe2]/70 p-4 text-xs leading-relaxed text-[#58635e]"
	>
		<div class="flex items-start gap-2.5">
			<ShieldAlert class="mt-0.5 h-4 w-4 shrink-0 text-[#8c6b2d]" />
			<p>
				<strong class="text-[#171b19]">Kontrol Integritas Finansial:</strong> Halaman publik
				<code class="font-mono">/simulasi</code> hanya menampilkan perhitungan jika konfigurasi
				kategori terkait berstatus <strong>Dipublikasikan</strong> dengan parameter resmi yang Anda masukkan
				di sini.
			</p>
		</div>
	</div>

	<div class="flex flex-wrap gap-2">
		{#each ['elektronik', 'kendaraan'] as cat (cat)}
			{@const savedCfg = data.configs.find((c) => c.category === cat)}
			<button
				type="button"
				onclick={() => (selectedCategory = cat as 'elektronik' | 'kendaraan')}
				class="inline-flex items-center gap-1.5 rounded-full px-5 py-2 text-xs font-semibold capitalize {selectedCategory ===
				cat
					? 'bg-[#1e6b50] text-white'
					: 'border border-[#171b19]/12 bg-white text-[#58635e]'}"
			>
				<span>Kategori {cat}</span>
				{#if savedCfg?.is_published}
					<CheckCircle2
						class="h-3.5 w-3.5 {selectedCategory === cat ? 'text-[#e6d3a7]' : 'text-[#1e6b50]'}"
					/>
				{/if}
			</button>
		{/each}
	</div>

	<div class="grid gap-6 lg:grid-cols-12">
		<form
			bind:this={simFormEl}
			method="POST"
			action="?/save"
			use:enhance
			class="space-y-4 rounded-2xl border border-[#171b19]/10 bg-white p-6 lg:col-span-7"
		>
			<input type="hidden" name="id" value={existing?.id ?? ''} />
			<input type="hidden" name="category" value={selectedCategory} />

			<div>
				<label for="sim-title" class="mb-1 block text-xs font-semibold">Judul Konfigurasi</label>
				<input
					id="sim-title"
					name="title"
					type="text"
					required
					bind:value={title}
					class="w-full rounded-xl border border-[#171b19]/15 text-sm"
				/>
			</div>

			<div>
				<label for="sim-desc" class="mb-1 block text-xs font-semibold">Deskripsi</label>
				<textarea
					id="sim-desc"
					name="description"
					rows="2"
					required
					bind:value={description}
					class="w-full rounded-xl border border-[#171b19]/15 text-sm"></textarea>
			</div>

			<div class="grid gap-4 sm:grid-cols-2">
				<div>
					<label for="sim-min" class="mb-1 block text-xs font-semibold">
						Nilai Barang Minimum (Rp)
					</label>
					<input
						id="sim-min"
						name="min_estimated_value"
						type="number"
						min="0"
						required
						bind:value={minVal}
						class="w-full rounded-xl border border-[#171b19]/15 text-sm"
					/>
				</div>
				<div>
					<label for="sim-max" class="mb-1 block text-xs font-semibold">
						Nilai Barang Maksimum (Rp)
					</label>
					<input
						id="sim-max"
						name="max_estimated_value"
						type="number"
						min="1"
						required
						bind:value={maxVal}
						class="w-full rounded-xl border border-[#171b19]/15 text-sm"
					/>
				</div>
				<div>
					<label for="sim-ltv" class="mb-1 block text-xs font-semibold">
						Persentase Taksiran / LTV (%)
					</label>
					<input
						id="sim-ltv"
						name="ltv_percent"
						type="number"
						step="0.01"
						min="1"
						max="100"
						required
						bind:value={ltvPercent}
						class="w-full rounded-xl border border-[#171b19]/15 text-sm"
					/>
				</div>
				<div>
					<label for="sim-fee" class="mb-1 block text-xs font-semibold">
						Persentase Biaya Layanan (%)
					</label>
					<input
						id="sim-fee"
						name="service_fee_percent"
						type="number"
						step="0.01"
						min="0"
						max="100"
						required
						bind:value={feePercent}
						class="w-full rounded-xl border border-[#171b19]/15 text-sm"
					/>
				</div>
			</div>

			<div>
				<label for="sim-tenor-txt" class="mb-1 block text-xs font-semibold">
					Pilihan Tenor Hari (pisahkan dengan koma)
				</label>
				<input
					id="sim-tenor-txt"
					name="tenor_options_text"
					type="text"
					required
					bind:value={tenorText}
					placeholder="15, 30, 60"
					class="w-full rounded-xl border border-[#171b19]/15 text-sm"
				/>
			</div>

			<div>
				<label for="sim-disclaimer" class="mb-1 block text-xs font-semibold">
					Teks Disclaimer Resmi
				</label>
				<textarea
					id="sim-disclaimer"
					name="disclaimer"
					rows="3"
					required
					bind:value={disclaimer}
					class="w-full rounded-xl border border-[#171b19]/15 text-sm"></textarea>
			</div>

			<div>
				<label for="sim-notes" class="mb-1 block text-xs font-semibold">
					Catatan Internal (Opsional)
				</label>
				<input
					id="sim-notes"
					name="notes"
					type="text"
					bind:value={notes}
					class="w-full rounded-xl border border-[#171b19]/15 text-sm"
				/>
			</div>

			<div
				class="flex flex-wrap items-center justify-between gap-4 border-t border-[#171b19]/10 pt-4"
			>
				<label class="inline-flex items-center gap-2 text-xs font-semibold text-[#171b19]">
					<input
						type="checkbox"
						name="is_published"
						bind:checked={isPublished}
						class="rounded border-[#171b19]/25 text-[#1e6b50]"
					/>
					<span>Publikasikan ke Halaman Simulasi Publik</span>
				</label>

				<button
					type="button"
					onclick={() => (confirmSaveOpen = true)}
					class="rounded-full bg-[#1e6b50] px-6 py-2.5 text-xs font-semibold text-white hover:bg-[#15513c]"
				>
					Simpan Konfigurasi
				</button>
			</div>
		</form>

		<div class="space-y-5 lg:col-span-5">
			<div class="rounded-2xl border border-[#171b19]/10 bg-white p-5">
				<h2 class="flex items-center gap-2 text-base font-bold text-[#171b19]">
					<Calculator class="h-4 w-4 text-[#1e6b50]" />
					<span>Pratinjau Contoh Perhitungan</span>
				</h2>
				<p class="mt-1 text-xs text-[#58635e]">
					Contoh untuk barang senilai {formatCurrencyIdr(previewBase)}:
				</p>
				<div class="mt-4 space-y-2 rounded-xl bg-[#f6f8f7] p-4 text-xs">
					<div class="flex justify-between">
						<span class="text-[#58635e]">Estimasi Taksiran ({ltvPercent}%)</span>
						<span class="font-bold text-[#171b19]">{formatCurrencyIdr(previewLoan)}</span>
					</div>
					<div class="flex justify-between">
						<span class="text-[#58635e]">Biaya Layanan ({feePercent}%)</span>
						<span class="font-semibold text-[#171b19]">{formatCurrencyIdr(previewFee)}</span>
					</div>
					<div class="flex justify-between border-t border-[#171b19]/10 pt-2">
						<span class="font-semibold text-[#171b19]">Estimasi Terima Bersih</span>
						<span class="font-bold text-[#1e6b50]">
							{formatCurrencyIdr(Math.max(0, previewLoan - previewFee))}
						</span>
					</div>
				</div>
			</div>

			<div class="rounded-2xl border border-[#171b19]/10 bg-white p-5">
				<h2 class="flex items-center gap-2 text-base font-bold text-[#171b19]">
					<History class="h-4 w-4 text-[#1e6b50]" />
					<span>Riwayat Perubahan Simulasi</span>
				</h2>
				{#if data.logs.length === 0}
					<p class="mt-3 text-xs text-[#58635e]">
						Belum ada riwayat perubahan konfigurasi simulasi.
					</p>
				{:else}
					<ul class="mt-3 divide-y divide-[#171b19]/8 text-xs">
						{#each data.logs as log (log.id)}
							<li class="py-2.5">
								<p class="font-medium text-[#171b19]">{log.summary}</p>
								<p class="mt-0.5 text-[11px] text-[#58635e]">
									{log.actor_email || 'Admin'} • {formatDateId(log.created_at)}
								</p>
							</li>
						{/each}
					</ul>
				{/if}
			</div>
		</div>
	</div>
</div>

<ConfirmDialog
	open={confirmSaveOpen}
	variant="warning"
	title="Konfirmasi Perubahan Parameter Simulasi"
	message={`Anda akan menyimpan parameter simulasi untuk kategori ${selectedCategory} (status: ${isPublished ? 'DIPUBLIKASIKAN' : 'DRAF'}). Pastikan angka sesuai kebijakan resmi perusahaan.`}
	confirmLabel="Ya, Simpan Perubahan"
	onCancel={() => (confirmSaveOpen = false)}
	onConfirm={() => {
		confirmSaveOpen = false;
		simFormEl?.requestSubmit();
	}}
/>
