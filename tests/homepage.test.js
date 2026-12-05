import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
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

test('homepage renders headline, brand value, services, branch locator, testimonials, and FAQs', async () => {
	const { load } = await vite.ssrLoadModule('/src/routes/(public)/+page.server.ts');
	const { default: Homepage } = await vite.ssrLoadModule('/src/routes/(public)/+page.svelte');
	const { render } = await vite.ssrLoadModule('svelte/server');

	const data = await load({ locals: { supabase: null } });
	const { body, head } = render(Homepage, { props: { data } });
	const rendered = `${head}${body}`;

	assert.match(body, /Solusi Dana Cepat/);
	assert.match(body, /Lebih Dekat dengan Anda\./);
	assert.match(body, /href="\/simulasi"/);
	assert.doesNotMatch(body, /href="\/simulasi-gadai"/);
	assert.match(body, /Tumbuh bersama, belajar bersama, sejahtera bersama\./);
	assert.match(body, /Gadai Elektronik/);
	assert.match(body, /Gadai Kendaraan/);
	assert.match(body, /Emas tidak diterima/);
	assert.match(body, /Lokasi Cabang Resmi GIN/);
	assert.match(body, /Pertanyaan yang Sering Diajukan/);
	assert.match(body, /src="\/gaspolnobg\.png"/);
	assert.match(rendered, /Gadai Intira Nusantara/);
	assert.doesNotMatch(rendered, /Gadai Inti Nusantara|Gadai Inti Tra Nusantara/i);
});

test('hero carousel declares a single autoplay interval and respects reduced motion', async () => {
	const source = await readFile(
		new URL('../src/lib/components/sections/HeroSection.svelte', import.meta.url),
		'utf8'
	);
	const declarations = source.match(/const\s+AUTOPLAY_MS\s*=/g) ?? [];

	assert.equal(declarations.length, 1);
	assert.match(source, /reducedMotion/);
});

test('global keyboard focus indicator has a contrasting ring on light and emerald backgrounds', async () => {
	const globalStyles = await readFile(new URL('../src/routes/layout.css', import.meta.url), 'utf8');
	const colors = Object.fromEntries(
		[...globalStyles.matchAll(/(--color-[\w-]+):\s*(#[\da-f]{6});/gi)].map(([, name, value]) => [
			name,
			value
		])
	);
	const focusStyles = globalStyles.match(/:focus-visible\s*\{([^}]+)\}/)?.[1];
	const outlineColor = focusStyles?.match(/outline:\s*\d+px solid var\((--color-[\w-]+)\)/)?.[1];
	const haloColor = focusStyles?.match(/box-shadow:\s*0 0 0 \d+px var\((--color-[\w-]+)\)/)?.[1];

	assert.ok(outlineColor, 'keyboard focus should use a visible outline color');
	assert.ok(haloColor, 'keyboard focus should include a contrasting halo');
	assert.ok(contrastRatio(colors[outlineColor], colors['--color-white']) >= 3);
	assert.ok(contrastRatio(colors[haloColor], colors['--color-emerald']) >= 3);
});

function contrastRatio(color1, color2) {
	const luminance = (color) => {
		const channels = color
			.slice(1)
			.match(/.{2}/g)
			.map((channel) => parseInt(channel, 16) / 255)
			.map((channel) =>
				channel <= 0.04045 ? channel / 12.92 : ((channel + 0.055) / 1.055) ** 2.4
			);

		return channels[0] * 0.2126 + channels[1] * 0.7152 + channels[2] * 0.0722;
	};
	const values = [luminance(color1), luminance(color2)].sort((a, b) => b - a);

	return (values[0] + 0.05) / (values[1] + 0.05);
}
