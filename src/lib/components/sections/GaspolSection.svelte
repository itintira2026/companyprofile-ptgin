<script lang="ts">
	import { ArrowUpRight } from '@lucide/svelte';
	import type { SiteSettingsRecord } from '#lib/types/cms.js';

	interface Props {
		settings: SiteSettingsRecord;
	}

	let { settings }: Props = $props();

	let playStoreHref = $derived(settings.gaspol_playstore_url?.trim() || '');
	let isExternalPlayStore = $derived(
		playStoreHref.startsWith('http://') || playStoreHref.startsWith('https://')
	);
</script>

{#snippet playStoreIcon()}
	<svg viewBox="0 0 24 24" class="h-5 w-5 shrink-0" aria-hidden="true" fill="none">
		<path
			d="M3.609 1.814L13.792 12 3.61 22.186a1.8 1.8 0 0 1-.61-1.35V3.164c0-.525.228-.998.609-1.35z"
			fill="#4285F4"
		/>
		<path
			d="M17.206 8.586L13.792 12l3.414 3.414 3.854-2.185c.72-.408.72-1.45 0-1.858l-3.854-2.785z"
			fill="#FBBC04"
		/>
		<path
			d="M3.609 22.186L13.792 12l3.414 3.414-12.165 6.901c-.548.31-1.17.163-1.432-.129z"
			fill="#EA4335"
		/>
		<path
			d="M3.609 1.814c.262-.292.884-.44 1.432-.129l12.165 6.901L13.792 12 3.609 1.814z"
			fill="#34A853"
		/>
	</svg>
{/snippet}

<section
	id="gaspol"
	aria-labelledby="gaspol-title"
	class="relative z-20 -mt-10 pb-8 lg:-mt-14 lg:pb-12"
>
	<div class="gin-container">
		<div data-parallax-section2>
			<div
				data-reveal
				class="relative overflow-hidden rounded-[1.75rem] border border-[#1e6b50]/14 bg-gradient-to-r from-[#0f3528] via-[#154836] to-[#1e6b50] text-white shadow-[0_20px_48px_-18px_rgba(15,53,40,0.34)]"
			>
				<!-- Subtle architectural ring & ambient gold glow -->
				<div
					class="pointer-events-none absolute -top-24 -left-16 h-64 w-64 rounded-full bg-[radial-gradient(circle,rgba(200,169,107,0.16)_0%,transparent_70%)]"
					aria-hidden="true"
				></div>
				<div
					class="pointer-events-none absolute -right-20 -bottom-24 h-64 w-64 rounded-full border border-[#c8a96b]/20"
					aria-hidden="true"
				></div>

				<div
					class="relative grid items-center gap-5 px-5 py-5 sm:px-7 sm:py-5 lg:grid-cols-12 lg:gap-6 lg:px-8 lg:py-4"
				>
					<!-- Left: Compact GASPOL Visual Asset (/gaspolnobg.png) -->
					<div
						data-parallax-s2-left
						class="flex items-center justify-center lg:col-span-3 lg:justify-start"
					>
						<img
							src="/gaspolnobg.png"
							alt="Aplikasi digital GASPOL — Gadai Syariah Pencarian Online"
							loading="eager"
							decoding="async"
							class="h-auto max-h-48 w-44 max-w-full object-contain drop-shadow-[0_18px_34px_rgba(0,0,0,0.38)] sm:max-h-52 sm:w-48 lg:max-h-56 lg:w-56"
						/>
					</div>

					<!-- Center: Badge, Title, Description & Play Store CTA (All Centered) -->
					<div class="flex flex-col items-center text-center lg:col-span-6">
						<div class="flex flex-wrap items-center justify-center gap-2">
							<span class="text-xs font-medium text-white/75">Aplikasi Digital Resmi GIN</span>
						</div>

						<h2
							id="gaspol-title"
							class="mt-2.5 text-xl leading-tight font-bold tracking-[-0.02em] text-white sm:text-2xl"
						>
							GASPOL — <span class="text-[#e6d3a7]">Gadai Syariah Pencarian Online</span>
						</h2>

						<p class="mt-2 max-w-lg text-xs leading-relaxed text-white/85 sm:text-sm">
							Aplikasi digital Gadai Intira Nusantara untuk akses layanan gadai yang praktis, cepat,
							dan mudah kapan saja.
						</p>

						<!-- Clean Centered Google Play CTA -->
						<div class="mt-4 flex flex-wrap items-center justify-center gap-3">
							{#if playStoreHref}
								<a
									href={playStoreHref}
									target={isExternalPlayStore ? '_blank' : undefined}
									rel={isExternalPlayStore ? 'noreferrer noopener' : undefined}
									aria-label="Get it on Google Play"
									class="group inline-flex items-center gap-3 rounded-2xl border border-white/25 bg-[#0b1210]/95 px-5 py-2.5 text-white shadow-[0_12px_28px_rgba(0,0,0,0.3)] transition-all duration-300 hover:-translate-y-0.5 hover:border-[#c8a96b] hover:bg-black"
								>
									{@render playStoreIcon()}
									<div class="text-left leading-tight">
										<span
											class="block text-[9px] font-medium tracking-[0.12em] text-white/70 uppercase"
										>
											Get it on
										</span>
										<span class="block text-sm font-bold tracking-tight text-white">
											Google Play
										</span>
									</div>
									<ArrowUpRight
										class="ml-0.5 h-4 w-4 text-[#c8a96b] transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
									/>
								</a>
							{:else}
								<div
									aria-label="Coming Soon on Google Play"
									class="inline-flex items-center gap-3 rounded-2xl border border-[#c8a96b]/35 bg-[#0b1210]/90 px-5 py-2.5 text-white shadow-[0_12px_28px_rgba(0,0,0,0.28)] backdrop-blur-sm"
								>
									{@render playStoreIcon()}
									<div class="text-left leading-tight">
										<span
											class="block text-[9px] font-semibold tracking-[0.12em] text-white/80 uppercase"
										>
											Coming Soon On
										</span>
										<span class="block text-sm font-bold tracking-tight text-white">
											Google Play
										</span>
									</div>
								</div>
							{/if}
						</div>
					</div>

					<!-- Right: Auto-playing Piko Gift Animation (/pikogift.gif) -->
					<div
						data-parallax-s2-right
						class="flex items-center justify-center lg:col-span-3 lg:justify-end"
					>
						<img
							src="/pikogift.gif"
							alt="Animasi Piko Gift GASPOL Gadai Intira Nusantara"
							loading="eager"
							decoding="sync"
							class="h-40 w-40 object-contain drop-shadow-[0_16px_30px_rgba(0,0,0,0.34)] sm:h-44 sm:w-44 lg:h-48 lg:w-48"
						/>
					</div>
				</div>
			</div>
		</div>
	</div>
</section>
