<script lang="ts">
	import {
		ExternalLink,
		Info,
		LayoutGrid,
		MapPin,
		MessageCircle,
		Navigation,
		Search
	} from '@lucide/svelte';
	import type { PageProps } from './$types';
	import BranchCard from '#lib/components/cards/BranchCard.svelte';
	import SectionEyebrow from '#lib/components/ui/SectionEyebrow.svelte';
	import SeoHead from '#lib/components/ui/SeoHead.svelte';
	import { buildBreadcrumbJsonLd } from '#lib/utils/seo.js';

	let { data }: PageProps = $props();

	let searchQuery = $state('');
	let selectedCity = $state('Semua');
	let viewMode = $state<'grid' | 'map'>('grid');
	let selectedSlug = $state<string>('');

	let cities = $derived([
		'Semua',
		...Array.from(new Set(data.branches.map((b) => b.city).filter(Boolean)))
	]);

	let filteredBranches = $derived.by(() => {
		const q = searchQuery.trim().toLocaleLowerCase();
		return data.branches.filter((branch) => {
			const matchesCity = selectedCity === 'Semua' || branch.city === selectedCity;
			if (!matchesCity) return false;
			if (!q) return true;
			return (
				branch.short_name.toLocaleLowerCase().includes(q) ||
				branch.name.toLocaleLowerCase().includes(q) ||
				branch.city.toLocaleLowerCase().includes(q) ||
				(branch.address ?? '').toLocaleLowerCase().includes(q)
			);
		});
	});

	let activeBranch = $derived(
		filteredBranches.find((b) => b.slug === selectedSlug) ?? filteredBranches[0] ?? null
	);

	let hasAnyMissingAddress = $derived(data.branches.some((b) => !b.address));

	let seoTitle = $derived(data.seo?.title || 'Gadai Intira Nusantara - Lokasi Cabang');
	let seoDescription = $derived(
		data.seo?.description ||
			'Temukan jaringan cabang resmi Gadai Intira Nusantara (GIN) di Banjarmasin dan sekitarnya lengkap dengan kontak telepon, WhatsApp, dan tautan Google Maps.'
	);
	let breadcrumbJsonLd = buildBreadcrumbJsonLd([
		{ name: 'Beranda', path: '/' },
		{ name: 'Cabang', path: '/cabang' }
	]);
</script>

<SeoHead
	title={seoTitle}
	description={seoDescription}
	pathname="/cabang"
	ogImage={data.seo?.og_image_url || '/logointira.png'}
	jsonLd={[breadcrumbJsonLd]}
/>

<section
	class="border-b border-[#171b19]/8 bg-gradient-to-b from-[#f6f8f7] to-white py-12 lg:py-16"
