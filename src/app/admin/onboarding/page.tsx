"use client";

import { useState, useEffect } from "react";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Checkbox } from "@/components/ui/checkbox";
import { Label } from "@/components/ui/label";
import { toast } from "sonner";
import { createSupabaseBrowserClient } from "@/lib/supabase/client";
import { useRouter } from "next/navigation";
import { Progress } from "@/components/ui/progress";
import { motion, AnimatePresence } from "framer-motion";

const schema = z.object({
	title: z.string().min(2),
	slug: z.string().min(2).regex(/^[a-z0-9-]+$/),
	summary: z.string().optional(),
	tech_stack: z.string().optional(), // comma separated
	github_url: z.string().url().optional().or(z.literal("")),
	demo_url: z.string().url().optional().or(z.literal("")),
	notion_url: z.string().optional(),
	import_from_notion: z.boolean().default(false),
	image_mode: z.enum(["upload", "auto", "skip"]).default("auto"),
});

type FormValues = z.infer<typeof schema>;

export default function OnboardingPage() {
	const [stepIndex, setStepIndex] = useState(0);
	const form = useForm<FormValues>({
		resolver: zodResolver(schema),
		defaultValues: { import_from_notion: false },
	});

	const supabase = createSupabaseBrowserClient();
	const router = useRouter();

	const watchedImport = form.watch("import_from_notion");
	const watchedImageMode = form.watch("image_mode");
	const [file, setFile] = useState<File | null>(null);
	const [uploadPreview, setUploadPreview] = useState<string | null>(null);
	const [generatedDataUrl, setGeneratedDataUrl] = useState<string | null>(null);

	useEffect(() => {
		if (!file) {
			setUploadPreview(null);
			return;
		}
		const url = URL.createObjectURL(file);
		setUploadPreview(url);
		return () => URL.revokeObjectURL(url);
	}, [file]);
	const sequence = [
		"title",
		"slug",
		"summary",
		"tech_stack",
		"github_url",
		"demo_url",
		"import_from_notion",
		...(watchedImport ? ["notion_url"] : []),
		"image_mode",
		...(watchedImageMode === "upload" ? ["file"] : []),
	] as const;

	if (stepIndex > sequence.length - 1) {
		setStepIndex(sequence.length - 1);
	}

	async function onSubmit(values: FormValues) {
		try {
			const { data: auth } = await supabase.auth.getUser();
			if (!auth.user) {
				toast.error("Non autorisé. Connectez-vous.");
				return;
			}
			let description_md: string | null = null;
			let notion_page_id: string | null = null;
			if (values.import_from_notion && values.notion_url) {
				try {
					const res = await fetch("/api/notion", {
						method: "POST",
						headers: { "Content-Type": "application/json" },
						body: JSON.stringify({ notionUrl: values.notion_url }),
					});
					if (res.ok) {
						const j = await res.json();
						description_md = j.markdown ?? null;
						notion_page_id = j.pageId ?? null;
					} else {
						toast.warning("Import Notion indisponible, création sans contenu.");
					}
			} catch {}
			}
			const tech = values.tech_stack?.split(",").map((t) => t.trim()).filter(Boolean) ?? [];
			const { error } = await supabase.from("projects").insert({
				slug: values.slug,
				title: values.title,
				summary: values.summary || null,
				description_md,
				notion_page_id,
				tech_stack: tech,
				github_url: values.github_url || null,
				demo_url: values.demo_url || null,
			});
			if (error) throw error;
			// handle image after creation
			try {
				if (values.image_mode === "upload" && file) {
					const fd = new FormData();
					fd.append("file", file);
					await fetch(`/api/projects/${values.slug}/image`, { method: "POST", body: fd });
				} else if (values.image_mode === "auto") {
					let dataUrl = generatedDataUrl;
					if (!dataUrl) {
						const prompt = `${values.title}. ${values.summary || ""}. ${values.tech_stack || ""}. Drone, avionique, systèmes embarqués, style moderne.`;
						const r = await fetch(`/api/generate-image`, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ prompt }) });
						if (r.ok) {
							const j = await r.json();
							dataUrl = j.dataUrl;
						}
					}
					if (dataUrl) {
						await fetch(`/api/projects/${values.slug}/image`, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ dataUrl }) });
					}
				}
			} catch {}
			toast.success("Projet créé");
			router.push(`/projects/${values.slug}`);
		} catch (e: any) {
			toast.error(e.message || "Erreur lors de la création");
		}
	}

	const optionalFields = new Set(["summary", "tech_stack", "github_url", "demo_url", "notion_url"]);

	async function nextStep() {
		const field = sequence[stepIndex];
		if (!optionalFields.has(field)) {
			const valid = await form.trigger(field as any);
			if (!valid) return;
		}
		setStepIndex((i) => Math.min(i + 1, sequence.length - 1));
	}

	function prevStep() {
		setStepIndex((i) => Math.max(i - 1, 0));
	}

	const isLast = stepIndex === sequence.length - 1;

	return (
		<div className="max-w-xl">
			<h1 className="text-2xl font-semibold mb-2">Nouvel projet</h1>
			<p className="text-sm text-muted-foreground mb-4">Renseignez les informations pas à pas. Vous pourrez compléter plus tard.</p>
			<Progress value={((stepIndex + 1) / sequence.length) * 100} />
			<form onSubmit={form.handleSubmit(onSubmit)} className="mt-6 space-y-4">
				<AnimatePresence mode="wait" initial={false}>
					<motion.div key={sequence[stepIndex]} initial={{ y: 8, opacity: 0 }} animate={{ y: 0, opacity: 1 }} exit={{ y: -8, opacity: 0 }} transition={{ duration: 0.2 }} className="space-y-2">
						{sequence[stepIndex] === "title" && (
							<>
								<Label htmlFor="title">Titre</Label>
								<Input id="title" autoFocus {...form.register("title")} />
							</>
						)}
						{sequence[stepIndex] === "slug" && (
							<>
								<Label htmlFor="slug">Slug (ex: mon-projet)</Label>
								<Input id="slug" placeholder="mon-projet" {...form.register("slug")} />
							</>
						)}
						{sequence[stepIndex] === "summary" && (
							<>
								<Label htmlFor="summary">Résumé (optionnel)</Label>
								<Textarea id="summary" rows={4} {...form.register("summary")} />
							</>
						)}
						{sequence[stepIndex] === "tech_stack" && (
							<>
								<Label htmlFor="tech_stack">Tech stack (séparé par des virgules)</Label>
								<Input id="tech_stack" placeholder="C, C++, RTOS, STM32" {...form.register("tech_stack")} />
							</>
						)}
						{sequence[stepIndex] === "github_url" && (
							<>
								<Label htmlFor="github_url">GitHub (optionnel)</Label>
								<Input id="github_url" placeholder="https://github.com/..." {...form.register("github_url")} />
							</>
						)}
						{sequence[stepIndex] === "demo_url" && (
							<>
								<Label htmlFor="demo_url">Démo (optionnel)</Label>
								<Input id="demo_url" placeholder="https://..." {...form.register("demo_url")} />
							</>
						)}
						{sequence[stepIndex] === "import_from_notion" && (
							<div className="flex items-center space-x-2">
								<Checkbox id="import_from_notion" checked={watchedImport} onCheckedChange={(v) => form.setValue("import_from_notion", Boolean(v))} />
								<Label htmlFor="import_from_notion">Importer le contenu depuis Notion</Label>
							</div>
						)}
					{sequence[stepIndex] === "image_mode" && (
						<div className="space-y-2">
							<Label>Illustration du projet</Label>
							<div className="flex gap-3">
								<label className="flex items-center gap-2 text-sm">
									<input type="radio" value="auto" checked={watchedImageMode === "auto"} onChange={() => form.setValue("image_mode", "auto")} />
									<span>Générer automatiquement</span>
								</label>
								<label className="flex items-center gap-2 text-sm">
									<input type="radio" value="upload" checked={watchedImageMode === "upload"} onChange={() => form.setValue("image_mode", "upload")} />
									<span>Téléverser une image</span>
								</label>
								<label className="flex items-center gap-2 text-sm">
									<input type="radio" value="skip" checked={watchedImageMode === "skip"} onChange={() => form.setValue("image_mode", "skip")} />
									<span>Ignorer</span>
								</label>
							</div>
							{watchedImageMode === "auto" && (
								<div className="mt-2 space-y-2">
									<div className="aspect-[1200/630] w-full overflow-hidden rounded-lg border bg-muted">
										{generatedDataUrl ? (
											<img src={generatedDataUrl} alt="aperçu" className="h-full w-full object-cover" />
										) : (
											<div className="flex h-full items-center justify-center text-sm text-muted-foreground">Aucun aperçu pour le moment</div>
										)}
									</div>
									<div className="flex gap-2">
										<Button type="button" variant="secondary" onClick={async () => {
											const values = form.getValues();
											const prompt = `${values.title}. ${values.summary || ""}. ${values.tech_stack || ""}. Drone, avionique, systèmes embarqués, style moderne.`;
											const r = await fetch(`/api/generate-image`, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ prompt }) });
											if (r.ok) {
												const j = await r.json();
												setGeneratedDataUrl(j.dataUrl);
											} else {
												toast.error("Génération indisponible");
											}
										}}>Générer</Button>
										{generatedDataUrl && <Button type="button" variant="outline" onClick={() => setGeneratedDataUrl(null)}>Réinitialiser</Button>}
									</div>
								</div>
							)}
						</div>
					)}
					{sequence[stepIndex] === "file" && watchedImageMode === "upload" && (
						<div className="space-y-3">
							<Label htmlFor="file">Image du projet</Label>
							<input id="file" type="file" accept="image/*" onChange={(e) => setFile(e.target.files?.[0] || null)} />
							<p className="text-xs text-muted-foreground">PNG/JPG, recommandé 1200x630. L’upload réel se fera à la validation finale.</p>
							{uploadPreview && (
								<div className="aspect-[1200/630] w-full overflow-hidden rounded-lg border">
									<img src={uploadPreview} alt="aperçu" className="h-full w-full object-cover" />
								</div>
							)}
							<div className="flex gap-2">
								<Button type="button" onClick={nextStep} disabled={!file}>Utiliser cette image</Button>
								<Button type="button" variant="ghost" onClick={() => setFile(null)} disabled={!file}>Effacer</Button>
							</div>
						</div>
					)}
						{sequence[stepIndex] === "notion_url" && (
							<>
								<Label htmlFor="notion_url">URL ou ID de page Notion (optionnel)</Label>
								<Input id="notion_url" placeholder="https://www.notion.so/..." {...form.register("notion_url")} />
							</>
						)}
					</motion.div>
				</AnimatePresence>

				<div className="flex items-center justify-between pt-2">
					<Button type="button" variant="secondary" onClick={prevStep} disabled={stepIndex === 0}>Retour</Button>
					<div className="flex items-center gap-2">
						{optionalFields.has(sequence[stepIndex]) && (
							<Button type="button" variant="ghost" onClick={() => setStepIndex((i) => Math.min(i + 1, sequence.length - 1))}>Passer</Button>
						)}
						{isLast ? (
							<Button type="submit">Créer le projet</Button>
						) : (
							<Button type="button" onClick={nextStep}>Continuer</Button>
						)}
					</div>
				</div>
			</form>
		</div>
	);
}


