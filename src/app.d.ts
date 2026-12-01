import type { Session, SupabaseClient, User } from '@supabase/supabase-js';
import type { AdminProfile } from '#lib/types/cms.js';

declare global {
	namespace App {
		// interface Error {}
		interface Locals {
			supabase: SupabaseClient | null;
			supabaseUrl: string;
			supabasePublishableKey: string;
			isSupabaseConfigured: boolean;
			safeGetSession: () => Promise<{ session: Session | null; user: User | null }>;
			getAdminProfile: () => Promise<AdminProfile | null>;
		}
		// interface PageData {}
		// interface PageState {}
		// interface Platform {}
	}
}

export {};
