"use client";

import { createSupabaseBrowserClient } from "@/lib/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useEffect } from "react";
import { useRouter } from "next/navigation";

export default function LoginPage() {
	const supabase = createSupabaseBrowserClient();
	const router = useRouter();

	useEffect(() => {
		supabase.auth.getUser().then(({ data }) => {
			if (data.user) router.replace("/admin");
		});
	}, [router, supabase]);

	async function signInWithGithub() {
		await supabase.auth.signInWithOAuth({
			provider: "github",
			options: { redirectTo: `${process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000"}/admin` },
		});
	}

	async function signInWithEmail(formData: FormData) {
		const email = String(formData.get("email") || "");
		await supabase.auth.signInWithOtp({
			email,
			options: { emailRedirectTo: `${process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000"}/admin` },
		});
	}

	return (
		<div className="mx-auto max-w-md p-6 space-y-6">
			<h1 className="text-2xl font-semibold">Admin - Connexion</h1>
			<form action={signInWithEmail} className="space-y-3">
				<Label htmlFor="email">Email</Label>
				<Input id="email" name="email" type="email" placeholder="you@example.com" required />
				<Button type="submit" className="w-full">Envoyer le lien magique</Button>
			</form>
			<Button onClick={signInWithGithub} variant="secondary" className="w-full">Se connecter avec GitHub</Button>
		</div>
	);
}


