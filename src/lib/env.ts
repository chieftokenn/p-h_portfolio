import { z } from "zod";

// Optional full schema (not required at runtime unless explicitly used)
const fullSchema = z.object({
	NEXT_PUBLIC_SUPABASE_URL: z.string().url(),
	NEXT_PUBLIC_SUPABASE_ANON_KEY: z.string().min(10),
	NOTION_TOKEN: z.string().min(10).optional(),
	ADMIN_EMAILS: z.string().optional(), // comma-separated
});

export type FullEnv = z.infer<typeof fullSchema>;

export function getEnv(): FullEnv {
	const parsed = fullSchema.safeParse(process.env);
	if (!parsed.success) {
		const issues = parsed.error.issues.map((i) => `${i.path.join(".")}: ${i.message}`).join(", ");
		throw new Error(`Invalid environment variables: ${issues}`);
	}
	return parsed.data;
}

// Lightweight accessor for admin emails that does NOT require Supabase env vars
export function getAdminEmails(): string[] {
	const adminSchema = z.object({ ADMIN_EMAILS: z.string().optional() });
	const { ADMIN_EMAILS } = adminSchema.parse(process.env);
	return ADMIN_EMAILS ? ADMIN_EMAILS.split(",").map((e) => e.trim().toLowerCase()).filter(Boolean) : [];
}


