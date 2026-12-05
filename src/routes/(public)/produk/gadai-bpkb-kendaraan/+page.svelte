<script lang="ts">
	import { onMount } from 'svelte';
	import {
		ArrowRight,
		Bike,
		Calculator,
		Car,
		ChevronRight,
		ClipboardCheck,
		MessageCircle
	} from '@lucide/svelte';
	import type { PageProps } from './$types';
	import SectionEyebrow from '#lib/components/ui/SectionEyebrow.svelte';
	import SeoHead from '#lib/components/ui/SeoHead.svelte';
	import { normalizeWhatsApp } from '#lib/utils/format.js';
	import { createHeroEntrance, createScrollReveal } from '#lib/utils/motion.js';
	import { buildBreadcrumbJsonLd } from '#lib/utils/seo.js';

	let { data }: PageProps = $props();
	let containerEl = $state<HTMLDivElement | null>(null);

	let heroImage = $derived(
		data.service?.image_url && !data.service.image_url.includes('images.unsplash.com')
			? data.service.image_url
			: '/mobildanmotor.png'
	);
	let serviceTitle = $derived(data.service?.title || 'Gadai Kendaraan');
	let seoTitle = $derived(data.seo?.title || `${serviceTitle} | Gadai Intira Nusantara`);
	let seoDescription = $derived(
		data.seo?.description ||
			data.service?.short_description ||
			'Penuhi kebutuhanmu dengan cepat dengan gadai kendaraan Anda, baik motor atau mobil di Gadai Intira Nusantara.'
	);

	const acceptedVehicles = [
		{
			name: 'Gadai Motor',
			icon: Bike
		},
		{
			name: 'Gadai Mobil',
			icon: Car
		}
	];

	const steps = [
		{
			num: '01',
			title: 'Siapkan BPKB & Dokumen',
			desc: 'Bawa BPKB asli, STNK, kendaraan untuk pemeriksaan fisik, dan KTP/SIM yang masih berlaku ke cabang resmi GIN.'
		},
		{
			num: '02',
			title: 'Pemeriksaan Fisik & Verifikasi',
			desc: 'Petugas cabang melakukan pengecekan kondisi kendaraan serta kelengkapan dokumen secara transparan.'
		},
		{
			num: '03',
			title: 'Pencairan Dana',
			desc: 'Setelah kesepakatan nilai taksiran dan tenor, dana dicairkan sesuai ketentuan yang berlaku.'
		}
	];

	let waNumber = $derived(normalizeWhatsApp(data.siteSettings?.cs_whatsapp || '082152128998'));

	let breadcrumbJsonLd = buildBreadcrumbJsonLd([
		{ name: 'Beranda', path: '/' },
		{ name: 'Gadai Kendaraan', path: '/produk/gadai-bpkb-kendaraan' }
	]);

	onMount(() => {
		if (!containerEl) return;
		const cleanHero = createHeroEntrance(containerEl);
		const cleanReveal = createScrollReveal(containerEl);
		return () => {
			cleanHero();
			cleanReveal();
		};
	});
</script>

<SeoHead
	title={seoTitle}
	description={seoDescription}
	pathname="/produk/gadai-bpkb-kendaraan"
	ogImage={data.seo?.og_image_url || heroImage}
	jsonLd={[breadcrumbJsonLd]}
/>

