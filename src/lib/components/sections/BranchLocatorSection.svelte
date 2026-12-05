<script lang="ts">
	import { onMount } from 'svelte';
	import { ArrowRight, MapPin, X } from '@lucide/svelte';
	import 'leaflet/dist/leaflet.css';
	import SectionEyebrow from '#lib/components/ui/SectionEyebrow.svelte';
	import { branches as staticBranches } from '#lib/data/branches.js';
	import type { BranchRecord } from '#lib/types/cms.js';

	interface Props {
		branches: BranchRecord[];
		serviceRegion: string;
	}

	let { branches, serviceRegion }: Props = $props();

	let mapContainer = $state<HTMLDivElement | null>(null);
	let activeSlug = $state<string>('');
	let popupOpen = $state(false);

	const fallbackCoordMap = new Map(
		staticBranches.map((b) => [b.shortName.toLowerCase(), { lat: b.lat, lng: b.lng }])
	);

	let mappedBranches = $derived(
		branches
			.slice(0, 10)
			.map((b) => {
				if (
					typeof b.latitude === 'number' &&
					Number.isFinite(b.latitude) &&
					typeof b.longitude === 'number' &&
					Number.isFinite(b.longitude)
				) {
					return { ...b, latitude: b.latitude, longitude: b.longitude };
				}
				const fallback = fallbackCoordMap.get(b.short_name.toLowerCase());
				if (fallback) {
					return { ...b, latitude: fallback.lat, longitude: fallback.lng };
				}
				return null;
			})
			.filter((b): b is BranchRecord & { latitude: number; longitude: number } => b !== null)
	);

	let leftBranches = $derived(mappedBranches.slice(0, 5));
	let rightBranches = $derived(mappedBranches.slice(5, 10));
	let selectedBranch = $derived(mappedBranches.find((b) => b.slug === activeSlug) ?? null);

	let mapInstance: import('leaflet').Map | null = null;

	function focusBranch(branch: BranchRecord & { latitude: number; longitude: number }) {
		activeSlug = branch.slug;
		popupOpen = true;
		if (mapInstance) {
			mapInstance.flyTo([branch.latitude, branch.longitude], 14, { duration: 0.45 });
		}
	}

	function escapeHtml(input: string): string {
		return input
			.replaceAll('&', '&amp;')
			.replaceAll('<', '&lt;')
			.replaceAll('>', '&gt;')
			.replaceAll('"', '&quot;')
			.replaceAll("'", '&#39;');
	}

	onMount(() => {
		if (!mapContainer) return;

		let destroyed = false;

		void (async () => {
			const L = (await import('leaflet')).default;
			if (destroyed || !mapContainer) return;

			const map = L.map(mapContainer, {
				center: [-3.319, 114.594],
				zoom: 12,
				scrollWheelZoom: false,
				zoomControl: false
			});
			mapInstance = map;

			L.control.zoom({ position: 'bottomright' }).addTo(map);

			// Enable wheel zoom only after user clicks the map so page scroll stays smooth
			map.on('click', () => {
				map.scrollWheelZoom.enable();
				popupOpen = false;
			});
			mapContainer.addEventListener('mouseleave', () => {
				map.scrollWheelZoom.disable();
			});

			// OpenStreetMap public tiles — 100% free, no API key required
			L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', {
				attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>',
				maxZoom: 19
			}).addTo(map);

			const bounds = L.latLngBounds([]);

			for (const branch of mappedBranches) {
				const latLng: [number, number] = [branch.latitude, branch.longitude];
				bounds.extend(latLng);

				const icon = L.divIcon({
					className: 'gin-map-pin-wrapper',
					html: `<span class="gin-map-pin" title="${escapeHtml(branch.name)}"><span class="gin-map-pin-dot"></span><span class="gin-map-pin-label">${escapeHtml(branch.short_name)}</span></span>`,
					iconSize: [0, 0],
					iconAnchor: [0, 0]
				});

				const marker = L.marker(latLng, { icon }).addTo(map);

				marker.on('click', () => {
					focusBranch(branch);
				});
			}

			if (bounds.isValid()) {
				map.fitBounds(bounds, { padding: [28, 28], maxZoom: 13 });
			}
		})();

		return () => {
			destroyed = true;
			mapInstance?.remove();
			mapInstance = null;
		};
	});
