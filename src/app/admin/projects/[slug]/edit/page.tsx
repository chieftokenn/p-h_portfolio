"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { createSupabaseBrowserClient } from "@/lib/supabase/client";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";

export default function EditProject({ params }: { params: { slug: string } }) {
	const router = useRouter();
	const supabase = createSupabaseBrowserClient();
	const [loading, setLoading] = useState(true);
	const [id, setId] = useState<string>("");
	const [title, setTitle] = useState("");
	const [slug, setSlug] = useState("");
	const [summary, setSummary] = useState("");
	const [techStack, setTechStack] = useState("");
	const [githubUrl, setGithubUrl] = useState("");
	const [demoUrl, setDemoUrl] = useState("");

	useEffect(() => {
		(async () => {
			const slugParam = String(params.slug || "");
			const { data, error } = await supabase
				.from("projects")
				.select("id, title, slug, summary, tech_stack, github_url, demo_url")
				.eq("slug", slugParam)
				.maybeSingle();
			if (error || !data) {
				toast.error(error?.message || "Introuvable");
				return;
			}
			setId(data.id);
			setTitle(data.title);
			setSlug(data.slug);
			setSummary(data.summary || "");
			setTechStack(((data.tech_stack as string[]) || []).join(", "));
			setGithubUrl(data.github_url || "");
			setDemoUrl(data.demo_url || "");
			setLoading(false);
		})();
	}, [params.slug, supabase]);

	async function save() {
		const tech = techStack.split(",").map((t) => t.trim()).filter(Boolean);
		const { error } = await supabase
			.from("projects")
			.update({ title, slug, summary: summary || null, tech_stack: tech, github_url: githubUrl || null, demo_url: demoUrl || null })
			.eq("id", id);
		if (error) return toast.error(error.message);
		toast.success("Modifications enregistrées");
		router.push(`/projects/${slug}`);
	}

	async function remove() {
		if (!confirm("Supprimer ce projet ?")) return;
		const { error } = await supabase.from("projects").delete().eq("id", id);
		if (error) return toast.error(error.message);
		toast.success("Projet supprimé");
		router.push("/admin/projects");
	}

	if (loading) return <div className="p-6 text-sm text-muted-foreground">Chargement…</div>;

	return (
		<div className="max-w-xl space-y-4">
			<h1 className="text-2xl font-semibold">Modifier le projet</h1>
			<div className="space-y-2">
				<Label htmlFor="title">Titre</Label>
				<Input id="title" value={title} onChange={(e) => setTitle(e.target.value)} />
			</div>
			<div className="space-y-2">
				<Label htmlFor="slug">Slug</Label>
				<Input id="slug" value={slug} onChange={(e) => setSlug(e.target.value)} />
			</div>
			<div className="space-y-2">
				<Label htmlFor="summary">Résumé</Label>
				<Textarea id="summary" rows={4} value={summary} onChange={(e) => setSummary(e.target.value)} />
			</div>
			<div className="space-y-2">
				<Label htmlFor="tech">Tech stack</Label>
				<Input id="tech" value={techStack} onChange={(e) => setTechStack(e.target.value)} placeholder="C, C++, RTOS, STM32" />
			</div>
			<div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
				<div className="space-y-2">
					<Label htmlFor="github">GitHub</Label>
					<Input id="github" value={githubUrl} onChange={(e) => setGithubUrl(e.target.value)} placeholder="https://github.com/..." />
				</div>
				<div className="space-y-2">
					<Label htmlFor="demo">Démo</Label>
					<Input id="demo" value={demoUrl} onChange={(e) => setDemoUrl(e.target.value)} placeholder="https://..." />
				</div>
			</div>
			<div className="flex items-center gap-3 pt-2">
				<Button onClick={save}>Enregistrer</Button>
				<Button variant="secondary" onClick={() => router.push("/admin/projects")}>Annuler</Button>
				<div className="flex-1" />
				<Button variant="destructive" onClick={remove}>Supprimer</Button>
			</div>
		</div>
	);
}


