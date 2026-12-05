<script lang="ts">
	import { enhance } from '$app/forms';
	import { CheckCircle2, MessageSquarePlus, Quote, Star, X } from '@lucide/svelte';
	import { fade, scale } from 'svelte/transition';
	import SectionEyebrow from '#lib/components/ui/SectionEyebrow.svelte';
	import type { BranchRecord, TestimonialRecord } from '#lib/types/cms.js';

	interface TestimonialFormState {
		testimonialSuccess?: string;
		testimonialError?: string;
		testimonialFieldErrors?: Record<string, string>;
	}

	interface Props {
		testimonials: TestimonialRecord[];
		branches: BranchRecord[];
		form?: TestimonialFormState | null;
	}

	let { testimonials, branches, form = null }: Props = $props();

	let modalOpen = $state(false);
	let rating = $state(5);
	let hoverRating = $state(0);
	let submitting = $state(false);
	let localSuccess = $state<string | null>(null);

	function openModal() {
		localSuccess = null;
		modalOpen = true;
	}

	function closeModal() {
		modalOpen = false;
	}

	$effect(() => {
		if (typeof window === 'undefined' || !modalOpen) return;
		const onKeyDown = (e: KeyboardEvent) => {
			if (e.key === 'Escape') closeModal();
		};
		window.addEventListener('keydown', onKeyDown);
		return () => window.removeEventListener('keydown', onKeyDown);
	});

	let marqueeDurationSec = $derived(Math.max(26, testimonials.length * 5.5));

	function getInitials(name: string): string {
		const parts = name.trim().split(/\s+/);
		if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
		return `${parts[0][0] ?? ''}${parts[parts.length - 1][0] ?? ''}`.toUpperCase();
	}
</script>

