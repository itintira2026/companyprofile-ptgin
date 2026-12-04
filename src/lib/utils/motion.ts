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

export function createHeroToSection2Parallax(container: HTMLElement): () => void {
	if (typeof window === 'undefined' || prefersReducedMotion()) {
		return () => {};
	}

	if (!scrollTriggerRegistered) {
		gsap.registerPlugin(ScrollTrigger);
		scrollTriggerRegistered = true;
	}

	const ctx = gsap.context(() => {
		const heroSection = container.querySelector<HTMLElement>('#beranda');
		const gaspolSection = container.querySelector<HTMLElement>('#gaspol');

		if (heroSection) {
			const heroBg = heroSection.querySelector<HTMLElement>('[data-parallax-hero-bg]');
			const heroCopy = heroSection.querySelector<HTMLElement>('[data-parallax-hero-copy]');
			const heroVisual = heroSection.querySelector<HTMLElement>('[data-parallax-hero-visual]');

			const heroScrollTrigger = {
				trigger: heroSection,
				start: 'top top',
				end: 'bottom top',
				scrub: 0.55
			};

			if (heroBg) {
				gsap.to(heroBg, {
					y: -90,
					ease: 'none',
					scrollTrigger: heroScrollTrigger
				});
			}

			if (heroCopy) {
				gsap.to(heroCopy, {
					y: -44,
					opacity: 0.72,
					ease: 'none',
					scrollTrigger: heroScrollTrigger
				});
			}

			if (heroVisual) {
				gsap.to(heroVisual, {
					y: -76,
					scale: 0.95,
					ease: 'none',
					scrollTrigger: heroScrollTrigger
				});
			}
		}

		if (gaspolSection) {
			const section2Card = gaspolSection.querySelector<HTMLElement>('[data-parallax-section2]');
			const s2Left = gaspolSection.querySelector<HTMLElement>('[data-parallax-s2-left]');
			const s2Right = gaspolSection.querySelector<HTMLElement>('[data-parallax-s2-right]');

			const s2ScrollTrigger = {
				trigger: gaspolSection,
				start: 'top 98%',
				end: 'top 25%',
				scrub: 0.55
			};

			if (section2Card) {
				gsap.fromTo(
					section2Card,
					{ y: 84, scale: 0.95 },
					{
						y: 0,
						scale: 1,
						ease: 'none',
						scrollTrigger: s2ScrollTrigger
					}
				);
			}

			if (s2Left) {
				gsap.fromTo(
					s2Left,
					{ y: 36 },
					{
						y: 0,
						ease: 'none',
						scrollTrigger: s2ScrollTrigger
					}
				);
			}

			if (s2Right) {
				gsap.fromTo(
					s2Right,
					{ y: 44 },
					{
						y: 0,
						ease: 'none',
						scrollTrigger: s2ScrollTrigger
					}
				);
			}
		}
	}, container);

	return () => {
		ctx.revert();
	};
}
