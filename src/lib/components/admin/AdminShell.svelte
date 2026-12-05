<script lang="ts">
	import {
		Briefcase,
		Building2,
		Calculator,
		ClipboardList,
		ExternalLink,
		HelpCircle,
		Image as ImageIcon,
		LayoutDashboard,
		LogOut,
		MapPin,
		Menu,
		MessageSquareQuote,
		Newspaper,
		Settings,
		X
	} from '@lucide/svelte';
	import type { Snippet } from 'svelte';
	import { page } from '$app/state';
	import type { AdminProfile } from '#lib/types/cms.js';

	interface Props {
		profile: AdminProfile;
		dbReady: boolean;
		children: Snippet;
	}

	let { profile, dbReady, children }: Props = $props();

	let sidebarOpen = $state(false);

	const navLinks = [
		{ label: 'Dashboard', href: '/admin/dashboard', icon: LayoutDashboard },
		{ label: 'Booking Gadai', href: '/admin/booking', icon: ClipboardList },
		{ label: 'Layanan', href: '/admin/layanan', icon: Briefcase },
		{ label: 'Cabang', href: '/admin/cabang', icon: MapPin },
		{ label: 'Tentang Kami', href: '/admin/tentang-kami', icon: Building2 },
		{ label: 'Berita', href: '/admin/berita', icon: Newspaper },
		{ label: 'Testimoni', href: '/admin/testimoni', icon: MessageSquareQuote },
		{ label: 'FAQ', href: '/admin/faq', icon: HelpCircle },
		{ label: 'Simulasi Gadai', href: '/admin/simulasi', icon: Calculator },
		{ label: 'Media Library', href: '/admin/media', icon: ImageIcon },
		{ label: 'Pengaturan & SEO', href: '/admin/pengaturan', icon: Settings }
	];

	function isActive(href: string): boolean {
		return page.url.pathname === href || page.url.pathname.startsWith(`${href}/`);
	}
</script>

<div class="flex min-h-screen bg-[#f6f8f7] text-[#171b19]">
	{#if sidebarOpen}
		<div
			class="fixed inset-0 z-30 bg-[#171b19]/40 lg:hidden"
			onclick={() => (sidebarOpen = false)}
			aria-hidden="true"
		></div>
	{/if}

	<!-- Sidebar -->
	<aside
		class="fixed inset-y-0 left-0 z-40 flex w-64 flex-col bg-[#0f3528] text-white transition-transform duration-200 lg:static lg:translate-x-0 {sidebarOpen
			? 'translate-x-0'
			: '-translate-x-full'}"
	>
		<div class="flex h-16 items-center justify-between border-b border-white/10 px-5">
			<a href="/admin/dashboard" class="flex items-center gap-2.5 no-underline">
				<span class="flex h-9 w-9 items-center justify-center rounded-full bg-white p-1">
					<img src="/logointira.png" alt="Logo GIN" class="h-full w-full object-contain" />
				</span>
				<div>
					<p class="text-sm font-bold tracking-wide text-white">GIN CMS</p>
					<p class="text-[10px] tracking-wider text-[#e6d3a7] uppercase">Admin Portal</p>
				</div>
			</a>
			<button
				type="button"
				onclick={() => (sidebarOpen = false)}
				class="rounded-lg p-1 text-white/70 hover:bg-white/10 lg:hidden"
				aria-label="Tutup menu admin"
			>
				<X class="h-5 w-5" />
			</button>
		</div>

		<nav aria-label="Navigasi Admin CMS" class="flex-1 space-y-1 overflow-y-auto px-3 py-4">
			{#each navLinks as item (item.href)}
				{@const Icon = item.icon}
				{@const active = isActive(item.href)}
				<a
					href={item.href}
					onclick={() => (sidebarOpen = false)}
					aria-current={active ? 'page' : undefined}
					class="flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-medium transition-colors {active
						? 'bg-[#1e6b50] text-white shadow-xs ring-1 ring-[#c8a96b]/40'
						: 'text-white/75 hover:bg-white/10 hover:text-white'}"
				>
					<Icon class="h-4 w-4 {active ? 'text-[#c8a96b]' : 'text-white/60'}" />
					<span>{item.label}</span>
				</a>
			{/each}
		</nav>

		<div class="border-t border-white/10 p-4">
			<div class="mb-3 rounded-xl bg-white/5 px-3 py-2.5">
				<p class="truncate text-xs font-semibold text-white">
					{profile.full_name || profile.email}
				</p>
				<p class="truncate text-[11px] text-white/65">{profile.email}</p>
			</div>

			<form method="POST" action="/admin/logout">
				<button
					type="submit"
					class="flex w-full items-center justify-center gap-2 rounded-xl border border-white/15 px-3 py-2 text-xs font-semibold text-white/90 transition-colors hover:bg-white/10"
				>
					<LogOut class="h-3.5 w-3.5" />
					<span>Keluar</span>
				</button>
			</form>
		</div>
	</aside>

	<!-- Main column -->
	<div class="flex min-w-0 flex-1 flex-col">
		<header
			class="sticky top-0 z-20 flex h-16 items-center justify-between gap-2 border-b border-[#171b19]/10 bg-white px-3.5 sm:px-6"
		>
			<div class="flex min-w-0 items-center gap-2.5 sm:gap-3">
				<button
					type="button"
					onclick={() => (sidebarOpen = true)}
					class="shrink-0 rounded-xl border border-[#171b19]/12 p-2 text-[#171b19] lg:hidden"
					aria-label="Buka navigasi admin"
				>
					<Menu class="h-5 w-5" />
				</button>
				<span class="truncate text-xs font-semibold tracking-wider text-[#58635e] uppercase">
					<span class="sm:hidden">GIN CMS</span>
					<span class="hidden sm:inline">GADAI INTIRA NUSANTARA — Content Management</span>
				</span>
			</div>

			<div class="flex shrink-0 items-center gap-2 sm:gap-3">
				<a
					href="/"
					target="_blank"
					rel="noreferrer noopener"
					class="inline-flex items-center gap-1.5 rounded-full border border-[#1e6b50]/25 bg-[#eef5f2] px-3 py-1.5 text-xs font-semibold whitespace-nowrap text-[#1e6b50] hover:bg-[#1e6b50] hover:text-white sm:px-3.5"
				>
					<span>Lihat Website</span>
					<ExternalLink class="h-3 w-3 shrink-0" />
				</a>
			</div>
		</header>

		<main class="flex-1 p-4 sm:p-6 lg:p-8">
			{#if !dbReady}
				<div
					role="alert"
					class="mb-6 rounded-2xl border border-amber-300 bg-amber-50 p-4 text-xs leading-relaxed text-amber-900"
				>
					<p class="font-bold">Tabel CMS Supabase belum terdeteksi.</p>
					<p class="mt-1">
						Jalankan file migrasi SQL di folder <code class="font-mono">supabase/migrations/</code>
						pada proyek Supabase Anda untuk mengaktifkan penyimpanan dan CRUD CMS penuh.
					</p>
				</div>
			{/if}

			{@render children()}
		</main>
	</div>
</div>
