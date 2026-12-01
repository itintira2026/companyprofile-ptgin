<script lang="ts">
	import { Building2, Calendar, CheckCircle2, Layers, Users } from '@lucide/svelte';
	import type { PageProps } from './$types';
	import SectionEyebrow from '#lib/components/ui/SectionEyebrow.svelte';
	import SeoHead from '#lib/components/ui/SeoHead.svelte';
	import { getInitials } from '#lib/utils/format.js';
	import { buildBreadcrumbJsonLd } from '#lib/utils/seo.js';

	let { data }: PageProps = $props();

	let brokenPhotos = $state<Record<string, boolean>>({});

	let primaryValue = $derived(
		data.values.find((v) => v.is_primary) ??
			data.values[0] ?? {
				title: 'Tumbuh bersama, belajar bersama, sejahtera bersama.',
				description: ''
			}
	);

	let seoTitle = $derived(data.seo?.title || 'Profil Gadai Intira Nusantara | Tentang Kami');
	let seoDescription = $derived(
		data.seo?.description ||
			'Profil resmi Gadai Intira Nusantara (GIN), visi, misi, nilai perusahaan, dan struktur manajemen PT Solusi Intira Sejahtera & PT Gadai Intira Nusantara.'
	);
	let breadcrumbJsonLd = buildBreadcrumbJsonLd([
		{ name: 'Beranda', path: '/' },
		{ name: 'Tentang Kami', path: '/tentang-kami' }
	]);
</script>

<SeoHead
	title={seoTitle}
	description={seoDescription}
	pathname="/tentang-kami"
	ogImage={data.seo?.og_image_url || '/logointira.png'}
	jsonLd={[breadcrumbJsonLd]}
/>