</script>

{#snippet branchCard(branch: BranchRecord & { latitude: number; longitude: number })}
	{@const isSelected = activeSlug === branch.slug}
	<button
		type="button"
		onclick={() => focusBranch(branch)}
		aria-pressed={isSelected}
		class="group flex w-full cursor-pointer items-center justify-between gap-2.5 rounded-2xl border px-3.5 py-2.5 text-left transition-all duration-200 {isSelected
			? 'border-[#1e6b50] bg-[#1e6b50] text-white shadow-[0_10px_24px_-8px_rgba(30,107,80,0.45)]'
			: 'border-[#171b19]/10 bg-white text-[#171b19] hover:border-[#1e6b50]/45 hover:bg-[#f6f8f7]'}"
	>
		<div class="min-w-0 flex-1">
			<p class="truncate text-xs font-bold tracking-tight sm:text-[13px]">
				{branch.short_name}
			</p>
			<p
				class="truncate text-[10px] sm:text-[11px] {isSelected
					? 'text-white/80'
					: 'text-[#58635e]'}"
			>
				{branch.name}
			</p>
		</div>
		<MapPin
			class="h-4 w-4 shrink-0 {isSelected
				? 'text-[#e6d3a7]'
				: 'text-[#1e6b50]/50 group-hover:text-[#1e6b50]'}"
		/>
	</button>
{/snippet}

