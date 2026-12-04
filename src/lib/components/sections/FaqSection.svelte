<script lang="ts">
	import { ArrowRight, ChevronDown, HelpCircle } from '@lucide/svelte';
	import { slide } from 'svelte/transition';
	import SectionEyebrow from '#lib/components/ui/SectionEyebrow.svelte';
	import type { FaqRecord } from '#lib/types/cms.js';

	interface Props {
		faqs: FaqRecord[];
	}

	let { faqs }: Props = $props();

	let openIndex = $state<number | null>(0);

	function toggle(index: number) {
		openIndex = openIndex === index ? null : index;
	}

	function pad2(n: number): string {
		return n < 10 ? `0${n}` : String(n);
	}
</script>

<section id="faq" aria-labelledby="faq-title" class="py-20 lg:py-28">
	<div class="gin-container">
		<div class="grid gap-10 lg:grid-cols-12 lg:gap-14">
			<!-- Left Sticky Editorial Intro -->
			<div data-reveal class="lg:col-span-5">
				<div class="lg:sticky lg:top-28">
					<SectionEyebrow label="FAQ" />
					<h2
						id="faq-title"
						class="mt-3 text-3xl leading-[1.12] font-bold tracking-[-0.025em] text-[#171b19] sm:text-4xl lg:text-[2.5rem]"
					>
						Pertanyaan yang Sering Diajukan
					</h2>
					<p class="mt-4 text-sm leading-relaxed text-[#58635e] sm:text-base">
						Temukan jawaban cepat seputar prosedur gadai elektronik, kendaraan, keamanan barang
						jaminan, dan layanan cabang resmi Gadai Intira Nusantara.
					</p>

					<div
						class="mt-8 rounded-3xl border border-[#1e6b50]/12 bg-[#f6f8f7] p-6"
					>
						<div class="flex items-start gap-3.5">
							<span
								class="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#1e6b50] text-[#e6d3a7]"
							>
								<HelpCircle class="h-5 w-5" />
							</span>
							<div>
								<p class="text-sm font-bold text-[#171b19]">Masih memiliki pertanyaan lain?</p>
								<p class="mt-1 text-xs leading-relaxed text-[#58635e]">
									Tim cabang kami siap membantu menjelaskan estimasi dan syarat layanan secara
									langsung.
								</p>
								<a
									href="#cabang"
									class="mt-3 inline-flex items-center gap-1.5 text-xs font-bold text-[#1e6b50] hover:underline"
								>
									<span>Temukan Cabang Terdekat</span>
									<ArrowRight class="h-3.5 w-3.5" />
								</a>
							</div>
						</div>
					</div>
				</div>
			</div>

			<!-- Right Interactive Accordion List -->
			<div data-reveal class="space-y-3.5 lg:col-span-7">
				{#each faqs as faq, idx (faq.id)}
					{@const isOpen = openIndex === idx}
					<div
						class="overflow-hidden rounded-3xl border transition-all duration-300 {isOpen
							? 'border-[#1e6b50]/35 bg-white shadow-[0_18px_42px_-20px_rgba(15,53,40,0.16)]'
							: 'border-[#171b19]/10 bg-[#fbfcfb] hover:border-[#1e6b50]/25 hover:bg-white'}"
					>
						<button
							type="button"
							onclick={() => toggle(idx)}
							aria-expanded={isOpen}
							aria-controls={`faq-panel-${faq.id}`}
							class="flex w-full cursor-pointer items-center justify-between gap-4 px-6 py-5 text-left sm:px-7 sm:py-6"
						>
							<div class="flex items-start gap-4">
								<span
									class="mt-0.5 font-mono text-xs font-bold tracking-wider transition-colors {isOpen
										? 'text-[#1e6b50]'
										: 'text-[#c8a96b]'}"
								>
									{pad2(idx + 1)}
								</span>
								<span class="text-base leading-snug font-bold tracking-tight text-[#171b19]">
									{faq.question}
								</span>
							</div>

							<span
								class="flex h-8 w-8 shrink-0 items-center justify-center rounded-full border transition-all duration-300 {isOpen
									? 'rotate-180 border-[#1e6b50] bg-[#1e6b50] text-white'
									: 'border-[#171b19]/12 bg-white text-[#171b19]'}"
							>
								<ChevronDown class="h-4 w-4" />
							</span>
						</button>

						{#if isOpen}
							<div
								id={`faq-panel-${faq.id}`}
								transition:slide={{ duration: 240 }}
								class="border-t border-[#171b19]/6 px-6 pt-4 pb-6 sm:px-7 sm:pb-7"
							>
								<p class="pl-8 text-sm leading-relaxed text-[#58635e] sm:text-[0.95rem]">
									{faq.answer}
								</p>
							</div>
						{/if}
					</div>
				{/each}
			</div>
		</div>
	</div>
</section>