{#snippet testimonialCard(item: TestimonialRecord)}
	<article
		class="relative flex w-[270px] shrink-0 flex-col justify-between rounded-2xl border border-[#171b19]/10 bg-white p-5 shadow-[0_10px_26px_-14px_rgba(23,27,25,0.09)] transition-all duration-300 hover:-translate-y-1 hover:border-[#1e6b50]/35 hover:shadow-[0_18px_36px_-16px_rgba(15,53,40,0.16)] sm:w-[305px]"
	>
		<Quote
			class="pointer-events-none absolute top-4 right-4 h-6 w-6 text-[#c8a96b]/25"
			aria-hidden="true"
		/>

		<div>
			<div class="mb-3 flex items-center gap-0.5" aria-label={`Rating ${item.rating} dari 5`}>
				{#each [1, 2, 3, 4, 5] as star (star)}
					<Star
						class="h-3.5 w-3.5 {star <= item.rating
							? 'fill-[#c8a96b] text-[#c8a96b]'
							: 'text-[#171b19]/15'}"
					/>
				{/each}
			</div>

			<p class="line-clamp-4 text-xs leading-relaxed text-[#171b19]/85 sm:text-[13px]">
				“{item.message}”
			</p>
		</div>

		<div class="mt-4 flex items-center gap-2.5 border-t border-[#171b19]/8 pt-3.5">
			<span
				class="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[#eef5f2] text-[11px] font-bold text-[#1e6b50]"
			>
				{getInitials(item.author_name)}
			</span>
			<div class="min-w-0">
				<p class="truncate text-xs font-bold text-[#171b19]">{item.author_name}</p>
				<p class="truncate text-[11px] text-[#58635e]">
					{item.role_or_branch || 'Nasabah Gadai Intira Nusantara'}
				</p>
			</div>
		</div>
	</article>
{/snippet}

<section
	id="testimoni"
	aria-labelledby="testimonial-title"
	class="overflow-hidden border-y border-[#171b19]/8 bg-[#f6f8f7] py-16 lg:py-20"
>
	<div class="gin-container">
		<!-- Editorial Header -->
		<div
			data-reveal
			class="mb-10 flex flex-col justify-between gap-6 lg:mb-12 lg:flex-row lg:items-end"
		>
			<div class="max-w-2xl">
				<SectionEyebrow label="Testimoni Nasabah" />
				<h2
					id="testimonial-title"
					class="mt-3 text-3xl leading-[1.12] font-bold tracking-[-0.025em] text-[#171b19] sm:text-4xl lg:text-[2.5rem]"
				>
					Kepercayaan yang Tumbuh di Setiap Cabang.
				</h2>
				<p class="mt-3 text-sm leading-relaxed text-[#58635e] sm:text-base">
					Cerita nyata dari nasabah yang telah menggunakan layanan gadai elektronik dan kendaraan di
					jaringan cabang resmi Gadai Intira Nusantara.
				</p>
			</div>

			<button
				type="button"
				onclick={openModal}
				class="group inline-flex shrink-0 cursor-pointer items-center gap-2.5 self-start rounded-full bg-[#1e6b50] px-6 py-3.5 text-sm font-semibold text-white shadow-[0_12px_28px_rgba(30,107,80,0.22)] transition-all duration-300 hover:-translate-y-0.5 hover:bg-[#15513c] lg:self-auto"
			>
				<MessageSquarePlus class="h-4 w-4 text-[#e6d3a7]" />
				<span>Tulis Testimoni</span>
			</button>
		</div>

		{#if localSuccess || form?.testimonialSuccess}
			<div
				role="status"
				class="mb-8 flex items-center gap-3 rounded-2xl border border-[#1e6b50]/25 bg-[#eef5f2] px-5 py-4 text-sm font-medium text-[#15513c]"
			>
				<CheckCircle2 class="h-5 w-5 shrink-0 text-[#1e6b50]" />
				<span>{localSuccess || form?.testimonialSuccess}</span>
			</div>
		{/if}
	</div>

	<!-- Full-width Infinite Running Marquee -->
	{#if testimonials.length > 0}
		<div class="testimonial-marquee relative mx-auto max-w-[1440px] py-2">
			<div
				class="testimonial-marquee-track flex w-max gap-4"
				style={`--marquee-duration: ${marqueeDurationSec}s;`}
			>
				<div class="flex shrink-0 gap-4">
					{#each testimonials as item (item.id)}
						{@render testimonialCard(item)}
					{/each}
				</div>
				<div class="flex shrink-0 gap-4" aria-hidden="true">
					{#each testimonials as item (`dup-${item.id}`)}
						{@render testimonialCard(item)}
					{/each}
				</div>
			</div>
		</div>
	{/if}
</section>

<!-- Simple Popup Modal for Testimonial Form -->
{#if modalOpen}
	<div
		class="fixed inset-0 z-50 flex items-center justify-center p-4"
		role="dialog"
		aria-modal="true"
		aria-labelledby="testimonial-modal-title"
	>
		<!-- Backdrop -->
		<div
			transition:fade={{ duration: 180 }}
			onclick={closeModal}
			aria-hidden="true"
			class="fixed inset-0 bg-[#0f3528]/55 backdrop-blur-xs"
		></div>

		<!-- Modal Card -->
		<div
			transition:scale={{ duration: 200, start: 0.96 }}
			class="relative z-10 max-h-[90dvh] w-full max-w-md overflow-y-auto rounded-[2rem] border border-[#171b19]/10 bg-white p-6 shadow-[0_32px_80px_rgba(15,53,40,0.32)] sm:p-8"
		>
			<div class="flex items-start justify-between gap-4">
				<div>
					<p class="text-[11px] font-bold tracking-[0.14em] text-[#1e6b50] uppercase">
						Bagikan Pengalaman Anda
					</p>
					<h3
						id="testimonial-modal-title"
						class="mt-1 text-xl font-bold tracking-tight text-[#171b19]"
					>
						Tulis Testimoni
					</h3>
				</div>
				<button
					type="button"
					onclick={closeModal}
					aria-label="Tutup form testimoni"
					class="flex h-9 w-9 cursor-pointer items-center justify-center rounded-full border border-[#171b19]/12 text-[#58635e] transition-colors hover:bg-[#f6f8f7] hover:text-[#171b19]"
				>
					<X class="h-4 w-4" />
				</button>
			</div>

			{#if form?.testimonialError}
				<div
					role="alert"
					class="mt-4 rounded-xl border border-red-200 bg-red-50 px-3.5 py-2.5 text-xs font-medium text-red-700"
				>
					{form.testimonialError}
				</div>
			{/if}

			<form
				method="POST"
				action="?/submitTestimonial"
				use:enhance={() => {
					submitting = true;
					return async ({ result, update }) => {
						submitting = false;
						if (result.type === 'success') {
							localSuccess =
								'Terima kasih! Testimoni Anda telah diterima dan akan tampil setelah disetujui oleh admin.';
							rating = 5;
							modalOpen = false;
						}
						await update();
					};
				}}
				class="mt-5 space-y-4"
			>
				<div>
					<label for="testi-name" class="mb-1.5 block text-xs font-semibold text-[#171b19]">
						Nama Lengkap <span class="text-red-500">*</span>
					</label>
					<input
						id="testi-name"
						name="author_name"
						type="text"
						required
						minlength="2"
						maxlength="100"
						placeholder="Contoh: Ahmad Fauzi"
						class="w-full rounded-xl border border-[#171b19]/15 bg-[#fbfcfb] px-3.5 py-2.5 text-sm text-[#171b19] placeholder:text-[#58635e]/60 focus:border-[#1e6b50] focus:ring-[#1e6b50]"
					/>
					{#if form?.testimonialFieldErrors?.author_name}
						<p class="mt-1 text-xs text-red-600">{form.testimonialFieldErrors.author_name}</p>
					{/if}
				</div>

				<div>
					<label for="testi-branch" class="mb-1.5 block text-xs font-semibold text-[#171b19]">
						Cabang yang Dikunjungi <span class="font-normal text-[#58635e]">(Opsional)</span>
					</label>
					<select
						id="testi-branch"
						name="role_or_branch"
						class="w-full rounded-xl border border-[#171b19]/15 bg-[#fbfcfb] px-3.5 py-2.5 text-sm text-[#171b19] focus:border-[#1e6b50] focus:ring-[#1e6b50]"
					>
						<option value="Nasabah Gadai Intira Nusantara">Pilih cabang...</option>
						{#each branches as branch (branch.id)}
							<option value={`Nasabah ${branch.name}`}>{branch.name}</option>
						{/each}
					</select>
				</div>

				<div>
					<span class="mb-1.5 block text-xs font-semibold text-[#171b19]">Penilaian Anda</span>
					<input type="hidden" name="rating" value={rating} />
					<div
						class="flex items-center gap-1.5"
						role="radiogroup"
						aria-label="Pilih rating bintang"
					>
						{#each [1, 2, 3, 4, 5] as star (star)}
							<button
								type="button"
								onclick={() => (rating = star)}
								onmouseenter={() => (hoverRating = star)}
								onmouseleave={() => (hoverRating = 0)}
								aria-label={`${star} bintang`}
								aria-pressed={rating === star}
								class="cursor-pointer rounded-lg p-1 transition-transform hover:scale-110"
							>
								<Star
									class="h-6 w-6 {star <= (hoverRating || rating)
										? 'fill-[#c8a96b] text-[#c8a96b]'
										: 'text-[#171b19]/20'}"
								/>
							</button>
						{/each}
						<span class="ml-2 text-xs font-semibold text-[#58635e]">{rating} / 5</span>
					</div>
				</div>

				<div>
					<label for="testi-msg" class="mb-1.5 block text-xs font-semibold text-[#171b19]">
						Pesan <span class="text-red-500">*</span>
					</label>
					<textarea
						id="testi-msg"
						name="message"
						rows="3"
						required
						minlength="10"
						maxlength="1000"
						placeholder="Ceritakan pengalaman Anda menggunakan layanan Gadai Intira Nusantara..."
						class="w-full rounded-xl border border-[#171b19]/15 bg-[#fbfcfb] px-3.5 py-2.5 text-sm text-[#171b19] placeholder:text-[#58635e]/60 focus:border-[#1e6b50] focus:ring-[#1e6b50]"
					></textarea>
					{#if form?.testimonialFieldErrors?.message}
						<p class="mt-1 text-xs text-red-600">{form.testimonialFieldErrors.message}</p>
					{/if}
				</div>

				<div class="flex items-center justify-end gap-2.5 pt-2">
					<button
						type="button"
						onclick={closeModal}
						class="cursor-pointer rounded-full border border-[#171b19]/15 px-5 py-2.5 text-xs font-semibold text-[#58635e] transition-colors hover:bg-[#f6f8f7] hover:text-[#171b19]"
					>
						Batal
					</button>
					<button
						type="submit"
						disabled={submitting}
						class="cursor-pointer rounded-full bg-[#1e6b50] px-6 py-2.5 text-xs font-semibold text-white shadow-sm transition-colors hover:bg-[#15513c] disabled:opacity-60"
					>
						{submitting ? 'Mengirim...' : 'Kirim Testimoni'}
					</button>
				</div>
			</form>
		</div>
	</div>
{/if}

<style>
	.testimonial-marquee {
		overflow: hidden;
		-webkit-mask-image: linear-gradient(to right, transparent, black 5%, black 95%, transparent);
		mask-image: linear-gradient(to right, transparent, black 5%, black 95%, transparent);
	}

	.testimonial-marquee-track {
		animation: testimonialMarquee var(--marquee-duration, 32s) linear infinite;
		will-change: transform;
	}

	.testimonial-marquee:hover .testimonial-marquee-track {
		animation-play-state: paused;
	}

	@keyframes testimonialMarquee {
		from {
			transform: translate3d(0, 0, 0);
		}
		to {
			transform: translate3d(-50%, 0, 0);
		}
	}

	@media (prefers-reduced-motion: reduce) {
		.testimonial-marquee {
			overflow-x: auto;
			-webkit-mask-image: none;
			mask-image: none;
		}
		.testimonial-marquee-track {
			animation: none;
		}
	}
</style>
