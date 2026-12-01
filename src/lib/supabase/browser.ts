import { createBrowserClient } from '@supabase/ssr';
import type { SupabaseClient } from '@supabase/supabase-js';

let browserClient: SupabaseClient | null = null;

export function createSupabaseBrowserClient(
	supabaseUrl: string,
	publishableKey: string
): SupabaseClient | null {
	if (!supabaseUrl || !publishableKey) {
		return null;
	}

	if (!browserClient) {
		browserClient = createBrowserClient(supabaseUrl, publishableKey);
	}

	return browserClient;
}
