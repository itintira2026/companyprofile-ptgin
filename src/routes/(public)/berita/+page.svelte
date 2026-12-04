<script lang="ts">
	import { ArrowRight, Calendar, Newspaper, Search } from '@lucide/svelte';
	import type { PageProps } from './$types';
	import NewsCard from '#lib/components/cards/NewsCard.svelte';
	import SectionEyebrow from '#lib/components/ui/SectionEyebrow.svelte';
	import SeoHead from '#lib/components/ui/SeoHead.svelte';
	import { formatDateId } from '#lib/utils/format.js';
	import { buildBreadcrumbJsonLd } from '#lib/utils/seo.js';

	let { data }: PageProps = $props();

	let featured = $derived(
		data.page === 1 && !data.searchQuery && !data.activeCategory ? (data.articles[0] ?? null) : null
	);
	let remainingArticles = $derived(featured ? data.articles.slice(1) : data.articles);

	let seoTitle = $derived(data.seo?.title || 'Berita & Informasi Resmi — Gadai Intira Nusantara');
	let seoDescription = $derived(
		data.seo?.description ||
			'Kumpulan berita terbaru, pengumuman resmi, dan informasi layanan dari Gadai Intira Nusantara (GIN).'
	);
	let breadcrumbJsonLd = buildBreadcrumbJsonLd([
		{ name: 'Beranda', path: '/' },
		{ name: 'Berita', path: '/berita' }
	]);

	function buildPageUrl(targetPage: number): string {
		const params = new URLSearchParams();
		if (data.activeCategory) params.set('kategori', data.activeCategory);
		if (data.searchQuery) params.set('q', data.searchQuery);
		if (targetPage > 1) params.set('page', String(targetPage));
		const qs = params.toString();
		return qs ? `/berita?${qs}` : '/berita';
	}
</script>

<SeoHead
	title={seoTitle}
	description={seoDescription}
	pathname="/berita"
	ogImage={data.seo?.og_image_url || '/logointira.png'}
	jsonLd={[breadcrumbJsonLd]}
/>

<section
	class="border-b border-[#171b19]/8 bg-gradient-to-b from-[#f6f8f7] to-white py-12 lg:py-16"
