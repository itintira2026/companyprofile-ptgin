import { fail } from '@sveltejs/kit';
import type { Actions, PageServerLoad } from './$types';
import {
	verifiedCompanyProfile,
	verifiedManagement,
	verifiedMilestones
} from '#lib/data/verified-defaults.js';
import {
	companyProfileSchema,
	companyValueSchema,
	managementSchema,
	milestoneSchema,
	organizationUnitSchema,
	zodFieldErrors
} from '#lib/schemas/cms.js';
import { recordAuditLog, requireAdmin, uploadMediaToStorage } from '#lib/services/cms.server.js';
import type {
	CompanyProfileRecord,
	CompanyValueRecord,
	ManagementRecord,
	MilestoneRecord,
	OrganizationUnitRecord
} from '#lib/types/cms.js';

export const load: PageServerLoad = async ({ locals }) => {
	const { supabase } = await requireAdmin(locals, '/admin/tentang-kami');

	const [profileRes, milestonesRes, valuesRes, orgRes, mgmtRes] = await Promise.all([
		supabase.from('company_profiles').select('*').limit(1).maybeSingle(),
		supabase.from('company_milestones').select('*').order('sort_order', { ascending: true }),
		supabase.from('company_values').select('*').order('sort_order', { ascending: true }),
		supabase.from('organization_units').select('*').order('sort_order', { ascending: true }),
		supabase.from('management').select('*').order('sort_order', { ascending: true })
	]);

	return {
		profile: (profileRes.data as CompanyProfileRecord | null) ?? verifiedCompanyProfile,
		milestones: (milestonesRes.data ?? []) as MilestoneRecord[],
		values: (valuesRes.data ?? []) as CompanyValueRecord[],
		organizationUnits: (orgRes.data ?? []) as OrganizationUnitRecord[],
		management: (mgmtRes.data ?? []) as ManagementRecord[]
	};
};

