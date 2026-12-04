import { fail } from '@sveltejs/kit';
import type { Actions, PageServerLoad } from './$types';
import { verifiedCompanyProfile } from '#lib/data/verified-defaults.js';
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

		if (profileId && profileId !== 'default-profile') {
			const { error: updateErr } = await supabase
				.from('company_profiles')
				.update(payload)
				.eq('id', profileId);
			if (updateErr) {
				return fail(500, { error: `Gagal memperbarui profil: ${updateErr.message}` });
			}
		} else {
			const { error: insertErr } = await supabase.from('company_profiles').insert(payload);
			if (insertErr) {
				return fail(500, { error: `Gagal menyimpan profil: ${insertErr.message}` });
			}
		}

		await recordAuditLog(supabase, {
			actorId: user.id,
			actorEmail: user.email ?? null,
			action: 'update',
			entityType: 'company_profiles',
			summary: 'Memperbarui profil perusahaan, visi, dan misi GIN'
		});

		return { success: 'Profil perusahaan berhasil disimpan.' };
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
	}
};
