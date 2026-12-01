<script lang="ts">
	import { enhance } from '$app/forms';
	import type { PageProps } from './$types';
	import ToastBanner from '#lib/components/admin/ToastBanner.svelte';

	let { data, form }: PageProps = $props();

	let selectedRoute = $state('/');

	let activeSeo = $derived(
		data.seoRows.find((r) => r.route_path === selectedRoute) ?? {
			route_path: selectedRoute,
			title: '',
			description: '',
			og_image_url: '/logointira.png',
			canonical_path: selectedRoute
		}
	);
</script>

<svelte:head>
	<title>Pengaturan &amp; SEO — GIN CMS</title>
</svelte:head>

<div class="space-y-6">
	<div>
		<h1 class="text-2xl font-bold tracking-tight text-[#171b19]">Pengaturan Situs &amp; SEO</h1>
		<p class="mt-1 text-sm text-[#58635e]">
			Kelola kontak resmi, tautan resmi aplikasi GASPOL, tautan media sosial, dan metadata SEO per
			halaman.
		</p>
	</div>

	<ToastBanner type="success" message={form?.success} />
	<ToastBanner type="error" message={form?.error} />

	<div class="grid gap-6 lg:grid-cols-12">
		<form
			method="POST"
			action="?/saveSettings"
			use:enhance
			class="space-y-4 rounded-2xl border border-[#171b19]/10 bg-white p-6 lg:col-span-7"
		>
			<h2 class="text-lg font-bold text-[#171b19]">Informasi Situs, Kontak &amp; GASPOL</h2>
			<input type="hidden" name="id" value={data.settings.id} />

			<div class="grid gap-4 sm:grid-cols-2">
				<div>
					<label for="st-name" class="mb-1 block text-xs font-semibold">Nama Situs</label>
					<input
						id="st-name"
						name="site_name"
						type="text"
						required
						value={data.settings.site_name}
						class="w-full rounded-xl border border-[#171b19]/15 text-sm"
					/>
				</div>
				<div>
					<label for="st-short" class="mb-1 block text-xs font-semibold">Singkatan</label>
					<input
						id="st-short"
						name="brand_short_name"
						type="text"
						required
						value={data.settings.brand_short_name}
						class="w-full rounded-xl border border-[#171b19]/15 text-sm"
					/>
				</div>
				<div class="sm:col-span-2">
					<label for="st-tag" class="mb-1 block text-xs font-semibold">Tagline Utama</label>
					<input
						id="st-tag"
						name="tagline"
						type="text"
						required
						value={data.settings.tagline}
						class="w-full rounded-xl border border-[#171b19]/15 text-sm"
					/>
				</div>
				<div class="sm:col-span-2">
					<label for="st-region" class="mb-1 block text-xs font-semibold">Wilayah Layanan</label>
					<input
						id="st-region"
						name="service_region"
						type="text"
						required
						value={data.settings.service_region}
						class="w-full rounded-xl border border-[#171b19]/15 text-sm"
					/>
				</div>
				<div>
					<label for="st-phone" class="mb-1 block text-xs font-semibold">Telepon CS Resmi</label>
					<input
						id="st-phone"
						name="cs_phone"
						type="text"
						value={data.settings.cs_phone ?? ''}
						class="w-full rounded-xl border border-[#171b19]/15 text-sm"
					/>
				</div>
				<div>
					<label for="st-wa" class="mb-1 block text-xs font-semibold">WhatsApp CS Resmi (628...)</label>
					<input
						id="st-wa"
						name="cs_whatsapp"
						type="text"
						value={data.settings.cs_whatsapp ?? ''}
						class="w-full rounded-xl border border-[#171b19]/15 text-sm"
					/>
				</div>
				<div>
					<label for="st-email" class="mb-1 block text-xs font-semibold">Email Resmi</label>
					<input
						id="st-email"
						name="cs_email"
						type="email"
						value={data.settings.cs_email ?? ''}
						class="w-full rounded-xl border border-[#171b19]/15 text-sm"
					/>
				</div>
				<div>
					<label for="st-addr" class="mb-1 block text-xs font-semibold">Alamat Kantor Pusat</label>
					<input
						id="st-addr"
						name="head_office_address"
						type="text"
						value={data.settings.head_office_address ?? ''}
						class="w-full rounded-xl border border-[#171b19]/15 text-sm"
					/>
				</div>
				<div>
					<label for="st-play" class="mb-1 block text-xs font-semibold">URL Google Play GASPOL</label>
					<input
						id="st-play"
						name="gaspol_playstore_url"
						type="url"
						value={data.settings.gaspol_playstore_url ?? ''}
						placeholder="https://play.google.com/store/apps/..."
						class="w-full rounded-xl border border-[#171b19]/15 text-sm"
					/>
				</div>
				<div>
					<label for="st-app" class="mb-1 block text-xs font-semibold">URL App Store GASPOL</label>
					<input
						id="st-app"
						name="gaspol_appstore_url"
						type="url"
						value={data.settings.gaspol_appstore_url ?? ''}
						placeholder="https://apps.apple.com/..."
						class="w-full rounded-xl border border-[#171b19]/15 text-sm"
					/>
				</div>
				<div>
					<label for="st-ig" class="mb-1 block text-xs font-semibold">URL Instagram</label>
					<input
						id="st-ig"
						name="instagram_url"
						type="url"
						value={data.settings.instagram_url ?? ''}
						class="w-full rounded-xl border border-[#171b19]/15 text-sm"
					/>
				</div>
				<div>
					<label for="st-fb" class="mb-1 block text-xs font-semibold">URL Facebook</label>
					<input
						id="st-fb"
						name="facebook_url"
						type="url"
						value={data.settings.facebook_url ?? ''}
						class="w-full rounded-xl border border-[#171b19]/15 text-sm"
					/>
				</div>
			</div>

			<div class="flex justify-end pt-2">
				<button
					type="submit"
					class="rounded-full bg-[#1e6b50] px-6 py-2.5 text-xs font-semibold text-white hover:bg-[#15513c]"
				>
					Simpan Pengaturan Situs
				</button>
			</div>
		</form>

		<form
			method="POST"
			action="?/saveSeo"
			use:enhance
			class="space-y-4 rounded-2xl border border-[#171b19]/10 bg-white p-6 lg:col-span-5"
		>
			<h2 class="text-lg font-bold text-[#171b19]">Override Metadata SEO</h2>

			<div>
				<label for="seo-route" class="mb-1 block text-xs font-semibold">Pilih Halaman</label>
				<select
					id="seo-route"
					name="route_path"
					bind:value={selectedRoute}
					class="w-full rounded-xl border border-[#171b19]/15 text-sm"
				>
					<option value="/">/ (Beranda)</option>
					<option value="/cabang">/cabang</option>
					<option value="/tentang-kami">/tentang-kami</option>
					<option value="/berita">/berita</option>
					<option value="/simulasi">/simulasi</option>
				</select>
			</div>

			<div>
				<label for="seo-title" class="mb-1 block text-xs font-semibold">SEO Title</label>
				<input
					id="seo-title"
					name="title"
					type="text"
					required
					value={activeSeo.title}
					class="w-full rounded-xl border border-[#171b19]/15 text-sm"
				/>
			</div>

			<div>
				<label for="seo-desc" class="mb-1 block text-xs font-semibold">Meta Description</label>
				<textarea
					id="seo-desc"
					name="description"
					rows="3"
					required
					class="w-full rounded-xl border border-[#171b19]/15 text-sm"
				>{activeSeo.description}</textarea>
			</div>

			<div>
				<label for="seo-og" class="mb-1 block text-xs font-semibold">URL Gambar Open Graph</label>
				<input
					id="seo-og"
					name="og_image_url"
					type="text"
					value={activeSeo.og_image_url ?? '/logointira.png'}
					class="w-full rounded-xl border border-[#171b19]/15 text-sm"
				/>
			</div>

			<button
				type="submit"
				class="w-full rounded-full bg-[#1e6b50] py-2.5 text-xs font-semibold text-white hover:bg-[#15513c]"
			>
				Simpan Metadata SEO
			</button>
		</form>
	</div>
</div>
