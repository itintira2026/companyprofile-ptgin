<script lang="ts">
	import { ArrowUp, Mail, MapPin, Phone } from '@lucide/svelte';
	import type { SiteSettingsRecord } from '#lib/types/cms.js';

	interface Props {
		settings: SiteSettingsRecord;
	}

	let { settings }: Props = $props();

	let currentYear = new Date().getFullYear();

	let socialLinks = $derived(
		[
			{ label: 'Instagram', url: settings.instagram_url },
			{ label: 'Facebook', url: settings.facebook_url },
			{ label: 'YouTube', url: settings.youtube_url },
			{ label: 'TikTok', url: settings.tiktok_url }
		].filter((item): item is { label: string; url: string } => Boolean(item.url))
	);
</script>

<footer class="relative overflow-hidden bg-[#0f3528] text-white">
	<div
		class="pointer-events-none absolute -top-24 -right-24 h-72 w-72 rounded-full border border-[#c8a96b]/20"
		aria-hidden="true"
	></div>
	<div
		class="pointer-events-none absolute -bottom-28 -left-24 h-80 w-80 rounded-full border border-[#c8a96b]/15"
		aria-hidden="true"
	></div>

	<div class="gin-container relative py-14 lg:py-16">
		<div class="grid gap-10 md:grid-cols-2 lg:grid-cols-12">
			<div class="lg:col-span-4">
				<a href="/" class="inline-flex items-center gap-3 no-underline">
					<span class="flex h-11 w-11 items-center justify-center rounded-full bg-white p-1">
						<img
							src="/logointira.png"
							alt="Logo Resmi Gadai Intira Nusantara"
							class="h-full w-full object-contain"
							loading="lazy"
						/>
					</span>
					<div class="flex items-center gap-2.5">
						<span class="text-xl font-bold tracking-tight text-white">GIN</span>
						<span class="h-5 w-px bg-white/25" aria-hidden="true"></span>
						<span class="text-[10px] leading-tight font-semibold tracking-[0.12em] text-white/90 uppercase">
							GADAI INTIRA<br />NUSANTARA
						</span>
					</div>
				</a>

				<p class="mt-4 max-w-sm text-sm leading-relaxed text-white/75">
					{settings.tagline} Identitas layanan dari PT Solusi Intira Sejahtera dan PT Gadai Intira
					Nusantara untuk gadai elektronik dan kendaraan.
				</p>

				{#if socialLinks.length > 0}
					<div class="mt-5 flex flex-wrap gap-2">
						{#each socialLinks as social (social.label)}
							<a
								href={social.url}
								target="_blank"
								rel="noreferrer noopener"
								class="rounded-full border border-white/20 px-3 py-1.5 text-xs font-medium text-white/85 transition-colors hover:border-[#c8a96b] hover:text-[#c8a96b]"
							>
								{social.label}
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
				</ul>
			</div>

			<div class="lg:col-span-3">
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
							href="/#kontak"
							class="inline-flex items-center gap-1.5 text-xs font-semibold text-[#c8a96b] hover:underline"
						>
							Hubungi Layanan Pelanggan →
						</a>
					</li>
				</ul>
			</div>
		</div>

		<div
			class="mt-12 flex flex-col items-start justify-between gap-4 border-t border-white/15 pt-6 text-xs text-white/65 sm:flex-row sm:items-center"
		>
			<p>© {currentYear} GADAI INTIRA NUSANTARA. All rights reserved.</p>
			<div class="flex flex-wrap items-center gap-5">
				<a href="/tentang-kami" class="transition-colors hover:text-white">Profil Perusahaan</a>
				<a href="/cabang" class="transition-colors hover:text-white">Jaringan Cabang</a>
				<a href="/admin/login" class="transition-colors hover:text-white">Portal Admin</a>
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
