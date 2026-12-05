<script lang="ts">
	import { ArrowLeft, Calculator, MapPin } from '@lucide/svelte';
	import { page } from '$app/state';
</script>

<svelte:head>
	<title>
		{page.status === 404 ? 'Halaman Tidak Ditemukan' : 'Terjadi Kesalahan'} — Gadai Intira Nusantara
	</title>
	<meta name="robots" content="noindex, nofollow" />
</svelte:head>

<section
	class="gin-container flex min-h-[60vh] flex-col items-center justify-center py-16 text-center"
	aria-labelledby="public-error-title"
>
	<div
		class="mx-auto max-w-lg rounded-3xl border border-[#171b19]/10 bg-[#fbfcfb] p-8 shadow-[0_20px_50px_-20px_rgba(15,53,40,0.14)] sm:p-10"
	>
		<p class="font-mono text-xs font-bold tracking-[0.18em] text-[#1e6b50] uppercase">
			{page.status} — {page.status === 404 ? 'Tidak Ditemukan' : 'Kesalahan'}
		</p>
		<h1
			id="public-error-title"
			class="mt-2 text-3xl font-bold tracking-tight text-[#171b19] sm:text-4xl"
		>
			{page.status === 404 ? 'Halaman tidak tersedia' : 'Terjadi kendala saat memuat halaman'}
		</h1>
		<p class="mt-3 text-sm leading-relaxed text-[#58635e] sm:text-base">
			{page.status === 404
				? 'Tautan yang Anda buka mungkin sudah berubah atau tidak tersedia. Gunakan navigasi di bawah untuk melanjutkan.'
				: page.error?.message || 'Silakan coba beberapa saat lagi.'}
		</p>

		<div class="mt-7 flex flex-wrap items-center justify-center gap-3">
			<a
				href="/"
				class="inline-flex items-center gap-2 rounded-full bg-[#1e6b50] px-6 py-3 text-sm font-semibold text-white transition-colors hover:bg-[#15513c]"
			>
				<ArrowLeft class="h-4 w-4" />
				<span>Ke Beranda</span>
			</a>
			<a
				href="/cabang"
				class="inline-flex items-center gap-2 rounded-full border border-[#171b19]/15 bg-white px-5 py-3 text-sm font-semibold text-[#171b19] transition-colors hover:border-[#1e6b50] hover:text-[#1e6b50]"
			>
				<MapPin class="h-4 w-4 text-[#1e6b50]" />
				<span>Cari Cabang</span>
			</a>
			<a
				href="/simulasi"
				class="inline-flex items-center gap-2 rounded-full border border-[#1e6b50]/25 bg-[#eef5f2] px-5 py-3 text-sm font-semibold text-[#1e6b50] transition-colors hover:bg-[#1e6b50] hover:text-white"
			>
				<Calculator class="h-4 w-4" />
				<span>Simulasi Gadai</span>
			</a>
		</div>
	</div>
</section>
