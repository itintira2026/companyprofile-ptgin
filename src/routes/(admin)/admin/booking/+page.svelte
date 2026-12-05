<script lang="ts">
	import { enhance } from '$app/forms';
	import {
		Calendar,
		CheckCircle2,
		Clock,
		Eye,
		Image as ImageIcon,
		MessageCircle,
		Phone,
		Search,
		Store,
		Trash2,
		X,
		XCircle
	} from '@lucide/svelte';
	import type { PageProps } from './$types';
	import ConfirmDialog from '#lib/components/admin/ConfirmDialog.svelte';
	import ToastBanner from '#lib/components/admin/ToastBanner.svelte';
	import type { BookingStatus, BookingSubmissionRecord } from '#lib/types/cms.js';
	import { formatCurrencyIdr, normalizeWhatsApp } from '#lib/utils/format.js';

	let { data, form }: PageProps = $props();

	let statusFilter = $state<'all' | BookingStatus>('all');
	let searchQuery = $state('');
	let branchFilter = $state('all');

	let selectedBooking = $state<BookingSubmissionRecord | null>(null);
	let editStatus = $state<BookingStatus>('pending');
	let editAdminNotes = $state('');
	let lightboxUrl = $state<string | null>(null);

	let deleteTarget = $state<BookingSubmissionRecord | null>(null);
	let deleteFormEl = $state<HTMLFormElement | null>(null);

	const statusMeta: Record<BookingStatus, { label: string; badgeClass: string; dotClass: string }> =
		{
			pending: {
				label: 'Menunggu',
				badgeClass: 'bg-amber-50 text-amber-800 border-amber-200',
				dotClass: 'bg-amber-500'
			},
			confirmed: {
				label: 'Dikonfirmasi',
				badgeClass: 'bg-emerald-50 text-emerald-700 border-emerald-200',
				dotClass: 'bg-emerald-500'
			},
			completed: {
				label: 'Selesai',
				badgeClass: 'bg-sky-50 text-sky-800 border-sky-200',
				dotClass: 'bg-sky-500'
			},
			cancelled: {
				label: 'Dibatalkan',
				badgeClass: 'bg-rose-50 text-rose-700 border-rose-200',
				dotClass: 'bg-rose-500'
			}
		};

	let branchNames = $derived(
		Array.from(
			new Set(
				data.bookings
					.map((b) => b.branch_name?.trim())
					.filter((name): name is string => Boolean(name))
			)
		).sort()
	);

	let counts = $derived({
		all: data.bookings.length,
		pending: data.bookings.filter((b) => b.status === 'pending').length,
		confirmed: data.bookings.filter((b) => b.status === 'confirmed').length,
		completed: data.bookings.filter((b) => b.status === 'completed').length,
		cancelled: data.bookings.filter((b) => b.status === 'cancelled').length
	});

	let filteredBookings = $derived(
		data.bookings.filter((b) => {
			if (statusFilter !== 'all' && b.status !== statusFilter) return false;
			if (branchFilter !== 'all' && b.branch_name !== branchFilter) return false;
			if (searchQuery.trim()) {
				const q = searchQuery.trim().toLowerCase();
				const hay = [
					b.request_code,
					b.customer_name,
					b.customer_phone,
					b.collateral_name,
					b.branch_name ?? ''
				]
					.join(' ')
					.toLowerCase();
				if (!hay.includes(q)) return false;
			}
			return true;
		})
	);

	function openDetail(item: BookingSubmissionRecord) {
		selectedBooking = item;
		editStatus = item.status;
		editAdminNotes = item.admin_notes ?? '';
	}

	function confirmDelete() {
		if (deleteFormEl) {
			deleteFormEl.requestSubmit();
		}
		deleteTarget = null;
	}

	function formatDateTime(dateStr?: string | null): string {
		if (!dateStr) return '-';
		try {
			return new Intl.DateTimeFormat('id-ID', {
				day: '2-digit',
				month: 'short',
				year: 'numeric',
				hour: '2-digit',
				minute: '2-digit'
			}).format(new Date(dateStr));
		} catch {
			return dateStr;
		}
	}

	function formatVisitDate(dateStr?: string | null): string {
		if (!dateStr) return '-';
		try {
			return new Intl.DateTimeFormat('id-ID', {
				weekday: 'short',
				day: '2-digit',
				month: 'short',
				year: 'numeric'
			}).format(new Date(dateStr));
		} catch {
			return dateStr;
		}
	}

	function getCustomerWaHref(b: BookingSubmissionRecord): string {
		const phone = normalizeWhatsApp(b.customer_phone);
		const msg = `Halo ${b.customer_name}, kami dari ${b.branch_name || 'Gadai Intira Nusantara'} ingin mengkonfirmasi pengajuan booking gadai Anda (${b.request_code}) untuk ${b.collateral_name}.`;
		return `https://wa.me/${phone}?text=${encodeURIComponent(msg)}`;
	}
