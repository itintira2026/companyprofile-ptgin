<script lang="ts">
	import {
		AlertCircle,
		Calculator,
		Car,
		Info,
		Laptop,
		Loader2,
		MessageCircle,
		ShieldAlert
	} from '@lucide/svelte';
	import type { PageProps } from './$types';
	import SectionEyebrow from '#lib/components/ui/SectionEyebrow.svelte';
	import SeoHead from '#lib/components/ui/SeoHead.svelte';
	import { simulationPublicInputSchema, zodFieldErrors } from '#lib/schemas/cms.js';
	import { formatCurrencyIdr } from '#lib/utils/format.js';
	import { buildBreadcrumbJsonLd } from '#lib/utils/seo.js';

	let { data }: PageProps = $props();

	let category = $state<'elektronik' | 'kendaraan'>('elektronik');
	let itemName = $state('');
	let estimatedValueInput = $state('');
	let tenorDays = $state<number>(30);
	let selectedBranchSlug = $state<string>('');
	let isCalculating = $state(false);
	let fieldErrors = $state<Record<string, string>>({});
	let simulationResult = $state<{
		status: 'computed' | 'pending_config';
		estimatedLoan?: number;
		serviceFee?: number;
		netDisbursement?: number;
		tenorDays?: number;
		ltvPercent?: number;
		serviceFeePercent?: number;
		disclaimer?: string;
		message?: string;
	} | null>(null);

	$effect(() => {
		category = data.initialCategory;
	});

	let activeConfig = $derived(
		data.configs.find((c) => c.category === category) ?? null
	);

	let activeBranch = $derived(
		data.branches.find((b) => b.slug === selectedBranchSlug) ?? data.branches[0] ?? null
	);

	$effect(() => {
		if (activeConfig && activeConfig.tenor_options_days.length > 0) {
			if (!activeConfig.tenor_options_days.includes(tenorDays)) {
				tenorDays = activeConfig.tenor_options_days[0];
			}
		}
	});

	async function handleCalculate(e: SubmitEvent) {
		e.preventDefault();
		fieldErrors = {};
		simulationResult = null;

		const parsed = simulationPublicInputSchema.safeParse({
			category,
			itemName,
			estimatedValue: estimatedValueInput,
			tenorDays
		});

		if (!parsed.success) {
			fieldErrors = zodFieldErrors(parsed.error);
			return;
		}

		isCalculating = true;
		// Brief micro-delay to show responsive loading feedback cleanly
		await new Promise((r) => setTimeout(r, 180));
		isCalculating = false;

		if (!activeConfig) {
			simulationResult = {
				status: 'pending_config',
				message:
					'Parameter perhitungan simulasi resmi untuk kategori ini belum dipublikasikan oleh admin GIN. Kami tidak menampilkan angka perkiraan buatan. Silakan konsultasikan taksiran barang Anda langsung melalui WhatsApp cabang resmi GIN.'
			};
			return;
		}

		const val = parsed.data.estimatedValue;
		if (val < activeConfig.min_estimated_value || val > activeConfig.max_estimated_value) {
			fieldErrors = {
				estimatedValue: `Nilai estimasi harus berada di antara ${formatCurrencyIdr(activeConfig.min_estimated_value)} dan ${formatCurrencyIdr(activeConfig.max_estimated_value)}.`
			};
			return;
		}

		const estimatedLoan = Math.round((val * activeConfig.ltv_percent) / 100);
		const serviceFee = Math.round((estimatedLoan * activeConfig.service_fee_percent) / 100);
		const netDisbursement = Math.max(0, estimatedLoan - serviceFee);

		simulationResult = {
			status: 'computed',
			estimatedLoan,
			serviceFee,
			netDisbursement,
			tenorDays: parsed.data.tenorDays,
			ltvPercent: activeConfig.ltv_percent,
			serviceFeePercent: activeConfig.service_fee_percent,
			disclaimer: activeConfig.disclaimer
		};
	}

	let whatsappConsultationHref = $derived.by(() => {
		if (!activeBranch) return '/cabang';
		const catLabel = category === 'elektronik' ? 'Gadai Elektronik' : 'Gadai Kendaraan';
		const text = encodeURIComponent(
			`Halo ${activeBranch.name}, saya ingin menanyakan simulasi ${catLabel}${itemName ? ` untuk ${itemName}` : ''}.`
		);
		return `https://wa.me/${activeBranch.whatsapp}?text=${text}`;
	});

	let seoTitle = $derived(data.seo?.title || 'Simulasi Gadai GIN — Gadai Intira Nusantara');
	let seoDescription = $derived(
		data.seo?.description ||
			'Halaman simulasi gadai elektronik dan kendaraan Gadai Intira Nusantara. Nilai taksiran akhir ditentukan setelah pemeriksaan fisik di cabang resmi GIN.'
	);
	let breadcrumbJsonLd = buildBreadcrumbJsonLd([
		{ name: 'Beranda', path: '/' },
		{ name: 'Simulasi Gadai', path: '/simulasi' }
	]);
