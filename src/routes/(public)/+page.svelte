<script lang="ts">
	import { onMount } from 'svelte';
	import type { PageProps } from './$types';
	import AboutSection from '#lib/components/sections/AboutSection.svelte';
	import BranchLocatorSection from '#lib/components/sections/BranchLocatorSection.svelte';
	import FaqSection from '#lib/components/sections/FaqSection.svelte';
	import GaspolSection from '#lib/components/sections/GaspolSection.svelte';
	import HeroSection from '#lib/components/sections/HeroSection.svelte';
	import ServicesSection from '#lib/components/sections/ServicesSection.svelte';
	import TestimonialSection from '#lib/components/sections/TestimonialSection.svelte';
	import WhatsNewModal from '#lib/components/sections/WhatsNewModal.svelte';
	import SeoHead from '#lib/components/ui/SeoHead.svelte';
	import {
		createHeroEntrance,
		createHeroToSection2Parallax,
		createScrollReveal
	} from '#lib/utils/motion.js';
	import { buildOrganizationJsonLd } from '#lib/utils/seo.js';

	let { data, form }: PageProps = $props();

	let pageContainer = $state<HTMLDivElement | null>(null);

	onMount(() => {
		if (!pageContainer) return;
		const cleanHero = createHeroEntrance(pageContainer);
		const cleanReveal = createScrollReveal(pageContainer);
		const cleanParallax = createHeroToSection2Parallax(pageContainer);
		return () => {
			cleanHero();
			cleanReveal();
			cleanParallax();
		};
	});

	let seoTitle = $derived(
		data.seo?.title || 'Gadai Intira Nusantara | Solusi Gadai Elektronik & Kendaraan'
	);
	let seoDescription = $derived(
		data.seo?.description ||
			'Gadai Intira Nusantara menyediakan layanan gadai elektronik dan kendaraan melalui jaringan cabang di Banjarmasin dan sekitarnya. Kenali layanan, temukan cabang, dan gunakan simulasi gadai online.'
	);
	let organizationJsonLd = $derived(
		buildOrganizationJsonLd(data.siteSettings, data.branches.length)
	);
</script>

<SeoHead
	title={seoTitle}
	description={seoDescription}
	pathname="/"
	ogImage={data.seo?.og_image_url || '/logointira.png'}
	jsonLd={[organizationJsonLd]}
/>

<div bind:this={pageContainer}>
	<HeroSection branches={data.branches} serviceRegion={data.siteSettings.service_region} />
	<GaspolSection settings={data.siteSettings} />
	<AboutSection profile={data.companyProfile} primaryValue={data.primaryValue} />
	<ServicesSection services={data.services} />
	<BranchLocatorSection branches={data.branches} serviceRegion={data.siteSettings.service_region} />
	<TestimonialSection testimonials={data.testimonials} branches={data.branches} {form} />
	<FaqSection faqs={data.faqs} />
</div>

<WhatsNewModal article={data.featuredArticle} />
