<script lang="ts">
	import { Clock, ExternalLink, MapPin, MessageCircle, Phone } from '@lucide/svelte';
	import type { BranchRecord } from '#lib/types/cms.js';

	interface Props {
		branch: BranchRecord;
	}

	let { branch }: Props = $props();
</script>

<article
	class="group flex h-full flex-col overflow-hidden rounded-2xl border border-[#171b19]/10 bg-white shadow-[0_10px_30px_rgba(23,27,25,0.04)] transition-all duration-300 hover:-translate-y-1 hover:border-[#1e6b50]/30 hover:shadow-[0_18px_40px_rgba(30,107,80,0.08)]"
>
	<div class="relative overflow-hidden bg-[#eef5f2]">
		<img
			src={branch.image_url}
			alt={`Foto cabang ${branch.name}`}
			loading="lazy"
			decoding="async"
			class="aspect-[16/10] w-full object-cover transition-transform duration-500 ease-out group-hover:scale-105"
		/>
		<span
			class="absolute top-3 left-3 rounded-full bg-white/95 px-3 py-1 text-[11px] font-bold tracking-wider text-[#1e6b50] uppercase shadow-sm backdrop-blur-sm"
		>
			{branch.short_name}
		</span>
	</div>

	<div class="flex flex-1 flex-col p-5 sm:p-6">
		<div class="mb-4">
			<h2 class="text-lg font-semibold tracking-tight text-[#171b19] sm:text-xl">
				{branch.name}
			</h2>
			<p class="mt-1.5 flex items-start gap-1.5 text-xs leading-relaxed text-[#58635e]">
				<MapPin class="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#c8a96b]" />
				<span>{branch.address ? branch.address : branch.city}</span>
			</p>
			{#if branch.operating_hours}
				<p class="mt-1 flex items-center gap-1.5 text-xs text-[#58635e]">
					<Clock class="h-3.5 w-3.5 shrink-0 text-[#1e6b50]" />
					<span>{branch.operating_hours}</span>
				</p>
			{/if}
		</div>

		<div class="mb-4 grid grid-cols-2 gap-2.5">
			<a
				href={`tel:${branch.phone}`}
				class="flex flex-col gap-0.5 rounded-xl border border-[#171b19]/8 bg-[#f6f8f7] px-3 py-2.5 text-left transition-colors hover:border-[#1e6b50]/25 hover:bg-[#eef5f2]"
			>
				<span class="inline-flex items-center gap-1 text-[11px] font-medium text-[#58635e]">
					<Phone class="h-3 w-3 text-[#1e6b50]" />
					Telepon
				</span>
				<span class="truncate text-xs font-semibold text-[#171b19]">{branch.phone}</span>
			</a>

			<a
				href={`https://wa.me/${branch.whatsapp}`}
				target="_blank"
				rel="noreferrer noopener"
				aria-label={`Hubungi ${branch.name} melalui WhatsApp`}
				class="group/wa flex flex-col gap-0.5 rounded-xl border border-[#1e6b50]/15 bg-[#eef5f2]/70 px-3 py-2.5 text-left transition-colors hover:bg-[#1e6b50] hover:text-white"
			>
				<span
					class="inline-flex items-center gap-1 text-[11px] font-medium text-[#1e6b50] group-hover/wa:text-white/90"
				>
					<MessageCircle class="h-3 w-3" />
					WhatsApp
				</span>
				<span class="truncate text-xs font-semibold text-[#171b19] group-hover/wa:text-white">
					Chat Cabang
				</span>
			</a>
		</div>

		<a
			href={branch.maps_url}
			target="_blank"
			rel="noreferrer noopener"
			aria-label={`Buka lokasi ${branch.name} di Google Maps`}
			class="mt-auto inline-flex items-center justify-between rounded-xl border border-[#171b19]/12 px-4 py-2.5 text-xs font-semibold text-[#1e6b50] transition-colors hover:border-[#1e6b50] hover:bg-[#1e6b50] hover:text-white"
		>
			<span>Lihat di Google Maps</span>
			<ExternalLink class="h-3.5 w-3.5" />
		</a>
	</div>
</article>
