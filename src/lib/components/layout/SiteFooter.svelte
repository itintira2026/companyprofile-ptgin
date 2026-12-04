<script lang="ts">
	import { ArrowUp, Mail, MapPin, Phone } from '@lucide/svelte';
	import SocialBrandIcon from '#lib/components/ui/SocialBrandIcon.svelte';
	import type { SiteSettingsRecord } from '#lib/types/cms.js';
	import { normalizeWhatsApp } from '#lib/utils/format.js';

	interface Props {
		settings: SiteSettingsRecord;
	}

	type SocialPlatform = 'whatsapp' | 'instagram' | 'email' | 'facebook';

	let { settings }: Props = $props();

	let currentYear = new Date().getFullYear();
	let pikoActive = $state(false);

	let whatsappUrl = $derived.by(() => {
		const raw = settings.cs_whatsapp?.trim();
		if (!raw) return null;
		if (raw.startsWith('http://') || raw.startsWith('https://')) return raw;
		const normalized = normalizeWhatsApp(raw);
		return normalized ? `https://wa.me/${normalized}` : null;
	});

	let socialLinks = $derived.by(() => {
		const raw: Array<{
			platform: SocialPlatform;
			label: string;
			url: string | null;
			external: boolean;
		}> = [
			{
				platform: 'whatsapp',
				label: 'WhatsApp',
				url: whatsappUrl,
				external: true
			},
			{
				platform: 'instagram',
				label: 'Instagram',
				url: settings.instagram_url?.trim() || null,
				external: true
			},
			{
				platform: 'email',
				label: 'Email',
				url: settings.cs_email?.trim() ? `mailto:${settings.cs_email.trim()}` : null,
				external: false
			},
			{
				platform: 'facebook',
				label: 'Facebook',
				url: settings.facebook_url?.trim() || null,
				external: true
			}
		];

		return raw.filter(
			(item): item is { platform: SocialPlatform; label: string; url: string; external: boolean } =>
				Boolean(item.url)
		);
	});

	let pikoHelpHref = $derived(
		settings.cs_whatsapp ? `https://wa.me/${normalizeWhatsApp(settings.cs_whatsapp)}` : '/#cabang'
	);
	let isExternalHelp = $derived(pikoHelpHref.startsWith('http'));
</script>

