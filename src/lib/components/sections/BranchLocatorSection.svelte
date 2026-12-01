<script lang="ts">
	import { ArrowRight, ExternalLink, MapPin, MessageCircle, Navigation } from '@lucide/svelte';
	import SectionEyebrow from '#lib/components/ui/SectionEyebrow.svelte';
	import type { BranchRecord } from '#lib/types/cms.js';

	interface Props {
		branches: BranchRecord[];
		serviceRegion: string;
	}

	let { branches, serviceRegion }: Props = $props();

	let selectedSlug = $state<string>('');

	let activeBranch = $derived(
		branches.find((b) => b.slug === selectedSlug) ?? branches[0] ?? null
	);

	// Schematic pin positions inside the Banjarmasin & Sekitarnya interactive selector board
	const pinPositions = [
		{ x: '18%', y: '28%' },
		{ x: '36%', y: '48%' },
		{ x: '62%', y: '34%' },
		{ x: '27%', y: '20%' },
		{ x: '48%', y: '18%' },
		{ x: '54%', y: '62%' },
		{ x: '32%', y: '72%' },
		{ x: '16%', y: '56%' },
		{ x: '24%', y: '40%' },
		{ x: '68%', y: '70%' }
	];
</script>

<section id="cabang" aria-labelledby="branch-title" class="py-16 lg:py-24">
	<div class="gin-container grid items-center gap-10 lg:grid-cols-12">
		<div data-reveal class="lg:col-span-4">
			<SectionEyebrow label="Jaringan Cabang" />
			<h2
				id="branch-title"
				class="mt-3 text-3xl leading-tight font-bold tracking-tight text-[#171b19] sm:text-4xl"
			>
				Temukan Cabang GIN Terdekat
			</h2>
			<p class="mt-4 text-sm leading-relaxed text-[#58635e] sm:text-base">
				Kami hadir di {branches.length} cabang resmi di {serviceRegion} untuk melayani pemeriksaan
				barang dan kebutuhan gadai Anda secara langsung.
			</p>

			<div class="mt-6 flex flex-wrap gap-3">
				<a
					href="/cabang"
					class="inline-flex items-center gap-2 rounded-full bg-[#1e6b50] px-6 py-3 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-[#15513c]"
				>
					<span>Lihat Semua Cabang</span>
					<ArrowRight class="h-4 w-4" />
				</a>
			</div>
		</div>

		<div data-reveal class="lg:col-span-8">
			<div
				class="relative overflow-hidden rounded-3xl border border-[#171b19]/12 bg-[#f3f6f4] shadow-[0_18px_44px_rgba(23,27,25,0.06)]"
			>
				<!-- Clean interactive schematic discovery board (never fakes an embedded Google Maps tile) -->
				<div class="relative min-h-[380px] p-5 sm:min-h-[420px] sm:p-7">
					<div
						class="pointer-events-none absolute inset-0 opacity-50"
						style="background-image: radial-gradient(circle at 1px 1px, rgba(30,107,80,0.16) 1px, transparent 0); background-size: 24px 24px;"
						aria-hidden="true"
					></div>

					<div class="relative z-10 flex flex-wrap items-center justify-between gap-2 pb-4">
						<span
							class="inline-flex items-center gap-1.5 rounded-full border border-[#1e6b50]/20 bg-white px-3 py-1 text-xs font-semibold text-[#1e6b50] shadow-xs"
						>
							<MapPin class="h-3.5 w-3.5 text-[#c8a96b]" />
							Peta Direktori Interaktif — {serviceRegion}
						</span>
						<span class="rounded-full bg-white/90 px-3 py-1 text-[11px] text-[#58635e]">
							Pilih pin cabang untuk pratinjau &amp; rute Google Maps
						</span>
					</div>

					<!-- Interactive branch pin field on desktop/tablet -->
					<div class="relative hidden h-[270px] sm:block">
						{#each branches.slice(0, 10) as branch, index (branch.id)}
							{@const pos = pinPositions[index % pinPositions.length]}
							{@const isSelected = activeBranch?.slug === branch.slug}
							<button
								type="button"
								onclick={() => (selectedSlug = branch.slug)}
								style={`left: ${pos.x}; top: ${pos.y};`}
								aria-pressed={isSelected}
								class="group absolute -translate-x-1/2 -translate-y-1/2 cursor-pointer transition-transform duration-200 {isSelected
									? 'z-20 scale-110'
									: 'z-10 hover:scale-105'}"
							>
								<span
									class="inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-xs font-semibold shadow-md transition-colors {isSelected
										? 'border-[#1e6b50] bg-[#1e6b50] text-white'
										: 'border-[#171b19]/12 bg-white text-[#171b19] hover:border-[#1e6b50] hover:text-[#1e6b50]'}"
								>
									<MapPin
										class="h-3.5 w-3.5 {isSelected ? 'text-[#c8a96b]' : 'text-[#1e6b50]'}"
									/>
									<span>{branch.short_name}</span>
								</span>
							</button>
						{/each}
					</div>

					<!-- Mobile branch selector chips -->
					<div class="relative z-10 mb-4 flex flex-wrap gap-2 sm:hidden">
						{#each branches as branch (branch.id)}
							{@const isSelected = activeBranch?.slug === branch.slug}
							<button
								type="button"
								onclick={() => (selectedSlug = branch.slug)}
								class="rounded-full border px-3 py-1.5 text-xs font-semibold transition-colors {isSelected
									? 'border-[#1e6b50] bg-[#1e6b50] text-white'
									: 'border-[#171b19]/12 bg-white text-[#171b19]'}"
							>
								{branch.short_name}
							</button>
						{/each}
					</div>

					<!-- Floating selected branch preview card -->
					{#if activeBranch}
						<div
							class="relative z-20 rounded-2xl border border-[#171b19]/10 bg-white p-4 shadow-[0_20px_44px_rgba(23,27,25,0.12)] sm:ml-auto sm:max-w-[390px]"
						>
							<div class="flex items-start gap-3.5">
								<img
									src={activeBranch.image_url}
									alt={`Foto ${activeBranch.name}`}
									loading="lazy"
									class="h-20 w-24 shrink-0 rounded-xl object-cover"
								/>
								<div class="min-w-0 flex-1">
									<p class="text-[10px] font-bold tracking-wider text-[#1e6b50] uppercase">
										{activeBranch.short_name}
									</p>
									<h3 class="truncate text-base font-bold text-[#171b19]">
										{activeBranch.name}
									</h3>
									<p class="mt-0.5 text-xs leading-snug text-[#58635e]">
										{activeBranch.address || activeBranch.city}
									</p>
									<a
										href="/cabang"
										class="mt-1.5 inline-flex items-center gap-1 text-xs font-semibold text-[#1e6b50] hover:underline"
									>
										<span>Lihat Detail</span>
										<ArrowRight class="h-3 w-3" />
									</a>
								</div>
							</div>

							<div class="mt-3.5 grid grid-cols-2 gap-2">
								<a
									href={activeBranch.maps_url}
									target="_blank"
									rel="noreferrer noopener"
									class="inline-flex items-center justify-center gap-1.5 rounded-xl bg-[#1e6b50] px-3 py-2 text-xs font-semibold text-white transition-colors hover:bg-[#15513c]"
								>
									<Navigation class="h-3.5 w-3.5" />
									<span>Petunjuk Arah</span>
									<ExternalLink class="h-3 w-3 opacity-80" />
								</a>
								<a
									href={`https://wa.me/${activeBranch.whatsapp}`}
									target="_blank"
									rel="noreferrer noopener"
									class="inline-flex items-center justify-center gap-1.5 rounded-xl border border-[#1e6b50]/25 bg-[#eef5f2] px-3 py-2 text-xs font-semibold text-[#1e6b50] transition-colors hover:bg-[#1e6b50] hover:text-white"
								>
									<MessageCircle class="h-3.5 w-3.5" />
									<span>WhatsApp</span>
								</a>
							</div>
						</div>
					{/if}
				</div>
			</div>
		</div>
	</div>
</section>
