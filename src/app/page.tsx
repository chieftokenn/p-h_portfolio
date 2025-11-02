import Link from "next/link";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { Mail, Linkedin, Github, FileDown } from "lucide-react";
import { AeroHero } from "@/components/aero/hero";
import { AeroBackground } from "@/components/aero/background";
import { MotionCard } from "@/components/ui/card-motion";

export default async function Home() {
	const supabase = createSupabaseServerClient();
	const { data } = await supabase
		.from("projects")
		.select("id, slug, title, summary, tech_stack, created_at, project_images(url)")
		.order("created_at", { ascending: false });

	return (
		<main className="relative space-y-10">
			<AeroBackground />
			<AeroHero className="mt-2" />
			<div className="grid gap-4 sm:grid-cols-2">
				{data?.map((p) => (
					<Link key={p.id} href={`/projects/${p.slug}`}>
						{/* Use alternative aviation tile for variety */}
						<div className="group">
							<div className="relative">
								<div className="absolute inset-0 rounded-xl bg-gradient-to-br from-sky-200/20 to-cyan-200/10 blur-xl transition-opacity group-hover:opacity-100 opacity-0 dark:from-sky-500/10 dark:to-cyan-500/10" />
							</div>
							<MotionCard>
								{(p as any).project_images?.[0]?.url && (
									<div className="absolute inset-0 overflow-hidden rounded-lg">
										<div className="absolute inset-0 bg-gradient-to-b from-black/20 to-black/0 z-10" />
										<img src={(p as any).project_images[0].url} alt="" className="absolute inset-0 h-full w-full object-cover opacity-45 group-hover:opacity-55 transition-opacity" />
									</div>
								)}
							<h2 className="text-xl font-medium">{p.title}</h2>
							{p.summary && <p className="text-sm text-muted-foreground mt-1 line-clamp-2">{p.summary}</p>}
							<div className="mt-3 flex flex-wrap gap-2">
								{(p.tech_stack as string[] | null)?.slice(0, 6).map((t, i) => (
									<Badge key={i} variant="secondary">{t}</Badge>
								))}
							</div>
						</MotionCard>
						</div>
					</Link>
				))}
				{!data?.length && (
					<div className="rounded-lg border p-6 text-sm text-muted-foreground">Aucun projet pour le moment. Rendez-vous sur l’onglet Admin pour créer votre premier projet.</div>
				)}
			</div>

			<section id="contact" className="rounded-xl border bg-card p-8">
				<h2 className="text-2xl font-semibold">Contact</h2>
				<p className="text-muted-foreground mt-2">Disponible pour missions en systèmes embarqués. N’hésitez pas à me contacter.</p>
				<div className="mt-4 flex flex-wrap gap-3">
					{process.env.NEXT_PUBLIC_CV_URL && (
						<a href={process.env.NEXT_PUBLIC_CV_URL} target="_blank" rel="noreferrer">
							<Button><FileDown className="mr-2 h-4 w-4" /> Voir mon CV</Button>
						</a>
					)}
					{process.env.NEXT_PUBLIC_LINKEDIN_URL && (
						<a href={process.env.NEXT_PUBLIC_LINKEDIN_URL} target="_blank" rel="noreferrer">
							<Button variant="secondary"><Linkedin className="mr-2 h-4 w-4" /> LinkedIn</Button>
						</a>
					)}
					{process.env.NEXT_PUBLIC_GITHUB_URL && (
						<a href={process.env.NEXT_PUBLIC_GITHUB_URL} target="_blank" rel="noreferrer">
							<Button variant="outline"><Github className="mr-2 h-4 w-4" /> GitHub</Button>
						</a>
					)}
					{process.env.NEXT_PUBLIC_CONTACT_EMAIL && (
						<a href={`mailto:${process.env.NEXT_PUBLIC_CONTACT_EMAIL}`}>
							<Button variant="ghost"><Mail className="mr-2 h-4 w-4" /> {process.env.NEXT_PUBLIC_CONTACT_EMAIL}</Button>
						</a>
					)}
				</div>
			</section>
		</main>
	);
}
