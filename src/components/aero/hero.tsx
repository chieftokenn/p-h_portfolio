"use client";

import { motion, useMotionValue, animate, useAnimationFrame } from "framer-motion";
import { cn } from "@/lib/utils";
import { Plane, Radar } from "lucide-react";
import { useEffect, useRef } from "react";

export function AeroHero({ className }: { className?: string }) {
    const svgRef = useRef<SVGSVGElement | null>(null);
    const pathRef = useRef<SVGPathElement | null>(null);
    const progress = useMotionValue(0);
    const x = useMotionValue(0);
    const y = useMotionValue(0);
    const rotate = useMotionValue(0);

    useEffect(() => {
        const controls = animate(progress, 1, {
            duration: 8,
            repeat: Infinity,
            repeatType: "reverse",
            ease: "easeInOut",
        });
        return () => controls.stop();
    }, [progress]);

    useAnimationFrame(() => {
        const path = pathRef.current;
        const svg = svgRef.current;
        if (!path || !svg) return;
        const length = path.getTotalLength();
        const l = progress.get() * length;
        const p = path.getPointAtLength(l);
        const p2 = path.getPointAtLength(Math.min(l + 1, length));
        const rect = svg.getBoundingClientRect();
        const vb = svg.viewBox.baseVal;
        const scaleX = rect.width / vb.width;
        const scaleY = rect.height / vb.height;
        x.set(p.x * scaleX);
        y.set(p.y * scaleY);
        const angle = Math.atan2(p2.y - p.y, p2.x - p.x) * (180 / Math.PI);
        rotate.set(angle);
    });
	return (
		<div className={cn("relative overflow-hidden rounded-2xl border bg-gradient-to-b from-sky-50 to-white dark:from-sky-950/30 dark:to-transparent", className)}>
			{/* Background accents */}
			<motion.div
				className="pointer-events-none absolute -top-24 -right-24 h-72 w-72 rounded-full bg-sky-300/40 blur-3xl dark:bg-sky-500/20"
				initial={{ opacity: 0, scale: 0.8 }}
				animate={{ opacity: 1, scale: 1 }}
				transition={{ duration: 1.2 }}
			/>
			<motion.div
				className="pointer-events-none absolute -bottom-24 -left-24 h-80 w-80 rounded-full bg-cyan-300/40 blur-3xl dark:bg-cyan-400/20"
				initial={{ opacity: 0, scale: 0.8 }}
				animate={{ opacity: 1, scale: 1 }}
				transition={{ duration: 1.2, delay: 0.15 }}
			/>

			<div className="relative z-10 grid gap-6 p-10 md:grid-cols-2 md:gap-10 md:p-14">
				<div className="space-y-4">
					<motion.div initial={{ y: 12, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={{ duration: 0.6 }}>
						<span className="inline-flex items-center gap-2 rounded-full border bg-background/60 px-3 py-1 text-xs text-muted-foreground backdrop-blur">
							<Radar className="h-3.5 w-3.5" /> Systèmes embarqués • Drones & Avionique
						</span>
					</motion.div>
					<motion.h1 className="text-3xl font-semibold leading-tight md:text-4xl" initial={{ y: 10, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={{ duration: 0.6, delay: 0.05 }}>
						Conception et intégration de solutions embarquées pour l’aéronautique
					</motion.h1>
					<motion.p className="text-muted-foreground" initial={{ y: 10, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={{ duration: 0.6, delay: 0.1 }}>
						Du prototypage RTOS à l’optimisation bas niveau, navigation, télémétrie et liaisons radio.
					</motion.p>
				</div>
                <div className="relative h-48 md:h-auto">
					{/* Flight path */}
                    <svg ref={svgRef} className="absolute inset-0 h-full w-full" viewBox="0 0 600 300" aria-hidden>
						<defs>
							<linearGradient id="grad" x1="0" x2="1" y1="0" y2="0">
								<stop offset="0%" stopColor="#38bdf8" />
								<stop offset="100%" stopColor="#22d3ee" />
							</linearGradient>
						</defs>
                        <path ref={pathRef} d="M 20 220 C 180 100, 260 100, 420 220 S 560 260, 580 140" fill="none" stroke="url(#grad)" strokeWidth="3" strokeLinecap="round" className="opacity-60" />
					</svg>
					{/* Plane icon animating along the path */}
                    <motion.div className="absolute" style={{ x, y, rotate }}>
                        <Plane className="h-6 w-6 text-sky-500 drop-shadow" />
                    </motion.div>
				</div>
			</div>
		</div>
	);
}
