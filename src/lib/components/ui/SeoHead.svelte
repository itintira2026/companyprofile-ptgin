<script lang="ts">
	import { buildCanonical, SITE_ORIGIN } from '#lib/utils/seo.js';

	interface Props {
		title: string;
		description: string;
		pathname: string;
		ogImage?: string | null;
		ogType?: 'website' | 'article';
		jsonLd?: Record<string, unknown>[];
	}

	let {
		title,
		description,
		pathname,
		ogImage = '/logointira.png',
		ogType = 'website',
		jsonLd = []
	}: Props = $props();

	let canonicalUrl = $derived(buildCanonical(pathname));
	let resolvedOgImage = $derived(
		ogImage
			? ogImage.startsWith('http')
				? ogImage
				: `${SITE_ORIGIN}${ogImage.startsWith('/') ? ogImage : `/${ogImage}`}`
			: `${SITE_ORIGIN}/logointira.png`
	);
</script>

<svelte:head>
	<title>{title}</title>
	<meta name="description" content={description} />
	<link rel="canonical" href={canonicalUrl} />

	<meta property="og:site_name" content="Gadai Intira Nusantara" />
	<meta property="og:locale" content="id_ID" />
	<meta property="og:type" content={ogType} />
	<meta property="og:title" content={title} />
	<meta property="og:description" content={description} />
	<meta property="og:url" content={canonicalUrl} />
	<meta property="og:image" content={resolvedOgImage} />

	<meta name="twitter:card" content="summary_large_image" />
	<meta name="twitter:title" content={title} />
	<meta name="twitter:description" content={description} />
	<meta name="twitter:image" content={resolvedOgImage} />

	{#each jsonLd as schema, index (index)}
		<svelte:element this={'script'} type="application/ld+json">
			{JSON.stringify(schema)}
		</svelte:element>
	{/each}
</svelte:head>
