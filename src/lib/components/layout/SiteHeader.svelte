<script lang="ts">
	import { ArrowRight, Download, Menu, X } from '@lucide/svelte';
	import { page } from '$app/state';
	import { fade, fly } from 'svelte/transition';

	let mobileOpen = $state(false);
	let scrolled = $state(false);

	const navItems = [
		{ label: 'Beranda', href: '/' },
		{ label: 'Cabang', href: '/cabang' },
		{ label: 'Tentang Kami', href: '/tentang-kami' },
		{ label: 'Berita', href: '/berita' }
	];

	function isActive(href: string, currentPath: string): boolean {
		if (href === '/') return currentPath === '/';
		return currentPath === href || currentPath.startsWith(`${href}/`);
	}

	function closeMobile() {
		mobileOpen = false;
	}

	$effect(() => {
		if (typeof window === 'undefined') return;
		const onScroll = () => {
			scrolled = window.scrollY > 12;
		};
		const onKeyDown = (e: KeyboardEvent) => {
			if (e.key === 'Escape' && mobileOpen) {
				mobileOpen = false;
			}
		};
		onScroll();
		window.addEventListener('scroll', onScroll, { passive: true });
		window.addEventListener('keydown', onKeyDown);

		return () => {
			window.removeEventListener('scroll', onScroll);
			window.removeEventListener('keydown', onKeyDown);
		};
	});
</script>

<header
	class="site-header sticky top-0 z-40 w-full transition-all duration-300 {scrolled
		? 'border-b border-[#171b19]/10 bg-white/95 shadow-[0_8px_30px_rgba(23,27,25,0.06)] backdrop-blur-md'
		: 'border-b border-[#171b19]/8 bg-white/95 backdrop-blur-sm'}"
>
	<div class="gin-container flex h-[74px] items-center justify-between gap-4">
		<a
			href="/"
			aria-label="GIN GADAI INTIRA NUSANTARA, kembali ke Beranda"
			class="flex shrink-0 items-center gap-3 no-underline"
		>
			<img
				src="/logointira.png"
				alt="Logo Resmi Gadai Intira Nusantara"
				class="h-10 w-10 rounded-full object-contain"
			/>
			<div class="flex items-center gap-2.5">
				<span class="text-xl font-bold tracking-tight text-[#1e6b50]">GIN</span>
				<span class="hidden h-5 w-px bg-[#171b19]/15 sm:block" aria-hidden="true"></span>
				<span
					class="hidden text-[10px] leading-tight font-semibold tracking-[0.12em] text-[#171b19] uppercase sm:block"
				>
					GADAI INTIRA<br />NUSANTARA
				</span>
			</div>
		</a>

		<nav aria-label="Navigasi utama" class="hidden items-center gap-7 lg:flex">
			{#each navItems as item (item.href)}
				{@const active = isActive(item.href, page.url.pathname)}
				<a
					href={item.href}
					aria-current={active ? 'page' : undefined}
					class="relative py-1.5 text-sm font-medium transition-colors {active
						? 'font-semibold text-[#1e6b50]'
						: 'text-[#171b19]/80 hover:text-[#1e6b50]'}"
				>
					{item.label}
					{#if active}
						<span
							class="absolute right-0 bottom-0 left-0 h-0.5 rounded-full bg-[#1e6b50]"
							aria-hidden="true"
						></span>
					{/if}
				</a>
			{/each}
		</nav>

		<div class="hidden items-center gap-3 lg:flex">
			<a
				href="/#gaspol"
				class="inline-flex items-center gap-2 rounded-full px-3.5 py-2 text-sm font-medium text-[#171b19] transition-colors hover:bg-[#eef5f2] hover:text-[#1e6b50]"
			>
				<Download class="h-4 w-4 text-[#1e6b50]" />
				<span>Download GASPOL</span>
			</a>

			<a
				href="/simulasi"
				class="inline-flex items-center gap-2 rounded-full bg-[#1e6b50] px-5 py-2.5 text-sm font-semibold text-white shadow-sm transition-all duration-200 hover:bg-[#15513c] hover:shadow-md"
			>
				<span>Simulasi Gadai</span>
				<ArrowRight class="h-4 w-4" />
			</a>
		</div>

		<button
			type="button"
			class="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-[#171b19]/12 text-[#171b19] transition-colors hover:bg-[#eef5f2] hover:text-[#1e6b50] lg:hidden"
			aria-label={mobileOpen ? 'Tutup menu navigasi' : 'Buka menu navigasi'}
			aria-expanded={mobileOpen}
			aria-controls="mobile-nav-drawer"
			onclick={() => (mobileOpen = !mobileOpen)}
		>
			{#if mobileOpen}
				<X class="h-5 w-5" />
			{:else}
				<Menu class="h-5 w-5" />
			{/if}
		</button>
	</div>

	{#if mobileOpen}
		<div
			class="fixed inset-0 top-[74px] z-30 bg-[#171b19]/30 backdrop-blur-[2px] lg:hidden"
			transition:fade={{ duration: 160 }}
			onclick={closeMobile}
			aria-hidden="true"
		></div>
		<div
			id="mobile-nav-drawer"
			transition:fly={{ y: -12, duration: 220 }}
			class="absolute right-0 left-0 z-40 border-b border-[#171b19]/10 bg-white px-4 py-5 shadow-xl lg:hidden"
		>
			<nav aria-label="Navigasi seluler" class="flex flex-col gap-1">
				{#each navItems as item (item.href)}
					{@const active = isActive(item.href, page.url.pathname)}
					<a
						href={item.href}
						onclick={closeMobile}
						aria-current={active ? 'page' : undefined}
						class="rounded-xl px-4 py-3 text-sm font-medium transition-colors {active
							? 'bg-[#eef5f2] font-semibold text-[#1e6b50]'
							: 'text-[#171b19] hover:bg-[#f6f8f7]'}"
					>
						{item.label}
					</a>
				{/each}
			</nav>

			<div class="mt-4 flex flex-col gap-2.5 border-t border-[#171b19]/10 pt-4">
				<a
					href="/#gaspol"
					onclick={closeMobile}
					class="inline-flex items-center justify-center gap-2 rounded-full border border-[#171b19]/15 px-4 py-2.5 text-sm font-semibold text-[#171b19]"
				>
					<Download class="h-4 w-4 text-[#1e6b50]" />
					<span>Download GASPOL</span>
				</a>
				<a
					href="/simulasi"
					onclick={closeMobile}
					class="inline-flex items-center justify-center gap-2 rounded-full bg-[#1e6b50] px-4 py-2.5 text-sm font-semibold text-white"
				>
					<span>Simulasi Gadai</span>
					<ArrowRight class="h-4 w-4" />
				</a>
			</div>
		</div>
	{/if}
</header>
