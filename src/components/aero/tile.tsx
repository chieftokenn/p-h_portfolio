"use client";

import { motion, useMotionValue, useTransform } from "framer-motion";
import { cn } from "@/lib/utils";
import { ReactNode, useRef } from "react";

type Props = {
	children: ReactNode;
	className?: string;
};

export function AeroTile({ children, className }: Props) {
	const ref = useRef<HTMLDivElement>(null);
	const mx = useMotionValue(0);
	const my = useMotionValue(0);
	const rotateX = useTransform(my, [-50, 50], [8, -8]);
	const rotateY = useTransform(mx, [-50, 50], [-8, 8]);

	function onMouseMove(e: React.MouseEvent<HTMLDivElement>) {
		const rect = ref.current?.getBoundingClientRect();
		if (!rect) return;
		const x = e.clientX - rect.left - rect.width / 2;
		const y = e.clientY - rect.top - rect.height / 2;
		mx.set(Math.max(-50, Math.min(50, x / 4)));
		my.set(Math.max(-50, Math.min(50, y / 4)));
	}

	return (
		<motion.div
			ref={ref}
			style={{ rotateX, rotateY, transformStyle: "preserve-3d" }}
			onMouseMove={onMouseMove}
			whileHover={{ y: -4 }}
			transition={{ type: "spring", stiffness: 250, damping: 18 }}
			className={cn("relative rounded-xl border bg-card/80 p-5 backdrop-blur", className)}
		>
			{/* animated gradient border */}
			<motion.div
				aria-hidden
				className="pointer-events-none absolute -inset-px rounded-xl"
				style={{
					background:
						"conic-gradient(from 0deg, rgba(56,189,248,.5), rgba(34,211,238,.5), rgba(56,189,248,.5))",
				}}
				initial={{ opacity: 0 }}
				whileHover={{ opacity: 1, rotate: 20 }}
				transition={{ duration: 0.6 }}
			/>
			<div className="relative z-10">
				{children}
			</div>
		</motion.div>
	);
}
