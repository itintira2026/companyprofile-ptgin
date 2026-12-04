import { fail, redirect } from '@sveltejs/kit';
import type { Actions, PageServerLoad } from './$types';
import { loginSchema, zodFieldErrors } from '#lib/schemas/cms.js';
import { isMissingRelationError } from '#lib/services/cms.server.js';

export const load: PageServerLoad = async ({ locals, url }) => {
	const profile = await locals.getAdminProfile();
	if (profile) {
		redirect(303, '/admin/dashboard');
	}

	const errorParam = url.searchParams.get('error');
	return {
		isSupabaseConfigured: locals.isSupabaseConfigured,
		nextPath: url.searchParams.get('next') || '/admin/dashboard',
		initialError:
			errorParam === 'forbidden' ? 'Akun Anda tidak memiliki hak akses administrator GIN.' : null
	};
};

export const actions: Actions = {
	default: async ({ request, locals, url }) => {
		if (!locals.supabase) {
			return fail(503, {
				error: 'Konfigurasi Supabase belum tersedia di server.',
				fieldErrors: {} as Record<string, string>,
				email: ''
			});
		}

		const formData = await request.formData();
		const rawEmail = String(formData.get('email') ?? '');
		const rawPassword = String(formData.get('password') ?? '');
		const nextParam = String(
			formData.get('next') ?? url.searchParams.get('next') ?? '/admin/dashboard'
		);

		const parsed = loginSchema.safeParse({
			email: rawEmail,
			password: rawPassword
		});

		if (!parsed.success) {
			return fail(400, {
				error: 'Periksa kembali email dan kata sandi Anda.',
				fieldErrors: zodFieldErrors(parsed.error),
				email: rawEmail
			});
		}

		const { data: authData, error: authError } = await locals.supabase.auth.signInWithPassword({
			email: parsed.data.email,
			password: parsed.data.password
		});

		if (authError || !authData.user) {
			return fail(401, {
				error: 'Email atau kata sandi tidak sesuai.',
				fieldErrors: {} as Record<string, string>,
				email: parsed.data.email
			});
		}

		const { data: profile, error: profileError } = await locals.supabase
			.from('profiles')
			.select('role')
			.eq('id', authData.user.id)
			.maybeSingle();

		if (profileError && isMissingRelationError(profileError)) {
			await locals.supabase.auth.signOut();
			return fail(503, {
				error:
					'Tabel database CMS (public.profiles) belum dibuat di Supabase. Jalankan file SQL supabase/setup_all_in_one.sql di Supabase SQL Editor terlebih dahulu.',
				fieldErrors: {} as Record<string, string>,
				email: parsed.data.email
			});
		}

		if (profileError && profileError.code === '42501') {
			await locals.supabase.auth.signOut();
			return fail(503, {
				error:
					'Izin akses tabel Supabase (GRANT SELECT/INSERT/UPDATE/DELETE untuk role anon & authenticated) belum diterapkan. Jalankan perintah GRANT di Supabase SQL Editor.',
				fieldErrors: {} as Record<string, string>,
				email: parsed.data.email
			});
		}

		if (profileError || !profile || (profile as { role: string }).role !== 'admin') {
			await locals.supabase.auth.signOut();
			return fail(403, {
				error: 'Akun ini tidak terdaftar sebagai administrator CMS GIN.',
				fieldErrors: {} as Record<string, string>,
				email: parsed.data.email
			});
		}

		const safeNext =
			nextParam.startsWith('/admin/') && !nextParam.startsWith('/admin/login')
				? nextParam
				: '/admin/dashboard';

		redirect(303, safeNext);
	}
};