export const actions: Actions = {
	saveProfile: async ({ request, locals }) => {
		const { supabase, user } = await requireAdmin(locals, '/admin/tentang-kami');
		const formData = await request.formData();

		let aboutImageUrl = String(formData.get('about_image_url') ?? '').trim();
		const imageFile = formData.get('about_image_file');
		if (imageFile instanceof File && imageFile.size > 0) {
			const uploaded = await uploadMediaToStorage(supabase, imageFile, 'company', user.id);
			if (!uploaded.ok || !uploaded.media) {
				return fail(400, { error: uploaded.error || 'Gagal mengunggah gambar profil.' });
			}
			aboutImageUrl = uploaded.media.public_url;
		}

		let orgChartImageUrl = String(formData.get('org_chart_image_url') ?? '').trim();
		const orgChartFile = formData.get('org_chart_image_file');
		if (orgChartFile instanceof File && orgChartFile.size > 0) {
			const uploaded = await uploadMediaToStorage(supabase, orgChartFile, 'org-chart', user.id);
			if (!uploaded.ok || !uploaded.media) {
				return fail(400, {
					error: uploaded.error || 'Gagal mengunggah gambar diagram struktur organisasi.'
				});
			}
			orgChartImageUrl = uploaded.media.public_url;
		}

		const missionsRaw = String(formData.get('missions_text') ?? '')
			.split(/\r?\n/)
			.map((m) => m.trim())
			.filter(Boolean);

		const parsed = companyProfileSchema.safeParse({
			company_name: String(formData.get('company_name') ?? ''),
			short_name: String(formData.get('short_name') ?? 'GIN'),
			legal_entities: String(formData.get('legal_entities') ?? ''),
			tagline: String(formData.get('tagline') ?? ''),
			short_description: String(formData.get('short_description') ?? ''),
			history: String(formData.get('history') ?? ''),
			establishment_year: formData.get('establishment_year'),
			establishment_date: String(formData.get('establishment_date') ?? ''),
			vision: String(formData.get('vision') ?? ''),
			missions: missionsRaw,
			about_image_url: aboutImageUrl,
			about_video_url: String(formData.get('about_video_url') ?? ''),
			org_chart_image_url: orgChartImageUrl
		});

		if (!parsed.success) {
			return fail(400, {
				error: 'Data profil perusahaan belum valid.',
				fieldErrors: zodFieldErrors(parsed.error)
			});
		}

		const profileId = String(formData.get('id') ?? '').trim();
		const payload = {
			...parsed.data,
			establishment_date: parsed.data.establishment_date || null
		};

		let missingOrgChartColumn = false;

		if (profileId && profileId !== 'default-profile') {
			const { error: updateErr } = await supabase
				.from('company_profiles')
				.update(payload)
				.eq('id', profileId);
			if (updateErr) {
				if (updateErr.message.includes('org_chart_image_url')) {
					missingOrgChartColumn = Boolean(payload.org_chart_image_url);
					const { org_chart_image_url: _omitted, ...fallbackPayload } = payload;
					void _omitted;
					const { error: retryErr } = await supabase
						.from('company_profiles')
						.update(fallbackPayload)
						.eq('id', profileId);
					if (retryErr) {
						return fail(500, { error: `Gagal memperbarui profil: ${retryErr.message}` });
					}
				} else {
					return fail(500, { error: `Gagal memperbarui profil: ${updateErr.message}` });
				}
			}
		} else {
			const { error: insertErr } = await supabase.from('company_profiles').insert(payload);
			if (insertErr) {
				if (insertErr.message.includes('org_chart_image_url')) {
					missingOrgChartColumn = Boolean(payload.org_chart_image_url);
					const { org_chart_image_url: _omitted, ...fallbackPayload } = payload;
					void _omitted;
					const { error: retryErr } = await supabase
						.from('company_profiles')
						.insert(fallbackPayload);
					if (retryErr) {
						return fail(500, { error: `Gagal menyimpan profil: ${retryErr.message}` });
					}
				} else {
					return fail(500, { error: `Gagal menyimpan profil: ${insertErr.message}` });
				}
			}
		}

		await recordAuditLog(supabase, {
			actorId: user.id,
			actorEmail: user.email ?? null,
			action: 'update',
			entityType: 'company_profiles',
			summary: 'Memperbarui profil perusahaan, visi, dan misi GIN'
		});

		return {
			success: missingOrgChartColumn
				? 'Profil perusahaan berhasil disimpan (jalankan migrasi 20261204000014_qa_grants_dedup_and_seeds.sql agar kolom gambar diagram struktur organisasi aktif).'
				: 'Profil perusahaan berhasil disimpan.'
		};
	},

	saveMilestone: async ({ request, locals }) => {
		const { supabase, user } = await requireAdmin(locals, '/admin/tentang-kami');
		const formData = await request.formData();

		const parsed = milestoneSchema.safeParse({
			id: String(formData.get('id') ?? ''),
			year: String(formData.get('year') ?? ''),
			title: String(formData.get('title') ?? ''),
			description: String(formData.get('description') ?? ''),
			sort_order: formData.get('sort_order') || 0,
			is_published: formData.get('is_published') === 'on'
		});

		if (!parsed.success) {
			return fail(400, { error: 'Data tonggak sejarah belum valid.' });
		}

		const { id, ...payload } = parsed.data;
		const res = id
			? await supabase.from('company_milestones').update(payload).eq('id', id)
			: await supabase.from('company_milestones').insert(payload);

		if (res.error) {
			return fail(500, { error: `Gagal menyimpan milestone: ${res.error.message}` });
		}

		await recordAuditLog(supabase, {
			actorId: user.id,
			actorEmail: user.email ?? null,
			action: id ? 'update' : 'create',
			entityType: 'company_milestones',
			summary: `Menyimpan milestone ${payload.year}: ${payload.title}`
		});

		return { success: 'Milestone perusahaan berhasil disimpan.' };
	},

	deleteMilestone: async ({ request, locals }) => {
		const { supabase, user } = await requireAdmin(locals, '/admin/tentang-kami');
		const formData = await request.formData();
		const id = String(formData.get('id') ?? '');
		if (!id) return fail(400, { error: 'ID milestone tidak valid.' });

		const { error: delErr } = await supabase.from('company_milestones').delete().eq('id', id);
		if (delErr) return fail(500, { error: delErr.message });

		await recordAuditLog(supabase, {
			actorId: user.id,
			actorEmail: user.email ?? null,
			action: 'delete',
			entityType: 'company_milestones',
			entityId: id,
			summary: 'Menghapus milestone perusahaan'
		});
		return { success: 'Milestone berhasil dihapus.' };
	},

	saveValue: async ({ request, locals }) => {
		const { supabase, user } = await requireAdmin(locals, '/admin/tentang-kami');
		const formData = await request.formData();

		const parsed = companyValueSchema.safeParse({
			id: String(formData.get('id') ?? ''),
			title: String(formData.get('title') ?? ''),
			description: String(formData.get('description') ?? ''),
			is_primary: formData.get('is_primary') === 'on',
			sort_order: formData.get('sort_order') || 0,
			is_published: formData.get('is_published') === 'on'
		});

		if (!parsed.success) return fail(400, { error: 'Data nilai perusahaan belum valid.' });
		const { id, ...payload } = parsed.data;

		const res = id
			? await supabase.from('company_values').update(payload).eq('id', id)
			: await supabase.from('company_values').insert(payload);

		if (res.error) return fail(500, { error: res.error.message });

		await recordAuditLog(supabase, {
			actorId: user.id,
			actorEmail: user.email ?? null,
			action: id ? 'update' : 'create',
			entityType: 'company_values',
			summary: `Menyimpan nilai perusahaan: ${payload.title}`
		});
		return { success: 'Nilai perusahaan berhasil disimpan.' };
	},

	deleteValue: async ({ request, locals }) => {
		const { supabase, user } = await requireAdmin(locals, '/admin/tentang-kami');
		const formData = await request.formData();
		const id = String(formData.get('id') ?? '');
		if (!id) return fail(400, { error: 'ID nilai tidak valid.' });

		const { error: delErr } = await supabase.from('company_values').delete().eq('id', id);
		if (delErr) return fail(500, { error: delErr.message });

		await recordAuditLog(supabase, {
			actorId: user.id,
			actorEmail: user.email ?? null,
			action: 'delete',
			entityType: 'company_values',
			entityId: id,
			summary: 'Menghapus nilai perusahaan'
		});
		return { success: 'Nilai perusahaan berhasil dihapus.' };
	},

	saveOrgUnit: async ({ request, locals }) => {
		const { supabase, user } = await requireAdmin(locals, '/admin/tentang-kami');
		const formData = await request.formData();

		const parsed = organizationUnitSchema.safeParse({
			id: String(formData.get('id') ?? ''),
			unit_name: String(formData.get('unit_name') ?? ''),
			parent_unit: String(formData.get('parent_unit') ?? ''),
			description: String(formData.get('description') ?? ''),
			sort_order: formData.get('sort_order') || 0,
			is_published: formData.get('is_published') === 'on'
		});

		if (!parsed.success) return fail(400, { error: 'Data unit organisasi belum valid.' });
		const { id, ...payload } = parsed.data;

		const res = id
			? await supabase.from('organization_units').update(payload).eq('id', id)
			: await supabase.from('organization_units').insert(payload);

		if (res.error) return fail(500, { error: res.error.message });

		await recordAuditLog(supabase, {
			actorId: user.id,
			actorEmail: user.email ?? null,
			action: id ? 'update' : 'create',
			entityType: 'organization_units',
			summary: `Menyimpan unit organisasi: ${payload.unit_name}`
		});
		return { success: 'Unit organisasi berhasil disimpan.' };
	},

	deleteOrgUnit: async ({ request, locals }) => {
		const { supabase, user } = await requireAdmin(locals, '/admin/tentang-kami');
		const formData = await request.formData();
		const id = String(formData.get('id') ?? '');
		if (!id) return fail(400, { error: 'ID unit tidak valid.' });

		const { error: delErr } = await supabase.from('organization_units').delete().eq('id', id);
		if (delErr) return fail(500, { error: delErr.message });

		await recordAuditLog(supabase, {
			actorId: user.id,
			actorEmail: user.email ?? null,
			action: 'delete',
			entityType: 'organization_units',
			entityId: id,
			summary: 'Menghapus unit organisasi'
		});
		return { success: 'Unit organisasi berhasil dihapus.' };
	},

	saveManagement: async ({ request, locals }) => {
		const { supabase, user } = await requireAdmin(locals, '/admin/tentang-kami');
		const formData = await request.formData();

		let photoUrl = String(formData.get('photo_url') ?? '').trim();
		const photoFile = formData.get('photo_file');
		if (photoFile instanceof File && photoFile.size > 0) {
			const uploaded = await uploadMediaToStorage(supabase, photoFile, 'management', user.id);
			if (!uploaded.ok || !uploaded.media) {
				return fail(400, { error: uploaded.error || 'Gagal mengunggah foto manajemen.' });
			}
			photoUrl = uploaded.media.public_url;
		}

		const parsed = managementSchema.safeParse({
			id: String(formData.get('id') ?? ''),
			name: String(formData.get('name') ?? ''),
			role: String(formData.get('role') ?? ''),
			bio: String(formData.get('bio') ?? ''),
			photo_url: photoUrl,
			sort_order: formData.get('sort_order') || 0,
			is_published: formData.get('is_published') === 'on'
		});

		if (!parsed.success) return fail(400, { error: 'Data profil manajemen belum valid.' });
		const { id, ...payload } = parsed.data;

		const res = id
			? await supabase.from('management').update(payload).eq('id', id)
			: await supabase.from('management').insert(payload);

		if (res.error) return fail(500, { error: res.error.message });

		await recordAuditLog(supabase, {
			actorId: user.id,
			actorEmail: user.email ?? null,
			action: id ? 'update' : 'create',
			entityType: 'management',
			summary: `Menyimpan profil manajemen: ${payload.name} (${payload.role})`
		});
		return { success: 'Profil manajemen berhasil disimpan.' };
	},

	deleteManagement: async ({ request, locals }) => {
		const { supabase, user } = await requireAdmin(locals, '/admin/tentang-kami');
		const formData = await request.formData();
		const id = String(formData.get('id') ?? '');
		if (!id) return fail(400, { error: 'ID manajemen tidak valid.' });

		const { error: delErr } = await supabase.from('management').delete().eq('id', id);
		if (delErr) return fail(500, { error: delErr.message });

		await recordAuditLog(supabase, {
			actorId: user.id,
			actorEmail: user.email ?? null,
			action: 'delete',
			entityType: 'management',
			entityId: id,
			summary: 'Menghapus profil manajemen'
		});
		return { success: 'Profil manajemen berhasil dihapus.' };
	},

	seedManagementDummy: async ({ locals }) => {
		const { supabase, user } = await requireAdmin(locals, '/admin/tentang-kami');

		const [{ data: existingMgmt }, { data: existingUnits }] = await Promise.all([
			supabase.from('management').select('role'),
			supabase.from('organization_units').select('unit_name')
		]);

		const existingRoles = new Set(
			(existingMgmt ?? []).map((m) =>
				String((m as { role: string }).role)
					.trim()
					.toLowerCase()
			)
		);
		const missingMgmt = verifiedManagement
			.filter((m) => !existingRoles.has(m.role.trim().toLowerCase()))
			.map((m) => ({
				name: m.name,
				role: m.role,
				bio: m.bio,
				photo_url: m.photo_url,
				sort_order: m.sort_order,
				is_published: m.is_published
			}));

		if (missingMgmt.length > 0) {
			const { error: insErr } = await supabase.from('management').insert(missingMgmt);
			if (insErr) {
				return fail(500, { error: `Gagal memuat data dummy manajemen: ${insErr.message}` });
			}
		}

		const defaultUnits = [
			{
				unit_name: 'Pemegang Saham Pengendali',
				parent_unit: null,
				description: 'M Yusuf, M.M — Pemegang Saham Pengendali PT Gadai Intira Nusantara',
				sort_order: 1,
				is_published: true
			},
			{
				unit_name: 'Komisaris',
				parent_unit: 'Pemegang Saham Pengendali',
				description: 'M Yusuf, S.T.M.M — Pengawasan Tata Kelola Perusahaan',
				sort_order: 2,
				is_published: true
			},
			{
				unit_name: 'Satuan Pengawas Internal (SPI)',
				parent_unit: 'Komisaris',
				description: 'Ghina Ashfia S.H — Audit & Kepatuhan Internal',
				sort_order: 3,
				is_published: true
			},
			{
				unit_name: 'Director',
				parent_unit: 'Komisaris',
				description: 'Azhar Ali — Direktur Utama',
				sort_order: 4,
				is_published: true
			},
			{
				unit_name: 'PLT General Manager',
				parent_unit: 'Director',
				description: 'Laela Jauhara S.TP — Pengelolaan Operasional Harian',
				sort_order: 5,
				is_published: true
			},
			{
				unit_name: 'Divisi Operational',
				parent_unit: 'PLT General Manager',
				description: 'Vacant — Operasional Cabang & Standar Layanan',
				sort_order: 6,
				is_published: true
			},
			{
				unit_name: 'Divisi Marketing',
				parent_unit: 'PLT General Manager',
				description: 'Razib Iqbal Effendi S.E — Pemasaran & Kemitraan',
				sort_order: 7,
				is_published: true
			},
			{
				unit_name: 'Divisi HRGA',
				parent_unit: 'PLT General Manager',
				description: 'Rinjani S.E — Sumber Daya Manusia & Umum',
				sort_order: 8,
				is_published: true
			},
			{
				unit_name: 'Divisi Finance',
				parent_unit: 'PLT General Manager',
				description: 'Aryani S.M — Keuangan & Akuntansi',
				sort_order: 9,
				is_published: true
			},
			{
				unit_name: 'All Branches (10 Cabang)',
				parent_unit: 'PLT General Manager',
				description: 'Seluruh Jaringan 10 Cabang Resmi GIN di Banjarmasin & Sekitarnya',
				sort_order: 10,
				is_published: true
			}
		];

		const existingUnitNames = new Set(
			(existingUnits ?? []).map((u) =>
				String((u as { unit_name: string }).unit_name)
					.trim()
					.toLowerCase()
			)
		);
		const missingUnits = defaultUnits.filter(
			(u) => !existingUnitNames.has(u.unit_name.trim().toLowerCase())
		);

		if (missingUnits.length > 0) {
			const { error: unitErr } = await supabase.from('organization_units').insert(missingUnits);
			if (unitErr) {
				return fail(500, { error: `Gagal memuat unit organisasi: ${unitErr.message}` });
			}
		}

		await recordAuditLog(supabase, {
			actorId: user.id,
			actorEmail: user.email ?? null,
			action: 'create',
			entityType: 'management',
			summary: `Memuat data dummy Struktur Organisasi & Manajemen (${missingMgmt.length} manajemen, ${missingUnits.length} unit)`
		});

		return {
			success:
				missingMgmt.length === 0 && missingUnits.length === 0
					? 'Seluruh data dummy Struktur Organisasi & Manajemen sudah tersedia.'
					: 'Data dummy Struktur Organisasi & Manajemen berhasil dimuat ke database.'
		};
	},

	cleanupDuplicateOrgUnits: async ({ locals }) => {
		const { supabase, user } = await requireAdmin(locals, '/admin/tentang-kami');

		const { data: units, error: fetchErr } = await supabase
			.from('organization_units')
			.select('id, unit_name, created_at')
			.order('created_at', { ascending: true });

		if (fetchErr) {
			return fail(500, { error: `Gagal memeriksa unit organisasi: ${fetchErr.message}` });
		}

		const seen = new Set<string>();
		const duplicateIds: string[] = [];
		for (const u of units ?? []) {
			const row = u as { id: string; unit_name: string };
			const key = row.unit_name.trim().toLowerCase();
			if (seen.has(key)) {
				duplicateIds.push(row.id);
			} else {
				seen.add(key);
			}
		}

		if (duplicateIds.length > 0) {
			const { error: delErr } = await supabase
				.from('organization_units')
				.delete()
				.in('id', duplicateIds);
			if (delErr) {
				return fail(500, { error: `Gagal menghapus unit duplikat: ${delErr.message}` });
			}
		}

		// Also normalize any legacy broken external photo_url in management
		const photoFixes: Array<{ match: string; local: string }> = [
			{ match: 'struktur-organisasi/direktur', local: '/foto-anggota/azhar.png' },
			{ match: 'struktur-organisasi/marketing', local: '/foto-anggota/rajib.png' },
			{ match: 'struktur-organisasi/hrga', local: '/foto-anggota/rinjani.png' },
			{ match: 'struktur-organisasi/spi', local: '/foto-anggota/gina.jpeg' },
			{ match: 'struktur-organisasi/gm', local: '/foto-anggota/caca.png' }
		];

		const { data: mgmtRows } = await supabase.from('management').select('id, photo_url');
		let fixedPhotos = 0;
		for (const m of mgmtRows ?? []) {
			const row = m as { id: string; photo_url: string | null };
			if (!row.photo_url) continue;
			const found = photoFixes.find((f) => row.photo_url?.includes(f.match));
			if (found) {
				const { error: updErr } = await supabase
					.from('management')
					.update({ photo_url: found.local })
					.eq('id', row.id);
				if (!updErr) fixedPhotos += 1;
			}
		}

		await recordAuditLog(supabase, {
			actorId: user.id,
			actorEmail: user.email ?? null,
			action: 'cleanup',
			entityType: 'organization_units',
			summary: `Merapikan ${duplicateIds.length} unit organisasi duplikat dan ${fixedPhotos} foto manajemen lama`
		});

		return {
			success:
				duplicateIds.length === 0 && fixedPhotos === 0
					? 'Data unit organisasi dan foto manajemen sudah rapi tanpa duplikasi.'
					: `Berhasil merapikan ${duplicateIds.length} unit organisasi duplikat dan ${fixedPhotos} tautan foto manajemen.`
		};
	},

	seedHistoryAndMilestonesDummy: async ({ locals }) => {
		const { supabase, user } = await requireAdmin(locals, '/admin/tentang-kami');

		const { data: existingProfile } = await supabase
			.from('company_profiles')
			.select('id')
			.limit(1)
			.maybeSingle();

		if (existingProfile) {
			const { error: updErr } = await supabase
				.from('company_profiles')
				.update({
					history: verifiedCompanyProfile.history,
					establishment_year: verifiedCompanyProfile.establishment_year,
					establishment_date: verifiedCompanyProfile.establishment_date
				})
				.eq('id', (existingProfile as { id: string }).id);
			if (updErr) {
				return fail(500, { error: `Gagal memuat sejarah dummy: ${updErr.message}` });
			}
		}

		const { data: existingMilestones } = await supabase
			.from('company_milestones')
			.select('year, title');
		const existingKeys = new Set(
			(existingMilestones ?? []).map(
				(m) =>
					`${String((m as { year: string }).year).trim()}::${String((m as { title: string }).title)
						.trim()
						.toLowerCase()}`
			)
		);

		const missingMilestones = verifiedMilestones
			.filter((m) => !existingKeys.has(`${m.year.trim()}::${m.title.trim().toLowerCase()}`))
			.map((m) => ({
				year: m.year,
				title: m.title,
				description: m.description,
				sort_order: m.sort_order,
				is_published: m.is_published
			}));

		if (missingMilestones.length > 0) {
			const { error: msErr } = await supabase.from('company_milestones').insert(missingMilestones);
			if (msErr) {
				return fail(500, { error: `Gagal memuat milestone dummy: ${msErr.message}` });
			}
		}

		await recordAuditLog(supabase, {
			actorId: user.id,
			actorEmail: user.email ?? null,
			action: 'update',
			entityType: 'company_profiles',
			summary: `Memuat data dummy Sejarah, Tanggal Berdiri, dan ${missingMilestones.length} Milestone`
		});

		return {
			success: 'Data dummy Sejarah, Tanggal Berdiri & Milestone berhasil dimuat ke database.'
		};
	},

	clearHistoryAndEstablishment: async ({ locals }) => {
		const { supabase, user } = await requireAdmin(locals, '/admin/tentang-kami');

		const { data: existingProfile } = await supabase
			.from('company_profiles')
			.select('id')
			.limit(1)
			.maybeSingle();

		if (existingProfile) {
			const { error: updErr } = await supabase
				.from('company_profiles')
				.update({
					history: null,
					establishment_year: null,
					establishment_date: null
				})
				.eq('id', (existingProfile as { id: string }).id);
			if (updErr) {
				return fail(500, { error: `Gagal menghapus sejarah & tanggal berdiri: ${updErr.message}` });
			}
		}

		await recordAuditLog(supabase, {
			actorId: user.id,
			actorEmail: user.email ?? null,
			action: 'delete',
			entityType: 'company_profiles',
			summary: 'Menghapus konten Sejarah dan Tanggal Berdiri perusahaan'
		});

		return { success: 'Sejarah dan Tanggal Berdiri berhasil dihapus dari profil perusahaan.' };
	}
};
