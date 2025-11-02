import Link from "next/link";
import { Button } from "@/components/ui/button";

export default function AdminIndex() {
	return (
		<div className="space-y-4">
			<h1 className="text-2xl font-semibold">Admin</h1>
			<div className="flex gap-2">
				<Link href="/admin/onboarding"><Button>Nouveau projet</Button></Link>
				<Link href="/admin/projects"><Button variant="secondary">Gérer les projets</Button></Link>
			</div>
		</div>
	);
}


