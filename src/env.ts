import { defineEnvVars } from '@sveltejs/kit/env';

export const variables = defineEnvVars({
	SUPABASE_URL: {
		public: false,
		schema: (value) => value?.trim() ?? ''
	},
	SUPABASE_ANON_KEY: {
		public: false,
		schema: (value) => value?.trim() ?? ''
	},
	PUBLIC_SUPABASE_URL: {
		public: true,
		schema: (value) => value?.trim() ?? ''
	},
	PUBLIC_SUPABASE_PUBLISHABLE_KEY: {
		public: true,
		schema: (value) => value?.trim() ?? ''
	},
	PUBLIC_SUPABASE_ANON_KEY: {
		public: true,
		schema: (value) => value?.trim() ?? ''
	},
	BACKEND_API_URL: {
		public: false,
		schema: (value) => value?.trim() || 'https://gadaiintira.com/api'
	},
	BACKEND_BASE_URL: {
		public: false,
		schema: (value) => value?.trim() || 'https://gadaiintira.com'
	}
});
