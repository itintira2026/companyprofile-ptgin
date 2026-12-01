<script lang="ts">
	import { ArrowRight, Car, Laptop, ShieldAlert } from '@lucide/svelte';
	import SectionEyebrow from '#lib/components/ui/SectionEyebrow.svelte';
	import type { ServiceRecord } from '#lib/types/cms.js';

	interface Props {
		services: ServiceRecord[];
	}

	let { services }: Props = $props();
</script>

<section
	id="layanan"
	aria-labelledby="services-title"
	class="border-y border-[#171b19]/8 bg-[#f6f8f7] py-16 lg:py-24"
>
	<div class="gin-container grid items-center gap-10 lg:grid-cols-12">
		<div data-reveal class="lg:col-span-4">
			<SectionEyebrow label="Layanan Kami" />
			<h2
				id="services-title"
				class="mt-3 text-3xl leading-tight font-bold tracking-tight text-[#171b19] sm:text-4xl"
			>
				Solusi yang dekat dengan kebutuhan Anda.
			</h2>
			<p class="mt-4 text-sm leading-relaxed text-[#58635e] sm:text-base">
				GIN melayani gadai barang elektronik dan kendaraan melalui cabang resmi. Penerimaan dan
				penilaian akhir ditentukan setelah pemeriksaan fisik sesuai kebijakan perusahaan.
			</p>
			<div
				class="mt-5 inline-flex items-center gap-2 rounded-xl border border-[#c8a96b]/40 bg-[#f5efe2]/70 px-3.5 py-2 text-xs font-semibold text-[#171b19]"
			>
				<ShieldAlert class="h-4 w-4 text-[#8c6b2d]" />
				<span>Emas tidak diterima.</span>
			</div>
		</div>

		<div class="grid gap-5 sm:grid-cols-2 lg:col-span-8">
			{#each services as service, idx (service.id)}
				{@const isVehicle = service.slug.includes('kendaraan')}
				<article
					data-reveal
					data-reveal-delay={idx * 0.1}
					class="group flex flex-col justify-between rounded-3xl border border-[#171b19]/10 bg-white p-6 shadow-[0_12px_32px_rgba(23,27,25,0.04)] transition-all duration-300 hover:-translate-y-1 hover:border-[#1e6b50]/35 hover:shadow-[0_22px_48px_rgba(30,107,80,0.08)] sm:p-7"
				>
					<div>
						<div class="mb-6 flex items-center justify-between">
							{#if service.image_url}
								<img
									src={service.image_url}
									alt={service.title}
									loading="lazy"
									class="h-16 w-24 rounded-2xl object-cover"
								/>
							{:else}
								<div
									class="flex h-16 w-16 items-center justify-center rounded-2xl bg-[#eef5f2] text-[#1e6b50] transition-colors duration-300 group-hover:bg-[#1e6b50] group-hover:text-white"
								>
									{#if isVehicle}
										<Car class="h-8 w-8" />
									{:else}
										<Laptop class="h-8 w-8" />
									{/if}
								</div>
							{/if}

							<span class="text-xs font-bold tracking-widest text-[#c8a96b]">
								0{idx + 1}
							</span>
						</div>

						<h3 class="text-xl font-bold tracking-tight text-[#171b19]">
							{service.title}
						</h3>
						<p class="mt-2.5 text-sm leading-relaxed text-[#58635e]">
							{service.short_description}
						</p>
						<p class="mt-3 text-xs leading-relaxed text-[#58635e]/85">
							{service.full_description}
						</p>
					</div>

					<a
						href={service.cta_href || '/simulasi'}
						class="mt-6 inline-flex items-center gap-2 text-sm font-semibold text-[#1e6b50] transition-colors group-hover:text-[#15513c]"
					>
						<span>{service.cta_label || 'Pelajari Selengkapnya'}</span>
						<ArrowRight class="h-4 w-4 transition-transform duration-200 group-hover:translate-x-1" />
					</a>
				</article>
			{/each}
		</div>
	</div>
</section>
