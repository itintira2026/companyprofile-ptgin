<script lang="ts">
	import { onMount } from 'svelte';
	import {
		BookOpen,
		Calendar,
		Handshake,
		History,
		ShieldCheck,
		Target,
		TrendingUp,
		Users
	} from '@lucide/svelte';
	import gsap from 'gsap';
	import { ScrollTrigger } from 'gsap/ScrollTrigger';
	import type { PageProps } from './$types';
	import OrgChartDiagram from '#lib/components/sections/OrgChartDiagram.svelte';
	import SectionEyebrow from '#lib/components/ui/SectionEyebrow.svelte';
	import SeoHead from '#lib/components/ui/SeoHead.svelte';
	import { formatDateId } from '#lib/utils/format.js';
	import { createScrollReveal, prefersReducedMotion } from '#lib/utils/motion.js';
	import { buildBreadcrumbJsonLd } from '#lib/utils/seo.js';

	let { data }: PageProps = $props();

	let pageEl = $state<HTMLDivElement | null>(null);
	let historySectionEl = $state<HTMLElement | null>(null);

	let hasHistorySection = $derived(
		Boolean(
			data.profile.history?.trim() ||
			data.profile.establishment_date ||
			data.profile.establishment_year ||
			data.milestones.length > 0
		)
	);

	let formattedEstablishmentDate = $derived.by(() => {
		if (data.profile.establishment_date) {
			return formatDateId(data.profile.establishment_date);
		}
		if (data.profile.establishment_year) {
			return `Tahun ${data.profile.establishment_year}`;
		}
		return null;
	});

	let fullHistoryText = $derived(data.profile.history?.trim() ?? '');
	let typedLength = $state(0);
	let typingStarted = $state(false);
	let typingDone = $derived(typedLength >= fullHistoryText.length);
	let displayedHistory = $derived(fullHistoryText.slice(0, typedLength));

	const missionMeta = [
		{ icon: ShieldCheck, label: 'Keamanan & Kepercayaan' },
		{ icon: BookOpen, label: 'Literasi Keuangan' },
		{ icon: Handshake, label: 'Hubungan & Kemitraan' },
		{ icon: Users, label: 'Pengembangan SDM' },
		{ icon: TrendingUp, label: 'Pertumbuhan Ekonomi' }
	];

	let seoTitle = $derived(data.seo?.title || 'Tentang Kami | Gadai Intira Nusantara');
	let seoDescription = $derived(
		data.seo?.description ||
			'Visi, misi, dan struktur organisasi resmi PT Gadai Intira Nusantara (GIN) — perusahaan pergadaian swasta yang unggul, terpercaya, dan diawasi OJK.'
	);
	let breadcrumbJsonLd = buildBreadcrumbJsonLd([
		{ name: 'Beranda', path: '/' },
		{ name: 'Tentang Kami', path: '/tentang-kami' }
	]);

	function pad2(n: number): string {
		return n < 10 ? `0${n}` : String(n);
	}

	onMount(() => {
		if (!pageEl) return;
		const cleanReveal = createScrollReveal(pageEl);

		if (prefersReducedMotion()) {
			typedLength = fullHistoryText.length;
			typingStarted = true;
			return () => cleanReveal();
		}

		let timerId: ReturnType<typeof setInterval> | null = null;
		let observer: IntersectionObserver | null = null;

		const startTypewriter = () => {
			if (typingStarted || !fullHistoryText) {
				typedLength = fullHistoryText.length;
				return;
			}
			typingStarted = true;
			timerId = setInterval(() => {
				if (typedLength >= fullHistoryText.length) {
					if (timerId) clearInterval(timerId);
					timerId = null;
					return;
				}
				typedLength = Math.min(fullHistoryText.length, typedLength + 2);
			}, 22);
		};

		if (historySectionEl && fullHistoryText) {
			observer = new IntersectionObserver(
				(entries) => {
					if (entries.some((e) => e.isIntersecting)) {
						startTypewriter();
						observer?.disconnect();
					}
				},
				{ threshold: 0.2 }
			);
			observer.observe(historySectionEl);
		}

		gsap.registerPlugin(ScrollTrigger);
		const ctx = gsap.context(() => {
			const orbs = gsap.utils.toArray<HTMLElement>('[data-about-parallax]', pageEl);
			for (const orb of orbs) {
				const speed = Number(orb.dataset.aboutParallax ?? '24');
				gsap.to(orb, {
					y: speed,
					ease: 'none',
					scrollTrigger: {
						trigger: pageEl,
						start: 'top top',
						end: 'bottom bottom',
						scrub: 0.7
					}
				});
			}
		}, pageEl);

		return () => {
			cleanReveal();
			ctx.revert();
			observer?.disconnect();
			if (timerId) clearInterval(timerId);
		};
	});
