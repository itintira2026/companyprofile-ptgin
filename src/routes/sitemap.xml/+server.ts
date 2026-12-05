import type { RequestHandler } from './$types';
import { getPublishedArticles } from '#lib/services/cms.server.js';
import { SITE_ORIGIN } from '#lib/utils/seo.js';

export const GET: RequestHandler = async ({ locals }) => {
	const staticRoutes = [
		{ path: '/', priority: '1.0', changefreq: 'weekly' },
		{ path: '/produk/gadai-elektronik', priority: '0.9', changefreq: 'monthly' },
		{ path: '/produk/gadai-bpkb-kendaraan', priority: '0.9', changefreq: 'monthly' },
		{ path: '/cabang', priority: '0.9', changefreq: 'weekly' },
		{ path: '/tentang-kami', priority: '0.8', changefreq: 'monthly' },
		{ path: '/berita', priority: '0.8', changefreq: 'daily' },
		{ path: '/simulasi', priority: '0.8', changefreq: 'weekly' },
		{ path: '/privacy-policy', priority: '0.5', changefreq: 'yearly' },
		{ path: '/terms-of-service', priority: '0.5', changefreq: 'yearly' }
	];

	const { articles } = await getPublishedArticles(locals.supabase, { page: 1, pageSize: 24 });

	const urls = [
		...staticRoutes.map(
			(route) => `<url>
	<loc>${SITE_ORIGIN}${route.path}</loc>
	<changefreq>${route.changefreq}</changefreq>
	<priority>${route.priority}</priority>
</url>`
		),
		...articles.map(
			(article) => `<url>
	<loc>${SITE_ORIGIN}/berita/${article.slug}</loc>
	<lastmod>${new Date(article.updated_at || article.published_at || Date.now()).toISOString()}</lastmod>
	<changefreq>monthly</changefreq>
	<priority>0.7</priority>
</url>`
		)
	].join('\n');

	const xml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls}
</urlset>`;

	return new Response(xml, {
		headers: {
			'Content-Type': 'application/xml; charset=utf-8',
			'Cache-Control': 'public, max-age=3600'
		}
	});
};
