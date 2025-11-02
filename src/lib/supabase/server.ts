import { createServerClient, type CookieOptions } from "@supabase/ssr";

export function createSupabaseServerClient() {
	return createServerClient(
		process.env.NEXT_PUBLIC_SUPABASE_URL!,
		process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
		{
			cookies: {
				get() {
					return undefined;
				},
				set(_name: string, _value: string, _options: CookieOptions) {
					// no-op in server components without cookie write access
				},
				remove(_name: string, _options: CookieOptions) {
					// no-op
				},
			},
		}
	);
}


