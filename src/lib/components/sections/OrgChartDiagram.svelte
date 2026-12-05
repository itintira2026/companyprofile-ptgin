<script lang="ts">
	import { Building2, User } from '@lucide/svelte';
	import type { ManagementRecord } from '#lib/types/cms.js';

	interface Props {
		members: ManagementRecord[];
	}

	let { members }: Props = $props();

	let brokenPhotos = $state<Record<string, boolean>>({});

	// Match a node from CMS management records by role keyword or sort_order, with verified fallback
	function findNode(
		keywords: string[],
		fallback: { id: string; role: string; name: string; photo_url: string | null }
	): ManagementRecord {
		const match = members.find((m) =>
			keywords.some((kw) => m.role.toLowerCase().includes(kw.toLowerCase()))
		);
		if (match) return match;
		return {
			id: fallback.id,
			role: fallback.role,
			name: fallback.name,
			bio: null,
			photo_url: fallback.photo_url,
			sort_order: 0,
			is_published: true
		};
	}

	let psp = $derived(
		findNode(['pemegang saham'], {
			id: 'node-psp',
			role: 'Pemegang Saham Pengendali',
			name: 'M Yusuf, M.M',
			photo_url: '/foto-anggota/yusu.png'
		})
	);
	let komisaris = $derived(
		findNode(['komisaris'], {
			id: 'node-komisaris',
			role: 'Komisaris',
			name: 'M Yusuf, S.T.M.M',
			photo_url: '/foto-anggota/yusu.png'
		})
	);
	let director = $derived(
		findNode(['director', 'direktur'], {
			id: 'node-director',
			role: 'Director',
			name: 'Azhar Ali',
			photo_url: '/foto-anggota/azhar.png'
		})
	);
	let pltGm = $derived(
		findNode(['general manager', 'plt'], {
			id: 'node-gm',
			role: 'PLT General Manager',
			name: 'Laela Jauhara S.TP',
			photo_url: '/foto-anggota/caca.png'
		})
	);
	let spi = $derived(
		findNode(['spi', 'pengawas'], {
			id: 'node-spi',
			role: 'SPI',
			name: 'Ghina Ashfia S.H',
			photo_url: '/foto-anggota/gina.jpeg'
		})
	);
	let operational = $derived(
		findNode(['operational', 'operasional'], {
			id: 'node-op',
			role: 'Operational',
			name: 'Vacant',
			photo_url: null
		})
	);
	let marketing = $derived(
		findNode(['marketing'], {
			id: 'node-mkt',
			role: 'Marketing',
			name: 'Razib Iqbal Effendi S.E',
			photo_url: '/foto-anggota/rajib.png'
		})
	);
	let hrga = $derived(
		findNode(['hrga'], {
			id: 'node-hrga',
			role: 'HRGA',
			name: 'Rinjani S.E',
			photo_url: '/foto-anggota/rinjani.png'
		})
	);
	let finance = $derived(
		findNode(['finance', 'keuangan'], {
			id: 'node-fin',
			role: 'Finance',
			name: 'Aryani S.M',
			photo_url: null
		})
	);
	let allBranches = $derived(
		findNode(['branch', 'cabang'], {
			id: 'node-branches',
			role: 'All Branches',
			name: 'Total 10 Branch',
			photo_url: null
		})
	);

	// Any extra CMS members added via Admin beyond the 10 core roles
	let coreIds = $derived(
		new Set([
			psp.id,
			komisaris.id,
			director.id,
			pltGm.id,
			spi.id,
			operational.id,
			marketing.id,
			hrga.id,
			finance.id,
			allBranches.id
		])
	);
	let extraMembers = $derived(members.filter((m) => !coreIds.has(m.id)));
</script>

