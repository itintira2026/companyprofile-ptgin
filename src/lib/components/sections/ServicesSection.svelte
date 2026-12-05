<script lang="ts">
	import { ArrowRight, ShieldAlert } from '@lucide/svelte';
	import SectionEyebrow from '#lib/components/ui/SectionEyebrow.svelte';
	import {
		DEFAULT_ELECTRONICS_IMAGE_URL,
		DEFAULT_VEHICLE_IMAGE_URL
	} from '#lib/data/verified-defaults.js';
	import type { ServiceRecord } from '#lib/types/cms.js';

	interface Props {
		services: ServiceRecord[];
	}

	let { services }: Props = $props();

	function getServiceImage(service: ServiceRecord, idx: number): string {
		if (service.image_url && !service.image_url.includes('images.unsplash.com')) {
			return service.image_url;
		}
		if (service.slug.includes('kendaraan') || idx === 1) {
			return DEFAULT_VEHICLE_IMAGE_URL;
		}
		return DEFAULT_ELECTRONICS_IMAGE_URL;
	}
</script>

<section
	id="layanan"
	aria-labelledby="services-title"
	class="border-y border-[#171b19]/8 bg-[#f6f8f7] py-14 lg:py-20"
>
	<div class="gin-container">
		<!-- Compact Section Header -->
		<div
			data-reveal
			class="mb-8 flex flex-col justify-between gap-4 sm:flex-row sm:items-end lg:mb-10"
		>
			<div class="max-w-xl">
				<SectionEyebrow label="Layanan Kami" />
				<h2
					id="services-title"
					class="mt-2.5 text-2xl leading-[1.15] font-bold tracking-[-0.025em] text-[#171b19] sm:text-3xl"
				>
					Solusi yang dekat dengan kebutuhan Anda.
				</h2>
				<p class="mt-2.5 text-xs leading-relaxed text-[#58635e] sm:text-sm">
					Layanan gadai elektronik dan kendaraan melalui pemeriksaan fisik langsung di cabang resmi
					GIN.
				</p>
			</div>

			<div
				class="inline-flex shrink-0 items-center gap-2 self-start rounded-full border border-[#c8a96b]/45 bg-[#f5efe2]/85 px-3.5 py-1.5 text-[11px] font-semibold text-[#6f5320] sm:self-auto"
			>
				<ShieldAlert class="h-3.5 w-3.5 text-[#8c6b2d]" />
				<span>Emas tidak diterima.</span>
			</div>
		</div>

		<!-- Compact Full-Bleed Image Cards -->
		<div class="grid gap-5 md:grid-cols-2">
			{#each services as service, idx (service.id)}
				{@const imageUrl = getServiceImage(service, idx)}
				<article
					data-reveal
					data-reveal-delay={idx * 0.08}
					class="group relative aspect-[16/10] w-full overflow-hidden rounded-3xl border border-[#171b19]/10 bg-white shadow-[0_12px_32px_-16px_rgba(23,27,25,0.12)] transition-all duration-300 hover:-translate-y-1 hover:border-[#1e6b50]/35 hover:shadow-[0_24px_48px_-18px_rgba(15,53,40,0.18)] sm:aspect-[16/9]"
				>
					<!-- Full-bleed white-studio product asset -->
					<img
						src={imageUrl}
						alt={`Ilustrasi layanan ${service.title} Gadai Intira Nusantara`}
						loading="lazy"
						decoding="async"
						class="absolute inset-0 h-full w-full object-cover object-center transition-transform duration-700 ease-out group-hover:scale-105"
					/>

					<!-- Clean white bottom fade so text is sharp over white-bg studio imagery -->
					<div
						class="pointer-events-none absolute inset-x-0 bottom-0 h-[58%] bg-gradient-to-t from-white via-white/92 to-transparent"
						aria-hidden="true"
					></div>

					<!-- Compact bottom text & CTA -->
					<div class="relative z-10 flex h-full flex-col justify-end p-5 sm:p-6">
						<h3 class="text-lg font-bold tracking-tight text-[#171b19] sm:text-xl">
							{service.title}
						</h3>
						<p class="mt-1 line-clamp-2 text-xs leading-relaxed text-[#58635e] sm:text-[13px]">
							{service.short_description}
						</p>
						<a
							href={service.cta_href || '/simulasi'}
							class="mt-3 inline-flex w-fit items-center gap-1.5 text-xs font-semibold text-[#1e6b50] transition-colors group-hover:text-[#15513c]"
						>
							<span>{service.cta_label || 'Pelajari Selengkapnya'}</span>
							<ArrowRight
								class="h-3.5 w-3.5 transition-transform duration-200 group-hover:translate-x-1"
							/>
						</a>
					</div>
				</article>
			{/each}
		</div>
	</div>
</section>