<div bind:this={containerEl} class="bg-white">
	<!-- 1. HERO SECTION -->
	<section
		aria-labelledby="bpkb-hero-title"
		class="relative overflow-hidden border-b border-[#171b19]/8 bg-gradient-to-b from-white via-[#fbfcfb] to-[#f4f8f6] pt-10 pb-16 lg:pt-14 lg:pb-20"
	>
		<div
			class="pointer-events-none absolute -top-24 right-0 h-[440px] w-[440px] rounded-full bg-[radial-gradient(circle,rgba(30,107,80,0.08)_0%,rgba(200,169,107,0.06)_45%,transparent_72%)]"
			aria-hidden="true"
		></div>

		<div class="gin-container relative">
			<!-- Breadcrumb -->
			<nav
				aria-label="Breadcrumb"
				data-hero-item
				class="mb-8 flex flex-wrap items-center gap-2 text-xs text-[#58635e]"
			>
				<a href="/" class="font-medium transition-colors hover:text-[#1e6b50]">Beranda</a>
				<ChevronRight class="h-3.5 w-3.5 opacity-60" />
				<span>Produk dan Layanan</span>
				<ChevronRight class="h-3.5 w-3.5 opacity-60" />
				<span class="font-semibold text-[#1e6b50]">Gadai Kendaraan</span>
			</nav>

			<div class="grid items-center gap-10 lg:grid-cols-12 lg:gap-12">
				<!-- Left Copy -->
				<div class="lg:col-span-6">
					<div data-hero-item>
						<SectionEyebrow label="LAYANAN KAMI" />
					</div>

					<h1
						id="bpkb-hero-title"
						data-hero-item
						class="mt-4 text-4xl leading-[1.08] font-bold tracking-[-0.03em] text-[#171b19] sm:text-5xl lg:text-[3.35rem]"
					>
						{serviceTitle}
					</h1>

					<p
						data-hero-item
						class="mt-5 max-w-xl text-base leading-relaxed text-[#58635e] sm:text-lg"
					>
						{data.service?.short_description ||
							'Penuhi kebutuhanmu dengan cepat dengan gadai kendaraan Anda, baik motor atau mobil.'}
					</p>

					<div data-hero-item class="mt-8 flex flex-wrap items-center gap-3.5">
						<a
							href="#simulasi"
							class="group inline-flex items-center gap-2 rounded-full bg-[#1e6b50] px-6 py-3.5 text-sm font-semibold text-white shadow-[0_12px_28px_rgba(30,107,80,0.22)] transition-all duration-300 hover:-translate-y-0.5 hover:bg-[#15513c]"
						>
							<Calculator class="h-4 w-4 text-[#e6d3a7]" />
							<span>Hitung Simulasi</span>
						</a>

						<a
							href="#pengajuan"
							class="inline-flex items-center gap-2 rounded-full border border-[#c8a96b] bg-white px-6 py-3.5 text-sm font-semibold text-[#171b19] shadow-xs transition-all duration-300 hover:-translate-y-0.5 hover:border-[#1e6b50] hover:bg-[#eef5f2] hover:text-[#1e6b50]"
						>
							<ClipboardCheck class="h-4 w-4 text-[#1e6b50]" />
							<span>Cara Pengajuan</span>
						</a>
					</div>
				</div>

				<!-- Right Product Visual -->
				<div data-hero-visual class="lg:col-span-6">
					<div
						class="group relative mx-auto max-w-[540px] overflow-hidden rounded-[2rem] border border-[#171b19]/8 bg-white p-6 shadow-[0_24px_60px_-24px_rgba(15,53,40,0.16)] sm:p-8"
					>
						<img
							src={heroImage}
							alt="Mobil dan motor layanan Gadai Kendaraan Gadai Intira Nusantara"
							fetchpriority="high"
							class="aspect-[16/11] w-full object-contain transition-transform duration-700 ease-out group-hover:scale-[1.03]"
						/>
					</div>
				</div>
			</div>
		</div>
	</section>

	<!-- 2. TENTANG PRODUK (Editorial Clean Layout) -->
	<section aria-labelledby="about-bpkb-title" class="py-16 lg:py-24">
		<div class="gin-container">
			<div data-reveal class="mx-auto max-w-3xl text-center">
				<div class="flex justify-center">
					<SectionEyebrow label="Tentang Produk" />
				</div>
				<h2
					id="about-bpkb-title"
					class="mt-3 text-3xl leading-[1.15] font-bold tracking-[-0.025em] text-[#171b19] sm:text-4xl"
				>
					Gadai Kendaraan di Gadai Intira Nusantara
				</h2>
				<p class="mt-5 text-base leading-relaxed text-[#58635e] sm:text-lg">
					Gadai Kendaraan adalah kredit dengan sistem gadai untuk kebutuhan konsumtif maupun
					produktif dengan barang jaminan berupa Kendaraan baik motor ataupun mobil beserta BPKB dan
					STNK yang sah.
				</p>
			</div>
		</div>
	</section>

	<!-- 3. PRODUK YANG KAMI TERIMA (2 Large Cards) -->
	<section
		aria-labelledby="accepted-vehicles-title"
		class="border-y border-[#171b19]/8 bg-[#faf8f4] py-16 lg:py-24"
	>
		<div class="gin-container">
			<div data-reveal class="max-w-2xl">
				<SectionEyebrow label="Kategori Jaminan" />
				<h2
					id="accepted-vehicles-title"
					class="mt-3 text-3xl leading-[1.15] font-bold tracking-[-0.025em] text-[#171b19] sm:text-4xl"
				>
					Produk yang Kami Terima
				</h2>
			</div>

			<div class="mt-10 grid gap-6 md:grid-cols-2">
				{#each acceptedVehicles as item, idx (item.name)}
					{@const Icon = item.icon}
					<article
						data-reveal
						data-reveal-delay={idx * 0.08}
						class="group flex items-center gap-6 rounded-3xl border border-[#171b19]/10 bg-white p-8 shadow-[0_12px_32px_-16px_rgba(23,27,25,0.08)] transition-all duration-300 hover:-translate-y-1 hover:border-[#1e6b50]/35 hover:shadow-[0_24px_52px_-18px_rgba(15,53,40,0.16)] sm:p-10"
					>
						<span
							class="flex h-16 w-16 shrink-0 items-center justify-center rounded-2xl bg-[#eef5f2] text-[#1e6b50] transition-all duration-300 group-hover:scale-105 group-hover:bg-[#1e6b50] group-hover:text-[#e6d3a7]"
						>
							<Icon class="h-8 w-8" />
						</span>
						<div>
							<span class="font-mono text-xs font-bold tracking-wider text-[#c8a96b]">
								0{idx + 1}
							</span>
							<h3 class="mt-1 text-2xl font-bold tracking-tight text-[#171b19]">
								{item.name}
							</h3>
						</div>
					</article>
				{/each}
			</div>
		</div>
	</section>

	<!-- 4. CARA PENGAJUAN (#pengajuan) & SIMULASI (#simulasi) -->
	<section id="pengajuan" aria-labelledby="pengajuan-bpkb-title" class="py-16 lg:py-24">
		<div class="gin-container">
			<div data-reveal class="max-w-2xl">
				<SectionEyebrow label="Prosedur" />
				<h2
					id="pengajuan-bpkb-title"
					class="mt-3 text-3xl leading-[1.15] font-bold tracking-[-0.025em] text-[#171b19] sm:text-4xl"
				>
					Cara Pengajuan
				</h2>
			</div>

			<div class="mt-8 grid gap-5 md:grid-cols-3">
				{#each steps as step, idx (step.num)}
					<article
						data-reveal
						data-reveal-delay={idx * 0.08}
						class="rounded-3xl border border-[#171b19]/10 bg-[#f6f8f7] p-6 sm:p-7"
					>
						<span class="font-mono text-xs font-bold tracking-wider text-[#c8a96b]">
							{step.num}
						</span>
						<h3 class="mt-3 text-lg font-bold text-[#171b19]">{step.title}</h3>
						<p class="mt-2 text-sm leading-relaxed text-[#58635e]">{step.desc}</p>
					</article>
				{/each}
			</div>

			<!-- Anchor #simulasi -->
			<div
				id="simulasi"
				data-reveal
				class="mt-10 flex flex-col items-start justify-between gap-5 rounded-3xl border border-[#1e6b50]/15 bg-[#eef5f2]/70 p-6 sm:flex-row sm:items-center sm:p-8"
			>
				<div>
					<h3 class="text-xl font-bold tracking-tight text-[#171b19]">
						Hitung Simulasi Gadai Kendaraan
					</h3>
					<p class="mt-1 text-sm text-[#58635e]">
						Gunakan kalkulator simulasi resmi GIN untuk melihat estimasi nilai taksiran.
					</p>
				</div>
				<a
					href="/simulasi?kategori=kendaraan"
					class="group inline-flex shrink-0 items-center gap-2 rounded-full bg-[#1e6b50] px-6 py-3 text-sm font-semibold text-white shadow-sm transition-all hover:bg-[#15513c]"
				>
					<span>Buka Simulasi Gadai</span>
					<ArrowRight class="h-4 w-4 transition-transform duration-200 group-hover:translate-x-1" />
				</a>
			</div>
		</div>
	</section>

	<!-- 5. CTA WHATSAPP -->
	<section aria-labelledby="wa-bpkb-cta-title" class="pb-16 lg:pb-24">
		<div class="gin-container">
			<div
				data-reveal
				class="relative overflow-hidden rounded-[2rem] border border-[#1e6b50]/15 bg-gradient-to-br from-[#0f3528] via-[#154836] to-[#1e6b50] p-8 text-white shadow-[0_24px_60px_-20px_rgba(15,53,40,0.34)] sm:p-12"
			>
				<div
					class="pointer-events-none absolute -top-20 -right-20 h-64 w-64 rounded-full border border-[#c8a96b]/20"
					aria-hidden="true"
				></div>

				<div
					class="relative flex flex-col items-start justify-between gap-6 md:flex-row md:items-center"
				>
					<div>
						<h2
							id="wa-bpkb-cta-title"
							class="text-2xl font-bold tracking-tight text-white sm:text-3xl"
						>
							Barangmu Tidak Ada di Daftar?
						</h2>
						<p class="mt-2 text-sm text-white/85 sm:text-base">
							Kami bisa bantu! Chat kami di WhatsApp kapan saja.
						</p>
					</div>

					<a
						href={`https://wa.me/${waNumber}`}
						target="_blank"
						rel="noreferrer noopener"
						class="inline-flex shrink-0 items-center gap-2.5 rounded-full bg-white px-7 py-3.5 text-sm font-bold text-[#0f3528] shadow-md transition-all duration-300 hover:-translate-y-0.5 hover:bg-[#f5efe2]"
					>
						<MessageCircle class="h-4 w-4 text-[#1e6b50]" />
						<span>Chat WA</span>
					</a>
				</div>
			</div>
		</div>
	</section>
</div>
