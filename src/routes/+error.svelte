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
	class="flex min-h-[70vh] flex-col items-center justify-center bg-gradient-to-b from-[#f6f8f7] to-white px-4 py-16 text-center"
	aria-labelledby="error-page-title"
>
	<div
		class="mx-auto max-w-lg rounded-3xl border border-[#171b19]/10 bg-white p-8 shadow-[0_20px_50px_-20px_rgba(15,53,40,0.16)] sm:p-10"
	>
		<img
			src="/logointira.png"
			alt="Logo Gadai Intira Nusantara"
			class="mx-auto h-14 w-14 object-contain"
		/>
		<p class="mt-4 font-mono text-xs font-bold tracking-[0.18em] text-[#1e6b50] uppercase">
			Kode Status {page.status}
		</p>
		<h1
			id="error-page-title"
			class="mt-2 text-2xl font-bold tracking-tight text-[#171b19] sm:text-3xl"
		>
			{page.status === 404 ? 'Halaman Tidak Ditemukan' : 'Terjadi Gangguan Layanan'}
		</h1>
		<p class="mt-3 text-sm leading-relaxed text-[#58635e]">
			{page.status === 404
				? 'Halaman yang Anda tuju telah dipindahkan atau tidak tersedia di situs resmi Gadai Intira Nusantara.'
				: page.error?.message || 'Silakan muat ulang halaman atau kembali ke beranda.'}
		</p>

		<div class="mt-7 flex flex-wrap items-center justify-center gap-3">
			<a
				href="/"
				class="inline-flex items-center gap-2 rounded-full bg-[#1e6b50] px-6 py-3 text-xs font-semibold text-white transition-colors hover:bg-[#15513c] sm:text-sm"
			>
				<ArrowLeft class="h-4 w-4" />
				<span>Kembali ke Beranda</span>
			</a>
			<a
				href="/cabang"
				class="inline-flex items-center gap-2 rounded-full border border-[#171b19]/15 bg-white px-5 py-3 text-xs font-semibold text-[#171b19] transition-colors hover:border-[#1e6b50] hover:text-[#1e6b50] sm:text-sm"
			>
				<MapPin class="h-4 w-4 text-[#1e6b50]" />
				<span>Lokasi Cabang</span>
			</a>
			<a
				href="/simulasi"
				class="inline-flex items-center gap-2 rounded-full border border-[#1e6b50]/25 bg-[#eef5f2] px-5 py-3 text-xs font-semibold text-[#1e6b50] transition-colors hover:bg-[#1e6b50] hover:text-white sm:text-sm"
			>
				<Calculator class="h-4 w-4" />
				<span>Simulasi Gadai</span>
			</a>
		</div>
	</div>
</section>