</script>

<SeoHead
	title={seoTitle}
	description={seoDescription}
	pathname="/tentang-kami"
	ogImage={data.seo?.og_image_url || '/logointira.png'}
	jsonLd={[breadcrumbJsonLd]}
/>

<div bind:this={pageEl} class="relative overflow-hidden bg-white">
	<!-- Subtle Parallax Decorative Background Accents -->
	<div
		data-about-parallax="40"
		class="pointer-events-none absolute -top-24 -right-24 h-[440px] w-[440px] rounded-full bg-[radial-gradient(circle,rgba(30,107,80,0.08)_0%,rgba(200,169,107,0.06)_45%,transparent_72%)]"
		aria-hidden="true"
	></div>
	<div
		data-about-parallax="-32"
		class="pointer-events-none absolute top-[46%] -left-32 h-[380px] w-[380px] rounded-full bg-[radial-gradient(circle,rgba(200,169,107,0.10)_0%,transparent_70%)]"
		aria-hidden="true"
	></div>

	<!-- 1. SECTION VISI PERUSAHAAN -->
	<section id="visi" aria-labelledby="vision-title" class="relative pt-14 pb-16 lg:pt-20 lg:pb-24">
		<div class="gin-container">
			<div data-reveal class="mx-auto max-w-3xl text-center">
				<div class="flex justify-center">
					<SectionEyebrow label="Tentang Kami" />
				</div>
				<h1
					id="vision-title"
					class="mt-4 text-3xl leading-[1.1] font-bold tracking-[-0.03em] text-[#171b19] sm:text-5xl"
				>
					Visi &amp; Arah Masa Depan
				</h1>
				<p class="mt-4 text-sm leading-relaxed text-[#58635e] sm:text-base">
					{data.profile.company_name} — {data.profile.legal_entities}.
				</p>
			</div>

			<!-- Featured Vision Card -->
			<article
				data-reveal
				data-reveal-delay="0.08"
				class="relative mx-auto mt-10 max-w-5xl overflow-hidden rounded-[2rem] border border-[#1e6b50]/15 bg-gradient-to-br from-[#0f3528] via-[#154836] to-[#1e6b50] p-8 text-white shadow-[0_28px_70px_-24px_rgba(15,53,40,0.38)] sm:p-12 lg:p-14"
			>
				<div
					class="pointer-events-none absolute -top-20 -right-20 h-64 w-64 rounded-full border border-[#c8a96b]/20"
					aria-hidden="true"
				></div>

				<div class="relative flex flex-col items-start gap-6 sm:flex-row sm:items-center sm:gap-8">
					<div
						class="flex h-16 w-16 shrink-0 items-center justify-center rounded-2xl border border-[#c8a96b]/35 bg-white/10 text-[#e6d3a7] backdrop-blur-sm"
					>
						<Target class="h-8 w-8" />
					</div>

					<div>
						<p class="text-[11px] font-bold tracking-[0.18em] text-[#e6d3a7] uppercase">
							Visi Perusahaan
						</p>
						<blockquote
							class="mt-3 text-lg leading-relaxed font-semibold tracking-tight text-white sm:text-2xl sm:leading-snug"
						>
							“{data.profile.vision}”
						</blockquote>
					</div>
				</div>
			</article>
		</div>
	</section>

	<!-- 2. SECTION MISI PERUSAHAAN -->
	<section
		id="misi"
		aria-labelledby="mission-title"
		class="relative border-y border-[#171b19]/8 bg-[#faf8f4] py-16 lg:py-24"
	>
		<div class="gin-container">
			<div data-reveal class="max-w-2xl">
				<SectionEyebrow label="Komitmen Kami" />
				<h2
					id="mission-title"
					class="mt-3 text-3xl leading-[1.15] font-bold tracking-[-0.025em] text-[#171b19] sm:text-4xl"
				>
					Misi Perusahaan
				</h2>
				<p class="mt-3 text-sm leading-relaxed text-[#58635e] sm:text-base">
					Lima pilar strategis yang menjadi pedoman pelayanan kami di seluruh jaringan cabang.
				</p>
			</div>

			<!-- 5 Mission Cards Grid -->
			<div class="mt-10 grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-6">
				{#each data.profile.missions as mission, idx (idx)}
					{@const meta = missionMeta[idx % missionMeta.length]}
					{@const Icon = meta.icon}
					<article
						data-reveal
						data-reveal-delay={idx * 0.08}
						class="group flex flex-col justify-between rounded-3xl border border-[#171b19]/10 bg-white p-6 shadow-[0_10px_28px_-16px_rgba(23,27,25,0.08)] transition-all duration-300 hover:-translate-y-1 hover:border-[#1e6b50]/35 hover:shadow-[0_22px_48px_-18px_rgba(15,53,40,0.16)] sm:p-7 {idx <
						3
							? 'lg:col-span-2'
							: 'lg:col-span-3'}"
					>
						<div>
							<div class="flex items-center justify-between gap-3">
								<span
									class="flex h-12 w-12 items-center justify-center rounded-full bg-[#eef5f2] text-[#1e6b50] transition-all duration-300 group-hover:scale-105 group-hover:bg-[#1e6b50] group-hover:text-[#e6d3a7]"
								>
									<Icon class="h-5 w-5 transition-transform duration-300 group-hover:scale-110" />
								</span>
								<span class="font-mono text-xs font-bold tracking-wider text-[#c8a96b]">
									{pad2(idx + 1)}
								</span>
							</div>

							<p class="mt-5 text-[11px] font-bold tracking-[0.14em] text-[#1e6b50] uppercase">
								{meta.label}
							</p>
							<p class="mt-2 text-sm leading-relaxed font-medium text-[#171b19]/85 sm:text-[15px]">
								{mission}
							</p>
						</div>
					</article>
				{/each}
			</div>
		</div>
	</section>

	<!-- 3. SECTION SEJARAH & TANGGAL BERDIRI (TYPEWRITER + TIMELINE MILESTONES) -->
	{#if hasHistorySection}
		<section
			id="sejarah"
			bind:this={historySectionEl}
			aria-labelledby="history-title"
			class="relative border-b border-[#171b19]/8 bg-white py-16 lg:py-24"
		>
			<div class="gin-container">
				<div data-reveal class="flex flex-wrap items-end justify-between gap-4">
					<div class="max-w-2xl">
						<SectionEyebrow label="Jejak Langkah" />
						<h2
							id="history-title"
							class="mt-3 text-3xl leading-[1.15] font-bold tracking-[-0.025em] text-[#171b19] sm:text-4xl"
						>
							Sejarah &amp; Tanggal Berdiri
						</h2>
					</div>

					{#if formattedEstablishmentDate}
						<div
							class="inline-flex items-center gap-3 rounded-2xl border border-[#1e6b50]/20 bg-[#eef5f2] px-4 py-3"
						>
							<span
								class="flex h-10 w-10 items-center justify-center rounded-xl bg-[#1e6b50] text-[#e6d3a7]"
							>
								<Calendar class="h-5 w-5" />
							</span>
							<div>
								<p class="text-[10px] font-bold tracking-[0.14em] text-[#1e6b50] uppercase">
									Resmi Berdiri
								</p>
								<p class="text-sm font-bold text-[#171b19] sm:text-base">
									{formattedEstablishmentDate}
								</p>
							</div>
						</div>
					{/if}
				</div>

				<div class="mt-10 grid gap-8 lg:grid-cols-12 lg:items-start">
					{#if fullHistoryText}
						<article
							data-reveal
							class="rounded-[2rem] border border-[#1e6b50]/15 bg-gradient-to-br from-[#faf8f4] via-white to-[#eef5f2]/60 p-7 shadow-[0_18px_48px_-24px_rgba(15,53,40,0.18)] sm:p-9 {data
								.milestones.length > 0
								? 'lg:col-span-6'
								: 'lg:col-span-12'}"
						>
							<div
								class="mb-4 flex items-center gap-2.5 text-xs font-bold tracking-[0.14em] text-[#1e6b50] uppercase"
							>
								<History class="h-4 w-4" />
								<span>Kisah Perjalanan {data.profile.short_name}</span>
							</div>

							<p
								class="min-h-[150px] text-sm leading-relaxed whitespace-pre-line text-[#171b19]/85 sm:text-base sm:leading-loose"
							>
								{displayedHistory}<span
									class="ml-0.5 inline-block h-[1.05em] w-[2px] translate-y-0.5 bg-[#1e6b50] align-baseline {typingDone
										? 'opacity-0'
										: 'animate-pulse'}"
									aria-hidden="true"
								></span>
							</p>
						</article>
					{/if}

					{#if data.milestones.length > 0}
						<div class="{fullHistoryText ? 'lg:col-span-6' : 'lg:col-span-12'} space-y-4">
							{#each data.milestones as item, idx (item.id)}
								<article
									data-reveal
									data-reveal-delay={idx * 0.06}
									class="group relative flex gap-4 rounded-2xl border border-[#171b19]/10 bg-white p-5 shadow-[0_10px_28px_-16px_rgba(23,27,25,0.08)] transition-all duration-300 hover:border-[#1e6b50]/35"
								>
									<div class="shrink-0">
										<span
											class="inline-flex rounded-xl bg-gradient-to-r from-[#0f3528] to-[#1e6b50] px-3 py-1.5 font-mono text-xs font-bold text-[#f0ddb4]"
										>
											{item.year}
										</span>
									</div>
									<div>
										<h3 class="text-base font-bold text-[#171b19]">{item.title}</h3>
										<p class="mt-1 text-sm leading-relaxed text-[#58635e]">{item.description}</p>
									</div>
								</article>
							{/each}
						</div>
					{/if}
				</div>
			</div>
		</section>
	{/if}

	<!-- 4. SECTION STRUKTUR ORGANISASI (FINAL SECTION — HIERARCHICAL DIAGRAM) -->
	<section
		id="struktur-organisasi"
		aria-labelledby="org-structure-title"
		class="relative bg-white py-16 lg:py-24"
	>
		<div class="gin-container">
			<div data-reveal class="mx-auto mb-10 max-w-2xl text-center">
				<div class="flex justify-center">
					<SectionEyebrow label="Tata Kelola" />
				</div>
				<h2
					id="org-structure-title"
					class="mt-3 text-3xl leading-[1.15] font-bold tracking-[-0.025em] text-[#171b19] sm:text-4xl"
				>
					Struktur Organisasi
				</h2>
				<p class="mt-3 text-sm leading-relaxed text-[#58635e] sm:text-base">
					Susunan resmi kepemimpinan, pengawasan internal, dan divisi operasional {data.profile
						.company_name}.
				</p>
			</div>

			<OrgChartDiagram members={data.management} />
		</div>
	</section>
</div>
