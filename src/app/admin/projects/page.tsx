"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { createSupabaseBrowserClient } from "@/lib/supabase/client";
import { toast } from "sonner";

type Row = {
	id: string;
	slug: string;
	title: string;
	summary: string | null;
};

export default function AdminProjectsPage() {
	const supabase = createSupabaseBrowserClient();
	const [rows, setRows] = useState<Row[]>([]);
	const [loading, setLoading] = useState(true);

	useEffect(() => {
		(async () => {
			const { data, error } = await supabase
				.from("projects")
				.select("id, slug, title, summary")
				.order("updated_at", { ascending: false });
			if (error) toast.error(error.message);
			setRows(data || []);
			setLoading(false);
		})();
	}, [supabase]);

	async function remove(row: Row) {
		if (!confirm(`Supprimer "${row.title}" ?`)) return;
		const { error } = await supabase.from("projects").delete().eq("id", row.id);
		if (error) return toast.error(error.message);
		setRows((r) => r.filter((x) => x.id !== row.id));
		toast.success("Projet supprimé");
	}

	return (
		<div className="space-y-4">
			<h1 className="text-2xl font-semibold">Projets</h1>
			<div className="flex gap-2">
				<Link href="/admin/onboarding"><Button>Nouveau projet</Button></Link>
			</div>
			<div className="divide-y rounded-lg border">
				{loading && <div className="p-4 text-sm text-muted-foreground">Chargement…</div>}
				{!loading && rows.length === 0 && <div className="p-4 text-sm text-muted-foreground">Aucun projet</div>}
				{rows.map((r) => (
					<div key={r.id} className="flex items-center justify-between gap-3 p-4">
						<div>
							<div className="font-medium">{r.title}</div>
							<div className="text-xs text-muted-foreground">/{r.slug}</div>
						</div>
						<div className="flex gap-2">
							<Link href={`/admin/projects/${r.slug}/edit`}><Button variant="secondary">Modifier</Button></Link>
							<Button variant="destructive" onClick={() => remove(r)}>Supprimer</Button>
						</div>
					</div>
				))}
			</div>
		</div>
	);
}


