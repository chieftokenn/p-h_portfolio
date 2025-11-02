import { createSupabaseServerClient } from "@/lib/supabase/server";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import Link from "next/link";
import { AeroBackground } from "@/components/aero/background";
import { ProjectHero } from "@/components/aero/project-hero";

export default async function ProjectPage({ params }: { params: Promise<{ slug: string }> }) {
	const { slug } = await params;
	const supabase = createSupabaseServerClient();
	const { data } = await supabase
		.from("projects")
		.select("title, summary, description_md, tech_stack, github_url, demo_url, project_images(url)")
		.eq("slug", slug)
		.single();

	if (!data) {
		return <div className="mx-auto max-w-3xl p-6">Projet introuvable.</div>;
	}

	return (
		<main className="relative mx-auto max-w-3xl p-6 space-y-6">
			<AeroBackground />
			<ProjectHero
				title={data.title}
				summary={data.summary}
				technologies={(data.tech_stack as string[] | null) ?? []}
				github={data.github_url}
				demo={data.demo_url}
				imageUrl={(data as any).project_images?.[0]?.url || null}
			/>
			<section className="rounded-xl border bg-card/70 p-6">
				<div className="prose max-w-none dark:prose-invert">
					{data.description_md ? (
						<ReactMarkdown remarkPlugins={[remarkGfm]}>{data.description_md}</ReactMarkdown>
					) : (
						<p className="text-sm text-muted-foreground">Aucune description détaillée pour le moment.</p>
					)}
				</div>
			</section>
		</main>
	);
}


