<script lang="ts">
	import { onMount } from 'svelte';
	import { ArrowRight, Newspaper, X } from '@lucide/svelte';
	import type { ArticleRecord } from '#lib/types/cms.js';
	import { formatDateId } from '#lib/utils/format.js';

	let { article }: { article: ArticleRecord | null } = $props();

	let isOpen = $state(false);

	let storageKey = $derived(
		article ? `gin_whatsnew_dismissed_${article.id}_${article.updated_at || ''}` : ''
	);

	onMount(() => {
		if (!article || !storageKey) return;
		try {
			if (!sessionStorage.getItem(storageKey)) {
				isOpen = true;
			}
		} catch {
			isOpen = true;
		}
	});

	function dismiss() {
		isOpen = false;
		if (!storageKey) return;
		try {
			sessionStorage.setItem(storageKey, '1');
		} catch {
			// Ignore storage errors in restricted browsing modes
		}
	}
</script>

<svelte:window
	onkeydown={(e: KeyboardEvent) => {
		if (e.key === 'Escape' && isOpen) {
			dismiss();
		}
	}}
/>

{#if isOpen && article}
	<div
		class="fixed inset-0 z-50 flex items-center justify-center bg-[#101814]/65 p-4 backdrop-blur-sm sm:p-6"
		role="dialog"
		aria-modal="true"
		aria-labelledby="whatsnew-modal-title"
		tabindex="-1"
		onkeydown={(e) => {
			if (e.key === 'Escape') dismiss();
		}}
		onclick={(e) => {
			if (e.target === e.currentTarget) dismiss();
		}}
	>
		<div
			class="relative max-h-[90dvh] w-full max-w-2xl overflow-y-auto rounded-3xl border border-[#171b19]/10 bg-white shadow-2xl"
		>
			<!-- Header What's New -->
			<div
				class="flex items-center justify-between border-b border-[#171b19]/10 bg-[#f7faf8] px-5 py-3.5 sm:px-6"
			>
				<div class="flex items-center gap-2.5">
					<img
						src="/logointira.png"
						alt="Logo Gadai Intira Nusantara"
						class="h-7 w-7 rounded-full object-contain"
					/>
					<span class="text-sm font-bold tracking-tight text-[#171b19] sm:text-base">
						What's New
					</span>
				</div>
				<button
					type="button"
					onclick={dismiss}
					aria-label="Tutup popup What's New"
					class="inline-flex h-8 w-8 items-center justify-center rounded-full border border-[#171b19]/12 bg-white text-[#58635e] transition-colors hover:border-[#1e6b50] hover:text-[#171b19]"
				>
					<X class="h-4 w-4" />
				</button>
			</div>

			<!-- Featured Image -->
			<div class="aspect-video w-full overflow-hidden bg-[#eef5f2]">
				{#if article.featured_image_url}
					<img
						src={article.featured_image_url}
						alt={article.title}
						class="h-full w-full object-cover"
					/>
				{:else}
					<div class="flex h-full w-full flex-col items-center justify-center gap-2 text-[#1e6b50]">
						<Newspaper class="h-10 w-10 opacity-60" />
						<span class="text-xs font-semibold opacity-70">Berita &amp; Promo GIN</span>
					</div>
				{/if}
			</div>

			<!-- Body -->
			<div class="p-5 sm:p-7">
				<div class="mb-2.5 flex flex-wrap items-center gap-2 text-xs">
					<span class="rounded-full bg-[#eef5f2] px-3 py-1 font-semibold text-[#1e6b50]">
						{article.category?.name || 'Informasi Terbaru'}
					</span>
					<span class="text-[#58635e]">
						{formatDateId(article.published_at || article.created_at)}
					</span>
				</div>

				<h2
					id="whatsnew-modal-title"
					class="text-lg leading-snug font-bold text-[#171b19] sm:text-2xl"
				>
					{article.title}
				</h2>

				<p class="mt-2.5 line-clamp-3 text-sm leading-relaxed text-[#58635e] sm:text-[15px]">
					{article.excerpt}
				</p>

				<div class="mt-6 flex flex-wrap items-center justify-between gap-3">
					<a
						href={`/berita/${article.slug}`}
						onclick={dismiss}
						class="inline-flex items-center gap-2 rounded-full bg-[#1e6b50] px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#17543f]"
					>
						<span>Baca Selengkapnya</span>
						<ArrowRight class="h-4 w-4" />
					</a>

					<button
						type="button"
						onclick={dismiss}
						class="rounded-full px-4 py-2 text-xs font-semibold text-[#58635e] transition-colors hover:bg-[#f6f8f7] hover:text-[#171b19]"
					>
						Tutup
					</button>
				</div>
			</div>
		</div>
	</div>
{/if}
