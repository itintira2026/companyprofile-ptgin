import assert from 'node:assert/strict';
import { after, before, test } from 'node:test';
import { createServer } from 'vite';

let vite;
let schemas;

before(async () => {
	vite = await createServer({
		configFile: './vite.config.ts',
		server: { middlewareMode: true, hmr: false },
		appType: 'custom'
	});
	schemas = await vite.ssrLoadModule('/src/lib/schemas/cms.ts');
});

after(async () => {
	await vite?.close();
});

test('branchSchema accepts valid branch payload and rejects invalid slug or coordinates', () => {
	const ok = schemas.branchSchema.safeParse({
		short_name: 'Perdagangan',
		name: 'KCK Perdagangan',
		slug: 'perdagangan',
		city: 'Banjarmasin',
		latitude: -3.28,
		longitude: 114.59,
		maps_url: 'https://maps.app.goo.gl/ea16ceBrnW8HxQDX7',
		phone: '082152128998',
		whatsapp: '6282152128998',
		image_url: '/foto-cabang/perdagangan.jpg',
		is_published: true,
		sort_order: 1
	});
	assert.equal(ok.success, true);

	const bad = schemas.branchSchema.safeParse({
		short_name: 'X',
		name: 'AB',
		slug: 'Bad Slug!',
		city: 'B',
		latitude: 999,
		maps_url: 'not-a-url',
		phone: '123',
		whatsapp: 'abc',
		image_url: ''
	});
	assert.equal(bad.success, false);
});

test('simulationConfigSchema enforces max >= min and valid LTV bounds', () => {
	const valid = schemas.simulationConfigSchema.safeParse({
		category: 'elektronik',
		title: 'Simulasi Elektronik',
		description: 'Konfigurasi resmi gadai elektronik.',
		min_estimated_value: 500000,
		max_estimated_value: 20000000,
		ltv_percent: 70,
		service_fee_percent: 5,
		tenor_options_days: [15, 30, 60],
		disclaimer: 'Nilai akhir setelah pemeriksaan fisik.',
		is_published: false
	});
	assert.equal(valid.success, true);

	const invalidRange = schemas.simulationConfigSchema.safeParse({
		category: 'kendaraan',
		title: 'Simulasi Kendaraan',
		description: 'Konfigurasi resmi gadai kendaraan.',
		min_estimated_value: 10000000,
		max_estimated_value: 5000000,
		ltv_percent: 120,
		service_fee_percent: 5,
		tenor_options_days: [30],
		disclaimer: 'Nilai akhir setelah pemeriksaan fisik.',
		is_published: false
	});
	assert.equal(invalidRange.success, false);
});

test('validateMediaFile rejects unsupported MIME types and oversized files', () => {
	const badMime = { type: 'application/pdf', size: 1024, name: 'doc.pdf' };
	assert.equal(schemas.validateMediaFile(badMime).ok, false);

	const tooBig = { type: 'image/png', size: 6 * 1024 * 1024, name: 'huge.png' };
	assert.equal(schemas.validateMediaFile(tooBig).ok, false);

	const validImg = { type: 'image/webp', size: 200 * 1024, name: 'branch.webp' };
	assert.equal(schemas.validateMediaFile(validImg).ok, true);
});

test('serviceSchema validates official GIN services and rejects unsafe CTA links', () => {
	const ok = schemas.serviceSchema.safeParse({
		slug: 'gadai-elektronik',
		title: 'Gadai Elektronik',
		short_description: 'Layanan gadai barang elektronik resmi GIN.',
		full_description: 'Setiap barang elektronik melalui pemeriksaan fisik langsung di cabang GIN.',
		notes: 'Emas tidak diterima.',
		image_url: '/gadgetgin.png',
		cta_label: 'Pelajari Selengkapnya',
		cta_href: '/simulasi?kategori=elektronik',
		sort_order: 1,
		is_published: true
	});
	assert.equal(ok.success, true);

	const bad = schemas.serviceSchema.safeParse({
		slug: 'Invalid Slug!',
		title: 'X',
		short_description: 'Pendek',
		full_description: 'Pendek',
		cta_label: 'Go',
		cta_href: 'javascript:alert(1)'
	});
	assert.equal(bad.success, false);
});

test('unauthenticated request to /admin/dashboard redirects to /admin/login', async () => {
	const routeServer = await createServer({
		configFile: './vite.config.ts',
		server: { host: '127.0.0.1', port: 0, hmr: false }
	});

	try {
		await routeServer.listen();
		const address = routeServer.httpServer.address();
		assert.ok(address && typeof address !== 'string');

		const response = await fetch(`http://127.0.0.1:${address.port}/admin/dashboard`, {
			redirect: 'manual'
		});
		assert.equal(response.status, 303);
		const location = response.headers.get('location') ?? '';
		assert.match(location, /\/admin\/login/);
	} finally {
		await routeServer.close();
	}
});
