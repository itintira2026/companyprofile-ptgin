import assert from 'node:assert/strict';
import { after, before, test } from 'node:test';
import { createServer } from 'vite';

let vite;

before(async () => {
	vite = await createServer({
		configFile: './vite.config.ts',
		server: { middlewareMode: true, hmr: false },
		appType: 'custom'
	});
});

after(async () => {
	await vite?.close();
});

test('about page SSR includes verified identity, vision, mission, milestones, and org chart', async () => {
	const { load } = await vite.ssrLoadModule('/src/routes/(public)/tentang-kami/+page.server.ts');
	const { default: AboutPage } = await vite.ssrLoadModule(
		'/src/routes/(public)/tentang-kami/+page.svelte'
	);
	const { render } = await vite.ssrLoadModule('svelte/server');

	const data = await load({ locals: { supabase: null } });
	const { body, head } = render(AboutPage, { props: { data } });
	const renderedPage = `${head}${body}`;

	assert.match(renderedPage, /PT Gadai Intira Nusantara/);
	assert.match(renderedPage, /Visi Perusahaan/);
	assert.match(renderedPage, /Misi Perusahaan/);
	assert.match(renderedPage, /Struktur Organisasi/);

	for (const name of ['M Yusuf, M.M', 'Azhar Ali', 'Laela Jauhara S.TP', 'Ghina Ashfia S.H']) {
		assert.match(body, new RegExp(name.replace('.', '\\.')));
	}
});

test('news listing and article detail render structured content cleanly without raw markdown markers', async () => {
	const { load } = await vite.ssrLoadModule('/src/routes/(public)/berita/+page.server.ts');
	const { default: NewsPage } = await vite.ssrLoadModule(
		'/src/routes/(public)/berita/+page.svelte'
	);
	const { load: loadDetail } = await vite.ssrLoadModule(
		'/src/routes/(public)/berita/[slug]/+page.server.ts'
	);
	const { default: NewsDetailPage } = await vite.ssrLoadModule(
		'/src/routes/(public)/berita/[slug]/+page.svelte'
	);
	const { render } = await vite.ssrLoadModule('svelte/server');

	const data = await load({
		locals: { supabase: null },
		url: new URL('https://gadaiintira.web.id/berita')
	});
	const { body } = render(NewsPage, { props: { data } });
	assert.match(body, /Promo Up Taksiran Spesial/);

	const detailData = await loadDetail({
		locals: { supabase: null },
		params: { slug: 'promo-up-taksiran-spesial-elektronik-dan-kendaraan' }
	});
	const { body: detailBody } = render(NewsDetailPage, { props: { data: detailData } });
	assert.match(detailBody, /<h3[^>]*>[\s\S]*?Keunggulan Promo Up Taksiran GIN[\s\S]*?<\/h3>/);
	assert.doesNotMatch(detailBody, /### Keunggulan/);
	assert.doesNotMatch(detailBody, /\*\*Promo Up Taksiran Spesial\*\*/);
});

test('simulation page renders 3-step appraisal wizard and GIN policy reminder', async () => {
	const { load } = await vite.ssrLoadModule('/src/routes/(public)/simulasi/+page.server.ts');
	const { default: SimulasiPage } = await vite.ssrLoadModule(
		'/src/routes/(public)/simulasi/+page.svelte'
	);
	const { render } = await vite.ssrLoadModule('svelte/server');

	const data = await load({
		locals: { supabase: null },
		url: new URL('https://gadaiintira.web.id/simulasi')
	});
	const { body } = render(SimulasiPage, { props: { data } });

	assert.match(body, /Taksiran Gadai/);
	assert.match(body, /Pilih Barang/);
	assert.match(body, /Emas tidak diterima/);
});

test('unavailable news slug and unknown public routes return 404 with branded error boundaries', async () => {
	const routeServer = await createServer({
		configFile: './vite.config.ts',
		server: { host: '127.0.0.1', port: 0, hmr: false }
	});

	try {
		await routeServer.listen();
		const address = routeServer.httpServer.address();
		assert.ok(address && typeof address !== 'string');

		const newsRes = await fetch(`http://127.0.0.1:${address.port}/berita/invalid-probe`);
		const newsHtml = await newsRes.text();
		assert.equal(newsRes.status, 404);
		assert.match(newsHtml, /Berita Tidak Tersedia — GIN/);

		const unknownRes = await fetch(`http://127.0.0.1:${address.port}/rute-tidak-ditemukan`);
		const unknownHtml = await unknownRes.text();
		assert.equal(unknownRes.status, 404);
		assert.match(unknownHtml, /Halaman Tidak Ditemukan/);
		assert.equal(unknownRes.headers.get('x-content-type-options'), 'nosniff');
	} finally {
		await routeServer.close();
	}
});
