import assert from 'node:assert/strict';
import { after, before, test } from 'node:test';
import { createServer } from 'vite';

let vite;
let branches;
let filterBranches;

before(async () => {
	vite = await createServer({
		configFile: './vite.config.ts',
		server: { middlewareMode: true, hmr: false },
		appType: 'custom'
	});

	({ branches, filterBranches } = await vite.ssrLoadModule('/src/lib/data/branches.ts'));
});

after(async () => {
	await vite?.close();
});

test('filterBranches matches case-insensitive partial text in short and display names', () => {
	assert.deepEqual(
		filterBranches('  anTAs ', branches).map((branch) => branch.name),
		['KCP Antasari']
	);
	assert.deepEqual(
		filterBranches('kck perdag', branches).map((branch) => branch.name),
		['KCK Perdagangan']
	);
	assert.deepEqual(
		filterBranches('regional-office', [{ ...branches[0], shortName: 'Regional-Office' }]).map(
			(branch) => branch.shortName
		),
		['Regional-Office']
	);
});

test('filterBranches returns all branches when the query is empty or whitespace', () => {
	assert.equal(branches.length, 10);
	assert.deepEqual(filterBranches('', branches), branches);
	assert.deepEqual(filterBranches('   ', branches), branches);
});

test('filterBranches returns no branches when there is no match', () => {
	assert.deepEqual(filterBranches('no such branch', branches), []);
});

test('cabang page renders every verified branch with local photos and safe contact links', async () => {
	const { load } = await vite.ssrLoadModule('/src/routes/(public)/cabang/+page.server.ts');
	const { default: BranchesPage } = await vite.ssrLoadModule(
		'/src/routes/(public)/cabang/+page.svelte'
	);
	const { render } = await vite.ssrLoadModule('svelte/server');

	const data = await load({ locals: { supabase: null } });
	const { body } = render(BranchesPage, { props: { data } });
	const renderedBody = body.replaceAll('&amp;', '&');

	for (const branch of branches) {
		assert.match(renderedBody, new RegExp(`<h2[^>]*>${branch.name}</h2>`));
		assert.match(renderedBody, new RegExp(`<img[^>]*src="${branch.image}"[^>]*alt="[^"]+"`));
		assert.match(renderedBody, new RegExp(`href="tel:${branch.phone}"`));
		assert.match(renderedBody, new RegExp(`href="https://wa\\.me/${branch.whatsapp}"`));
		assert.match(
			renderedBody,
			new RegExp(
				`href="${branch.mapsUrl.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}"[^>]*target="_blank"[^>]*rel="noreferrer noopener"`
			)
		);
	}

	assert.match(renderedBody, /10 cabang ditemukan/);
});

test('cabang page uses the exact official brand and omits misspelled names', async () => {
	const { load } = await vite.ssrLoadModule('/src/routes/(public)/cabang/+page.server.ts');
	const { default: BranchesPage } = await vite.ssrLoadModule(
		'/src/routes/(public)/cabang/+page.svelte'
	);
	const { render } = await vite.ssrLoadModule('svelte/server');

	const data = await load({ locals: { supabase: null } });
	const { body, head } = render(BranchesPage, { props: { data } });
	const renderedPage = `${head}${body}`;

	assert.match(renderedPage, /Gadai Intira Nusantara/);
	assert.doesNotMatch(renderedPage, /Gadai Inti Nusantara|Gadai Inti Tra Nusantara/i);
});