<section class="border-b border-[#171b19]/8 bg-gradient-to-b from-[#f6f8f7] to-white py-12 lg:py-18">
	<div class="gin-container grid items-center gap-10 lg:grid-cols-12">
		<div class="lg:col-span-7">
			<SectionEyebrow label="Profil Perusahaan" />
			<h1 class="mt-3 text-3xl font-bold tracking-tight text-[#171b19] sm:text-5xl">
				Tentang {data.profile.company_name}
			</h1>
			<p class="mt-5 text-base leading-relaxed text-[#58635e] sm:text-lg">
				GIN adalah identitas dari {data.profile.legal_entities}.
			</p>
			<p class="mt-3 text-sm leading-relaxed text-[#58635e] sm:text-base">
				{data.profile.short_description}
			</p>

			{#if data.profile.establishment_year}
				<div class="mt-6 inline-flex items-center gap-2 rounded-full border border-[#c8a96b]/40 bg-[#f5efe2] px-4 py-2 text-xs font-semibold text-[#171b19]">
					<Calendar class="h-4 w-4 text-[#1e6b50]" />
					<span>Tahun Berdiri: {data.profile.establishment_year}</span>
				</div>
			{/if}
		</div>

		<div class="lg:col-span-5">
			<div class="overflow-hidden rounded-3xl border border-[#171b19]/10 bg-white shadow-[0_20px_50px_rgba(23,27,25,0.08)]">
				<img
					src={data.profile.about_image_url || '/foto-cabang/perdagangan.jpg'}
					alt="Gedung layanan Gadai Intira Nusantara"
					class="aspect-[4/3] w-full object-cover"
				/>
			</div>
		</div>
	</div>
</section>

<!-- Value & Vision -->
<section class="py-14 lg:py-18" aria-label="Nilai dan Visi GIN">
	<div class="gin-container grid gap-6 lg:grid-cols-12">
		<article class="rounded-3xl bg-[#1e6b50] p-7 text-white shadow-lg sm:p-10 lg:col-span-5">
			<div class="mb-4 inline-flex h-11 w-11 items-center justify-center rounded-2xl bg-white/15 text-[#c8a96b]">
				<Users class="h-5 w-5" />
			</div>
			<p class="text-xs font-bold tracking-[0.14em] text-[#e6d3a7] uppercase">Nilai Perusahaan</p>
			<h2 class="mt-3 text-2xl leading-snug font-bold">
				{primaryValue.title}
			</h2>
			{#if primaryValue.description}
				<p class="mt-3 text-sm leading-relaxed text-white/80">
					{primaryValue.description}
				</p>
			{/if}
		</article>

		<article class="rounded-3xl border border-[#171b19]/10 bg-[#f6f8f7] p-7 sm:p-10 lg:col-span-7">
			<SectionEyebrow label="Visi Perusahaan" />
			<h2 class="mt-4 text-2xl leading-snug font-bold text-[#171b19] sm:text-3xl">
				{data.profile.vision}
			</h2>
		</article>
	</div>
</section>

<!-- History & Milestones -->
<section class="border-y border-[#171b19]/8 bg-[#f8faf9] py-14 lg:py-18" aria-labelledby="history-title">
	<div class="gin-container">
		<div class="max-w-3xl">
			<SectionEyebrow label="Sejarah &amp; Tonggak" />
			<h2 id="history-title" class="mt-3 text-2xl font-bold tracking-tight text-[#171b19] sm:text-3xl">
				Perjalanan &amp; Perkembangan GIN
			</h2>
			{#if data.profile.history}
				<p class="mt-4 text-sm leading-relaxed text-[#58635e] sm:text-base">
					{data.profile.history}
				</p>
			{:else}
				<p class="mt-3 text-sm leading-relaxed text-[#58635e]">
					Catatan sejarah pendirian dan tonggak perjalanan perusahaan dapat dikelola dan
					dipublikasikan melalui Admin CMS. Saat ini jaringan GIN telah melayani nasabah melalui
					cabang resmi di Banjarmasin dan sekitarnya.
				</p>
			{/if}
		</div>

		{#if data.milestones.length > 0}
			<div class="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
				{#each data.milestones as item (item.id)}
					<article class="rounded-2xl border border-[#171b19]/10 bg-white p-6">
						<span class="inline-block rounded-full bg-[#eef5f2] px-3 py-1 text-xs font-bold text-[#1e6b50]">
							{item.year}
						</span>
						<h3 class="mt-3 text-lg font-bold text-[#171b19]">{item.title}</h3>
						<p class="mt-2 text-sm leading-relaxed text-[#58635e]">{item.description}</p>
					</article>
				{/each}
			</div>
		{/if}
	</div>
</section>

<!-- Missions -->
<section class="py-14 lg:py-18" aria-labelledby="mission-title">
	<div class="gin-container">
		<SectionEyebrow label="Arah Perusahaan" />
		<h2 id="mission-title" class="mt-3 text-2xl font-bold tracking-tight text-[#171b19] sm:text-4xl">
			Misi Perusahaan
		</h2>

		<ol class="mt-8 divide-y divide-[#171b19]/10 rounded-3xl border border-[#171b19]/10 bg-white">
			{#each data.profile.missions as mission, idx (idx)}
				<li class="flex items-start gap-4 p-5 sm:gap-6 sm:p-6">
					<span class="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#eef5f2] text-xs font-bold text-[#1e6b50]">
						0{idx + 1}
					</span>
					<p class="pt-1 text-sm leading-relaxed text-[#171b19] sm:text-base">{mission}</p>
				</li>
			{/each}
		</ol>
	</div>
</section>

<!-- Organization Units (if populated in CMS) -->
{#if data.organizationUnits.length > 0}
	<section class="border-t border-[#171b19]/8 bg-[#f6f8f7] py-14" aria-labelledby="org-title">
		<div class="gin-container">
			<SectionEyebrow label="Struktur Organisasi" />
			<h2 id="org-title" class="mt-3 text-2xl font-bold tracking-tight text-[#171b19] sm:text-3xl">
				Unit Kerja &amp; Divisi
			</h2>
			<div class="mt-7 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
				{#each data.organizationUnits as unit (unit.id)}
					<div class="rounded-2xl border border-[#171b19]/10 bg-white p-5">
						<div class="flex items-center gap-2.5 text-[#1e6b50]">
							<Layers class="h-4 w-4" />
							<h3 class="font-bold text-[#171b19]">{unit.unit_name}</h3>
						</div>
						{#if unit.parent_unit}
							<p class="mt-1 text-xs font-medium text-[#c8a96b]">Bagian dari: {unit.parent_unit}</p>
						{/if}
						{#if unit.description}
							<p class="mt-2 text-sm text-[#58635e]">{unit.description}</p>
						{/if}
					</div>
				{/each}
			</div>
		</div>
	</section>
{/if}

<!-- Management Team -->
<section class="border-t border-[#171b19]/8 bg-white py-14 lg:py-20" aria-labelledby="management-title">
	<div class="gin-container">
		<SectionEyebrow label="Manajemen" />
		<h2 id="management-title" class="mt-3 text-2xl font-bold tracking-tight text-[#171b19] sm:text-4xl">
			Struktur Manajemen Resmi
		</h2>

		<ul class="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-5">
			{#each data.management as person (person.id)}
				<li>
					<article class="flex h-full flex-col overflow-hidden rounded-2xl border border-[#171b19]/10 bg-white shadow-[0_10px_28px_rgba(23,27,25,0.04)]">
						{#if person.photo_url && !brokenPhotos[person.id]}
							<img
								src={person.photo_url}
								alt={`Foto ${person.name}, ${person.role}`}
								loading="lazy"
								decoding="async"
								onerror={() => (brokenPhotos[person.id] = true)}
								class="aspect-[4/5] w-full bg-[#eef5f2] object-cover"
							/>
						{:else}
							<div class="flex aspect-[4/5] w-full flex-col items-center justify-center bg-[#eef5f2] text-[#1e6b50]">
								<Building2 class="mb-2 h-6 w-6 opacity-40" />
								<span class="text-2xl font-bold tracking-wider">{getInitials(person.name)}</span>
							</div>
						{/if}

						<div class="flex-1 p-4">
							<h3 class="text-base font-bold text-[#171b19]">{person.name}</h3>
							<p class="mt-1 text-xs font-medium text-[#1e6b50]">{person.role}</p>
							{#if person.bio}
								<p class="mt-2 text-xs leading-relaxed text-[#58635e]">{person.bio}</p>
							{/if}
						</div>
					</article>
				</li>
			{/each}
		</ul>

		{#if data.values.length > 1}
			<div class="mt-12 grid gap-4 sm:grid-cols-2">
				{#each data.values as val (val.id)}
					<div class="flex items-start gap-3 rounded-2xl border border-[#171b19]/10 bg-[#f6f8f7] p-5">
						<CheckCircle2 class="mt-0.5 h-5 w-5 shrink-0 text-[#1e6b50]" />
						<div>
							<h3 class="font-semibold text-[#171b19]">{val.title}</h3>
							<p class="mt-1 text-sm text-[#58635e]">{val.description}</p>
						</div>
					</div>
				{/each}
			</div>
		{/if}
	</div>
</section>
