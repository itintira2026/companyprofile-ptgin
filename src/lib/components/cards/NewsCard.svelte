<script lang="ts">
	import { ArrowRight, Calendar } from '@lucide/svelte';
	import type { ArticleRecord } from '#lib/types/cms.js';
	import { formatDateId } from '#lib/utils/format.js';

	interface Props {
		article: ArticleRecord;
	}

	let { article }: Props = $props();

	let formattedDate = $derived(formatDateId(article.published_at || article.created_at));
</script>

<article
	class="group flex h-full flex-col overflow-hidden rounded-2xl border border-[#171b19]/10 bg-white shadow-[0_10px_30px_rgba(23,27,25,0.04)] transition-all duration-300 hover:-translate-y-1 hover:border-[#1e6b50]/30 hover:shadow-[0_20px_44px_rgba(30,107,80,0.08)]"
>
	<a href={`/berita/${article.slug}`} class="block overflow-hidden bg-[#eef5f2]">
		{#if article.featured_image_url}
			<img
				src={article.featured_image_url}
				alt={article.title}
				loading="lazy"
				decoding="async"
				class="aspect-[16/10] w-full object-cover transition-transform duration-500 ease-out group-hover:scale-105"
			/>
		{:else}
			<div
				class="flex aspect-[16/10] w-full flex-col items-center justify-center gap-2 bg-gradient-to-br from-[#eef5f2] to-[#f7f9f8] p-6"
			>
				<img
					src="/logointira.png"
					alt="Logo Gadai Intira Nusantara"
					class="h-14 w-14 object-contain opacity-90"
					loading="lazy"
				/>
				<span class="text-[11px] font-semibold tracking-widest text-[#1e6b50] uppercase">
					Kabar GIN
				</span>
			</div>
		{/if}
	</a>

	<div class="flex flex-1 flex-col p-6">
		<div class="mb-3 flex flex-wrap items-center gap-2.5 text-xs">
			{#if article.category?.name}
				<span
					class="rounded-full bg-[#eef5f2] px-2.5 py-1 font-semibold text-[#1e6b50]"
				>
					{article.category.name}
				</span>
			{/if}
			{#if formattedDate}
				<time
					datetime={article.published_at || article.created_at}
					class="inline-flex items-center gap-1.5 text-[#58635e]"
				>
					<Calendar class="h-3.5 w-3.5 text-[#c8a96b]" />
					{formattedDate}
				</time>
			{/if}
		</div>

		<h3 class="mb-2.5 text-lg leading-snug font-semibold tracking-tight text-[#171b19] transition-colors group-hover:text-[#1e6b50]">
			<a href={`/berita/${article.slug}`} class="focus-visible:outline-none">
				{article.title}
			</a>
		</h3>

		<p class="mb-5 line-clamp-3 text-sm leading-relaxed text-[#58635e]">
			{article.excerpt}
		</p>

		<a
			href={`/berita/${article.slug}`}
			class="mt-auto inline-flex items-center gap-1.5 text-sm font-semibold text-[#1e6b50] transition-colors hover:text-[#171b19]"
		>
			Baca Selengkapnya
			<ArrowRight class="h-4 w-4 transition-transform duration-200 group-hover:translate-x-1" />
		</a>
	</div>
</article>
