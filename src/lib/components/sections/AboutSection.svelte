<script lang="ts">
	import { ArrowRight, Users } from '@lucide/svelte';
	import SectionEyebrow from '#lib/components/ui/SectionEyebrow.svelte';
	import TypeWriter from '#lib/components/ui/TypeWriter.svelte';
	import type { CompanyProfileRecord } from '#lib/types/cms.js';

	interface Props {
		profile: CompanyProfileRecord;
		primaryValue: string;
	}

	let { profile, primaryValue }: Props = $props();
</script>

<section id="tentang" aria-labelledby="about-title" class="relative py-16 lg:py-24">
	<div class="gin-container">
		<div data-reveal class="grid items-center gap-10 lg:grid-cols-12 lg:gap-14">
			<!-- Left: Clean emblem image only (no card, no backdrop, no badges) + Company Name -->
			<div class="flex flex-col items-center justify-center text-center lg:col-span-5">
				<img
					src="/logointira.png"
					alt="Logo Resmi PT Gadai Intira Nusantara"
					loading="lazy"
					decoding="async"
					class="h-48 w-48 object-contain sm:h-56 sm:w-56"
				/>
				<p class="mt-5 text-base font-bold tracking-tight text-[#171b19] sm:text-lg">
					PT Gadai Intira Nusantara
				</p>
			</div>

			<!-- Right: Editorial Story with Typewriter Effect + Primary Value -->
			<div class="lg:col-span-7">
				<SectionEyebrow label="Tentang Kami" />

				<h2
					id="about-title"
					class="mt-3 text-3xl leading-[1.12] font-bold tracking-[-0.025em] text-[#171b19] sm:text-4xl lg:text-[2.5rem]"
				>
					{profile.company_name}
				</h2>

				<TypeWriter
					text={profile.short_description}
					speed={20}
					class="mt-5 text-base leading-relaxed text-[#58635e] sm:text-[1.0625rem]"
				/>

				<!-- Primary Company Value Editorial Block -->
				<div class="mt-7 rounded-3xl border border-[#171b19]/8 bg-[#f6f8f7] p-5 sm:p-6">
					<div class="flex items-start gap-4">
						<div
							class="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-[#1e6b50] text-[#e6d3a7] shadow-sm"
						>
							<Users class="h-5 w-5" />
						</div>
						<div>
							<p class="text-[11px] font-bold tracking-[0.14em] text-[#1e6b50] uppercase">
								Nilai Inti Perusahaan
							</p>
							<blockquote
								class="mt-1 text-base leading-snug font-semibold tracking-tight text-[#171b19] sm:text-lg"
							>
								“{primaryValue}”
							</blockquote>
						</div>
					</div>
				</div>

				<div class="mt-7 flex flex-wrap items-center gap-4">
					<a
						href="/tentang-kami"
						class="group inline-flex items-center gap-2.5 rounded-full bg-[#1e6b50] px-6 py-3 text-sm font-semibold text-white shadow-[0_12px_26px_rgba(30,107,80,0.2)] transition-all duration-300 hover:-translate-y-0.5 hover:bg-[#15513c]"
					>
						<span>Kenali Lebih Lanjut</span>
						<ArrowRight
							class="h-4 w-4 transition-transform duration-200 group-hover:translate-x-1"
						/>
					</a>
					<a
						href="/cabang"
						class="inline-flex items-center gap-2 rounded-full border border-[#171b19]/12 bg-white px-6 py-3 text-sm font-semibold text-[#171b19] transition-colors hover:border-[#1e6b50] hover:text-[#1e6b50]"
					>
						Lihat Jaringan Cabang
					</a>
				</div>
			</div>
		</div>
	</div>
</section>
