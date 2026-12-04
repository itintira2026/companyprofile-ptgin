<script lang="ts">
	import { ArrowLeft, Lock, ShieldCheck } from '@lucide/svelte';
	import SectionEyebrow from '#lib/components/ui/SectionEyebrow.svelte';
	import SeoHead from '#lib/components/ui/SeoHead.svelte';

	const sections = [
		{
			title: '1. Komitmen Privasi',
			body: 'PT Gadai Intira Nusantara (GIN) berkomitmen melindungi privasi dan kerahasiaan data pribadi setiap pengunjung serta nasabah sesuai dengan Undang-Undang Pelindungan Data Pribadi (UU PDP) dan ketentuan Otoritas Jasa Keuangan (OJK).'
		},
		{
			title: '2. Informasi yang Kami Kumpulkan',
			body: 'Saat Anda menggunakan situs ini, kami hanya mengumpulkan informasi yang Anda kirimkan secara sukarela, seperti nama, cabang yang dipilih, penilaian, dan pesan pada formulir testimoni, serta data teknis anonim (jenis peramban/perangkat) untuk menjaga keandalan layanan.'
		},
		{
			title: '3. Penggunaan Informasi',
			body: 'Data yang Anda kirimkan digunakan untuk meninjau dan menampilkan testimoni nasabah yang telah disetujui, meningkatkan mutu pelayanan di seluruh jaringan cabang resmi GIN, serta membantu Anda terhubung dengan cabang terdekat melalui WhatsApp atau Google Maps.'
		},
		{
			title: '4. Penyimpanan & Keamanan Data',
			body: 'Data dikelola melalui infrastruktur terenkripsi dengan kontrol akses terbatas khusus administrator resmi GIN. Kami tidak menjual, menyewakan, atau membagikan data pribadi Anda kepada pihak ketiga di luar keperluan operasional dan kepatuhan hukum.'
		},
		{
			title: '5. Tautan ke Layanan Pihak Ketiga',
			body: 'Situs ini memuat tautan menuju layanan eksternal seperti Google Maps, WhatsApp, dan Google Play Store (untuk aplikasi GASPOL). Pengelolaan data pada platform eksternal tersebut tunduk pada kebijakan privasi masing-masing penyedia layanan.'
		},
		{
			title: '6. Hak Anda atas Data Pribadi',
			body: 'Anda berhak meminta pembaruan atau penghapusan testimoni maupun data pribadi yang pernah Anda kirimkan melalui situs ini dengan menghubungi layanan pelanggan atau cabang resmi GIN terdekat.'
		}
	];
</script>

<SeoHead
	title="Privacy Policy | Gadai Intira Nusantara"
	description="Kebijakan privasi dan perlindungan data pribadi nasabah di website resmi PT Gadai Intira Nusantara (GIN)."
	pathname="/privacy-policy"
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

		<SectionEyebrow label="Pelindungan Data" />
		<h1 class="mt-3 text-3xl font-bold tracking-tight text-[#171b19] sm:text-4xl">
			Privacy Policy
		</h1>
		<p class="mt-3 text-sm leading-relaxed text-[#58635e] sm:text-base">
			Kebijakan Privasi ini menjelaskan bagaimana <strong>PT Gadai Intira Nusantara (GIN)</strong>
			mengumpulkan, menggunakan, dan melindungi informasi Anda saat mengunjungi situs web resmi kami.
		</p>

		<div
			class="mt-6 inline-flex items-center gap-2.5 rounded-2xl border border-[#1e6b50]/15 bg-[#eef5f2] px-4 py-2.5 text-xs font-semibold text-[#1e6b50]"
		>
			<ShieldCheck class="h-4 w-4 text-[#c8a96b]" />
			<span>Diawasi oleh Otoritas Jasa Keuangan (OJK) — KEP-76/KO.23/2026</span>
		</div>

		<div class="mt-10 space-y-5">
			{#each sections as item (item.title)}
				<article
					class="rounded-3xl border border-[#171b19]/10 bg-white p-6 shadow-[0_10px_28px_-16px_rgba(23,27,25,0.08)] sm:p-7"
				>
					<div class="flex items-start gap-3">
						<Lock class="mt-0.5 h-5 w-5 shrink-0 text-[#1e6b50]" />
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
