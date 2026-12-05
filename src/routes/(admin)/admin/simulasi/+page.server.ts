import { fail } from '@sveltejs/kit';
import type { Actions, PageServerLoad } from './$types';
import { verifiedSimulationConfigs } from '#lib/data/verified-defaults.js';
import { simulationConfigSchema, zodFieldErrors } from '#lib/schemas/cms.js';
import { recordAuditLog, requireAdmin } from '#lib/services/cms.server.js';
import type { AuditLogRecord, SimulationConfigRecord } from '#lib/types/cms.js';

export const load: PageServerLoad = async ({ locals }) => {
	const { supabase } = await requireAdmin(locals, '/admin/simulasi');

	const [configsRes, logsRes] = await Promise.all([
		supabase.from('simulation_configs').select('*').order('category', { ascending: true }),
		supabase
			.from('audit_logs')
			.select('*')
			.eq('entity_type', 'simulation_configs')
			.order('created_at', { ascending: false })
			.limit(10)
	]);

	return {
		configs: (configsRes.data ?? []) as SimulationConfigRecord[],
		logs: (logsRes.data ?? []) as AuditLogRecord[]
	};
};

export const actions: Actions = {
	save: async ({ request, locals }) => {
		const { supabase, user } = await requireAdmin(locals, '/admin/simulasi');
		const formData = await request.formData();

		const tenorRaw = String(formData.get('tenor_options_text') ?? '')
			.split(',')
			.map((part) => Number(part.trim()))
			.filter((num) => Number.isInteger(num) && num > 0);

		const parsed = simulationConfigSchema.safeParse({
			id: String(formData.get('id') ?? ''),
			category: String(formData.get('category') ?? 'elektronik'),
			title: String(formData.get('title') ?? ''),
			description: String(formData.get('description') ?? ''),
			min_estimated_value: formData.get('min_estimated_value'),
			max_estimated_value: formData.get('max_estimated_value'),
			ltv_percent: formData.get('ltv_percent'),
			service_fee_percent: formData.get('service_fee_percent'),
			tenor_options_days: tenorRaw,
			disclaimer: String(formData.get('disclaimer') ?? ''),
			notes: String(formData.get('notes') ?? ''),
			is_published: formData.get('is_published') === 'on'
		});

		if (!parsed.success) {
			return fail(400, {
				error: 'Konfigurasi simulasi tidak valid. Periksa kembali angka dan parameter.',
				fieldErrors: zodFieldErrors(parsed.error)
			});
		}

		const { id, ...payload } = parsed.data;
		const { data: upserted, error: upsertErr } = id
			? await supabase.from('simulation_configs').update(payload).eq('id', id).select('id').single()
			: await supabase
					.from('simulation_configs')
					.upsert(payload, { onConflict: 'category' })
					.select('id')
					.single();

		if (upsertErr) {
			return fail(500, { error: `Gagal menyimpan konfigurasi: ${upsertErr.message}` });
		}

		await recordAuditLog(supabase, {
			actorId: user.id,
			actorEmail: user.email ?? null,
			action: payload.is_published ? 'publish' : 'update',
			entityType: 'simulation_configs',
			entityId: (upserted as { id: string }).id,
			summary: `Menyimpan konfigurasi simulasi ${payload.category} (LTV ${payload.ltv_percent}%, Biaya ${payload.service_fee_percent}%, Publik: ${payload.is_published ? 'Ya' : 'Tidak'})`,
			metadata: {
				category: payload.category,
				ltv_percent: payload.ltv_percent,
				service_fee_percent: payload.service_fee_percent,
				is_published: payload.is_published
			}
		});

		return {
			success: `Konfigurasi simulasi "${payload.title}" berhasil disimpan.`
		};
	},

	seedDefaultConfigs: async ({ locals }) => {
		const { supabase, user } = await requireAdmin(locals, '/admin/simulasi');

		const payloads = verifiedSimulationConfigs.map((cfg) => ({
			category: cfg.category,
			title: cfg.title,
			description: cfg.description,
			min_estimated_value: cfg.min_estimated_value,
			max_estimated_value: cfg.max_estimated_value,
			ltv_percent: cfg.ltv_percent,
			service_fee_percent: cfg.service_fee_percent,
			tenor_options_days: cfg.tenor_options_days,
			disclaimer: cfg.disclaimer,
			notes: cfg.notes,
			is_published: cfg.is_published
		}));

		const { error: upsertErr } = await supabase
			.from('simulation_configs')
			.upsert(payloads, { onConflict: 'category' });

		if (upsertErr) {
			return fail(500, { error: `Gagal memuat konfigurasi standar: ${upsertErr.message}` });
		}

		await recordAuditLog(supabase, {
			actorId: user.id,
			actorEmail: user.email ?? null,
			action: 'upsert',
			entityType: 'simulation_configs',
			summary: 'Memuat konfigurasi standar simulasi (elektronik & kendaraan)'
		});

		return {
			success: 'Konfigurasi standar simulasi Elektronik & Kendaraan berhasil dimuat ke database.'
		};
	}
};
