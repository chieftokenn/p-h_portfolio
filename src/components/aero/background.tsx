"use client";

import { motion } from "framer-motion";
import { cn } from "@/lib/utils";

export function AeroBackground({ className, showScan = false }: { className?: string; showScan?: boolean }) {
	return (
		<div className={cn("pointer-events-none absolute inset-0 -z-10 overflow-hidden", className)}>
			{/* Moving gradient light */}
			<motion.div
				className="absolute -top-32 left-1/2 h-80 w-80 -translate-x-1/2 rounded-full bg-sky-400/30 blur-3xl dark:bg-sky-500/20"
				animate={{ y: [0, 40, 0], opacity: [0.6, 1, 0.6] }}
				transition={{ duration: 10, repeat: Infinity, ease: "easeInOut" }}
			/>
            {/* Second drifting glow */}
            <motion.div
                className="absolute -bottom-24 right-10 h-72 w-72 rounded-full bg-cyan-400/25 blur-3xl dark:bg-cyan-500/15"
                animate={{ x: [0, -20, 0], y: [0, -30, 0], opacity: [0.4, 0.7, 0.4] }}
                transition={{ duration: 14, repeat: Infinity, ease: "easeInOut", delay: 0.3 }}
            />
            {/* Subtle rotating conic gradient */}
            <motion.div
                className="absolute left-1/3 top-1/3 h-[480px] w-[480px] -translate-x-1/2 -translate-y-1/2 rounded-full opacity-[0.10]"
                style={{ background: "conic-gradient(from 0deg, rgba(56,189,248,.6), rgba(34,211,238,.0) 40%, rgba(56,189,248,.6))" }}
                animate={{ rotate: 360 }}
                transition={{ duration: 60, repeat: Infinity, ease: "linear" }}
            />
			{/* Scan lines */}
			{showScan && (
				<motion.div
					className="absolute inset-0 bg-[repeating-linear-gradient(45deg,transparent,transparent_8px,rgba(14,165,233,0.08)_10px,transparent_12px)]"
					animate={{ backgroundPosition: ["0% 0%", "100% 100%"] }}
					transition={{ duration: 20, repeat: Infinity, ease: "linear" }}
				/>
			)}
		</div>
	);
}


