<script lang="ts">
	import { ArrowRight, Download } from '@lucide/svelte';
	import { fade, fly } from 'svelte/transition';
	import { cubicOut } from 'svelte/easing';
	import type { BranchRecord } from '#lib/types/cms.js';
	import { cn } from '#lib/utils/cn.js';

	interface Props {
		branches: BranchRecord[];
		serviceRegion: string;
	}

	interface HeroSlide {
		id: string;
		name: string;
		image: string;
		alt: string;
	}

	let { branches, serviceRegion }: Props = $props();

	const AUTOPLAY_MS = 3500;

	// Order 10 branch slides so /foto-cabang/teluk-dalam.jpg is ALWAYS the first (default) slide
	let slides = $derived.by<HeroSlide[]>(() => {
		const mapped = branches.map((b) => ({
			id: b.id,
			name: b.name,
			image: b.image_url,
			alt: `Gedung cabang resmi Gadai Intira Nusantara — ${b.name}`
		}));

		const telukIdx = mapped.findIndex((s) => s.image.includes('teluk-dalam'));
		if (telukIdx > 0) {
			const [teluk] = mapped.splice(telukIdx, 1);
			mapped.unshift(teluk);
		}

		return mapped.slice(0, 10);
	});

	let activeIndex = $state(0);
	let direction = $state<1 | -1>(1);
	let isPaused = $state(false);
	let reducedMotion = $state(false);
	let dragging = $state(false);
	let pikoActive = $state(false);
	let startX = 0;

	function wrap(index: number, total: number): number {
		return total ? ((index % total) + total) % total : 0;
	}

	function goNext() {
		if (slides.length <= 1) return;
		direction = 1;
		activeIndex = wrap(activeIndex + 1, slides.length);
	}

	function goPrev() {
		if (slides.length <= 1) return;
		direction = -1;
		activeIndex = wrap(activeIndex - 1, slides.length);
	}

	function handlePointerDown(e: PointerEvent) {
		if (slides.length <= 1) return;
		dragging = true;
		startX = e.clientX;
	}

	function handlePointerUp(e: PointerEvent) {
		if (!dragging) return;
		const deltaX = e.clientX - startX;
		dragging = false;
		if (Math.abs(deltaX) <= 10) {
			goNext();
		} else if (Math.abs(deltaX) > 45) {
			if (deltaX < 0) goNext();
			else goPrev();
		}
	}

	$effect(() => {
		if (typeof window === 'undefined') return;
		const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
		reducedMotion = mq.matches;
		const onChange = (ev: MediaQueryListEvent) => {
			reducedMotion = ev.matches;
		};
		mq.addEventListener('change', onChange);
		return () => mq.removeEventListener('change', onChange);
	});

	$effect(() => {
		if (
			typeof window === 'undefined' ||
			reducedMotion ||
			isPaused ||
			dragging ||
			slides.length <= 1
		) {
			return;
		}
		const timer = window.setInterval(() => {
			goNext();
		}, AUTOPLAY_MS);
		return () => window.clearInterval(timer);
	});

	let currentSlide = $derived(slides[wrap(activeIndex, slides.length)] ?? slides[0] ?? null);
	let nextSlide = $derived(slides[wrap(activeIndex + 1, slides.length)] ?? currentSlide);
</script>

<section
	id="beranda"
	aria-labelledby="hero-title"
	class="hero relative overflow-hidden bg-gradient-to-b from-white via-[#fcfdfc] to-[#f4f8f6] pt-10 pb-16 lg:pt-16 lg:pb-24"