>
	<div class="gin-container">
		<SectionEyebrow label="Jaringan Cabang Resmi" />
		<h1 class="mt-3 max-w-3xl text-3xl font-bold tracking-tight text-[#171b19] sm:text-5xl">
			Temukan Cabang GIN Terdekat.
		</h1>
		<p class="mt-4 max-w-2xl text-base leading-relaxed text-[#58635e]">
			Lihat informasi kontak telepon, WhatsApp, serta tautan Google Maps resmi untuk seluruh cabang
			Gadai Intira Nusantara di {data.siteSettings.service_region}.
		</p>

		<div class="mt-8 grid gap-4 lg:grid-cols-12 lg:items-end">
			<div
				class="rounded-2xl border border-[#171b19]/10 bg-white p-4 shadow-[0_14px_36px_rgba(23,27,25,0.05)] lg:col-span-7"
			>
				<label
					for="branch-search"
					class="mb-2 block text-xs font-semibold tracking-wide text-[#171b19]"
				>
					Cari nama cabang atau wilayah
				</label>
				<div
					class="flex items-center gap-2.5 rounded-xl border border-[#171b19]/15 bg-[#f8faf9] px-3.5 py-2.5 focus-within:border-[#1e6b50] focus-within:bg-white"
				>
					<Search class="h-4 w-4 shrink-0 text-[#1e6b50]" />
					<input
						id="branch-search"
						type="search"
						bind:value={searchQuery}
						placeholder="Contoh: Perdagangan, Antasari, atau Kayutangi"
						autocomplete="off"
						class="w-full border-0 bg-transparent p-0 text-sm text-[#171b19] placeholder:text-[#58635e]/70 focus:ring-0"
					/>
				</div>
			</div>

			<div class="flex flex-wrap items-center justify-between gap-3 lg:col-span-5 lg:justify-end">
				{#if cities.length > 2}
					<div class="flex flex-wrap gap-1.5" role="group" aria-label="Filter wilayah">
						{#each cities as city (city)}
							<button
								type="button"
								onclick={() => (selectedCity = city)}
								class="rounded-full border px-3.5 py-2 text-xs font-semibold transition-colors {selectedCity ===
								city
									? 'border-[#1e6b50] bg-[#1e6b50] text-white'
									: 'border-[#171b19]/12 bg-white text-[#171b19] hover:border-[#1e6b50]'}"
							>
								{city}
							</button>
						{/each}
					</div>
				{/if}

				<div
					class="inline-flex rounded-full border border-[#171b19]/12 bg-white p-1"
					role="group"
					aria-label="Mode tampilan cabang"
				>
					<button
						type="button"
						onclick={() => (viewMode = 'grid')}
						class="inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-semibold transition-colors {viewMode ===
						'grid'
							? 'bg-[#1e6b50] text-white'
							: 'text-[#58635e] hover:text-[#171b19]'}"
					>
						<LayoutGrid class="h-3.5 w-3.5" />
						<span>Kartu</span>
					</button>
					<button
						type="button"
						onclick={() => (viewMode = 'map')}
						class="inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-semibold transition-colors {viewMode ===
						'map'
							? 'bg-[#1e6b50] text-white'
							: 'text-[#58635e] hover:text-[#171b19]'}"
					>
						<MapPin class="h-3.5 w-3.5" />
						<span>Daftar &amp; Peta</span>
					</button>
				</div>
			</div>
		</div>

		{#if hasAnyMissingAddress}
			<p
				class="mt-4 inline-flex items-start gap-2 rounded-xl border border-[#c8a96b]/35 bg-[#f5efe2]/60 px-3.5 py-2 text-xs leading-relaxed text-[#58635e]"
			>
				<Info class="mt-0.5 h-4 w-4 shrink-0 text-[#8c6b2d]" />
				<span>
					Alamat jalan lengkap untuk beberapa cabang sedang dalam pembaruan melalui CMS; gunakan
					tautan Google Maps resmi di setiap kartu cabang untuk navigasi akurat.
				</span>
			</p>
		{/if}
	</div>
</section>

<section id="daftar-cabang" class="py-12 lg:py-16" aria-labelledby="branch-list-title">
	<div class="gin-container">
		<div class="mb-8 flex flex-wrap items-end justify-between gap-4">
			<div>
				<SectionEyebrow label="Lokasi &amp; Kontak" />
				<h2
					id="branch-list-title"
					class="mt-2 text-2xl font-bold tracking-tight text-[#171b19] sm:text-3xl"
				>
					Daftar Cabang Resmi GIN
				</h2>
			</div>
			<p class="text-sm font-medium text-[#58635e]" aria-live="polite" aria-atomic="true">
				{filteredBranches.length} cabang ditemukan
			</p>
		</div>

		{#if filteredBranches.length === 0}
			<div
				class="flex flex-col items-center justify-center rounded-3xl border border-dashed border-[#171b19]/15 bg-[#f6f8f7] px-6 py-16 text-center"
				role="status"
			>
				<Search class="mb-3 h-8 w-8 text-[#1e6b50]" />
				<h3 class="text-lg font-semibold text-[#171b19]">Cabang tidak ditemukan</h3>
				<p class="mt-1.5 text-sm text-[#58635e]">
					Coba kata kunci lain, seperti Perdagangan, Antasari, atau Kayutangi.
				</p>
			</div>
		{:else if viewMode === 'grid'}
			<ul class="grid gap-6 sm:grid-cols-2 lg:grid-cols-3" aria-label="Daftar cabang GIN">
				{#each filteredBranches as branch (branch.id)}
					<li>
						<BranchCard {branch} />
					</li>
				{/each}
			</ul>
		{:else}
			<div class="grid gap-6 lg:grid-cols-12">
				<div class="space-y-3 lg:col-span-5">
					{#each filteredBranches as branch (branch.id)}
						{@const isSelected = activeBranch?.slug === branch.slug}
						<button
							type="button"
							onclick={() => (selectedSlug = branch.slug)}
							class="flex w-full items-center gap-3.5 rounded-2xl border p-3.5 text-left transition-all {isSelected
								? 'border-[#1e6b50] bg-[#eef5f2] shadow-sm'
								: 'border-[#171b19]/10 bg-white hover:border-[#1e6b50]/40'}"
						>
							<img
								src={branch.image_url}
								alt={branch.name}
								loading="lazy"
								class="h-16 w-20 shrink-0 rounded-xl object-cover"
							/>
							<div class="min-w-0 flex-1">
								<p class="text-[10px] font-bold tracking-wider text-[#1e6b50] uppercase">
									{branch.short_name}
								</p>
								<p class="truncate text-sm font-bold text-[#171b19]">{branch.name}</p>
								<p class="truncate text-xs text-[#58635e]">{branch.address || branch.city}</p>
							</div>
						</button>
					{/each}
				</div>

				{#if activeBranch}
					<div class="lg:col-span-7">
						<div
							class="sticky top-24 overflow-hidden rounded-3xl border border-[#171b19]/12 bg-white shadow-[0_18px_44px_rgba(23,27,25,0.06)]"
						>
							<img
								src={activeBranch.image_url}
								alt={`Foto ${activeBranch.name}`}
								class="aspect-[16/9] w-full object-cover"
							/>
							<div class="p-6 sm:p-8">
								<span
									class="rounded-full bg-[#eef5f2] px-3 py-1 text-xs font-bold tracking-wider text-[#1e6b50] uppercase"
								>
									{activeBranch.short_name}
								</span>
								<h3 class="mt-3 text-2xl font-bold text-[#171b19]">{activeBranch.name}</h3>
								<p class="mt-2 text-sm text-[#58635e]">
									{activeBranch.address || activeBranch.city}
								</p>
								{#if activeBranch.operating_hours}
									<p class="mt-1 text-xs font-medium text-[#1e6b50]">
										Jam operasional: {activeBranch.operating_hours}
									</p>
								{/if}

								{#if activeBranch.latitude && activeBranch.longitude}
									<p class="mt-2 text-xs text-[#58635e]">
										Koordinat: {activeBranch.latitude}, {activeBranch.longitude}
									</p>
								{/if}

								<div class="mt-6 flex flex-wrap gap-3">
									<a
										href={activeBranch.maps_url}
										target="_blank"
										rel="noreferrer noopener"
										class="inline-flex items-center gap-2 rounded-full bg-[#1e6b50] px-5 py-3 text-sm font-semibold text-white hover:bg-[#15513c]"
									>
										<Navigation class="h-4 w-4" />
										<span>Buka Petunjuk Arah Google Maps</span>
										<ExternalLink class="h-3.5 w-3.5" />
									</a>
									<a
										href={`https://wa.me/${activeBranch.whatsapp}`}
										target="_blank"
										rel="noreferrer noopener"
										class="inline-flex items-center gap-2 rounded-full border border-[#1e6b50]/25 bg-[#eef5f2] px-5 py-3 text-sm font-semibold text-[#1e6b50] hover:bg-[#1e6b50] hover:text-white"
									>
										<MessageCircle class="h-4 w-4" />
										<span>WhatsApp ({activeBranch.phone})</span>
									</a>
								</div>
							</div>
						</div>
					</div>
				{/if}
			</div>
		{/if}
	</div>
</section>
