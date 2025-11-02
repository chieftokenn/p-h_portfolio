"use client";

import { motion } from "framer-motion";
import { Badge } from "@/components/ui/badge";
import Link from "next/link";
import { Github } from "lucide-react";

type Props = {
	title: string;
	summary?: string | null;
	technologies?: string[] | null;
	github?: string | null;
	demo?: string | null;
  imageUrl?: string | null;
};

export function ProjectHero({ title, summary, technologies, github, demo, imageUrl }: Props) {
	return (
		<div className="relative overflow-hidden rounded-2xl border bg-card/70 p-8">
			{imageUrl && (
				<div className="absolute inset-0">
					<img src={imageUrl} alt="" className="h-full w-full object-cover opacity-35" />
					<div className="absolute inset-0 bg-gradient-to-b from-black/20 to-transparent" />
				</div>
			)}
			<motion.h1 className="text-3xl font-semibold" initial={{ y: 10, opacity: 0 }} animate={{ y: 0, opacity: 1 }}>
				{title}
			</motion.h1>
			{summary && (
				<motion.p className="mt-2 text-muted-foreground" initial={{ y: 10, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={{ delay: 0.05 }}>
					{summary}
				</motion.p>
			)}
			<div className="mt-4 flex flex-wrap items-center gap-3">
				{technologies?.map((t, i) => (
					<motion.span key={i} initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.06 + i * 0.04 }}>
						<Badge variant="secondary">{t}</Badge>
					</motion.span>
				))}
			</div>
			<div className="mt-4 flex gap-4">
				{github && (
					<Link href={github} className="inline-flex items-center gap-2 underline" target="_blank">
						<Github className="h-4 w-4" /> GitHub
					</Link>
				)}
				{demo && (
					<Link href={demo} className="underline" target="_blank">Démo</Link>
				)}
			</div>
		</div>
	);
}


