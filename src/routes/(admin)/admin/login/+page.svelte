<script lang="ts">
	import { enhance } from '$app/forms';
	import { AlertCircle, Lock, Mail } from '@lucide/svelte';
	import type { PageProps } from './$types';

	let { data, form }: PageProps = $props();
	let submitting = $state(false);
</script>

<svelte:head>
	<title>Login Admin CMS — Gadai Intira Nusantara</title>
</svelte:head>

<div class="flex min-h-screen flex-col items-center justify-center bg-[#f6f8f7] px-4 py-12">
	<div
		class="w-full max-w-md rounded-3xl border border-[#171b19]/10 bg-white p-7 shadow-[0_24px_60px_rgba(23,27,25,0.08)] sm:p-9"
	>
		<div class="flex flex-col items-center text-center">
			<img
				src="/logointira.png"
				alt="Logo Gadai Intira Nusantara"
				class="h-14 w-14 object-contain"
			/>
			<p class="mt-3 text-xs font-bold tracking-[0.16em] text-[#1e6b50] uppercase">
				GADAI INTIRA NUSANTARA
			</p>
			<h1 class="mt-1.5 text-2xl font-bold tracking-tight text-[#171b19]">Masuk ke Admin CMS</h1>
			<p class="mt-1 text-xs text-[#58635e]">Khusus administrator resmi yang terdaftar.</p>
		</div>

		{#if form?.error || data.initialError}
			<div
				role="alert"
				class="mt-6 flex items-start gap-2.5 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-xs font-medium text-red-800"
			>
				<AlertCircle class="mt-0.5 h-4 w-4 shrink-0" />
				<span>{form?.error || data.initialError}</span>
			</div>
		{/if}

		{#if !data.isSupabaseConfigured}
			<div class="mt-6 rounded-xl border border-amber-200 bg-amber-50 p-4 text-xs text-amber-900">
				Variabel lingkungan Supabase belum terkonfigurasi.
			</div>
		{/if}

		<form
			method="POST"
			use:enhance={() => {
				submitting = true;
				return async ({ update }) => {
					submitting = false;
					await update();
				};
			}}
			class="mt-6 space-y-4"
		>
			<input type="hidden" name="next" value={data.nextPath} />

			<div>
				<label for="admin-email" class="mb-1.5 block text-xs font-semibold text-[#171b19]">
					Email Administrator
				</label>
				<div class="relative">
					<Mail
						class="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-[#58635e]"
					/>
					<input
						id="admin-email"
						name="email"
						type="email"
						required
						autocomplete="email"
						value={form?.email ?? ''}
						placeholder="admin@gadaiintira.web.id"
						class="w-full rounded-xl border border-[#171b19]/15 py-2.5 pr-4 pl-10 text-sm focus:border-[#1e6b50] focus:ring-[#1e6b50]"
					/>
				</div>
				{#if form?.fieldErrors?.email}
					<p class="mt-1 text-xs text-red-700">{form.fieldErrors.email}</p>
				{/if}
			</div>

			<div>
				<label for="admin-password" class="mb-1.5 block text-xs font-semibold text-[#171b19]">
					Kata Sandi
				</label>
				<div class="relative">
					<Lock
						class="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-[#58635e]"
					/>
					<input
						id="admin-password"
						name="password"
						type="password"
						required
						autocomplete="current-password"
						placeholder="••••••••"
						class="w-full rounded-xl border border-[#171b19]/15 py-2.5 pr-4 pl-10 text-sm focus:border-[#1e6b50] focus:ring-[#1e6b50]"
					/>
				</div>
				{#if form?.fieldErrors?.password}
					<p class="mt-1 text-xs text-red-700">{form.fieldErrors.password}</p>
				{/if}
			</div>

			<button
				type="submit"
				disabled={submitting}
				class="w-full rounded-full bg-[#1e6b50] py-3 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-[#15513c] disabled:opacity-60"
			>
				{submitting ? 'Memverifikasi...' : 'Masuk ke CMS'}
			</button>
		</form>

		<div class="mt-6 border-t border-[#171b19]/10 pt-4 text-center">
			<a href="/" class="text-xs font-medium text-[#58635e] hover:text-[#1e6b50]">
				← Kembali ke Beranda Publik
			</a>
		</div>
	</div>
</div>
