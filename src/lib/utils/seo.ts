import type { ArticleRecord, SiteSettingsRecord } from '#lib/types/cms.js';

export const SITE_ORIGIN = 'https://gadaiintira.web.id';

export function buildCanonical(pathname: string): string {
	const cleanPath = pathname.startsWith('/') ? pathname : `/${pathname}`;
	if (cleanPath === '/') return `${SITE_ORIGIN}/`;
	return `${SITE_ORIGIN}${cleanPath.replace(/\/+$/, '')}`;
}

export function buildOrganizationJsonLd(
	settings: SiteSettingsRecord,
	branchCount: number
): Record<string, unknown> {
	const sameAs = [
		settings.instagram_url,
		settings.facebook_url,
		settings.youtube_url,
		settings.tiktok_url
	].filter((url): url is string => Boolean(url));

	const data: Record<string, unknown> = {
		'@context': 'https://schema.org',
		'@type': 'Organization',
		name: settings.site_name || 'Gadai Intira Nusantara',
		alternateName: settings.brand_short_name || 'GIN',
		url: SITE_ORIGIN,
		logo: `${SITE_ORIGIN}/logointira.png`,
		description:
			'Layanan gadai barang elektronik dan kendaraan melalui jaringan cabang di Banjarmasin dan sekitarnya.',
		areaServed: settings.service_region || 'Banjarmasin & Sekitarnya',
		numberOfEmployees: undefined,
		knowsAbout: ['Gadai Elektronik', 'Gadai Kendaraan']
	};

	if (settings.cs_phone) {
		data.telephone = settings.cs_phone;
	}
	if (settings.cs_email) {
		data.email = settings.cs_email;
	}
	if (settings.head_office_address) {
		data.address = {
			'@type': 'PostalAddress',
			streetAddress: settings.head_office_address,
			addressLocality: 'Banjarmasin',
			addressCountry: 'ID'
		};
	}
	if (sameAs.length > 0) {
		data.sameAs = sameAs;
	}
	if (branchCount > 0) {
		data.department = {
			'@type': 'LocalBusiness',
			name: `Jaringan ${branchCount} Cabang Resmi Gadai Intira Nusantara`,
			areaServed: settings.service_region || 'Banjarmasin & Sekitarnya'
		};
	}

	return data;
}

export function buildArticleJsonLd(article: ArticleRecord): Record<string, unknown> {
	const imageUrl = article.featured_image_url
		? article.featured_image_url.startsWith('http')
			? article.featured_image_url
			: `${SITE_ORIGIN}${article.featured_image_url}`
		: `${SITE_ORIGIN}/logointira.png`;

	return {
		'@context': 'https://schema.org',
		'@type': 'Article',
		headline: article.title,
		description: article.seo_description || article.excerpt,
		image: [imageUrl],
		datePublished: article.published_at || article.created_at,
		dateModified: article.updated_at,
		author: {
			'@type': 'Person',
			name: article.author_name || 'Redaksi GIN'
		},
		publisher: {
			'@type': 'Organization',
			name: 'Gadai Intira Nusantara',
			logo: {
				'@type': 'ImageObject',
				url: `${SITE_ORIGIN}/logointira.png`
			}
		},
		mainEntityOfPage: {
			'@type': 'WebPage',
			'@id': buildCanonical(`/berita/${article.slug}`)
		}
	};
}

export function buildBreadcrumbJsonLd(
	items: { name: string; path: string }[]
): Record<string, unknown> {
	return {
		'@context': 'https://schema.org',
		'@type': 'BreadcrumbList',
		itemListElement: items.map((item, index) => ({
			'@type': 'ListItem',
			position: index + 1,
			name: item.name,
			item: buildCanonical(item.path)
		}))
	};
}
