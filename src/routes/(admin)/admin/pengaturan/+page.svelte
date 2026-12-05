<script lang="ts">
	import { enhance } from '$app/forms';
	import { Sparkles, Trash2 } from '@lucide/svelte';
	import type { PageProps } from './$types';
	import ToastBanner from '#lib/components/admin/ToastBanner.svelte';
	import SocialBrandIcon from '#lib/components/ui/SocialBrandIcon.svelte';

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

	let socialFields = $derived([
		{
			platform: 'whatsapp' as const,
			field: 'cs_whatsapp' as const,
			label: 'WhatsApp',
			type: 'text',
			placeholder: '628134155332 atau https://wa.me/628134155332',
			helper: 'Nomor diawali 628... atau URL penuh https://wa.me/...',
			value: data.settings.cs_whatsapp ?? ''
		},
		{
			platform: 'instagram' as const,
			field: 'instagram_url' as const,
			label: 'Instagram',
			type: 'url',
			placeholder: 'https://instagram.com/gadai_intirabjm',
			helper: 'URL lengkap profil Instagram resmi GIN',
			value: data.settings.instagram_url ?? ''
		},
		{
			platform: 'email' as const,
			field: 'cs_email' as const,
			label: 'Email',
			type: 'email',
			placeholder: 'info@gadaiintira.web.id',
			helper: 'Alamat email resmi yang dibuka dengan mailto:',
			value: data.settings.cs_email ?? ''
		},
		{
			platform: 'facebook' as const,
			field: 'facebook_url' as const,
			label: 'Facebook',
			type: 'url',
			placeholder: 'https://facebook.com/gadaiintiranusantara',
			helper: 'URL lengkap halaman Facebook resmi GIN',
			value: data.settings.facebook_url ?? ''
		}
	]);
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
					<label for="st-play" class="mb-1 block text-xs font-semibold">
						Link / Route Google Play GASPOL
					</label>
					<input
						id="st-play"
						name="gaspol_playstore_url"
						type="text"
						value={data.settings.gaspol_playstore_url ?? ''}
						placeholder="https://play.google.com/store/apps/... atau /simulasi"
						class="w-full rounded-xl border border-[#171b19]/15 text-sm"
					/>
					<p class="mt-1 text-[11px] text-[#58635e]">
						Bisa diisi URL penuh Google Play atau route internal (mis. <code class="font-mono">
							/simulasi
						</code>).
					</p>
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
			<div class="flex flex-wrap items-center justify-between gap-2">
				<h2 class="text-lg font-bold text-[#171b19]">
					Override Metadata SEO ({data.seoRows.length})
				</h2>
				<button
					type="submit"
					formaction="?/seedDefaultSeo"
					formnovalidate
					class="inline-flex cursor-pointer items-center gap-1 rounded-full border border-[#1e6b50]/25 bg-[#eef5f2] px-3 py-1 text-[11px] font-semibold text-[#1e6b50] hover:bg-[#1e6b50] hover:text-white"
				>
					<Sparkles class="h-3 w-3" />
					<span>Muat SEO Standar</span>
				</button>
			</div>

			<div>
				<label for="seo-route" class="mb-1 block text-xs font-semibold">Pilih Halaman</label>
				<select
					id="seo-route"
					name="route_path"
					bind:value={selectedRoute}
					class="w-full rounded-xl border border-[#171b19]/15 text-sm"
				>
					<option value="/">/ (Beranda)</option>
					<option value="/produk/gadai-elektronik">/produk/gadai-elektronik</option>
					<option value="/produk/gadai-bpkb-kendaraan">/produk/gadai-bpkb-kendaraan</option>
					<option value="/cabang">/cabang</option>
					<option value="/tentang-kami">/tentang-kami</option>
					<option value="/berita">/berita</option>
					<option value="/simulasi">/simulasi</option>
					<option value="/privacy-policy">/privacy-policy</option>
					<option value="/terms-of-service">/terms-of-service</option>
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
					>{activeSeo.description}</textarea
				>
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

			{#if data.seoRows.length > 0}
				<div class="border-t border-[#171b19]/10 pt-3">
					<p class="mb-2 text-xs font-semibold text-[#58635e]">Rute SEO Tersimpan:</p>
					<div class="max-h-40 space-y-1.5 overflow-y-auto pr-1">
						{#each data.seoRows as row (row.id)}
							<div
								class="flex items-center justify-between gap-2 rounded-xl bg-[#f6f8f7] px-3 py-1.5 text-xs"
							>
								<button
									type="button"
									onclick={() => (selectedRoute = row.route_path)}
									class="truncate text-left font-mono font-semibold text-[#1e6b50] hover:underline"
								>
									{row.route_path}
								</button>
								<button
									type="submit"
									formaction="?/deleteSeo"
									formnovalidate
									name="id"
									value={row.id}
									aria-label={`Hapus SEO ${row.route_path}`}
									class="shrink-0 rounded-lg p-1 text-red-600 hover:bg-red-50"
								>
									<Trash2 class="h-3.5 w-3.5" />
								</button>
							</div>
						{/each}
					</div>
				</div>
			{/if}
		</form>
	</div>

	<!-- Social Icon Footer CRUD -->
	<form
		method="POST"
		action="?/saveSocials"
		use:enhance
		class="space-y-5 rounded-2xl border border-[#171b19]/10 bg-white p-6"
	>
		<input type="hidden" name="id" value={data.settings.id} />

		<div class="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
			<div>
				<h2 class="text-lg font-bold text-[#171b19]">Social Icon Footer</h2>
				<p class="mt-0.5 text-xs text-[#58635e]">
					Kelola tautan WhatsApp, Instagram, Email, dan Facebook yang tampil dengan ikon brand resmi
					di footer website.
				</p>
			</div>

			<div class="flex items-center gap-2 rounded-xl bg-[#0f3528] px-3.5 py-2">
				<span class="mr-1 text-[11px] font-medium text-white/70">Preview:</span>
				{#each socialFields as item (item.field)}
					<span
						title={item.label}
						class="inline-flex h-7 w-7 items-center justify-center transition-opacity {item.value
							? 'opacity-100'
							: 'opacity-30 grayscale'}"
					>
						<SocialBrandIcon platform={item.platform} class="h-full w-full" />
					</span>
				{/each}
			</div>
		</div>

		<div class="grid gap-4 sm:grid-cols-2">
			{#each socialFields as item (item.field)}
				<div class="rounded-xl border border-[#171b19]/10 bg-[#f9fbfa] p-4">
					<div class="mb-2 flex items-center justify-between gap-2">
						<label
							for={`social-${item.field}`}
							class="inline-flex items-center gap-2 text-xs font-bold text-[#171b19]"
						>
							<span class="inline-flex h-5 w-5 items-center justify-center">
								<SocialBrandIcon platform={item.platform} class="h-full w-full" />
							</span>
							<span>{item.label}</span>
						</label>

						<div class="flex items-center gap-2">
							{#if item.value}
								<span
									class="rounded-full bg-[#1e6b50]/10 px-2 py-0.5 text-[10px] font-semibold text-[#1e6b50]"
								>
									Aktif
								</span>
								<button
									type="submit"
									formaction="?/deleteSocial"
									name="field"
									value={item.field}
									formnovalidate
									title={`Hapus tautan ${item.label}`}
									class="inline-flex items-center gap-1 rounded-lg border border-red-200 bg-white px-2 py-1 text-[11px] font-medium text-red-600 hover:bg-red-50"
								>
									<Trash2 class="h-3 w-3" />
									<span>Hapus</span>
								</button>
							{:else}
								<span
									class="rounded-full bg-[#171b19]/5 px-2 py-0.5 text-[10px] font-medium text-[#58635e]"
								>
									Belum diatur
								</span>
							{/if}
						</div>
					</div>

					<input
						id={`social-${item.field}`}
						name={item.field}
						type={item.type}
						value={item.value}
						placeholder={item.placeholder}
						class="w-full rounded-xl border border-[#171b19]/15 bg-white text-sm"
					/>
					<p class="mt-1.5 text-[11px] text-[#58635e]">{item.helper}</p>
				</div>
			{/each}
		</div>

		<div class="flex justify-end pt-1">
			<button
				type="submit"
				class="rounded-full bg-[#1e6b50] px-6 py-2.5 text-xs font-semibold text-white hover:bg-[#15513c]"
			>
				Simpan Social Icon Footer
			</button>
		</div>
	</form>
</div>
