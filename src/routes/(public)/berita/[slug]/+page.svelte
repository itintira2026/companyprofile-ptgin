<script lang="ts">
	import { ArrowLeft, Calendar, User } from '@lucide/svelte';
	import type { PageProps } from './$types';
	import NewsCard from '#lib/components/cards/NewsCard.svelte';
	import SeoHead from '#lib/components/ui/SeoHead.svelte';
	import { formatDateId, parseArticleBlocks, type InlineSegment } from '#lib/utils/format.js';
	import { buildArticleJsonLd, buildBreadcrumbJsonLd } from '#lib/utils/seo.js';

	let { data }: PageProps = $props();

	let blocks = $derived(parseArticleBlocks(data.article.content));
	let publishedLabel = $derived(formatDateId(data.article.published_at || data.article.created_at));

	let seoTitle = $derived(
		data.article.seo_title || `${data.article.title} — Gadai Intira Nusantara`
	);
	let seoDescription = $derived(data.article.seo_description || data.article.excerpt);
	let articleJsonLd = $derived(buildArticleJsonLd(data.article));
	let breadcrumbJsonLd = $derived(
		buildBreadcrumbJsonLd([
			{ name: 'Beranda', path: '/' },
			{ name: 'Berita', path: '/berita' },
			{ name: data.article.title, path: `/berita/${data.article.slug}` }
		])
	);
</script>

{#snippet inlineContent(segments: InlineSegment[])}
	{#each segments as seg, sIdx (sIdx)}
		{#if seg.type === 'strong'}
			<strong class="font-semibold text-[#171b19]">{seg.text}</strong>
		{:else if seg.type === 'em'}
			<em class="text-[#58635e] italic">{seg.text}</em>
		{:else}
			{seg.text}
		{/if}
	{/each}
{/snippet}

<SeoHead
	title={seoTitle}
	description={seoDescription}
	pathname={`/berita/${data.article.slug}`}
	ogImage={data.article.featured_image_url || '/logointira.png'}
	ogType="article"
	jsonLd={[articleJsonLd, breadcrumbJsonLd]}
/>

<article class="py-10 lg:py-16">
	<div class="gin-container max-w-4xl">
		<a
			href="/berita"
			class="inline-flex items-center gap-2 text-sm font-semibold text-[#1e6b50] hover:underline"
		>
			<ArrowLeft class="h-4 w-4" />
			<span>Kembali ke Daftar Berita</span>
		</a>

		<header class="mt-6">
			<div class="flex flex-wrap items-center gap-3 text-xs">
				{#if data.article.category?.name}
					<span class="rounded-full bg-[#eef5f2] px-3 py-1 font-semibold text-[#1e6b50]">
						{data.article.category.name}
					</span>
				{/if}
				{#if publishedLabel}
					<time
						datetime={data.article.published_at || data.article.created_at}
						class="inline-flex items-center gap-1.5 text-[#58635e]"
					>
						<Calendar class="h-3.5 w-3.5 text-[#c8a96b]" />
						{publishedLabel}
					</time>
				{/if}
				<span class="inline-flex items-center gap-1.5 text-[#58635e]">
					<User class="h-3.5 w-3.5 text-[#1e6b50]" />
					{data.article.author_name}
				</span>
			</div>

			<h1
				class="mt-4 text-3xl leading-tight font-bold tracking-tight text-[#171b19] sm:text-4xl lg:text-5xl"
			>
				{data.article.title}
			</h1>
			<p class="mt-4 text-base leading-relaxed text-[#58635e] sm:text-lg">
				{data.article.excerpt}
			</p>
		</header>

		{#if data.article.featured_image_url}
			<figure class="mt-8 overflow-hidden rounded-3xl border border-[#171b19]/10 bg-[#f6f8f7]">
				<img
					src={data.article.featured_image_url}
					alt={data.article.title}
					class="aspect-[16/9] w-full object-cover"
				/>
			</figure>
		{/if}

		<div
			class="prose prose-lg mt-10 max-w-none text-[#171b19] prose-headings:text-[#171b19] prose-a:text-[#1e6b50]"
		>
			{#each blocks as block, idx (idx)}
				{#if block.type === 'heading'}
					{#if block.level === 2}
						<h2>{@render inlineContent(block.segments)}</h2>
					{:else}
						<h3>{@render inlineContent(block.segments)}</h3>
					{/if}
				{:else if block.type === 'ul'}
					<ul>
						{#each block.items as item, liIdx (liIdx)}
							<li>{@render inlineContent(item)}</li>
						{/each}
					</ul>
				{:else if block.type === 'ol'}
					<ol>
						{#each block.items as item, liIdx (liIdx)}
							<li>{@render inlineContent(item)}</li>
						{/each}
					</ol>
				{:else}
					<p>{@render inlineContent(block.segments)}</p>
				{/if}
			{/each}
		</div>
	</div>
</article>

{#if data.relatedArticles.length > 0}
	<section class="border-t border-[#171b19]/8 bg-[#f6f8f7] py-14" aria-labelledby="related-title">
		<div class="gin-container">
			<h2 id="related-title" class="text-2xl font-bold tracking-tight text-[#171b19]">
				Berita Terkait
			</h2>
			<div class="mt-7 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
				{#each data.relatedArticles as related (related.id)}
					<NewsCard article={related} />
				{/each}
			</div>
		</div>
	</section>
{/if}