</script>

<SeoHead
	title={seoTitle}
	description={seoDescription}
	pathname="/simulasi"
	ogImage={data.seo?.og_image_url || '/logointira.png'}
	jsonLd={[breadcrumbJsonLd]}
/>

<section class="border-b border-[#171b19]/8 bg-gradient-to-b from-[#f6f8f7] to-white py-12 lg:py-16">
	<div class="gin-container">
		<SectionEyebrow label="Simulasi Gadai" />
		<h1 class="mt-3 text-3xl font-bold tracking-tight text-[#171b19] sm:text-5xl">
			Simulasi Gadai Elektronik &amp; Kendaraan.
		</h1>
		<p class="mt-4 max-w-2xl text-base leading-relaxed text-[#58635e]">
			Perkirakan pengajuan gadai Anda berdasarkan konfigurasi resmi yang dipublikasikan GIN atau
			konsultasikan langsung dengan cabang terdekat.
		</p>
	</div>
</section>

<section class="py-12 lg:py-16">
	<div class="gin-container grid gap-8 lg:grid-cols-12">
		<!-- Left Form -->
		<form
			onsubmit={handleCalculate}
			novalidate
			class="rounded-3xl border border-[#171b19]/10 bg-white p-6 shadow-[0_16px_44px_rgba(23,27,25,0.05)] sm:p-8 lg:col-span-7"
		>
			<h2 class="text-xl font-bold text-[#171b19]">Detail Barang Jaminan</h2>
			<p class="mt-1 text-xs text-[#58635e]">
				Pilih kategori layanan dan lengkapi informasi barang untuk simulasi atau konsultasi cabang.
			</p>

			<!-- Category selector -->
			<div class="mt-6">
				<span class="mb-2 block text-xs font-semibold text-[#171b19]">Kategori Gadai</span>
				<div class="grid grid-cols-2 gap-3">
					<button
						type="button"
						onclick={() => {
							category = 'elektronik';
							simulationResult = null;
							fieldErrors = {};
						}}
						class="flex items-center gap-3 rounded-2xl border p-4 text-left transition-all {category === 'elektronik'
							? 'border-[#1e6b50] bg-[#eef5f2] text-[#1e6b50] shadow-xs'
							: 'border-[#171b19]/12 bg-white text-[#171b19] hover:border-[#1e6b50]/40'}"
					>
						<Laptop class="h-5 w-5 shrink-0" />
						<div>
							<p class="text-sm font-bold">Gadai Elektronik</p>
							<p class="text-[11px] opacity-80">HP, laptop, kamera, TV</p>
						</div>
					</button>

					<button
						type="button"
						onclick={() => {
							category = 'kendaraan';
							simulationResult = null;
							fieldErrors = {};
						}}
						class="flex items-center gap-3 rounded-2xl border p-4 text-left transition-all {category === 'kendaraan'
							? 'border-[#1e6b50] bg-[#eef5f2] text-[#1e6b50] shadow-xs'
							: 'border-[#171b19]/12 bg-white text-[#171b19] hover:border-[#1e6b50]/40'}"
					>
						<Car class="h-5 w-5 shrink-0" />
						<div>
							<p class="text-sm font-bold">Gadai Kendaraan</p>
							<p class="text-[11px] opacity-80">Motor &amp; mobil</p>
						</div>
					</button>
				</div>
			</div>

			<div class="mt-5 space-y-4">
				<div>
					<label for="sim-item-name" class="mb-1.5 block text-xs font-semibold text-[#171b19]">
						Merek &amp; Tipe Barang
					</label>
					<input
						id="sim-item-name"
						type="text"
						bind:value={itemName}
						placeholder={category === 'elektronik'
							? 'Contoh: Laptop ASUS VivoBook / iPhone 14'
							: 'Contoh: Honda Vario 160 Tahun 2023'}
						class="w-full rounded-xl border border-[#171b19]/15 px-4 py-3 text-sm focus:border-[#1e6b50] focus:ring-[#1e6b50]"
					/>
					{#if fieldErrors.itemName}
						<p class="mt-1 flex items-center gap-1 text-xs text-red-700">
							<AlertCircle class="h-3.5 w-3.5" />
							{fieldErrors.itemName}
						</p>
					{/if}
				</div>

				<div class="grid gap-4 sm:grid-cols-2">
					<div>
						<label for="sim-est-val" class="mb-1.5 block text-xs font-semibold text-[#171b19]">
							Estimasi Harga Pasar Barang (Rp)
						</label>
						<input
							id="sim-est-val"
							type="number"
							min="0"
							step="50000"
							bind:value={estimatedValueInput}
							placeholder="Contoh: 5000000"
							class="w-full rounded-xl border border-[#171b19]/15 px-4 py-3 text-sm focus:border-[#1e6b50] focus:ring-[#1e6b50]"
						/>
						{#if fieldErrors.estimatedValue}
							<p class="mt-1 flex items-center gap-1 text-xs text-red-700">
								<AlertCircle class="h-3.5 w-3.5" />
								{fieldErrors.estimatedValue}
							</p>
						{/if}
					</div>

					<div>
						<label for="sim-tenor" class="mb-1.5 block text-xs font-semibold text-[#171b19]">
							Jangka Waktu / Tenor
						</label>
						<select
							id="sim-tenor"
							bind:value={tenorDays}
							class="w-full rounded-xl border border-[#171b19]/15 px-4 py-3 text-sm focus:border-[#1e6b50] focus:ring-[#1e6b50]"
						>
							{#if activeConfig && activeConfig.tenor_options_days.length > 0}
								{#each activeConfig.tenor_options_days as day (day)}
									<option value={day}>{day} Hari</option>
								{/each}
							{:else}
								<option value={15}>15 Hari</option>
								<option value={30}>30 Hari</option>
								<option value={60}>60 Hari</option>
							{/if}
						</select>
					</div>
				</div>

				<div>
					<label for="sim-branch" class="mb-1.5 block text-xs font-semibold text-[#171b19]">
						Cabang Tujuan Pemeriksaan
					</label>
					<select
						id="sim-branch"
						bind:value={selectedBranchSlug}
						class="w-full rounded-xl border border-[#171b19]/15 px-4 py-3 text-sm focus:border-[#1e6b50] focus:ring-[#1e6b50]"
					>
						{#each data.branches as branch (branch.id)}
							<option value={branch.slug}>{branch.name} ({branch.phone})</option>
						{/each}
					</select>
				</div>
			</div>

			<div class="mt-7 flex flex-wrap items-center gap-3">
				<button
					type="submit"
					disabled={isCalculating}
					class="inline-flex items-center gap-2 rounded-full bg-[#1e6b50] px-6 py-3.5 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-[#15513c] disabled:opacity-60"
				>
					{#if isCalculating}
						<Loader2 class="h-4 w-4 animate-spin" />
						<span>Memproses Simulasi...</span>
					{:else}
						<Calculator class="h-4 w-4" />
						<span>Hitung Simulasi</span>
					{/if}
				</button>

				<a
					href={whatsappConsultationHref}
					target="_blank"
					rel="noreferrer noopener"
					class="inline-flex items-center gap-2 rounded-full border border-[#1e6b50]/25 bg-[#eef5f2] px-5 py-3.5 text-sm font-semibold text-[#1e6b50] transition-colors hover:bg-[#1e6b50] hover:text-white"
				>
					<MessageCircle class="h-4 w-4" />
					<span>Tanya Taksiran via WhatsApp</span>
				</a>
			</div>
		</form>

		<!-- Right Result & Policy Panel -->
		<aside class="space-y-5 lg:col-span-5">
			<div class="rounded-3xl border border-[#171b19]/10 bg-[#f6f8f7] p-6 sm:p-8">
				<p class="text-xs font-bold tracking-[0.14em] text-[#1e6b50] uppercase">
					Panel Hasil Simulasi
				</p>

				{#if isCalculating}
					<div class="mt-6 flex items-center gap-3 text-sm text-[#58635e]">
						<Loader2 class="h-5 w-5 animate-spin text-[#1e6b50]" />
						<span>Memvalidasi konfigurasi simulasi resmi...</span>
					</div>
				{:else if simulationResult?.status === 'computed'}
					<div class="mt-5 space-y-4">
						<div class="rounded-2xl bg-[#1e6b50] p-5 text-white">
							<p class="text-xs text-white/80">Estimasi Nilai Taksiran Pinjaman</p>
							<p class="mt-1 text-3xl font-bold">
								{formatCurrencyIdr(simulationResult.estimatedLoan ?? 0)}
							</p>
							<p class="mt-1 text-xs text-[#e6d3a7]">
								Tenor {simulationResult.tenorDays} hari • Rasio taksiran {simulationResult.ltvPercent}%
							</p>
						</div>

						<div class="divide-y divide-[#171b19]/10 rounded-2xl border border-[#171b19]/10 bg-white px-4 text-sm">
							<div class="flex justify-between py-3">
								<span class="text-[#58635e]">Biaya Layanan ({simulationResult.serviceFeePercent}%)</span>
								<span class="font-semibold text-[#171b19]">
									{formatCurrencyIdr(simulationResult.serviceFee ?? 0)}
								</span>
							</div>
							<div class="flex justify-between py-3">
								<span class="text-[#58635e]">Estimasi Terima Bersih</span>
								<span class="font-bold text-[#1e6b50]">
									{formatCurrencyIdr(simulationResult.netDisbursement ?? 0)}
								</span>
							</div>
						</div>

						{#if simulationResult.disclaimer}
							<p class="text-xs leading-relaxed text-[#58635e]">
								{simulationResult.disclaimer}
							</p>
						{/if}
					</div>
				{:else if simulationResult?.status === 'pending_config' || !activeConfig}
					<div class="mt-4 rounded-2xl border border-[#c8a96b]/45 bg-white p-5">
						<div class="flex items-start gap-3">
							<Info class="mt-0.5 h-5 w-5 shrink-0 text-[#8c6b2d]" />
							<div>
								<h3 class="text-sm font-bold text-[#171b19]">
									Konfigurasi Simulasi Resmi Menunggu Publikasi
								</h3>
								<p class="mt-1.5 text-xs leading-relaxed text-[#58635e]">
									{simulationResult?.message ||
										'Parameter perhitungan resmi untuk kategori ini belum dipublikasikan di Admin CMS. Untuk menjaga keakuratan finansial, GIN tidak menampilkan angka taksiran buatan.'}
								</p>
								<a
									href={whatsappConsultationHref}
									target="_blank"
									rel="noreferrer noopener"
									class="mt-4 inline-flex items-center gap-1.5 text-xs font-bold text-[#1e6b50] hover:underline"
								>
									<MessageCircle class="h-3.5 w-3.5" />
									<span>Konsultasi dengan {activeBranch?.name || 'Cabang GIN'} →</span>
								</a>
							</div>
						</div>
					</div>
				{:else}
					<div class="mt-4 rounded-2xl border border-[#171b19]/10 bg-white p-5 text-sm text-[#58635e]">
						Isi formulir di samping dan klik <strong class="text-[#171b19]">Hitung Simulasi</strong>
						untuk melihat estimasi berdasarkan parameter resmi yang telah dipublikasikan admin.
					</div>
				{/if}
			</div>

			<!-- Official GIN Disclaimer -->
			<div class="rounded-2xl border border-[#c8a96b]/35 bg-[#f5efe2]/60 p-5 text-xs leading-relaxed text-[#58635e]">
				<div class="mb-2 flex items-center gap-2 font-bold text-[#171b19]">
					<ShieldAlert class="h-4 w-4 text-[#8c6b2d]" />
					<span>Ketentuan Penting Layanan GIN</span>
				</div>
				<ul class="list-disc space-y-1.5 pl-4">
					<li>Emas tidak diterima. GIN hanya melayani gadai barang elektronik dan kendaraan.</li>
					<li>
						Setiap barang wajib melalui pemeriksaan fisik langsung di cabang resmi GIN.
					</li>
					<li>
						Penerimaan barang dan penilaian akhir sepenuhnya mengikuti kebijakan perusahaan.
					</li>
				</ul>
			</div>
		</aside>
	</div>
</section>