<section id="cabang" aria-labelledby="branch-title" class="py-10 lg:py-14">
	<div class="gin-container">
		<!-- Header Outside Map Frame -->
		<div
			data-reveal
			class="mb-5 flex flex-col justify-between gap-4 sm:flex-row sm:items-end lg:mb-6"
		>
			<div class="max-w-xl">
				<SectionEyebrow label="Jaringan Cabang" />
				<h2
					id="branch-title"
					class="mt-2 text-2xl leading-[1.15] font-bold tracking-[-0.025em] text-[#171b19] sm:text-3xl"
				>
					Lokasi Cabang Resmi GIN
				</h2>
				<p class="mt-1.5 text-xs leading-relaxed text-[#58635e] sm:text-sm">
					Cakupan {serviceRegion} — tap pin di peta atau pilih lokasi cabang untuk melihat foto cabang.
				</p>
			</div>

			<a
				href="/cabang"
				class="inline-flex w-fit shrink-0 items-center gap-2 rounded-full border border-[#171b19]/15 bg-white px-5 py-2 text-xs font-semibold text-[#171b19] transition-colors hover:border-[#1e6b50] hover:text-[#1e6b50]"
			>
				<span>Lihat Daftar Cabang</span>
				<ArrowRight class="h-3.5 w-3.5" />
			</a>
		</div>

		<!-- Desktop: 5 Left + Compact Square Map Center + 5 Right -->
		<!-- Mobile/Tablet: Compact Square Map Top + 2-Column 5+5 Cards Bottom -->
		<div class="grid items-center gap-4 lg:grid-cols-12 lg:gap-5">
			<!-- Left 5 Branches (Desktop) -->
			<div data-reveal class="hidden space-y-2.5 lg:col-span-3 lg:block">
				{#each leftBranches as branch (branch.id)}
					{@render branchCard(branch)}
				{/each}
			</div>

			<!-- Center Compact Square Banjarmasin Map (isolated z-0 so Leaflet panes never overlap navbar) -->
			<div data-reveal class="lg:col-span-6">
				<div
					class="relative isolate z-0 mx-auto max-w-[380px] overflow-hidden rounded-3xl border border-[#171b19]/12 bg-[#eef5f2] shadow-[0_16px_38px_-16px_rgba(15,53,40,0.18)] sm:max-w-[430px] lg:max-w-[440px]"
				>
					<div
						bind:this={mapContainer}
						class="aspect-square w-full"
						aria-label="Peta cakupan Banjarmasin cabang resmi Gadai Intira Nusantara"
					></div>

					{#if popupOpen && selectedBranch}
						<div
							class="pointer-events-none absolute inset-0 z-[500] flex items-center justify-center p-4"
						>
							<div
								class="pointer-events-auto relative w-full max-w-[230px] overflow-hidden rounded-2xl border border-[#171b19]/10 bg-white shadow-[0_20px_48px_-12px_rgba(15,53,40,0.42)]"
								role="dialog"
								aria-label={`Detail ${selectedBranch.name}`}
							>
								<button
									type="button"
									onclick={() => (popupOpen = false)}
									aria-label="Tutup detail cabang"
									class="absolute top-2 right-2 z-10 flex h-6 w-6 cursor-pointer items-center justify-center rounded-full bg-[#0f3528]/80 text-white transition-colors hover:bg-[#0f3528]"
								>
									<X class="h-3.5 w-3.5" />
								</button>

								<img
									src={selectedBranch.image_url}
									alt={selectedBranch.name}
									class="aspect-4/3 w-full bg-[#eef5f2] object-cover object-center"
									loading="lazy"
								/>
								<div class="p-3">
									<p class="text-[10px] font-bold tracking-[0.1em] text-[#1e6b50] uppercase">
										{selectedBranch.short_name}
									</p>
									<h3 class="mt-0.5 mb-2.5 text-sm leading-snug font-bold text-[#171b19]">
										{selectedBranch.name}
									</h3>
									<div class="grid grid-cols-2 gap-1.5">
										<a
											href={selectedBranch.maps_url}
											target="_blank"
											rel="noreferrer noopener"
											class="inline-flex items-center justify-center rounded-lg bg-[#1e6b50] px-2 py-1.5 text-[11px] font-semibold text-white transition-colors hover:bg-[#15513c]"
										>
											Rute
										</a>
										<a
											href={`https://wa.me/${selectedBranch.whatsapp}`}
											target="_blank"
											rel="noreferrer noopener"
											class="inline-flex items-center justify-center rounded-lg border border-[#1e6b50]/25 bg-[#eef5f2] px-2 py-1.5 text-[11px] font-semibold text-[#1e6b50] transition-colors hover:bg-[#dfeee7]"
										>
											WhatsApp
										</a>
									</div>
								</div>
							</div>
						</div>
					{/if}
				</div>
			</div>

			<!-- Right 5 Branches (Desktop) -->
			<div data-reveal class="hidden space-y-2.5 lg:col-span-3 lg:block">
				{#each rightBranches as branch (branch.id)}
					{@render branchCard(branch)}
				{/each}
			</div>

			<!-- Mobile & Tablet: 5 Left + 5 Right Outside Map Frame (1-col at 320px, 2-col at >=360px) -->
			<div class="grid grid-cols-1 gap-2 min-[360px]:grid-cols-2 min-[360px]:gap-2.5 lg:hidden">
				<div class="space-y-2">
					{#each leftBranches as branch (branch.id)}
						{@render branchCard(branch)}
					{/each}
				</div>
				<div class="space-y-2">
					{#each rightBranches as branch (branch.id)}
						{@render branchCard(branch)}
					{/each}
				</div>
			</div>
		</div>
	</div>
</section>

<style>
	:global(.leaflet-tile-pane) {
		filter: saturate(0.88) contrast(0.96) brightness(1.02);
	}

	:global(.gin-map-pin-wrapper) {
		background: transparent;
		border: none;
	}

	:global(.gin-map-pin) {
		display: inline-flex;
		align-items: center;
		gap: 5px;
		transform: translate(-50%, -100%);
		background: #ffffff;
		color: #171b19;
		border: 1.5px solid #1e6b50;
		border-radius: 9999px;
		padding: 3px 8px 3px 6px;
		font-family: inherit;
		font-size: 10px;
		font-weight: 700;
		white-space: nowrap;
		box-shadow: 0 8px 20px rgba(15, 53, 40, 0.24);
		cursor: pointer;
		transition:
			transform 0.18s ease,
			background-color 0.18s ease,
			color 0.18s ease;
	}

	:global(.gin-map-pin:hover) {
		background: #1e6b50;
		color: #ffffff;
		transform: translate(-50%, -105%) scale(1.06);
	}

	:global(.gin-map-pin-dot) {
		width: 7px;
		height: 7px;
		border-radius: 9999px;
		background: #1e6b50;
		box-shadow: 0 0 0 2px #c8a96b;
		flex-shrink: 0;
	}

	:global(.gin-map-pin:hover .gin-map-pin-dot) {
		background: #e6d3a7;
		box-shadow: 0 0 0 2px #ffffff;
	}
</style>
