"use client";

import { motion, type HTMLMotionProps } from "framer-motion";
import { cn } from "@/lib/utils";

export function MotionCard({ className, ...props }: HTMLMotionProps<"div">) {
	return (
		<motion.div
			whileHover={{ y: -4, scale: 1.01 }}
			whileTap={{ scale: 0.99 }}
			initial={{ opacity: 0, y: 10 }}
			whileInView={{ opacity: 1, y: 0 }}
			viewport={{ once: true, amount: 0.3 }}
			transition={{ duration: 0.3 }}
			className={cn("rounded-lg border p-4 bg-card/80 backdrop-blur", className)}
			{...props}
		/>
	);
}