{#snippet orgNode(person: ManagementRecord, delay: number, isBranches = false)}
	{@const isVacant = person.name.trim().toLowerCase() === 'vacant'}
	<div
		data-reveal
		data-reveal-delay={delay}
		class="group relative flex min-h-[156px] items-center gap-4 rounded-2xl border bg-white p-4 shadow-[0_12px_32px_-14px_rgba(15,53,40,0.18)] transition-all duration-300 hover:-translate-y-0.5 hover:border-[#1e6b50]/45 hover:shadow-[0_18px_40px_-14px_rgba(15,53,40,0.26)] sm:min-h-[172px] sm:gap-5 sm:p-4.5 {isVacant
			? 'border-dashed border-[#c8a96b]/70 bg-[#faf8f4]'
			: 'border-[#1e6b50]/20'}"
	>
		<!-- Left Photo / Minimalist Fallback Container (strictly object-fit: contain, larger & uncropped) -->
		<div
			class="flex h-36 w-28 shrink-0 items-center justify-center overflow-hidden rounded-xl border border-[#171b19]/8 bg-[#f6f8f7] p-1 sm:h-40 sm:w-32"
		>
			{#if isBranches}
				<span
					class="flex h-14 w-14 items-center justify-center rounded-full bg-[#eef5f2] text-[#1e6b50]"
				>
					<Building2 class="h-7 w-7" />
				</span>
			{:else if person.photo_url && !brokenPhotos[person.id]}
				<img
					src={person.photo_url}
					alt={`Foto ${person.name}, ${person.role}`}
					loading="lazy"
					decoding="async"
					onerror={() => (brokenPhotos[person.id] = true)}
					class="h-full w-full object-contain"
				/>
			{:else}
				<span
					class="flex h-14 w-14 items-center justify-center rounded-full bg-[#eef5f2] text-[#1e6b50]"
				>
					<User class="h-7 w-7" />
				</span>
			{/if}
		</div>

		<!-- Right Role + Name -->
		<div class="min-w-0 flex-1 pr-1">
			<span
				class="inline-block rounded-lg bg-gradient-to-r from-[#0f3528] to-[#1e6b50] px-3 py-1.5 text-[11px] leading-tight font-bold tracking-wider text-[#f0ddb4] uppercase shadow-2xs sm:text-xs"
			>
				{person.role}
			</span>
			<p class="mt-2.5 text-sm leading-snug font-bold text-[#171b19] sm:text-base lg:text-[17px]">
				{isVacant ? 'Vacant' : person.name}
			</p>
			{#if isVacant}
				<p class="mt-1 text-xs font-medium text-[#8c6b2d]">Posisi Tersedia</p>
			{/if}
		</div>
	</div>
{/snippet}

<!-- Mobile/Tablet horizontal scroll hint -->
<p class="mb-3 text-center text-xs font-medium text-[#58635e] lg:hidden">
	Geser diagram ke kiri/kanan untuk melihat seluruh struktur →
</p>

<div class="overflow-x-auto pb-4">
	<div
		class="mx-auto min-w-[1180px] rounded-[2rem] border border-[#1e6b50]/14 bg-gradient-to-b from-[#faf8f4] via-white to-[#f6f8f7] p-6 shadow-[0_24px_60px_-26px_rgba(15,53,40,0.16)] sm:p-8 lg:p-10"
	>
		<!-- TOP HIERARCHY: 4 Vertical Spine Nodes + Geometrically Aligned Side SPI -->
		<div class="flex flex-col items-center">
			<!-- 1. Pemegang Saham Pengendali -->
			<div class="w-full max-w-[390px]">
				{@render orgNode(psp, 0.04)}
			</div>

			<!-- Vertical Connector: PSP -> Komisaris -->
			<div class="org-line-v h-6 w-0.5 bg-[#1e6b50]" aria-hidden="true"></div>

			<!-- Rows 2 & 3 + Side SPI (3-column grid so connectors always align regardless of card height) -->
			<div class="grid w-full grid-cols-[1fr_390px_1fr] grid-rows-[auto_24px_auto]">
				<!-- Komisaris Card (Row 1, Col 2) -->
				<div class="col-start-2 row-start-1">
					{@render orgNode(komisaris, 0.1)}
				</div>

				<!-- Dotted L-connector: Komisaris right-center -> SPI top-center (Row 1, Col 3) -->
				<div class="relative col-start-3 row-start-1" aria-hidden="true">
					<div
						class="absolute top-1/2 right-1/2 bottom-0 left-0 rounded-tr-xl border-t-2 border-r-2 border-dashed border-[#1e6b50]/80"
					></div>
				</div>

				<!-- Vertical Spine Connector: Komisaris -> Director (Row 2, Col 2) -->
				<div class="col-start-2 row-start-2 flex justify-center" aria-hidden="true">
					<div class="org-line-v h-full w-0.5 bg-[#1e6b50]"></div>
				</div>

				<!-- Director Card (Row 3, Col 2) -->
				<div class="col-start-2 row-start-3">
					{@render orgNode(director, 0.16)}
				</div>

				<!-- Solid L-connector: Director right-center -> SPI bottom-center (Row 3, Col 3) -->
				<div class="relative col-start-3 row-start-3" aria-hidden="true">
					<div
						class="absolute top-0 right-1/2 bottom-1/2 left-0 rounded-br-xl border-r-2 border-b-2 border-[#1e6b50]"
					></div>
				</div>

				<!-- SPI Card centered vertically spanning Rows 1..3 in Col 3 -->
				<div
					class="relative z-10 col-start-3 row-span-3 row-start-1 flex items-center justify-center pr-2 pl-6"
				>
					<div class="w-full max-w-[360px]">
						{@render orgNode(spi, 0.18)}
					</div>
				</div>
			</div>

			<!-- Vertical Connector: Director -> PLT General Manager -->
			<div class="org-line-v h-6 w-0.5 bg-[#1e6b50]" aria-hidden="true"></div>

			<!-- 4. PLT General Manager -->
			<div class="w-full max-w-[390px]">
				{@render orgNode(pltGm, 0.22)}
			</div>
		</div>

		<!-- CONNECTOR + 4 HORIZONTAL DIVISIONS + ALL BRANCHES -->
		<div class="relative mx-auto flex flex-col items-center">
			<!-- Vertical stem from PLT GM down to bus bar -->
			<div class="org-line-v h-7 w-0.5 bg-[#1e6b50]" aria-hidden="true"></div>

			<!-- Center dotted coordination line from top bus down through center gap to All Branches -->
			<div class="relative w-full">
				<div
					class="pointer-events-none absolute top-0 bottom-0 left-1/2 -translate-x-1/2 border-l-2 border-dashed border-[#1e6b50]/65"
					aria-hidden="true"
				></div>

				<!-- Top Distribution Bus (per-column so lines align 100% with card centers) -->
				<div class="relative z-10 grid grid-cols-4 gap-4">
					<!-- Col 1: Operational -->
					<div class="relative h-7">
						<div
							class="absolute top-0 right-[-8px] left-1/2 h-0.5 bg-[#1e6b50]"
							aria-hidden="true"
						></div>
						<div class="mx-auto h-full w-0.5 bg-[#1e6b50]" aria-hidden="true"></div>
					</div>
					<!-- Col 2: Marketing -->
					<div class="relative h-7">
						<div
							class="absolute top-0 right-[-8px] left-[-8px] h-0.5 bg-[#1e6b50]"
							aria-hidden="true"
						></div>
						<div class="mx-auto h-full w-0.5 bg-[#1e6b50]" aria-hidden="true"></div>
					</div>
					<!-- Col 3: HRGA -->
					<div class="relative h-7">
						<div
							class="absolute top-0 right-[-8px] left-[-8px] h-0.5 bg-[#1e6b50]"
							aria-hidden="true"
						></div>
						<div class="mx-auto h-full w-0.5 bg-[#1e6b50]" aria-hidden="true"></div>
					</div>
					<!-- Col 4: Finance -->
					<div class="relative h-7">
						<div
							class="absolute top-0 right-1/2 left-[-8px] h-0.5 bg-[#1e6b50]"
							aria-hidden="true"
						></div>
						<div class="mx-auto h-full w-0.5 bg-[#1e6b50]" aria-hidden="true"></div>
					</div>
				</div>

				<!-- 4 HORIZONTAL DIVISIONS -->
				<div class="relative z-10 grid w-full grid-cols-4 gap-4">
					<div>{@render orgNode(operational, 0.28)}</div>
					<div>{@render orgNode(marketing, 0.34)}</div>
					<div>{@render orgNode(hrga, 0.4)}</div>
					<div>{@render orgNode(finance, 0.46)}</div>
				</div>

				<!-- Bottom Collector Bus (per-column so lines align 100% with card centers) -->
				<div class="relative z-10 grid grid-cols-4 gap-4">
					<!-- Col 1 -->
					<div class="relative h-7">
						<div class="mx-auto h-full w-0.5 bg-[#1e6b50]" aria-hidden="true"></div>
						<div
							class="absolute right-[-8px] bottom-0 left-1/2 h-0.5 bg-[#1e6b50]"
							aria-hidden="true"
						></div>
					</div>
					<!-- Col 2 -->
					<div class="relative h-7">
						<div class="mx-auto h-full w-0.5 bg-[#1e6b50]" aria-hidden="true"></div>
						<div
							class="absolute right-[-8px] bottom-0 left-[-8px] h-0.5 bg-[#1e6b50]"
							aria-hidden="true"
						></div>
					</div>
					<!-- Col 3 -->
					<div class="relative h-7">
						<div class="mx-auto h-full w-0.5 bg-[#1e6b50]" aria-hidden="true"></div>
						<div
							class="absolute right-[-8px] bottom-0 left-[-8px] h-0.5 bg-[#1e6b50]"
							aria-hidden="true"
						></div>
					</div>
					<!-- Col 4 -->
					<div class="relative h-7">
						<div class="mx-auto h-full w-0.5 bg-[#1e6b50]" aria-hidden="true"></div>
						<div
							class="absolute right-1/2 bottom-0 left-[-8px] h-0.5 bg-[#1e6b50]"
							aria-hidden="true"
						></div>
					</div>
				</div>
			</div>

			<!-- Final vertical stem into All Branches -->
			<div class="org-line-v h-6 w-0.5 bg-[#1e6b50]" aria-hidden="true"></div>

			<!-- BOTTOM NODE: ALL BRANCHES -->
			<div class="relative z-10 w-full max-w-[370px]">
				{@render orgNode(allBranches, 0.52, true)}
			</div>

			<!-- Any extra members added via Admin CRUD -->
			{#if extraMembers.length > 0}
				<div class="mt-8 w-full border-t border-[#1e6b50]/12 pt-6">
					<p
						class="mb-4 text-center text-[11px] font-bold tracking-[0.14em] text-[#1e6b50] uppercase"
					>
						Anggota Tambahan
					</p>
					<div class="grid grid-cols-4 gap-4">
						{#each extraMembers as extra, idx (extra.id)}
							<div>{@render orgNode(extra, 0.05 * idx)}</div>
						{/each}
					</div>
				</div>
			{/if}
		</div>
	</div>
</div>

<style>
	@keyframes orgLineGrow {
		from {
			opacity: 0.35;
			transform: scaleY(0.8);
		}
		to {
			opacity: 1;
			transform: scaleY(1);
		}
	}

	.org-line-v {
		transform-origin: top center;
		animation: orgLineGrow 0.6s ease-out both;
	}

	@media (prefers-reduced-motion: reduce) {
		.org-line-v {
			animation: none;
		}
	}
</style>
