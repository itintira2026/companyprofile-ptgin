import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import Lenis from 'lenis';

let scrollTriggerRegistered = false;

export function prefersReducedMotion(): boolean {
	if (typeof window === 'undefined') return true;
	return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

export function initLenis(): () => void {
	if (typeof window === 'undefined' || prefersReducedMotion()) {
		return () => {};
	}

	if (!scrollTriggerRegistered) {
		gsap.registerPlugin(ScrollTrigger);
		scrollTriggerRegistered = true;
	}

	const lenis = new Lenis({
		duration: 1.05,
		easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
		smoothWheel: true,
		touchMultiplier: 1.4
	});

	lenis.on('scroll', () => {
		ScrollTrigger.update();
	});

	const tick = (time: number) => {
		lenis.raf(time * 1000);
	};

	gsap.ticker.add(tick);
	gsap.ticker.lagSmoothing(0);

	return () => {
		gsap.ticker.remove(tick);
		lenis.destroy();
	};
}

export function createScrollReveal(container: HTMLElement, selector = '[data-reveal]'): () => void {
	if (typeof window === 'undefined' || prefersReducedMotion()) {
		return () => {};
	}

	if (!scrollTriggerRegistered) {
		gsap.registerPlugin(ScrollTrigger);
		scrollTriggerRegistered = true;
	}

	const ctx = gsap.context(() => {
		const targets = gsap.utils.toArray<HTMLElement>(selector, container);
		if (targets.length === 0) return;

		for (const el of targets) {
			const delayAttr = Number(el.dataset.revealDelay ?? '0');
			gsap.from(el, {
				y: 22,
				opacity: 0,
				duration: 0.72,
				delay: Number.isFinite(delayAttr) ? delayAttr : 0,
				ease: 'power3.out',
				clearProps: 'transform,opacity',
				scrollTrigger: {
					trigger: el,
					start: 'top 88%',
					once: true
				}
			});
		}
	}, container);

	return () => {
		ctx.revert();
	};
}

export function createHeroEntrance(container: HTMLElement): () => void {
	if (typeof window === 'undefined' || prefersReducedMotion()) {
		return () => {};
	}

	const ctx = gsap.context(() => {
		const items = gsap.utils.toArray<HTMLElement>('[data-hero-item]', container);
		if (items.length > 0) {
			gsap.from(items, {
				y: 24,
				opacity: 0,
				duration: 0.78,
				stagger: 0.08,
				ease: 'power3.out',
				clearProps: 'transform,opacity'
			});
		}

		const visual = container.querySelector<HTMLElement>('[data-hero-visual]');
		if (visual) {
			gsap.from(visual, {
				y: 28,
				scale: 0.97,
				opacity: 0,
				duration: 0.9,
				delay: 0.14,
				ease: 'power3.out',
				clearProps: 'transform,opacity'
			});
		}
	}, container);

	return () => {
		ctx.revert();
	};
}
