<script lang="ts">
	import { ArrowRight, Newspaper } from '@lucide/svelte';
	import NewsCard from '#lib/components/cards/NewsCard.svelte';
	import SectionEyebrow from '#lib/components/ui/SectionEyebrow.svelte';
	import type { ArticleRecord } from '#lib/types/cms.js';

	interface Props {
		articles: ArticleRecord[];
	}

	let { articles }: Props = $props();
</script>

<section
	id="berita"
	aria-labelledby="news-title"
	class="border-t border-[#171b19]/8 bg-[#f8faf9] py-16 lg:py-24"
>
	<div class="gin-container">
		<div data-reveal class="flex flex-col justify-between gap-6 md:flex-row md:items-end">
			<div class="max-w-2xl">
				<SectionEyebrow label="Berita Terbaru" />
				<h2
					id="news-title"
					class="mt-3 text-3xl font-bold tracking-tight text-[#171b19] sm:text-4xl"
				>
					Kabar dan Informasi GIN.
				</h2>
				<p class="mt-3 text-sm leading-relaxed text-[#58635e] sm:text-base">
					Ikuti pembaruan resmi mengenai layanan gadai, jaringan cabang, serta informasi terbaru dari
					Gadai Intira Nusantara.
				</p>
			</div>

			<a
				href="/berita"
				class="inline-flex shrink-0 items-center gap-2 rounded-full border border-[#1e6b50] px-5 py-2.5 text-sm font-semibold text-[#1e6b50] transition-colors hover:bg-[#1e6b50] hover:text-white"
			>
				<span>Lihat Semua Berita</span>
				<ArrowRight class="h-4 w-4" />
			</a>
		</div>

		{#if articles.length > 0}
			<div class="mt-10 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
				{#each articles as article (article.id)}
					<NewsCard {article} />
				{/each}
			</div>
		{:else}
			<div
				data-reveal
				class="mt-10 flex flex-col items-center justify-center rounded-3xl border border-dashed border-[#171b19]/15 bg-white px-6 py-14 text-center"
				role="status"
			>
				<div
					class="mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-[#eef5f2] text-[#1e6b50]"
				>
					<Newspaper class="h-6 w-6" />
				</div>
				<h3 class="text-lg font-semibold text-[#171b19]">
					Belum ada berita yang dipublikasikan
				</h3>
				<p class="mt-2 max-w-md text-sm leading-relaxed text-[#58635e]">
					Saat ini belum ada artikel resmi yang diterbitkan. Berita dan pengumuman resmi akan tampil
					di sini setelah dipublikasikan melalui Admin CMS.
				</p>
			</div>
		{/if}
	</div>
</section>
