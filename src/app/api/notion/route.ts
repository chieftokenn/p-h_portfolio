import { NextResponse } from "next/server";
import { fetchNotionPageAsMarkdown } from "@/lib/notion";

export async function POST(request: Request) {
	try {
		const { notionUrl } = await request.json();
		if (!notionUrl) {
			return NextResponse.json({ error: "notionUrl requis" }, { status: 400 });
		}
		const res = await fetchNotionPageAsMarkdown(notionUrl);
		if (!res) {
			return NextResponse.json({ error: "Import Notion indisponible" }, { status: 400 });
		}
		return NextResponse.json(res);
	} catch (e: any) {
		return NextResponse.json({ error: e.message || "Erreur" }, { status: 500 });
	}
}