<footer class="relative overflow-hidden bg-[#0f3528] text-white">
	<div class="gin-container relative pt-14 pb-10 lg:pt-16 lg:pb-12">
		<div class="grid gap-10 md:grid-cols-2 lg:grid-cols-12">
			<!-- Left Brand + OJK White Card -->
			<div class="lg:col-span-5">
				<div
					class="inline-flex flex-wrap items-center gap-x-4 gap-y-3 rounded-2xl bg-white px-4 py-3 text-[#171b19] shadow-[0_14px_34px_rgba(0,0,0,0.22)]"
				>
					<a href="/" class="inline-flex items-center gap-3 no-underline">
						<img
							src="/logointira.png"
							alt="Logo Resmi Gadai Intira Nusantara"
							class="h-10 w-10 shrink-0 object-contain"
							loading="lazy"
						/>
						<div class="flex items-center gap-2.5">
							<span class="h-5 w-px bg-[#1e6b50]/15" aria-hidden="true"></span>
							<span
								class="text-[10px] leading-tight font-bold tracking-[0.12em] text-[#1e6b50] uppercase"
							>
								GADAI INTIRA<br />NUSANTARA
							</span>
						</div>
					</a>

					<span class="hidden h-7 w-px bg-[#171b19]/15 sm:block" aria-hidden="true"></span>

					<!-- OJK Logo & Permit Number inside white card for crisp readability -->
					<div class="inline-flex items-center gap-2.5">
						<img
							src="/logo-ojk.png"
							alt="Logo Otoritas Jasa Keuangan (OJK)"
							class="h-7 w-auto shrink-0 object-contain"
							loading="lazy"
						/>
						<p class="text-[10px] leading-tight font-semibold tracking-wide text-[#171b19]">
							<span class="block text-[#58635e]">Izin OJK:</span>
							<span>KEP-76/KO.23/2026</span>
						</p>
					</div>
				</div>

				<p class="mt-4 max-w-md text-sm leading-relaxed text-white/75">
					{settings.tagline} Identitas layanan dari PT Solusi Intira Sejahtera dan PT Gadai Intira Nusantara
					untuk gadai elektronik dan kendaraan.
				</p>

				{#if socialLinks.length > 0}
					<div class="mt-5 flex flex-wrap items-center gap-3" aria-label="Media sosial resmi GIN">
						{#each socialLinks as social (social.platform)}
							<a
								href={social.url}
								target={social.external ? '_blank' : undefined}
								rel={social.external ? 'noreferrer noopener' : undefined}
								aria-label={social.label}
								title={social.label}
								class="inline-flex h-9 w-9 items-center justify-center transition-transform duration-200 hover:-translate-y-0.5 hover:scale-105"
							>
								<SocialBrandIcon platform={social.platform} class="h-full w-full" />
							</a>
						{/each}
					</div>
				{/if}
			</div>

			<div class="lg:col-span-2">
				<h3 class="mb-4 text-xs font-bold tracking-[0.12em] text-[#c8a96b] uppercase">Navigasi</h3>
				<ul class="space-y-2.5 text-sm text-white/80">
					<li><a href="/" class="transition-colors hover:text-white">Beranda</a></li>
					<li><a href="/cabang" class="transition-colors hover:text-white">Cabang</a></li>
					<li>
						<a href="/tentang-kami" class="transition-colors hover:text-white">Tentang Kami</a>
					</li>
					<li><a href="/berita" class="transition-colors hover:text-white">Berita</a></li>
					<li>
						<a href="/terms-of-service" class="transition-colors hover:text-white">
							Terms of Service
						</a>
					</li>
					<li>
						<a href="/privacy-policy" class="transition-colors hover:text-white">
							Privacy Policy
						</a>
					</li>
				</ul>
			</div>

			<div class="lg:col-span-2">
				<h3 class="mb-4 text-xs font-bold tracking-[0.12em] text-[#c8a96b] uppercase">Layanan</h3>
				<ul class="space-y-2.5 text-sm text-white/80">
					<li>
						<a href="/#layanan" class="transition-colors hover:text-white">Gadai Elektronik</a>
					</li>
					<li>
						<a href="/#layanan" class="transition-colors hover:text-white">Gadai Kendaraan</a>
					</li>
					<li>
						<a href="/simulasi" class="transition-colors hover:text-white">Simulasi Gadai</a>
					</li>
					<li>
						<a href="/#gaspol" class="transition-colors hover:text-white">Aplikasi GASPOL</a>
					</li>
				</ul>
			</div>

			<div class="lg:col-span-3">
				<h3 class="mb-4 text-xs font-bold tracking-[0.12em] text-[#c8a96b] uppercase">
					Informasi &amp; Kontak
				</h3>
				<ul class="space-y-3 text-sm text-white/80">
					<li class="flex items-start gap-2.5">
						<MapPin class="mt-0.5 h-4 w-4 shrink-0 text-[#c8a96b]" />
						<span>{settings.head_office_address || settings.service_region}</span>
					</li>
					{#if settings.cs_phone}
						<li class="flex items-center gap-2.5">
							<Phone class="h-4 w-4 shrink-0 text-[#c8a96b]" />
							<a href={`tel:${settings.cs_phone}`} class="hover:text-white">
								{settings.cs_phone}
							</a>
						</li>
					{/if}
					{#if settings.cs_email}
						<li class="flex items-center gap-2.5">
							<Mail class="h-4 w-4 shrink-0 text-[#c8a96b]" />
							<a href={`mailto:${settings.cs_email}`} class="hover:text-white">
								{settings.cs_email}
							</a>
						</li>
					{/if}
					<li class="pt-1">
						<a
							href="/#cabang"
							class="inline-flex items-center gap-1.5 text-xs font-semibold text-[#c8a96b] hover:underline"
						>
							Temukan Cabang Terdekat →
						</a>
					</li>
				</ul>

				<!-- Interactive Animated Piko Mascot (piko.png <-> pikogift.gif on hover/tap) -->
				<div class="mt-6 flex justify-start md:justify-end">
					<a
						href={pikoHelpHref}
						target={isExternalHelp ? '_blank' : undefined}
						rel={isExternalHelp ? 'noreferrer noopener' : undefined}
						onmouseenter={() => (pikoActive = true)}
						onmouseleave={() => (pikoActive = false)}
						onfocus={() => (pikoActive = true)}
						onblur={() => (pikoActive = false)}
						ontouchstart={() => (pikoActive = !pikoActive)}
						class="group relative inline-flex items-end gap-2.5 no-underline"
						aria-label="Butuh Bantuan? Temukan cabang atau hubungi kami"
					>
						<!-- Speech Bubble -->
						<div
							class="mb-4 rounded-2xl rounded-br-sm border border-[#c8a96b]/40 bg-white/10 px-3.5 py-2 text-left backdrop-blur-sm transition-all duration-300 group-hover:-translate-y-0.5 group-hover:border-[#c8a96b] group-hover:bg-white/15"
						>
							<p class="text-[11px] font-bold tracking-wide text-[#e6d3a7]">
								{pikoActive ? 'Siap Membantu!' : 'Butuh Bantuan?'}
							</p>
							<p class="text-[10px] text-white/80">Klik untuk layanan cabang →</p>
						</div>

						<!-- Floating Piko Mascot Stage -->
						<div class="piko-float relative h-20 w-20 shrink-0 sm:h-24 sm:w-24">
							<img
								src="/piko.png"
								alt="Maskot Piko Gadai Intira Nusantara"
								loading="lazy"
								class="absolute inset-0 h-full w-full object-contain drop-shadow-[0_10px_20px_rgba(0,0,0,0.35)] transition-all duration-300 {pikoActive
									? 'scale-95 opacity-0'
									: 'scale-100 opacity-100'}"
							/>
							<img
								src="/pikogift.gif"
								alt="Animasi Piko menyapa"
								loading="lazy"
								class="absolute inset-0 h-full w-full object-contain drop-shadow-[0_10px_20px_rgba(0,0,0,0.35)] transition-all duration-300 {pikoActive
									? 'scale-105 opacity-100'
									: 'scale-95 opacity-0'}"
							/>
						</div>
					</a>
				</div>
			</div>
		</div>

		<div
			class="mt-10 flex flex-col items-start justify-between gap-4 border-t border-white/15 pt-6 text-xs text-white/65 sm:flex-row sm:items-center"
		>
			<p>© {currentYear} GADAI INTIRA NUSANTARA. All rights reserved.</p>
			<div class="flex flex-wrap items-center gap-5">
				<a href="/terms-of-service" class="transition-colors hover:text-white">Terms of Service</a>
				<a href="/privacy-policy" class="transition-colors hover:text-white">Privacy Policy</a>
				<a href="/tentang-kami" class="transition-colors hover:text-white">Profil Perusahaan</a>
				<a href="/cabang" class="transition-colors hover:text-white">Jaringan Cabang</a>
				<a
					href="#top"
					onclick={(e) => {
						e.preventDefault();
						window.scrollTo({ top: 0, behavior: 'smooth' });
					}}
					class="inline-flex items-center gap-1 font-medium text-[#c8a96b] hover:text-white"
				>
					<span>Ke atas</span>
					<ArrowUp class="h-3.5 w-3.5" />
				</a>
			</div>
		</div>
	</div>
</footer>

<style>
	@keyframes pikoFloat {
		0%,
		100% {
			transform: translateY(0px) rotate(0deg);
		}
		50% {
			transform: translateY(-7px) rotate(1.5deg);
		}
	}

	.piko-float {
		animation: pikoFloat 3.2s ease-in-out infinite;
	}

	@media (prefers-reduced-motion: reduce) {
		.piko-float {
			animation: none;
		}
	}
</style>
