"use client";

import { ReactNode, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { createSupabaseBrowserClient } from "@/lib/supabase/client";
import { getAdminEmails } from "@/lib/env";

export default function AdminLayout({ children }: { children: ReactNode }) {
	const router = useRouter();
	const supabase = createSupabaseBrowserClient();
	const [ready, setReady] = useState(false);

	useEffect(() => {
		async function check() {
			const { data } = await supabase.auth.getUser();
			const user = data.user;
			if (!user) {
				router.replace("/login");
				return;
			}
			const admins = getAdminEmails();
			if (admins.length > 0 && !admins.includes(user.email?.toLowerCase() || "")) {
				router.replace("/");
				return;
			}
			setReady(true);
		}
		check();
	// eslint-disable-next-line react-hooks/exhaustive-deps
	}, []);

	if (!ready) {
		return <div className="p-6 text-sm text-muted-foreground">Vérification des droits…</div>;
	}

	return <div className="p-6">{children}</div>;
}


