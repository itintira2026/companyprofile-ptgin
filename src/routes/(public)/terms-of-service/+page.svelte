<script lang="ts">
	import { ArrowLeft, FileText, ShieldCheck } from '@lucide/svelte';
	import SectionEyebrow from '#lib/components/ui/SectionEyebrow.svelte';
	import SeoHead from '#lib/components/ui/SeoHead.svelte';

	const sections = [
		{
			title: '1. Ruang Lingkup Layanan',
			body: 'PT Gadai Intira Nusantara (GIN), berizin dan diawasi oleh Otoritas Jasa Keuangan (OJK) dengan nomor KEP-76/KO.23/2026, menyediakan layanan informasi profil perusahaan, simulasi taksiran gadai, direktori cabang resmi, serta pengajuan layanan gadai barang elektronik dan kendaraan bermotor melalui jaringan cabang resmi kami.'
		},
		{
			title: '2. Jenis Barang Jaminan',
			body: 'GIN hanya menerima barang jaminan berupa perangkat elektronik (seperti smartphone, laptop, kamera, dan perangkat pendukung) serta kendaraan bermotor roda dua dan roda empat sesuai ketentuan kelayakan perusahaan. GIN tidak menerima gadai emas dalam bentuk apa pun.'
		},
		{
			title: '3. Simulasi & Penilaian Akhir',
			body: 'Angka yang ditampilkan pada fitur Simulasi Gadai di situs ini bersifat estimasi indikatif dan bukan merupakan penawaran mengikat. Nilai taksiran akhir, biaya layanan, dan persetujuan transaksi sepenuhnya ditentukan setelah pemeriksaan fisik barang serta verifikasi kelengkapan dokumen oleh petugas resmi di cabang GIN.'
		},
		{
			title: '4. Kewajiban Pengguna & Keaslian Dokumen',
			body: 'Nasabah wajib memberikan informasi yang benar, akurat, dan sah secara hukum terkait identitas diri (KTP/SIM yang masih berlaku) serta kepemilikan barang jaminan. GIN berhak menolak pengajuan apabila ditemukan ketidaksesuaian kondisi barang atau keabsahan dokumen.'
		},
		{
			title: '5. Testimoni & Konten Pengguna',
			body: 'Testimoni yang dikirimkan melalui situs ini akan melalui proses peninjauan oleh tim GIN sebelum ditampilkan secara publik. GIN berhak menyunting atau tidak menayangkan ulasan yang mengandung ujaran kebencian, informasi palsu, atau melanggar hukum yang berlaku di Indonesia.'
		},
		{
			title: '6. Hak Kekayaan Intelektual',
			body: 'Seluruh merek dagang, logo GIN, maskot Piko, aset visual GASPOL, teks, dan tata letak pada situs ini merupakan milik PT Gadai Intira Nusantara dan/atau PT Solusi Intira Sejahtera serta dilindungi oleh peraturan perundang-undangan yang berlaku.'
		},
		{
			title: '7. Perubahan Ketentuan',
			body: 'GIN dapat memperbarui Syarat & Ketentuan ini sewaktu-waktu sesuai kebijakan operasional dan ketentuan regulator. Versi terbaru akan selalu tersedia pada halaman ini dan berlaku sejak tanggal dipublikasikan.'
		}
	];
</script>

<SeoHead
	title="Terms of Service | Gadai Intira Nusantara"
	description="Syarat dan ketentuan penggunaan layanan website resmi PT Gadai Intira Nusantara (GIN)."
	pathname="/terms-of-service"
/>

<section class="bg-gradient-to-b from-[#f4f8f6] to-white py-14 lg:py-20">
	<div class="gin-container max-w-4xl">
		<a
			href="/"
			class="mb-6 inline-flex items-center gap-2 text-xs font-semibold text-[#1e6b50] hover:underline"
		>
			<ArrowLeft class="h-3.5 w-3.5" />
			<span>Kembali ke Beranda</span>
		</a>

		<SectionEyebrow label="Ketentuan Layanan" />
		<h1 class="mt-3 text-3xl font-bold tracking-tight text-[#171b19] sm:text-4xl">
			Terms of Service
		</h1>
		<p class="mt-3 text-sm leading-relaxed text-[#58635e] sm:text-base">
			Syarat dan ketentuan penggunaan situs web resmi <strong>
				PT Gadai Intira Nusantara (GIN)
			</strong>. Dengan mengakses situs ini, Anda dianggap telah membaca dan menyetujui ketentuan di
			bawah ini.
		</p>

		<div
			class="mt-6 inline-flex items-center gap-2.5 rounded-2xl border border-[#1e6b50]/15 bg-[#eef5f2] px-4 py-2.5 text-xs font-semibold text-[#1e6b50]"
		>
			<ShieldCheck class="h-4 w-4 text-[#c8a96b]" />
			<span>Terdaftar &amp; Diawasi OJK — Nomor Izin: KEP-76/KO.23/2026</span>
		</div>

		<div class="mt-10 space-y-5">
			{#each sections as item (item.title)}
				<article
					class="rounded-3xl border border-[#171b19]/10 bg-white p-6 shadow-[0_10px_28px_-16px_rgba(23,27,25,0.08)] sm:p-7"
				>
					<div class="flex items-start gap-3">
						<FileText class="mt-0.5 h-5 w-5 shrink-0 text-[#1e6b50]" />
						<div>
							<h2 class="text-base font-bold text-[#171b19] sm:text-lg">{item.title}</h2>
							<p class="mt-2 text-sm leading-relaxed text-[#58635e]">{item.body}</p>
						</div>
					</div>
				</article>
			{/each}
		</div>
	</div>
</section>