>
	<div class="gin-container">
		<SectionEyebrow label="Berita GIN" />
		<h1 class="mt-3 text-3xl font-bold tracking-tight text-[#171b19] sm:text-5xl">
			Kabar dan Informasi Terbaru.
		</h1>
		<p class="mt-4 max-w-2xl text-base leading-relaxed text-[#58635e]">
			Berita resmi, pembaruan jaringan cabang, serta informasi program layanan dari Gadai Intira
			Nusantara.
		</p>

		{#if data.articles.length > 0 || data.searchQuery || data.activeCategory}
			<form
				method="GET"
				action="/berita"
				class="mt-8 flex flex-col gap-3 sm:flex-row sm:items-center"
			>
				<div
					class="flex flex-1 items-center gap-2.5 rounded-full border border-[#171b19]/15 bg-white px-4 py-2.5 focus-within:border-[#1e6b50]"
				>
					<Search class="h-4 w-4 text-[#1e6b50]" />
					<input
						type="search"
						name="q"
						value={data.searchQuery}
						placeholder="Cari judul atau ringkasan berita..."
						class="w-full border-0 bg-transparent p-0 text-sm text-[#171b19] focus:ring-0"
					/>
				</div>
				{#if data.activeCategory}
					<input type="hidden" name="kategori" value={data.activeCategory} />
				{/if}
				<button
					type="submit"
					class="rounded-full bg-[#1e6b50] px-6 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#15513c]"
				>
					Cari Berita
				</button>
			</form>

			{#if data.categories.length > 0}
				<div class="mt-4 flex flex-wrap gap-2">
					<a
						href="/berita"
						class="rounded-full border px-3.5 py-1.5 text-xs font-semibold transition-colors {!data.activeCategory
							? 'border-[#1e6b50] bg-[#1e6b50] text-white'
							: 'border-[#171b19]/12 bg-white text-[#58635e] hover:border-[#1e6b50]'}"
					>
						Semua Kategori
					</a>
					{#each data.categories as cat (cat.id)}
						<a
							href={`/berita?kategori=${cat.slug}`}
							class="rounded-full border px-3.5 py-1.5 text-xs font-semibold transition-colors {data.activeCategory ===
							cat.slug
								? 'border-[#1e6b50] bg-[#1e6b50] text-white'
								: 'border-[#171b19]/12 bg-white text-[#58635e] hover:border-[#1e6b50]'}"
						>
							{cat.name}
						</a>
					{/each}
				</div>
			{/if}
		{/if}
	</div>
</section>

<section class="py-12 lg:py-16" aria-label="Daftar berita">
	<div class="gin-container">
		{#if data.articles.length === 0}
			<div
				class="flex min-h-[280px] flex-col items-center justify-center rounded-3xl border border-[#171b19]/10 bg-[#f6f8f7] p-8 text-center"
				role="status"
			>
				<div
					class="mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-[#e4ebe7] text-[#1e6b50]"
				>
					<Newspaper class="h-6 w-6" />
				</div>
				<h2 class="text-xl font-bold text-[#171b19] sm:text-2xl">
					Belum ada berita yang dipublikasikan
				</h2>
				<p class="mt-2 max-w-md text-sm leading-relaxed text-[#58635e]">
					Saat ini belum ada artikel atau berita GIN yang tersedia untuk dibaca.
				</p>
			</div>
		{:else}
			{#if featured}
				<article
					class="mb-10 grid overflow-hidden rounded-3xl border border-[#171b19]/10 bg-white shadow-[0_18px_46px_rgba(23,27,25,0.06)] lg:grid-cols-12"
				>
					<a
						href={`/berita/${featured.slug}`}
						class="block overflow-hidden bg-[#eef5f2] lg:col-span-6"
					>
						{#if featured.featured_image_url}
							<img
								src={featured.featured_image_url}
								alt={featured.title}
								class="h-full min-h-[260px] w-full object-cover"
							/>
						{:else}
							<div class="flex h-full min-h-[260px] flex-col items-center justify-center gap-3 p-8">
								<img src="/logointira.png" alt="Logo GIN" class="h-16 w-16 object-contain" />
								<span class="text-xs font-bold tracking-widest text-[#1e6b50] uppercase">
									Berita Utama GIN
								</span>
							</div>
						{/if}
					</a>
					<div class="flex flex-col justify-center p-7 sm:p-10 lg:col-span-6">
						<div class="mb-3 flex flex-wrap items-center gap-3 text-xs">
							{#if featured.category?.name}
								<span class="rounded-full bg-[#eef5f2] px-3 py-1 font-semibold text-[#1e6b50]">
									{featured.category.name}
								</span>
							{/if}
							<span class="inline-flex items-center gap-1.5 text-[#58635e]">
								<Calendar class="h-3.5 w-3.5 text-[#c8a96b]" />
								{formatDateId(featured.published_at || featured.created_at)}
							</span>
						</div>
						<h2 class="text-2xl font-bold tracking-tight text-[#171b19] sm:text-3xl">
							<a href={`/berita/${featured.slug}`} class="hover:text-[#1e6b50]">
								{featured.title}
							</a>
						</h2>
						<p class="mt-3 text-sm leading-relaxed text-[#58635e] sm:text-base">
							{featured.excerpt}
						</p>
						<a
							href={`/berita/${featured.slug}`}
							class="mt-6 inline-flex items-center gap-2 text-sm font-semibold text-[#1e6b50] hover:underline"
						>
							<span>Baca Artikel Utama</span>
							<ArrowRight class="h-4 w-4" />
						</a>
					</div>
				</article>
			{/if}

			{#if remainingArticles.length > 0}
				<div class="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
					{#each remainingArticles as article (article.id)}
						<NewsCard {article} />
					{/each}
				</div>
			{/if}

			{#if data.totalPages > 1}
				<nav
					class="mt-10 flex items-center justify-center gap-2"
					aria-label="Navigasi halaman berita"
				>
					{#if data.page > 1}
						<a
							href={buildPageUrl(data.page - 1)}
							class="rounded-full border border-[#171b19]/15 px-4 py-2 text-xs font-semibold text-[#171b19] hover:border-[#1e6b50] hover:text-[#1e6b50]"
						>
							← Sebelumnya
						</a>
					{/if}
					<span class="px-3 text-xs font-medium text-[#58635e]">
						Halaman {data.page} dari {data.totalPages}
					</span>
					{#if data.page < data.totalPages}
						<a
							href={buildPageUrl(data.page + 1)}
							class="rounded-full border border-[#171b19]/15 px-4 py-2 text-xs font-semibold text-[#171b19] hover:border-[#1e6b50] hover:text-[#1e6b50]"
						>
							Berikutnya →
						</a>
					{/if}
				</nav>
			{/if}
		{/if}
	</div>
</section>
