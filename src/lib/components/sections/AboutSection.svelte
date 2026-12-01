<script lang="ts">
	import { ArrowRight, Play, Users } from '@lucide/svelte';
	import SectionEyebrow from '#lib/components/ui/SectionEyebrow.svelte';
	import type { CompanyProfileRecord } from '#lib/types/cms.js';

	interface Props {
		profile: CompanyProfileRecord;
		primaryValue: string;
	}

	let { profile, primaryValue }: Props = $props();
</script>

<section id="tentang" aria-labelledby="about-title" class="py-16 lg:py-24">
	<div class="gin-container">
		<div
			data-reveal
			class="grid items-center gap-8 lg:grid-cols-12 lg:gap-10"
		>
			<!-- Left: Real building photo (+ optional video link only if verified URL exists) -->
			<div class="lg:col-span-5">
				<div class="group relative overflow-hidden rounded-3xl border border-[#171b19]/10 bg-[#eef5f2] shadow-[0_18px_44px_rgba(23,27,25,0.08)]">
					<img
						src={profile.about_image_url || '/foto-cabang/perdagangan.jpg'}
						alt="Kantor layanan Gadai Intira Nusantara"
						loading="lazy"
						decoding="async"
						class="aspect-[16/10] w-full object-cover transition-transform duration-500 group-hover:scale-[1.03]"
					/>

					{#if profile.about_video_url}
						<a
							href={profile.about_video_url}
							target="_blank"
							rel="noreferrer noopener"
							aria-label="Putar video profil Gadai Intira Nusantara"
							class="absolute inset-0 flex items-center justify-center bg-[#171b19]/25 transition-colors hover:bg-[#171b19]/35"
						>
							<span class="flex h-16 w-16 items-center justify-center rounded-full bg-white text-[#1e6b50] shadow-xl transition-transform group-hover:scale-105">
								<Play class="ml-0.5 h-6 w-6 fill-current" />
							</span>
						</a>
					{/if}
				</div>
			</div>

			<!-- Center: Editorial description -->
			<div class="lg:col-span-4">
				<SectionEyebrow label="Tentang Kami" />
				<h2
					id="about-title"
					class="mt-3 text-2xl font-bold tracking-tight text-[#171b19] sm:text-3xl"
				>
					{profile.company_name}
				</h2>
				<p class="mt-3.5 text-sm leading-relaxed text-[#58635e] sm:text-base">
					{profile.short_description}
				</p>

				<div class="mt-6">
					<a
						href="/tentang-kami"
						class="inline-flex items-center gap-2 rounded-full bg-[#1e6b50] px-5 py-3 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-[#15513c]"
					>
						<span>Kenali Lebih Lanjut</span>
						<ArrowRight class="h-4 w-4" />
					</a>
				</div>
			</div>

			<!-- Right: Verified company value statement -->
			<div class="lg:col-span-3">
				<div
					class="flex flex-col items-start rounded-3xl border border-[#c8a96b]/30 bg-[#f6f8f7] p-6 sm:p-7 lg:border-l lg:border-[#171b19]/10 lg:bg-transparent lg:py-4 lg:pr-0 lg:pl-8 lg:rounded-none lg:border-y-0 lg:border-r-0"
				>
					<div
						class="mb-4 flex h-12 w-12 items-center justify-center rounded-2xl bg-[#f5efe2] text-[#c8a96b]"
					>
						<Users class="h-6 w-6" />
					</div>
					<p class="text-xs font-bold tracking-[0.12em] text-[#1e6b50] uppercase">
						Nilai Perusahaan
					</p>
					<blockquote class="mt-2 text-lg leading-snug font-semibold text-[#171b19]">
						“{primaryValue}”
					</blockquote>
				</div>
			</div>
		</div>
	</div>
</section>
