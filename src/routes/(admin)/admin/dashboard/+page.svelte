<script lang="ts">
	import {
		Activity,
		ArrowRight,
		Briefcase,
		Building2,
		Calculator,
		CheckCircle2,
		ClipboardList,
		Image as ImageIcon,
		MapPin,
		Newspaper,
		Plus
	} from '@lucide/svelte';
	import type { PageProps } from './$types';
	import { formatDateId } from '#lib/utils/format.js';

	let { data }: PageProps = $props();
</script>

<svelte:head>
	<title>Dashboard Admin — GIN CMS</title>
</svelte:head>

<div class="space-y-6">
	<div class="flex flex-wrap items-center justify-between gap-4">
		<div>
			<h1 class="text-2xl font-bold tracking-tight text-[#171b19]">Dashboard Admin CMS</h1>
			<p class="mt-1 text-sm text-[#58635e]">
				Ringkasan status konten, jaringan cabang, berita, dan aktivitas terbaru GIN.
			</p>
		</div>

		<div class="flex flex-wrap gap-2.5">
			<a
				href="/admin/berita"
				class="inline-flex items-center gap-1.5 rounded-full bg-[#1e6b50] px-4 py-2 text-xs font-semibold text-white hover:bg-[#15513c]"
			>
				<Plus class="h-3.5 w-3.5" />
				<span>Tulis Berita</span>
			</a>
			<a
				href="/admin/cabang"
				class="inline-flex items-center gap-1.5 rounded-full border border-[#1e6b50]/25 bg-white px-4 py-2 text-xs font-semibold text-[#1e6b50] hover:bg-[#eef5f2]"
			>
				<Plus class="h-3.5 w-3.5" />
				<span>Kelola Cabang</span>
			</a>
		</div>
	</div>

	<!-- Stats grid -->
	<div class="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
		<div class="rounded-2xl border border-[#171b19]/10 bg-white p-5">
			<div class="flex items-center justify-between">
				<span class="text-xs font-semibold text-[#58635e]">Cabang Dipublikasikan</span>
				<MapPin class="h-4 w-4 text-[#1e6b50]" />
			</div>
			<p class="mt-2 text-3xl font-bold text-[#171b19]">{data.stats.publishedBranches}</p>
			<p class="mt-1 text-xs text-[#58635e]">Total {data.stats.totalBranches} cabang terdaftar</p>
		</div>

		<div class="rounded-2xl border border-[#171b19]/10 bg-white p-5">
			<div class="flex items-center justify-between">
				<span class="text-xs font-semibold text-[#58635e]">Berita Dipublikasikan</span>
				<Newspaper class="h-4 w-4 text-[#1e6b50]" />
			</div>
			<p class="mt-2 text-3xl font-bold text-[#171b19]">{data.stats.publishedArticles}</p>
			<p class="mt-1 text-xs text-[#58635e]">{data.stats.draftArticles} draf tersimpan</p>
		</div>

		<div class="rounded-2xl border border-[#171b19]/10 bg-white p-5">
			<div class="flex items-center justify-between">
				<span class="text-xs font-semibold text-[#58635e]">Booking Gadai Masuk</span>
				<ClipboardList class="h-4 w-4 text-[#c8a96b]" />
			</div>
			<p class="mt-2 text-3xl font-bold text-[#171b19]">{data.stats.pendingBookings}</p>
			<a
				href="/admin/booking"
				class="mt-1 inline-block text-xs font-medium text-[#1e6b50] hover:underline"
			>
				Menunggu konfirmasi ({data.stats.totalBookings} total) →
			</a>
		</div>

		<div class="rounded-2xl border border-[#171b19]/10 bg-white p-5">
			<div class="flex items-center justify-between">
				<span class="text-xs font-semibold text-[#58635e]">Berkas Media Storage</span>
				<ImageIcon class="h-4 w-4 text-[#1e6b50]" />
			</div>
			<p class="mt-2 text-3xl font-bold text-[#171b19]">{data.stats.mediaCount}</p>
			<p class="mt-1 text-xs text-[#58635e]">Bucket gin-media</p>
		</div>
	</div>

	<div class="grid gap-6 lg:grid-cols-12">
		<!-- Quick actions & status -->
		<div class="space-y-4 lg:col-span-5">
			<div class="rounded-2xl border border-[#171b19]/10 bg-white p-5">
				<h2 class="text-base font-bold text-[#171b19]">Aksi Cepat CMS</h2>
				<div class="mt-4 grid gap-2.5">
					<a
						href="/admin/layanan"
						class="flex items-center justify-between rounded-xl border border-[#171b19]/10 px-4 py-3 text-sm font-medium hover:border-[#1e6b50] hover:bg-[#eef5f2]"
					>
						<span class="flex items-center gap-2.5">
							<Briefcase class="h-4 w-4 text-[#1e6b50]" />
							Kelola Layanan ({data.stats.publishedServices}/{data.stats.totalServices})
						</span>
						<ArrowRight class="h-4 w-4 text-[#58635e]" />
					</a>
					<a
						href="/admin/cabang"
						class="flex items-center justify-between rounded-xl border border-[#171b19]/10 px-4 py-3 text-sm font-medium hover:border-[#1e6b50] hover:bg-[#eef5f2]"
					>
						<span class="flex items-center gap-2.5">
							<MapPin class="h-4 w-4 text-[#1e6b50]" />
							Kelola Direktori Cabang
						</span>
						<ArrowRight class="h-4 w-4 text-[#58635e]" />
					</a>
					<a
						href="/admin/tentang-kami"
						class="flex items-center justify-between rounded-xl border border-[#171b19]/10 px-4 py-3 text-sm font-medium hover:border-[#1e6b50] hover:bg-[#eef5f2]"
					>
						<span class="flex items-center gap-2.5">
							<Building2 class="h-4 w-4 text-[#1e6b50]" />
							Profil Perusahaan &amp; Manajemen
						</span>
						<ArrowRight class="h-4 w-4 text-[#58635e]" />
					</a>
					<a
						href="/admin/simulasi"
						class="flex items-center justify-between rounded-xl border border-[#171b19]/10 px-4 py-3 text-sm font-medium hover:border-[#1e6b50] hover:bg-[#eef5f2]"
					>
						<span class="flex items-center gap-2.5">
							<Calculator class="h-4 w-4 text-[#1e6b50]" />
							Konfigurasi Simulasi Gadai
						</span>
						<ArrowRight class="h-4 w-4 text-[#58635e]" />
					</a>
					<a
						href="/admin/media"
						class="flex items-center justify-between rounded-xl border border-[#171b19]/10 px-4 py-3 text-sm font-medium hover:border-[#1e6b50] hover:bg-[#eef5f2]"
					>
						<span class="flex items-center gap-2.5">
							<ImageIcon class="h-4 w-4 text-[#1e6b50]" />
							Unggah &amp; Kelola Media
						</span>
						<ArrowRight class="h-4 w-4 text-[#58635e]" />
					</a>
				</div>
			</div>

			<div class="rounded-2xl border border-[#171b19]/10 bg-white p-5">
				<h2 class="text-base font-bold text-[#171b19]">Status Kesiapan Konten</h2>
				<ul class="mt-3 space-y-2.5 text-xs text-[#58635e]">
					<li class="flex items-center gap-2">
						<CheckCircle2 class="h-4 w-4 shrink-0 text-[#1e6b50]" />
						<span>
							Database CMS: {data.stats.dbReady ? 'Terhubung & siap' : 'Menunggu migrasi'}
						</span>
					</li>
					<li class="flex items-center gap-2">
						<CheckCircle2 class="h-4 w-4 shrink-0 text-[#1e6b50]" />
						<span>Cabang aktif: {data.stats.publishedBranches} cabang dipublikasikan</span>
					</li>
					<li class="flex items-center gap-2">
						<CheckCircle2 class="h-4 w-4 shrink-0 text-[#c8a96b]" />
						<span>
							Simulasi online: {data.stats.publishedSimulations > 0
								? `${data.stats.publishedSimulations} konfigurasi aktif`
								: 'Belum dipublikasikan (menunggu input resmi)'}
						</span>
					</li>
				</ul>
			</div>
		</div>

		<!-- Audit logs -->
		<div class="rounded-2xl border border-[#171b19]/10 bg-white p-5 lg:col-span-7">
			<div class="flex items-center justify-between">
				<h2 class="flex items-center gap-2 text-base font-bold text-[#171b19]">
					<Activity class="h-4 w-4 text-[#1e6b50]" />
					<span>Aktivitas &amp; Perubahan Terbaru</span>
				</h2>
			</div>

			{#if data.stats.recentLogs.length === 0}
				<div
					class="mt-6 rounded-xl border border-dashed border-[#171b19]/15 p-8 text-center text-xs text-[#58635e]"
				>
					Belum ada catatan aktivitas CMS. Perubahan data cabang, berita, simulasi, atau pengaturan
					akan tercatat otomatis di sini.
				</div>
			{:else}
				<div class="mt-4 divide-y divide-[#171b19]/8">
					{#each data.stats.recentLogs as log (log.id)}
						<div class="flex flex-col gap-1 py-3 sm:flex-row sm:items-center sm:justify-between">
							<div>
								<p class="text-sm font-medium text-[#171b19]">{log.summary}</p>
								<p class="text-xs text-[#58635e]">
									{log.actor_email || 'Admin'} • {log.entity_type} ({log.action})
								</p>
							</div>
							<time class="text-[11px] text-[#58635e]">
								{formatDateId(log.created_at)}
							</time>
						</div>
					{/each}
				</div>
			{/if}
		</div>
	</div>
</div>
