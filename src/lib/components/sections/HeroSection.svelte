<script lang="ts">
	import { ArrowRight, Download, MapPin, ShieldCheck } from '@lucide/svelte';

	interface Props {
		branchCount: number;
		serviceRegion: string;
	}

	let { branchCount, serviceRegion }: Props = $props();
</script>

<section
	id="beranda"
	aria-labelledby="hero-title"
	class="hero relative overflow-hidden bg-gradient-to-b from-white via-[#fbfcfb] to-[#f4f8f6] pt-10 pb-14 lg:pt-14 lg:pb-20"
>
	<div
		class="pointer-events-none absolute -top-24 right-0 h-[480px] w-[480px] rounded-full bg-[radial-gradient(circle,rgba(30,107,80,0.09)_0%,rgba(200,169,107,0.06)_45%,transparent_72%)]"
		aria-hidden="true"
	></div>

	<div class="gin-container relative grid items-center gap-12 lg:grid-cols-12 lg:gap-10">
		<div class="lg:col-span-6">
			<div data-hero-item class="mb-5 inline-flex items-center gap-2 rounded-full border border-[#1e6b50]/15 bg-[#eef5f2] px-3.5 py-1.5 text-xs font-semibold text-[#1e6b50]">
				<ShieldCheck class="h-3.5 w-3.5 text-[#c8a96b]" />
				<span>Gadai Elektronik &amp; Kendaraan Terpercaya</span>
			</div>

			<h1
				id="hero-title"
				data-hero-item
				class="text-4xl leading-[1.08] font-bold tracking-[-0.03em] text-[#171b19] sm:text-5xl lg:text-[3.35rem]"
			>
				Solusi Dana Cepat,<br />
				<span class="text-[#1e6b50]">Lebih Dekat dengan Anda.</span>
			</h1>

			<p
				data-hero-item
				class="mt-5 max-w-xl text-base leading-relaxed text-[#58635e] sm:text-lg"
			>
				Layanan gadai elektronik dan kendaraan dengan jaringan cabang yang mudah dijangkau di
				{serviceRegion}. Proses transparan dengan pemeriksaan fisik langsung di cabang resmi GIN.
			</p>

			<div data-hero-item class="mt-8 flex flex-wrap items-center gap-3.5">
				<a
					href="#gaspol"
					class="inline-flex items-center gap-2.5 rounded-full bg-[#1e6b50] px-6 py-3.5 text-sm font-semibold text-white shadow-[0_12px_28px_rgba(30,107,80,0.22)] transition-all duration-200 hover:-translate-y-0.5 hover:bg-[#15513c]"
				>
					<Download class="h-4 w-4" />
					<span>Download GASPOL</span>
				</a>

				<a
					href="/simulasi"
					class="inline-flex items-center gap-2 rounded-full border border-[#c8a96b] bg-white px-6 py-3.5 text-sm font-semibold text-[#171b19] shadow-sm transition-all duration-200 hover:-translate-y-0.5 hover:border-[#1e6b50] hover:bg-[#eef5f2] hover:text-[#1e6b50]"
				>
					<span>Simulasi Gadai</span>
					<ArrowRight class="h-4 w-4 text-[#1e6b50]" />
				</a>
			</div>

			<div
				data-hero-item
				class="mt-9 flex flex-wrap items-center gap-x-5 gap-y-2 border-t border-[#171b19]/10 pt-5 text-xs font-semibold tracking-[0.08em] text-[#171b19]/80 uppercase"
			>
				<span class="inline-flex items-center gap-2">
					<MapPin class="h-4 w-4 text-[#1e6b50]" />
					{branchCount} CABANG RESMI
				</span>
				<span class="hidden h-4 w-px bg-[#171b19]/20 sm:block" aria-hidden="true"></span>
				<span>{serviceRegion}</span>
				<span class="hidden h-4 w-px bg-[#171b19]/20 sm:block" aria-hidden="true"></span>
				<span class="font-medium tracking-normal text-[#58635e] normal-case">
					Emas tidak diterima.
				</span>
			</div>
		</div>

		<div data-hero-visual class="relative lg:col-span-6">
			<div class="relative mx-auto max-w-[540px] pt-4 pb-2">
				<!-- Architectural emerald & gold backdrop card -->
				<div
					class="absolute -inset-x-3 top-10 bottom-2 rounded-[2rem] bg-gradient-to-br from-[#1e6b50]/12 via-[#eef5f2] to-[#c8a96b]/18"
					aria-hidden="true"
				></div>

				<!-- Real GIN building photograph layered on the right -->
				<div
					class="relative ml-auto w-[76%] overflow-hidden rounded-[1.75rem] border border-white/80 bg-white shadow-[0_24px_60px_rgba(23,27,25,0.14)] sm:w-[72%]"
				>
					<img
						src="/foto-cabang/perdagangan.jpg"
						alt="Gedung cabang resmi Gadai Intira Nusantara (GIN) KCK Perdagangan"
						fetchpriority="high"
						class="aspect-[4/4.3] w-full object-cover object-center"
					/>
					<div
						class="absolute inset-0 bg-gradient-to-t from-[#0f3528]/55 via-transparent to-transparent"
						aria-hidden="true"
					></div>
					<div class="absolute right-4 bottom-4 left-4 flex items-center justify-between text-white">
						<div>
							<p class="text-[10px] font-semibold tracking-widest text-[#e6d3a7] uppercase">
								Jaringan Resmi
							</p>
							<p class="text-sm font-semibold">GIN KCK Perdagangan</p>
						</div>
					</div>
				</div>

				<!-- Official GASPOL phone showcase overlapping cleanly on the left -->
				<div
					class="relative z-10 -mt-56 w-[56%] max-w-[265px] sm:-mt-72 sm:w-[50%]"
				>
					<img
						src="/gaspolnobg.png"
						alt="Tampilan aplikasi mobile GASPOL by INTIRA"
						fetchpriority="high"
						class="h-auto w-full drop-shadow-[0_28px_42px_rgba(23,27,25,0.26)]"
					/>
				</div>
			</div>
		</div>
	</div>
</section>
