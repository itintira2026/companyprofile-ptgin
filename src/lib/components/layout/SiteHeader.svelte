<script lang="ts">
	import { ArrowRight, ChevronDown, Download, Menu, X } from '@lucide/svelte';
	import { page } from '$app/state';
	import { fade, fly, slide } from 'svelte/transition';

	let mobileOpen = $state(false);
	let scrolled = $state(false);
	let produkOpen = $state(false);
	let mobileProdukOpen = $state(false);

	const navItems = [
		{ label: 'Beranda', href: '/' },
		{ label: 'Cabang', href: '/cabang' },
		{ label: 'Tentang Kami', href: '/tentang-kami' },
		{ label: 'Berita', href: '/berita' }
	];

	const productItems = [
		{ label: 'Gadai Elektronik', href: '/produk/gadai-elektronik' },
		{ label: 'Gadai Kendaraan', href: '/produk/gadai-bpkb-kendaraan' }
	];

	function isActive(href: string, currentPath: string): boolean {
		if (href === '/') return currentPath === '/';
		return currentPath === href || currentPath.startsWith(`${href}/`);
	}

	let isProdukActive = $derived(page.url.pathname.startsWith('/produk'));
	let homeActive = $derived(isActive('/', page.url.pathname));

	function closeMobile() {
		mobileOpen = false;
		mobileProdukOpen = false;
	}

	$effect(() => {
		if (typeof window === 'undefined') return;
		const onScroll = () => {
			scrolled = window.scrollY > 12;
		};
		const onKeyDown = (e: KeyboardEvent) => {
			if (e.key === 'Escape') {
				if (mobileOpen) closeMobile();
				if (produkOpen) produkOpen = false;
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
			aria-label="Gadai Intira Nusantara, kembali ke Beranda"
			class="flex min-w-0 items-center gap-2.5 no-underline sm:gap-3"
		>
			<img
				src="/logointira.png"
				alt="Logo Resmi Gadai Intira Nusantara"
				class="h-9 w-9 shrink-0 rounded-full object-contain sm:h-10 sm:w-10"
			/>
			<span class="truncate text-sm font-semibold tracking-tight text-[#1e6b50] sm:text-lg">
				Gadai Intira Nusantara
			</span>
		</a>

		<nav aria-label="Navigasi utama" class="hidden items-center gap-7 lg:flex">
			<!-- Beranda -->
			<a
				href="/"
				aria-current={homeActive ? 'page' : undefined}
				class="relative py-1.5 text-sm font-medium transition-colors {homeActive
					? 'font-semibold text-[#1e6b50]'
					: 'text-[#171b19]/80 hover:text-[#1e6b50]'}"
			>
				Beranda
				{#if homeActive}
					<span
						class="absolute right-0 bottom-0 left-0 h-0.5 rounded-full bg-[#1e6b50]"
						aria-hidden="true"
					></span>
				{/if}
			</a>

			<!-- Produk Dropdown -->
			<div
				class="relative"
				role="none"
				onmouseenter={() => (produkOpen = true)}
				onmouseleave={() => (produkOpen = false)}
			>
				<button
					type="button"
					onclick={() => (produkOpen = !produkOpen)}
					aria-expanded={produkOpen}
					aria-haspopup="true"
					class="relative inline-flex cursor-pointer items-center gap-1 py-1.5 text-sm font-medium transition-colors {isProdukActive
						? 'font-semibold text-[#1e6b50]'
						: 'text-[#171b19]/80 hover:text-[#1e6b50]'}"
				>
					<span>Produk</span>
					<ChevronDown
						class="h-3.5 w-3.5 transition-transform duration-200 {produkOpen ? 'rotate-180' : ''}"
					/>
					{#if isProdukActive}
						<span
							class="absolute right-0 bottom-0 left-0 h-0.5 rounded-full bg-[#1e6b50]"
							aria-hidden="true"
						></span>
					{/if}
				</button>

				{#if produkOpen}
					<div
						transition:fly={{ y: 6, duration: 160 }}
						class="absolute top-full left-0 z-50 w-60 pt-2"
					>
						<div
							class="overflow-hidden rounded-2xl border border-[#171b19]/10 bg-white p-1.5 shadow-[0_18px_40px_-12px_rgba(15,53,40,0.18)]"
						>
							{#each productItems as prod (prod.href)}
								{@const active = isActive(prod.href, page.url.pathname)}
								<a
									href={prod.href}
									onclick={() => (produkOpen = false)}
									class="flex items-center justify-between rounded-xl px-3.5 py-2.5 text-sm font-medium transition-colors {active
										? 'bg-[#eef5f2] font-semibold text-[#1e6b50]'
										: 'text-[#171b19]/85 hover:bg-[#f6f8f7] hover:text-[#1e6b50]'}"
								>
									<span>{prod.label}</span>
									<ArrowRight class="h-3.5 w-3.5 opacity-50" />
								</a>
							{/each}
						</div>
					</div>
				{/if}
			</div>

			<!-- Other Nav Items -->
			{#each navItems.slice(1) as item (item.href)}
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
			class="absolute right-0 left-0 z-40 max-h-[calc(100dvh-74px)] overflow-y-auto border-b border-[#171b19]/10 bg-white px-4 py-5 shadow-xl lg:hidden"
		>
			<nav aria-label="Navigasi seluler" class="flex flex-col gap-1">
				<a
					href="/"
					onclick={closeMobile}
					aria-current={isActive('/', page.url.pathname) ? 'page' : undefined}
					class="rounded-xl px-4 py-3 text-sm font-medium transition-colors {isActive(
						'/',
						page.url.pathname
					)
						? 'bg-[#eef5f2] font-semibold text-[#1e6b50]'
						: 'text-[#171b19] hover:bg-[#f6f8f7]'}"
				>
					Beranda
				</a>

				<!-- Mobile Produk Dropdown -->
				<div>
					<button
						type="button"
						onclick={() => (mobileProdukOpen = !mobileProdukOpen)}
						aria-expanded={mobileProdukOpen}
						class="flex w-full items-center justify-between rounded-xl px-4 py-3 text-sm font-medium transition-colors {isProdukActive
							? 'bg-[#eef5f2] font-semibold text-[#1e6b50]'
							: 'text-[#171b19] hover:bg-[#f6f8f7]'}"
					>
						<span>Produk</span>
						<ChevronDown
							class="h-4 w-4 transition-transform duration-200 {mobileProdukOpen
								? 'rotate-180'
								: ''}"
						/>
					</button>
					{#if mobileProdukOpen}
						<div transition:slide={{ duration: 180 }} class="mt-1 space-y-1 pl-4">
							{#each productItems as prod (prod.href)}
								{@const active = isActive(prod.href, page.url.pathname)}
								<a
									href={prod.href}
									onclick={closeMobile}
									class="block rounded-xl px-4 py-2.5 text-sm font-medium transition-colors {active
										? 'bg-[#eef5f2] font-semibold text-[#1e6b50]'
										: 'text-[#58635e] hover:bg-[#f6f8f7] hover:text-[#171b19]'}"
								>
									{prod.label}
								</a>
							{/each}
						</div>
					{/if}
				</div>

				{#each navItems.slice(1) as item (item.href)}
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
