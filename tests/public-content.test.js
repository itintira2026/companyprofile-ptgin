import assert from 'node:assert/strict';
import { after, before, test } from 'node:test';
import { createServer } from 'vite';

let vite;

before(async () => {
	vite = await createServer({
		configFile: './vite.config.ts',
		server: { middlewareMode: true },
		appType: 'custom'
	});
});

after(async () => {
	await vite?.close();
});

test('about page SSR includes verified identity, value, vision, mission, and management', async () => {
	const { load } = await vite.ssrLoadModule('/src/routes/(public)/tentang-kami/+page.server.ts');
	const { default: AboutPage } = await vite.ssrLoadModule(
		'/src/routes/(public)/tentang-kami/+page.svelte'
	);
	const { render } = await vite.ssrLoadModule('svelte/server');

	const data = await load({ locals: { supabase: null } });
	const { body, head } = render(AboutPage, { props: { data } });
	const renderedPage = `${head}${body}`;

	assert.match(renderedPage, /PT Gadai Intira Nusantara dan PT Solusi Intira Sejahtera/);
	assert.match(renderedPage, /Tumbuh bersama, belajar bersama, sejahtera bersama\./);
	assert.match(renderedPage, /Menjadi perusahaan gadai terpercaya dan terdepan di Indonesia/);
	assert.match(renderedPage, /Misi Perusahaan/);

	for (const name of [
		'Azhar Ali',
		'Muhammad Fuady',
		'Razib Iqbal Effendi',
		'Rinjani',
		'Laeela Jauhara'
	]) {
		assert.match(body, new RegExp(`<h3[^>]*>${name}</h3>`));
	}
});

test('news listing SSR shows an honest empty state when no articles are published', async () => {
	const { load } = await vite.ssrLoadModule('/src/routes/(public)/berita/+page.server.ts');
	const { default: NewsPage } = await vite.ssrLoadModule(
		'/src/routes/(public)/berita/+page.svelte'
	);
	const { render } = await vite.ssrLoadModule('svelte/server');

	const data = await load({
		locals: { supabase: null },
		url: new URL('https://gadaiintira.web.id/berita')
	});
	const { body } = render(NewsPage, { props: { data } });

	assert.match(body, /Belum ada berita yang dipublikasikan/);
});

test('simulation page renders form and pending-config state without fabricating formulas', async () => {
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

	assert.match(body, /Simulasi Gadai Elektronik &amp; Kendaraan/);
	assert.match(body, /Konfigurasi Simulasi Resmi Menunggu Publikasi/);
	assert.match(body, /Emas tidak diterima/);
});

test('unavailable news slug returns 404 with branded error boundary', async () => {
	const routeServer = await createServer({
		configFile: './vite.config.ts',
		server: { host: '127.0.0.1', port: 0, hmr: false }
	});

	try {
		await routeServer.listen();
		const address = routeServer.httpServer.address();
		assert.ok(address && typeof address !== 'string');

		const response = await fetch(`http://127.0.0.1:${address.port}/berita/invalid-probe`);
		const html = await response.text();

		assert.equal(response.status, 404);
		assert.match(html, /Berita Tidak Tersedia — GIN/);
		assert.match(html, /Berita tidak tersedia/);
	} finally {
		await routeServer.close();
	}
});
