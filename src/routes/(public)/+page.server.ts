import { fail } from '@sveltejs/kit';
import type { Actions, PageServerLoad } from './$types';
import { testimonialPublicSchema, zodFieldErrors } from '#lib/schemas/cms.js';
import {
	getCompanyAboutData,
	getFeaturedHomeArticle,
	getPublishedBranches,
	getPublishedFaqs,
	getPublishedServices,
	getPublishedTestimonials,
	getSeoMetadata,
	getSiteSettings
} from '#lib/services/cms.server.js';

export const load: PageServerLoad = async ({ locals }) => {
	const [branches, aboutData, services, siteSettings, seo, faqs, testimonials, featuredArticle] =
		await Promise.all([
			getPublishedBranches(locals.supabase),
			getCompanyAboutData(locals.supabase),
			getPublishedServices(locals.supabase),
			getSiteSettings(locals.supabase),
			getSeoMetadata(locals.supabase, '/'),
			getPublishedFaqs(locals.supabase),
			getPublishedTestimonials(locals.supabase),
			getFeaturedHomeArticle(locals.supabase)
		]);

	const primaryValue =
		aboutData.values.find((v) => v.is_primary)?.title ??
		aboutData.values[0]?.title ??
		'Tumbuh bersama, belajar bersama, sejahtera bersama.';

	return {
		branches,
		companyProfile: aboutData.profile,
		primaryValue,
		services,
		siteSettings,
		seo,
		faqs,
		testimonials,
		featuredArticle
	};
};

export const actions: Actions = {
	submitTestimonial: async ({ request, locals }) => {
		const formData = await request.formData();

		const parsed = testimonialPublicSchema.safeParse({
			author_name: String(formData.get('author_name') ?? ''),
			role_or_branch: String(formData.get('role_or_branch') ?? ''),
			rating: formData.get('rating') ?? 5,
			message: String(formData.get('message') ?? '')
		});

		if (!parsed.success) {
			return fail(400, {
				testimonialError: 'Mohon periksa kembali isian testimoni Anda.',
				testimonialFieldErrors: zodFieldErrors(parsed.error)
			});
		}

		if (!locals.supabase) {
			return {
				testimonialSuccess:
					'Terima kasih! Testimoni Anda telah diterima dan akan ditinjau oleh admin.'
			};
		}

		const { error: insertError } = await locals.supabase.from('testimonials').insert({
			author_name: parsed.data.author_name,
			role_or_branch: parsed.data.role_or_branch,
			rating: parsed.data.rating,
			message: parsed.data.message,
			is_published: false
		});

		if (insertError) {
			return fail(500, {
				testimonialError: 'Gagal mengirim testimoni. Silakan coba beberapa saat lagi.'
			});
		}

		return {
			testimonialSuccess:
				'Terima kasih! Testimoni Anda telah diterima dan akan tampil setelah disetujui oleh admin.'
		};
	}
};
