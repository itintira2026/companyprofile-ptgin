<script lang="ts">
	import { onMount } from 'svelte';

	interface Props {
		text: string;
		/** Base milliseconds per character (randomized +/-35% for natural cadence). */
		speed?: number;
		/** Delay in ms before typing starts once visible. */
		startDelay?: number;
		class?: string;
	}

	let { text, speed = 22, startDelay = 200, class: className = '' }: Props = $props();

	let containerEl = $state<HTMLParagraphElement | null>(null);
	let displayedLength = $state(0);
	let hasStarted = $state(false);
	let isDone = $state(false);

	let shownText = $derived(text.slice(0, displayedLength));

	onMount(() => {
		if (!containerEl) return;

		const prefersReduced =
			typeof window !== 'undefined' &&
			window.matchMedia('(prefers-reduced-motion: reduce)').matches;

		if (prefersReduced) {
			displayedLength = text.length;
			hasStarted = true;
			isDone = true;
			return;
		}

		let cancelled = false;
		let timeoutId: ReturnType<typeof setTimeout> | null = null;

		const tick = () => {
			if (cancelled) return;
			if (displayedLength >= text.length) {
				isDone = true;
				return;
			}

			displayedLength += 1;
			const ch = text[displayedLength - 1] ?? '';
			// Slight natural pause on punctuation
			const punctuationPause = ch === '.' || ch === ',' ? speed * 4.5 : 0;
			const jitter = speed * (0.65 + Math.random() * 0.7);
			timeoutId = setTimeout(tick, jitter + punctuationPause);
		};

		const observer = new IntersectionObserver(
			(entries) => {
				if (entries.some((e) => e.isIntersecting) && !hasStarted) {
					hasStarted = true;
					observer.disconnect();
					timeoutId = setTimeout(tick, startDelay);
				}
			},
			{ threshold: 0.2 }
		);

		observer.observe(containerEl);

		return () => {
			cancelled = true;
			observer.disconnect();
			if (timeoutId) clearTimeout(timeoutId);
		};
	});
</script>

<p bind:this={containerEl} class="relative {className}" aria-label={text}>
	<!-- Invisible full text + cursor spacer reserves exact layout height even on 320px -->
	<span class="invisible select-none" aria-hidden="true">
		{text}<span class="ml-0.5 inline-block h-[1.05em] w-[2px]"></span>
	</span>
	<span class="absolute inset-0" aria-hidden="true">
		{shownText}<span
			class="tw-cursor ml-0.5 inline-block h-[1.05em] w-[2px] translate-y-[2px] bg-[#1e6b50] align-baseline {isDone
				? 'tw-cursor--idle'
				: ''}"
		></span>
	</span>
</p>

<style>
	@keyframes twBlink {
		0%,
		49% {
			opacity: 1;
		}
		50%,
		100% {
			opacity: 0;
		}
	}

	.tw-cursor {
		animation: twBlink 0.9s steps(1, end) infinite;
	}

	.tw-cursor--idle {
		animation: twBlink 1.1s steps(1, end) infinite;
	}

	@media (prefers-reduced-motion: reduce) {
		.tw-cursor,
		.tw-cursor--idle {
			animation: none;
			opacity: 0;
		}
	}
</style>