>
	<!-- Subtle architectural background grid & ambient emerald/gold glow -->
	<div
		class="pointer-events-none absolute inset-0 opacity-[0.35]"
		style="background-image: linear-gradient(to right, rgba(30,107,80,0.05) 1px, transparent 1px), linear-gradient(to bottom, rgba(30,107,80,0.05) 1px, transparent 1px); background-size: 64px 64px;"
		aria-hidden="true"
	></div>
	<div
		data-parallax-hero-bg
		class="pointer-events-none absolute -top-28 right-0 h-[560px] w-[560px] rounded-full bg-[radial-gradient(circle,rgba(30,107,80,0.10)_0%,rgba(200,169,107,0.08)_42%,transparent_72%)]"
		aria-hidden="true"
	></div>

	<div class="gin-container relative grid items-center gap-12 lg:grid-cols-12 lg:gap-10">
		<!-- Left Editorial Column -->
		<div data-parallax-hero-copy class="lg:col-span-6">
			<h1
				id="hero-title"
				data-hero-item
				class="text-4xl leading-[1.06] font-bold tracking-[-0.035em] text-[#171b19] sm:text-5xl lg:text-[3.6rem]"
			>
				Solusi Dana Cepat,<br />
				<span
					class="bg-gradient-to-r from-[#1e6b50] via-[#15513c] to-[#1e6b50] bg-clip-text text-transparent"
				>
					Lebih Dekat dengan Anda.
				</span>
			</h1>

			<p
				data-hero-item
				class="mt-6 max-w-xl text-base leading-relaxed text-[#58635e] sm:text-[1.0625rem]"
			>
				Layanan gadai elektronik dan kendaraan melalui jaringan cabang resmi di {serviceRegion}.
				Proses transparan, aman, dan profesional dengan pemeriksaan fisik langsung di cabang GIN.
			</p>

			<div data-hero-item class="mt-8 flex flex-wrap items-center gap-3.5">
				<a
					href="#gaspol"
					class="group inline-flex items-center gap-2.5 rounded-full bg-[#1e6b50] px-7 py-3.5 text-sm font-semibold text-white shadow-[0_14px_30px_rgba(30,107,80,0.24)] transition-all duration-300 hover:-translate-y-0.5 hover:bg-[#15513c] hover:shadow-[0_18px_36px_rgba(30,107,80,0.3)]"
				>
					<Download class="h-4 w-4 transition-transform duration-300 group-hover:translate-y-0.5" />
					<span>Download GASPOL</span>
				</a>

				<a
					href="/simulasi"
					class="group inline-flex items-center gap-2.5 rounded-full border border-[#171b19]/15 bg-white px-7 py-3.5 text-sm font-semibold text-[#171b19] shadow-[0_4px_14px_rgba(23,27,25,0.04)] transition-all duration-300 hover:-translate-y-0.5 hover:border-[#1e6b50] hover:bg-[#eef5f2] hover:text-[#1e6b50]"
				>
					<span>Simulasi Gadai</span>
					<ArrowRight
						class="h-4 w-4 text-[#1e6b50] transition-transform duration-300 group-hover:translate-x-1"
					/>
				</a>
			</div>

			<div
				data-hero-item
				class="mt-10 grid max-w-lg grid-cols-3 gap-2.5 border-t border-[#171b19]/10 pt-6 sm:gap-4"
			>
				<div>
					<p class="text-xl font-bold tracking-tight text-[#171b19] sm:text-2xl">
						{branches.length}
					</p>
					<p
						class="mt-0.5 text-[10px] font-semibold tracking-wider text-[#58635e] uppercase sm:text-[11px]"
					>
						Cabang Resmi
					</p>
				</div>
				<div class="border-l border-[#171b19]/10 pl-2.5 sm:pl-4">
					<p class="text-xl font-bold tracking-tight text-[#1e6b50] sm:text-2xl">100%</p>
					<p
						class="mt-0.5 text-[10px] font-semibold tracking-wider text-[#58635e] uppercase sm:text-[11px]"
					>
						Cek Fisik Langsung
					</p>
				</div>
				<div class="border-l border-[#171b19]/10 pl-2.5 sm:pl-4">
					<p class="text-xs leading-snug font-semibold text-[#171b19] sm:text-sm">
						{serviceRegion}
					</p>
					<p class="mt-0.5 text-[10px] text-[#58635e] sm:text-[11px]">Emas tidak diterima</p>
				</div>
			</div>
		</div>

		<!-- Right Column: Svelte Motion Image Slider (10 Branch Photos) -->
		<div data-parallax-hero-visual class="relative lg:col-span-6">
			<div data-hero-visual class="relative mx-auto max-w-[520px] pt-4 pb-2">
				<!-- 2D Stacked Next-Branch Image Backdrop -->
				{#if nextSlide}
					<div
						class="pointer-events-none absolute -inset-x-2 top-8 bottom-4 rotate-[1.75deg] overflow-hidden rounded-[1.75rem] border border-white/75 bg-[#0f3528] shadow-[0_18px_42px_-16px_rgba(15,53,40,0.32)] transition-all duration-500"
						aria-hidden="true"
					>
						<img
							src={nextSlide.image}
							alt=""
							loading="eager"
							decoding="async"
							class="h-full w-full object-cover object-center opacity-80 brightness-90"
						/>
						<div class="absolute inset-0 bg-[#0f3528]/20"></div>
					</div>
				{/if}

				<!-- Interactive Piko Mascot (bottom-left outside card frame, md+ only) -->
				<button
					type="button"
					onclick={() => (pikoActive = !pikoActive)}
					onmouseenter={() => (pikoActive = true)}
					onmouseleave={() => (pikoActive = false)}
					aria-label="Animasi Maskot Piko Gadai Intira Nusantara"
					aria-pressed={pikoActive}
					class={cn(
						'group absolute -bottom-4 -left-4 z-20 hidden cursor-pointer border-0 bg-transparent p-0 focus-visible:outline-none md:block lg:-bottom-6 lg:-left-6',
						!reducedMotion && 'hero-piko-float'
					)}
				>
					{#if pikoActive}
						<span
							class="pointer-events-none absolute -top-7 left-1/2 -translate-x-1/2 rounded-full border border-[#1e6b50]/20 bg-white px-2.5 py-0.5 text-[10px] font-bold whitespace-nowrap text-[#1e6b50] shadow-md"
						>
							Siap Membantu!
						</span>
					{/if}
					<span class="relative block h-24 w-24 lg:h-28 lg:w-28">
						<img
							src="/piko.png"
							alt="Maskot Piko Gadai Intira Nusantara"
							loading="lazy"
							decoding="async"
							class={cn(
								'absolute inset-0 h-full w-full object-contain drop-shadow-[0_14px_24px_rgba(15,53,40,0.22)] transition-all duration-300',
								pikoActive ? 'scale-95 opacity-0' : 'scale-100 opacity-100'
							)}
						/>
						<img
							src="/pikogift.gif"
							alt="Animasi Piko menyapa"
							loading="lazy"
							decoding="async"
							class={cn(
								'absolute inset-0 h-full w-full object-contain drop-shadow-[0_14px_24px_rgba(15,53,40,0.22)] transition-all duration-300',
								pikoActive ? 'scale-105 opacity-100' : 'scale-95 opacity-0'
							)}
						/>
					</span>
				</button>

				<div
					class="relative mx-auto w-full max-w-[490px] select-none"
					role="region"
					aria-roledescription="carousel"
					aria-label="Slideshow 10 Cabang Resmi Gadai Intira Nusantara"
					onmouseenter={() => (isPaused = true)}
					onmouseleave={() => (isPaused = false)}
				>
					<div
						role="group"
						aria-label={currentSlide?.name ?? 'Foto cabang'}
						onpointerdown={handlePointerDown}
						onpointerup={handlePointerUp}
						onpointercancel={() => (dragging = false)}
						class="relative aspect-[4/3] w-full cursor-pointer overflow-hidden rounded-[1.5rem] border border-white/80 bg-[#0f3528] shadow-[0_24px_56px_-20px_rgba(15,53,40,0.4)] active:cursor-grabbing"
					>
						{#if currentSlide}
							{#key currentSlide.id}
								<div
									in:fly={{
										x: reducedMotion ? 0 : direction * 32,
										duration: reducedMotion ? 150 : 350,
										easing: cubicOut
									}}
									out:fade={{ duration: reducedMotion ? 100 : 220 }}
									class="absolute inset-0 h-full w-full will-change-transform"
								>
									<img
										src={currentSlide.image}
										alt={currentSlide.alt}
										draggable="false"
										class="h-full w-full object-cover object-center"
									/>
									<div
										class="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#0b261c]/85 via-[#0b261c]/15 to-transparent"
										aria-hidden="true"
									></div>
									<div class="pointer-events-none absolute right-5 bottom-4 left-24 text-right">
										<p
											class="truncate text-base font-bold tracking-tight text-white drop-shadow-xs sm:text-lg"
										>
											{currentSlide.name}
										</p>
									</div>
								</div>
							{/key}
						{/if}
					</div>
				</div>
			</div>
		</div>
	</div>
</section>

<style>
	@keyframes heroPikoFloat {
		0%,
		100% {
			transform: translateY(0px) rotate(-2deg);
		}
		50% {
			transform: translateY(-7px) rotate(1deg);
		}
	}

	.hero-piko-float {
		animation: heroPikoFloat 3.6s ease-in-out infinite;
		will-change: transform;
	}
</style>
