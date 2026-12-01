<script lang="ts">
	import { ArrowRight, Mail, MapPin, MessageCircle, Phone } from '@lucide/svelte';
	import SectionEyebrow from '#lib/components/ui/SectionEyebrow.svelte';
	import type { BranchRecord, SiteSettingsRecord } from '#lib/types/cms.js';
	import { normalizeWhatsApp } from '#lib/utils/format.js';

	interface Props {
		settings: SiteSettingsRecord;
		primaryBranch: BranchRecord | null;
	}

	let { settings, primaryBranch }: Props = $props();

	let contactPhone = $derived(settings.cs_phone || primaryBranch?.phone || null);
	let contactWa = $derived(
		settings.cs_whatsapp
			? normalizeWhatsApp(settings.cs_whatsapp)
			: primaryBranch?.whatsapp || null
	);
	let contactWaLabel = $derived(
		settings.cs_whatsapp
			? 'Hubungi Kami via WhatsApp'
			: primaryBranch
				? `WhatsApp ${primaryBranch.name}`
				: 'Lihat Kontak Cabang'
	);
</script>

<section id="kontak" aria-labelledby="contact-title" class="py-16 lg:py-20">
	<div class="gin-container">
		<div
			data-reveal
			class="relative overflow-hidden rounded-[2rem] border border-[#171b19]/10 bg-[#f6f8f7] shadow-[0_16px_42px_rgba(23,27,25,0.05)]"
		>
			<div class="grid items-stretch lg:grid-cols-12">
				<div class="p-7 sm:p-10 lg:col-span-5 lg:p-12">
					<SectionEyebrow label="Hubungi Kami" />
					<h2
						id="contact-title"
						class="mt-3 text-3xl font-bold tracking-tight text-[#171b19] sm:text-4xl"
					>
						Butuh Bantuan?
					</h2>
					<p class="mt-3 text-sm leading-relaxed text-[#58635e] sm:text-base">
						Tim cabang resmi kami siap membantu menjawab pertanyaan Anda seputar layanan gadai
						elektronik dan kendaraan.
					</p>

					<div class="mt-6 flex flex-wrap gap-3">
						{#if contactWa}
							<a
								href={`https://wa.me/${contactWa}`}
								target="_blank"
								rel="noreferrer noopener"
								class="inline-flex items-center gap-2 rounded-full bg-[#1e6b50] px-6 py-3.5 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-[#15513c]"
							>
								<MessageCircle class="h-4 w-4" />
								<span>{contactWaLabel}</span>
								<ArrowRight class="h-4 w-4" />
							</a>
						{:else}
							<a
								href="/cabang"
								class="inline-flex items-center gap-2 rounded-full bg-[#1e6b50] px-6 py-3.5 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-[#15513c]"
							>
								<span>Lihat Daftar Cabang</span>
								<ArrowRight class="h-4 w-4" />
							</a>
						{/if}
					</div>
				</div>

				<div
					class="flex flex-col justify-center gap-5 border-t border-[#171b19]/8 bg-white/70 p-7 sm:p-10 lg:col-span-4 lg:border-t-0 lg:border-x"
				>
					{#if contactPhone}
						<div class="flex items-start gap-3.5">
							<div
								class="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#eef5f2] text-[#1e6b50]"
							>
								<Phone class="h-4 w-4" />
							</div>
							<div>
								<p class="text-sm font-semibold text-[#171b19]">{contactPhone}</p>
								<p class="text-xs text-[#58635e]">
									{settings.cs_phone
										? 'Layanan Pelanggan Resmi'
										: `Kontak Cabang (${primaryBranch?.name})`}
								</p>
							</div>
						</div>
					{/if}

					<div class="flex items-start gap-3.5">
						<div
							class="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#eef5f2] text-[#1e6b50]"
						>
							<MapPin class="h-4 w-4" />
						</div>
						<div>
							<p class="text-sm font-semibold text-[#171b19]">
								{settings.head_office_address || settings.service_region}
							</p>
							<p class="text-xs text-[#58635e]">Wilayah Layanan Resmi GIN</p>
						</div>
					</div>

					{#if settings.cs_email}
						<div class="flex items-start gap-3.5">
							<div
								class="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#eef5f2] text-[#1e6b50]"
							>
								<Mail class="h-4 w-4" />
							</div>
							<div>
								<a
									href={`mailto:${settings.cs_email}`}
									class="text-sm font-semibold text-[#171b19] hover:text-[#1e6b50]"
								>
									{settings.cs_email}
								</a>
								<p class="text-xs text-[#58635e]">Email Resmi</p>
							</div>
						</div>
					{/if}
				</div>

				<!-- Right visual accent using verified brand identity (no fake stock portrait) -->
				<div
					class="relative flex flex-col items-center justify-center overflow-hidden bg-gradient-to-br from-[#1e6b50] to-[#0f3528] p-8 text-center text-white lg:col-span-3"
				>
					<div
						class="pointer-events-none absolute -top-10 -right-10 h-36 w-36 rounded-full border border-[#c8a96b]/30"
						aria-hidden="true"
					></div>
					<div class="mb-4 flex h-20 w-20 items-center justify-center rounded-full bg-white p-2 shadow-lg">
						<img
							src="/logointira.png"
							alt="Logo Gadai Intira Nusantara"
							loading="lazy"
							class="h-full w-full object-contain"
						/>
					</div>
					<p class="text-xs font-bold tracking-[0.14em] text-[#e6d3a7] uppercase">
						Gadai Intira Nusantara
					</p>
					<p class="mt-1.5 text-xs leading-relaxed text-white/80">
						Pemeriksaan fisik transparan di seluruh jaringan cabang resmi.
					</p>
				</div>
			</div>
		</div>
	</div>
</section>
