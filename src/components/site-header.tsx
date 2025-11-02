"use client";

import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import { createSupabaseBrowserClient } from "@/lib/supabase/client";
import { useEffect, useState } from "react";

export default function SiteHeader() {
	const supabase = createSupabaseBrowserClient();
	const [isAuthed, setIsAuthed] = useState<boolean>(false);

	useEffect(() => {
		supabase.auth.getUser().then(({ data }) => setIsAuthed(Boolean(data.user)));
	}, [supabase]);

	async function handleSignOut() {
		await supabase.auth.signOut();
		window.location.href = "/";
	}

	return (
		<header className="sticky top-0 z-40 w-full border-b bg-background/70 backdrop-blur supports-[backdrop-filter]:bg-background/60">
			<div className="mx-auto max-w-5xl px-6 h-14 flex items-center justify-between">
				<Link href="/" className="font-semibold tracking-tight">Paul-Henri OUWE • Portfolio</Link>
				<nav className="flex items-center gap-3">
					<Link href="/" className="text-sm text-muted-foreground hover:text-foreground">Accueil</Link>
					<a href="#contact" className="text-sm text-muted-foreground hover:text-foreground">Contact</a>
					<Link href="/admin" className="text-sm text-muted-foreground hover:text-foreground">Admin</Link>
					<Separator orientation="vertical" className="h-5" />
					{isAuthed ? (
						<Button variant="secondary" size="sm" onClick={handleSignOut}>Se déconnecter</Button>
					) : (
						<Link href="/login">
							<Button size="sm">Se connecter</Button>
						</Link>
					)}
				</nav>
			</div>
		</header>
	);
}


