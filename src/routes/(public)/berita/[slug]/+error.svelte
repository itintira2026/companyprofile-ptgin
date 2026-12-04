<script lang="ts">
	import { page } from '$app/state';
</script>

<svelte:head>
	<title>Berita Tidak Tersedia — GIN</title>
	<meta name="description" content="Berita yang diminta belum dipublikasikan oleh GIN." />
</svelte:head>

<section
	class="gin-container flex min-h-[55vh] flex-col items-start justify-center py-16"
	aria-labelledby="page-title"
>
	<p class="text-xs font-bold tracking-[0.14em] text-[#1e6b50] uppercase">
		{page.status} — Tidak ditemukan
	</p>
	<h1 id="page-title" class="mt-3 text-4xl font-bold tracking-tight text-[#171b19] sm:text-5xl">
		Berita tidak tersedia
	</h1>
	<p class="mt-4 max-w-lg text-base leading-relaxed text-[#58635e]">
		Berita yang Anda cari belum dipublikasikan atau tidak tersedia.
	</p>
	<a
		href="/berita"
		class="mt-6 inline-flex items-center rounded-full bg-[#1e6b50] px-6 py-3 text-sm font-semibold text-white transition-colors hover:bg-[#15513c]"
	>
		Kembali ke daftar berita
	</a>
</section>
