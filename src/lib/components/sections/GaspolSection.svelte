<script lang="ts">
	import { ArrowRight, ExternalLink, Smartphone } from '@lucide/svelte';
	import type { SiteSettingsRecord } from '#lib/types/cms.js';

	interface Props {
		settings: SiteSettingsRecord;
	}

	let { settings }: Props = $props();

	let hasStoreLinks = $derived(
		Boolean(settings.gaspol_playstore_url || settings.gaspol_appstore_url)
	);
</script>

<section id="gaspol" aria-labelledby="gaspol-title" class="py-6 lg:py-8">
	<div class="gin-container">
		<div
			data-reveal
			class="relative overflow-hidden rounded-[2rem] border border-[#1e6b50]/12 bg-gradient-to-br from-[#eef5f2] via-[#f5f9f7] to-[#e4efe9] px-6 py-10 shadow-[0_18px_48px_rgba(23,27,25,0.05)] sm:px-10 lg:px-12 lg:py-12"
		>
			<div
				class="pointer-events-none absolute -right-20 -bottom-24 h-72 w-72 rounded-full bg-[#1e6b50]/8"
				aria-hidden="true"
			></div>

			<div class="relative grid items-center gap-8 lg:grid-cols-12">
				<div class="lg:col-span-4">
					<div class="mb-4 inline-flex items-center gap-3">
						<img
							src="/logogaspol.jpeg"
							alt="Ikon Aplikasi GASPOL by INTIRA"
							loading="lazy"
							class="h-12 w-12 rounded-2xl border border-white object-cover shadow-sm"
						/>
						<div>
							<p class="text-xs font-bold tracking-[0.14em] text-[#1e6b50] uppercase">
								Aplikasi Resmi
							</p>
							<p class="text-2xl font-bold tracking-tight text-[#1e6b50]">GASPOL</p>
						</div>
					</div>

					<p class="text-sm leading-relaxed text-[#58635e] sm:text-base">
						Akses informasi layanan gadai elektronik dan kendaraan, pengajuan, serta jaringan
						cabang GIN secara praktis melalui aplikasi mobile GASPOL.
					</p>

					<div class="mt-6 flex flex-wrap gap-3">
						{#if settings.gaspol_playstore_url}
							<a
								href={settings.gaspol_playstore_url}
								target="_blank"
								rel="noreferrer noopener"
								class="inline-flex items-center gap-2 rounded-full bg-[#1e6b50] px-5 py-3 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-[#15513c]"
							>
								<span>Download Sekarang</span>
								<ArrowRight class="h-4 w-4" />
							</a>
						{:else}
							<a
								href="/cabang"
								class="inline-flex items-center gap-2 rounded-full bg-[#1e6b50] px-5 py-3 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-[#15513c]"
							>
								<span>Temukan Cabang GIN</span>
								<ArrowRight class="h-4 w-4" />
							</a>
						{/if}
					</div>
				</div>

				<div class="flex justify-center lg:col-span-4">
					<div class="relative w-52 sm:w-60">
						<img
							src="/gaspolnobg.png"
							alt="Antarmuka aplikasi GASPOL di smartphone"
							loading="lazy"
							class="h-auto w-full drop-shadow-[0_24px_38px_rgba(23,27,25,0.22)]"
						/>
					</div>
				</div>

				<div class="lg:col-span-4">
					<h2 id="gaspol-title" class="text-2xl font-bold tracking-tight text-[#171b19] sm:text-3xl">
						GASPOL
						<span class="mt-1 block text-lg font-semibold text-[#1e6b50] sm:text-xl">
							Solusi Gadai dalam Genggaman
						</span>
					</h2>

					<p class="mt-3 text-sm leading-relaxed text-[#58635e]">
						Pantau transaksi aktif, informasi cabang terdekat, dan pengajuan gadai Anda kapan saja
						dengan lebih terstruktur.
					</p>

					{#if hasStoreLinks}
						<div class="mt-5 flex flex-wrap gap-3">
							{#if settings.gaspol_playstore_url}
								<a
									href={settings.gaspol_playstore_url}
									target="_blank"
									rel="noreferrer noopener"
									class="inline-flex items-center gap-2 rounded-xl bg-[#171b19] px-4 py-2.5 text-xs font-semibold text-white transition-opacity hover:opacity-90"
								>
									<Smartphone class="h-4 w-4 text-[#c8a96b]" />
									<span>Google Play</span>
									<ExternalLink class="h-3.5 w-3.5 opacity-70" />
								</a>
							{/if}
							{#if settings.gaspol_appstore_url}
								<a
									href={settings.gaspol_appstore_url}
									target="_blank"
									rel="noreferrer noopener"
									class="inline-flex items-center gap-2 rounded-xl bg-[#171b19] px-4 py-2.5 text-xs font-semibold text-white transition-opacity hover:opacity-90"
								>
									<Smartphone class="h-4 w-4 text-[#c8a96b]" />
									<span>App Store</span>
									<ExternalLink class="h-3.5 w-3.5 opacity-70" />
								</a>
							{/if}
						</div>
					{:else}
						<div class="mt-5 rounded-xl border border-[#1e6b50]/15 bg-white/85 px-4 py-3 text-xs leading-relaxed text-[#58635e]">
							Tautan unduhan resmi Google Play &amp; App Store dapat dikelola melalui Admin CMS dan
							akan muncul otomatis saat tersedia.
						</div>
					{/if}
				</div>
			</div>
		</div>
	</div>
</section>