</script>

<svelte:head>
	<title>Kelola Booking Gadai — GIN CMS</title>
</svelte:head>

<div class="space-y-6">
	<div class="flex flex-wrap items-center justify-between gap-4">
		<div>
			<h1 class="text-2xl font-bold tracking-tight text-[#171b19]">Booking Gadai Masuk</h1>
			<p class="mt-1 text-sm text-[#58635e]">
				Pantau pengajuan simulasi &amp; booking dari nasabah, lihat foto kondisi barang, konfirmasi
				jadwal kunjungan, dan kelola statusnya.
			</p>
		</div>
	</div>

	{#if data.tableMissing}
		<div
			role="alert"
			class="rounded-2xl border border-amber-300 bg-amber-50 p-4 text-sm text-amber-900"
		>
			<p class="font-bold">Tabel database `booking_submissions` belum tersedia.</p>
			<p class="mt-1 text-xs">
				Jalankan migrasi SQL
				<code class="font-mono">supabase/migrations/20261204000009_booking_submissions.sql</code>
				di Supabase SQL Editor agar pengajuan booking dari halaman `/simulasi` tercatat di sini.
			</p>
		</div>
	{/if}

	<ToastBanner type="success" message={form?.success} />
	<ToastBanner type="error" message={form?.error} />

	<!-- Status Filter Tabs -->
	<div class="grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
		<button
			type="button"
			onclick={() => (statusFilter = 'all')}
			class="cursor-pointer rounded-2xl border p-4 text-left transition-all {statusFilter === 'all'
				? 'border-[#1e6b50] bg-[#eef5f2]/70 ring-1 ring-[#1e6b50]/20'
				: 'border-[#171b19]/10 bg-white hover:border-[#1e6b50]/35'}"
		>
			<p class="text-xs font-semibold text-[#58635e]">Semua Booking</p>
			<p class="mt-1 text-2xl font-bold text-[#171b19]">{counts.all}</p>
		</button>

		<button
			type="button"
			onclick={() => (statusFilter = 'pending')}
			class="cursor-pointer rounded-2xl border p-4 text-left transition-all {statusFilter ===
			'pending'
				? 'border-amber-500 bg-amber-50/70 ring-1 ring-amber-500/20'
				: 'border-[#171b19]/10 bg-white hover:border-amber-400'}"
		>
			<p class="flex items-center gap-1.5 text-xs font-semibold text-amber-700">
				<Clock class="h-3.5 w-3.5" />
				<span>Menunggu</span>
			</p>
			<p class="mt-1 text-2xl font-bold text-[#171b19]">{counts.pending}</p>
		</button>

		<button
			type="button"
			onclick={() => (statusFilter = 'confirmed')}
			class="cursor-pointer rounded-2xl border p-4 text-left transition-all {statusFilter ===
			'confirmed'
				? 'border-emerald-600 bg-emerald-50/70 ring-1 ring-emerald-600/20'
				: 'border-[#171b19]/10 bg-white hover:border-emerald-500'}"
		>
			<p class="flex items-center gap-1.5 text-xs font-semibold text-emerald-700">
				<CheckCircle2 class="h-3.5 w-3.5" />
				<span>Dikonfirmasi</span>
			</p>
			<p class="mt-1 text-2xl font-bold text-[#171b19]">{counts.confirmed}</p>
		</button>

		<button
			type="button"
			onclick={() => (statusFilter = 'completed')}
			class="cursor-pointer rounded-2xl border p-4 text-left transition-all {statusFilter ===
			'completed'
				? 'border-sky-600 bg-sky-50/70 ring-1 ring-sky-600/20'
				: 'border-[#171b19]/10 bg-white hover:border-sky-500'}"
		>
			<p class="flex items-center gap-1.5 text-xs font-semibold text-sky-700">
				<CheckCircle2 class="h-3.5 w-3.5" />
				<span>Selesai</span>
			</p>
			<p class="mt-1 text-2xl font-bold text-[#171b19]">{counts.completed}</p>
		</button>

		<button
			type="button"
			onclick={() => (statusFilter = 'cancelled')}
			class="cursor-pointer rounded-2xl border p-4 text-left transition-all {statusFilter ===
			'cancelled'
				? 'border-rose-500 bg-rose-50/70 ring-1 ring-rose-500/20'
				: 'border-[#171b19]/10 bg-white hover:border-rose-400'}"
		>
			<p class="flex items-center gap-1.5 text-xs font-semibold text-rose-700">
				<XCircle class="h-3.5 w-3.5" />
				<span>Dibatalkan</span>
			</p>
			<p class="mt-1 text-2xl font-bold text-[#171b19]">{counts.cancelled}</p>
		</button>
	</div>

	<!-- Search & Branch Filter -->
	<div class="flex flex-col gap-3 rounded-2xl border border-[#171b19]/10 bg-white p-4 sm:flex-row">
		<div class="relative flex-1">
			<Search
				class="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-[#58635e]"
			/>
			<input
				type="search"
				bind:value={searchQuery}
				placeholder="Cari kode booking, nama nasabah, no. WA, atau barang jaminan..."
				class="w-full rounded-xl border border-[#171b19]/15 py-2.5 pr-4 pl-10 text-sm focus:border-[#1e6b50] focus:ring-[#1e6b50]"
			/>
		</div>

		{#if branchNames.length > 0}
			<select
				bind:value={branchFilter}
				aria-label="Filter cabang"
				class="rounded-xl border border-[#171b19]/15 px-3.5 py-2.5 text-sm focus:border-[#1e6b50] focus:ring-[#1e6b50]"
			>
				<option value="all">Semua Cabang</option>
				{#each branchNames as name (name)}
					<option value={name}>{name}</option>
				{/each}
			</select>
		{/if}
	</div>

	<!-- Booking List -->
	<div class="rounded-2xl border border-[#171b19]/10 bg-white p-5 sm:p-6">
		{#if filteredBookings.length === 0}
			<div
				class="rounded-xl border border-dashed border-[#171b19]/15 bg-[#f6f8f7] p-10 text-center"
			>
				<p class="text-sm font-semibold text-[#171b19]">Belum ada data booking yang sesuai.</p>
				<p class="mt-1 text-xs text-[#58635e]">
					Pengajuan booking baru dari halaman `/simulasi` akan otomatis muncul di sini.
				</p>
			</div>
		{:else}
			<div class="divide-y divide-[#171b19]/8">
				{#each filteredBookings as item (item.id)}
					{@const meta = statusMeta[item.status] ?? statusMeta.pending}
					<div class="flex flex-col justify-between gap-4 py-5 lg:flex-row lg:items-center">
						<div class="flex min-w-0 flex-1 items-start gap-4">
							<!-- Thumbnail photo -->
							{#if item.photo_urls && item.photo_urls.length > 0}
								<button
									type="button"
									onclick={() => (lightboxUrl = item.photo_urls[0])}
									class="relative h-16 w-16 shrink-0 cursor-pointer overflow-hidden rounded-xl border border-[#171b19]/10 bg-[#f6f8f7]"
									title="Lihat foto kondisi barang"
								>
									<img
										src={item.photo_urls[0]}
										alt={item.collateral_name}
										class="h-full w-full object-cover"
									/>
									{#if item.photo_urls.length > 1}
										<span
											class="absolute right-1 bottom-1 rounded-md bg-[#0f3528]/80 px-1.5 py-0.5 text-[9px] font-bold text-white"
										>
											+{item.photo_urls.length - 1}
										</span>
									{/if}
								</button>
							{:else}
								<div
									class="flex h-16 w-16 shrink-0 items-center justify-center rounded-xl border border-[#171b19]/10 bg-[#f6f8f7] text-[#58635e]/50"
								>
									<ImageIcon class="h-6 w-6" />
								</div>
							{/if}

							<div class="min-w-0 flex-1">
								<div class="flex flex-wrap items-center gap-2">
									<span class="font-mono text-xs font-extrabold text-[#1e6b50]">
										{item.request_code}
									</span>
									<span
										class="inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-[11px] font-semibold {meta.badgeClass}"
									>
										<span class="h-1.5 w-1.5 rounded-full {meta.dotClass}"></span>
										<span>{meta.label}</span>
									</span>
									<span class="text-[11px] text-[#58635e]">
										{formatDateTime(item.created_at)}
									</span>
								</div>

								<p class="mt-1.5 truncate text-sm font-bold text-[#171b19]">
									{item.collateral_name}
									<span class="font-semibold text-[#1e6b50]">
										• {formatCurrencyIdr(item.requested_loan_amount)}
									</span>
								</p>

								<div
									class="mt-1 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-[#58635e]"
								>
									<span class="font-semibold text-[#171b19]">{item.customer_name}</span>
									<span class="inline-flex items-center gap-1">
										<Phone class="h-3 w-3 text-[#1e6b50]" />
										{item.customer_phone}
									</span>
									{#if item.branch_name}
										<span class="inline-flex items-center gap-1">
											<Store class="h-3 w-3 text-[#1e6b50]" />
											{item.branch_name}
										</span>
									{/if}
									{#if item.visit_date}
										<span class="inline-flex items-center gap-1">
											<Calendar class="h-3 w-3 text-[#c8a96b]" />
											{formatVisitDate(item.visit_date)}
											{item.visit_time_slot ? `(${item.visit_time_slot})` : ''}
										</span>
									{/if}
								</div>
							</div>
						</div>

						<!-- Actions -->
						<div class="flex shrink-0 flex-wrap items-center gap-2">
							<a
								href={getCustomerWaHref(item)}
								target="_blank"
								rel="noreferrer noopener"
								class="inline-flex items-center gap-1.5 rounded-xl border border-[#1e6b50]/25 bg-[#eef5f2] px-3 py-2 text-xs font-semibold text-[#1e6b50] transition hover:bg-[#1e6b50] hover:text-white"
							>
								<MessageCircle class="h-3.5 w-3.5" />
								<span>Chat WA</span>
							</a>

							<button
								type="button"
								onclick={() => openDetail(item)}
								class="inline-flex cursor-pointer items-center gap-1.5 rounded-xl bg-[#1e6b50] px-3.5 py-2 text-xs font-semibold text-white transition hover:bg-[#15513c]"
							>
								<Eye class="h-3.5 w-3.5" />
								<span>Detail &amp; Status</span>
							</button>

							<button
								type="button"
								onclick={() => (deleteTarget = item)}
								aria-label={`Hapus booking ${item.request_code}`}
								class="inline-flex cursor-pointer items-center gap-1 rounded-xl border border-red-200 px-3 py-2 text-xs font-semibold text-red-600 transition hover:bg-red-50"
							>
								<Trash2 class="h-3.5 w-3.5" />
							</button>
						</div>
					</div>
				{/each}
			</div>
		{/if}
	</div>
</div>

<!-- Detail & Status Update Modal -->
{#if selectedBooking}
	<div
		class="fixed inset-0 z-50 flex items-center justify-center bg-[#171b19]/60 p-4 backdrop-blur-xs"
		role="dialog"
		aria-modal="true"
		aria-labelledby="booking-detail-title"
	>
		<div
			class="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-3xl border border-[#171b19]/10 bg-white p-6 shadow-2xl"
		>
			<div class="flex items-start justify-between gap-4 border-b border-[#171b19]/10 pb-4">
				<div>
					<p class="font-mono text-xs font-bold text-[#1e6b50]">{selectedBooking.request_code}</p>
					<h2 id="booking-detail-title" class="mt-0.5 text-lg font-bold text-[#171b19]">
						{selectedBooking.collateral_name}
					</h2>
				</div>
				<button
					type="button"
					onclick={() => (selectedBooking = null)}
					aria-label="Tutup detail booking"
					class="cursor-pointer rounded-full p-1.5 text-[#58635e] hover:bg-[#171b19]/6"
				>
					<X class="h-4 w-4" />
				</button>
			</div>

			<div class="mt-4 space-y-5 text-xs">
				<!-- Customer & Branch Info -->
				<div class="grid gap-4 sm:grid-cols-2">
					<div class="rounded-2xl border border-[#171b19]/10 bg-[#f8faf9] p-4">
						<p class="text-[10px] font-bold tracking-wider text-[#58635e] uppercase">
							Data Nasabah
						</p>
						<p class="mt-1.5 text-sm font-bold text-[#171b19]">{selectedBooking.customer_name}</p>
						<p class="mt-0.5 text-[#58635e]">WA: {selectedBooking.customer_phone}</p>
						{#if selectedBooking.customer_email}
							<p class="mt-0.5 text-[#58635e]">Email: {selectedBooking.customer_email}</p>
						{/if}
					</div>

					<div class="rounded-2xl border border-[#171b19]/10 bg-[#f8faf9] p-4">
						<p class="text-[10px] font-bold tracking-wider text-[#58635e] uppercase">
							Cabang &amp; Jadwal
						</p>
						<p class="mt-1.5 text-sm font-bold text-[#171b19]">
							{selectedBooking.branch_name || '-'}
						</p>
						{#if selectedBooking.branch_address}
							<p class="mt-0.5 text-[#58635e]">{selectedBooking.branch_address}</p>
						{/if}
						{#if selectedBooking.visit_date}
							<p class="mt-1 font-semibold text-[#1e6b50]">
								Kunjungan: {formatVisitDate(selectedBooking.visit_date)}
								{selectedBooking.visit_time_slot ? `(${selectedBooking.visit_time_slot})` : ''}
							</p>
						{/if}
					</div>
				</div>

				<!-- Financial Summary -->
				<div class="rounded-2xl border border-[#1e6b50]/20 bg-[#eef5f2]/60 p-4">
					<div class="flex flex-wrap items-center justify-between gap-2">
						<div>
							<span class="text-[#58635e]">Nominal Pinjaman Diajukan:</span>
							<span class="ml-1 text-base font-extrabold text-[#1e6b50]">
								{formatCurrencyIdr(selectedBooking.requested_loan_amount)}
							</span>
						</div>
						<div>
							<span class="text-[#58635e]">Nilai Taksiran:</span>
							<span class="ml-1 font-bold text-[#171b19]">
								{formatCurrencyIdr(selectedBooking.estimated_value)}
							</span>
						</div>
					</div>
					{#if selectedBooking.collateral_description}
						<p class="mt-2 leading-relaxed text-[#58635e]">
							{selectedBooking.collateral_description}
						</p>
					{/if}
				</div>

				{#if selectedBooking.customer_notes}
					<div class="rounded-2xl border border-[#171b19]/10 bg-white p-4">
						<p class="text-[10px] font-bold tracking-wider text-[#58635e] uppercase">
							Catatan Nasabah
						</p>
						<p class="mt-1 text-sm text-[#171b19]">{selectedBooking.customer_notes}</p>
					</div>
				{/if}

				<!-- Photos Gallery -->
				{#if selectedBooking.photo_urls && selectedBooking.photo_urls.length > 0}
					<div>
						<p class="mb-2 text-[10px] font-bold tracking-wider text-[#58635e] uppercase">
							Foto Kondisi Barang ({selectedBooking.photo_urls.length})
						</p>
						<div class="grid grid-cols-3 gap-2.5 sm:grid-cols-5">
							{#each selectedBooking.photo_urls as url, idx (url)}
								<button
									type="button"
									onclick={() => (lightboxUrl = url)}
									class="aspect-square cursor-pointer overflow-hidden rounded-xl border border-[#171b19]/10 bg-[#f6f8f7]"
								>
									<img
										src={url}
										alt={`Foto kondisi ${idx + 1}`}
										class="h-full w-full object-cover transition hover:scale-105"
									/>
								</button>
							{/each}
						</div>
					</div>
				{/if}

				<!-- Update Status Form -->
				<form
					method="POST"
					action="?/updateStatus"
					use:enhance={() => {
						return async ({ result, update }) => {
							if (result.type === 'success') {
								selectedBooking = null;
							}
							await update();
						};
					}}
					class="space-y-4 border-t border-[#171b19]/10 pt-4"
				>
					<input type="hidden" name="id" value={selectedBooking.id} />

					<div>
						<label for="booking-status" class="mb-1 block text-xs font-bold text-[#171b19]">
							Status Pengajuan
						</label>
						<select
							id="booking-status"
							name="status"
							bind:value={editStatus}
							class="w-full rounded-xl border border-[#171b19]/15 text-sm"
						>
							<option value="pending">Menunggu Konfirmasi</option>
							<option value="confirmed">Dikonfirmasi (Siap Datang)</option>
							<option value="completed">Selesai (Sudah Cair / Diproses)</option>
							<option value="cancelled">Dibatalkan</option>
						</select>
					</div>

					<div>
						<label for="booking-admin-notes" class="mb-1 block text-xs font-bold text-[#171b19]">
							Catatan Admin / Petugas Cabang
						</label>
						<textarea
							id="booking-admin-notes"
							name="admin_notes"
							rows="2"
							bind:value={editAdminNotes}
							placeholder="Contoh: Sudah dihubungi via WA, nasabah datang jam 10:00..."
							class="w-full rounded-xl border border-[#171b19]/15 text-sm"></textarea>
					</div>

					<div class="flex flex-wrap items-center justify-end gap-2.5">
						<button
							type="button"
							onclick={() => (selectedBooking = null)}
							class="cursor-pointer rounded-full border border-[#171b19]/15 px-5 py-2.5 text-xs font-semibold text-[#58635e] hover:bg-[#f6f8f7]"
						>
							Tutup
						</button>
						<button
							type="submit"
							class="cursor-pointer rounded-full bg-[#1e6b50] px-6 py-2.5 text-xs font-semibold text-white hover:bg-[#15513c]"
						>
							Simpan Status
						</button>
					</div>
				</form>
			</div>
		</div>
	</div>
{/if}

<!-- Lightbox Preview -->
{#if lightboxUrl}
	<div
		onclick={() => (lightboxUrl = null)}
		role="dialog"
		aria-modal="true"
		aria-label="Pratinjau foto kondisi barang"
		tabindex="-1"
		onkeydown={(e) => {
			if (e.key === 'Escape') lightboxUrl = null;
		}}
		class="fixed inset-0 z-[60] flex items-center justify-center bg-black/80 p-4"
	>
		<button
			type="button"
			onclick={() => (lightboxUrl = null)}
			aria-label="Tutup foto"
			class="absolute top-4 right-4 cursor-pointer rounded-full bg-white/15 p-2 text-white hover:bg-white/25"
		>
			<X class="h-5 w-5" />
		</button>
		<img
			src={lightboxUrl}
			alt="Pratinjau kondisi barang"
			class="max-h-[88vh] max-w-full rounded-2xl object-contain shadow-2xl"
		/>
	</div>
{/if}

<form method="POST" action="?/delete" bind:this={deleteFormEl} use:enhance class="hidden">
	<input type="hidden" name="id" value={deleteTarget?.id ?? ''} />
</form>

<ConfirmDialog
	open={Boolean(deleteTarget)}
	title="Hapus Data Booking?"
	message={`Booking "${deleteTarget?.request_code ?? ''}" atas nama "${deleteTarget?.customer_name ?? ''}" akan dihapus permanen.`}
	confirmLabel="Hapus Permanen"
	onConfirm={confirmDelete}
	onCancel={() => (deleteTarget = null)}
/>
