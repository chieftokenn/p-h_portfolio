import { NextResponse } from "next/server";
import { createSupabaseAdmin } from "@/lib/supabase/admin";
import { randomUUID } from "crypto";

const BUCKET = process.env.SUPABASE_STORAGE_BUCKET || "project-images";

export async function POST(request: Request, { params }: { params: { slug: string } }) {
	const slug = params.slug;
	const supabase = createSupabaseAdmin();

	// Find project id by slug
	const { data: project, error: projectErr } = await supabase
		.from("projects")
		.select("id")
		.eq("slug", slug)
		.single();
	if (projectErr || !project) {
		return NextResponse.json({ error: "Projet introuvable" }, { status: 404 });
	}

	const contentType = request.headers.get("content-type") || "";
	try {
		let imageBuffer: Buffer | null = null;
		let contentTypeOut = "image/png";

		if (contentType.includes("multipart/form-data")) {
			const form = await request.formData();
			const file = form.get("file") as File | null;
			if (!file) return NextResponse.json({ error: "file requis" }, { status: 400 });
			imageBuffer = Buffer.from(await file.arrayBuffer());
			contentTypeOut = file.type || "image/png";
		} else {
			const body = await request.json().catch(() => ({} as any));
			if (body?.dataUrl) {
				const { buffer, contentType: inferred } = dataUrlToBuffer(body.dataUrl);
				imageBuffer = buffer;
				contentTypeOut = inferred || contentTypeOut;
			} else if (body?.generate) {
				const prompt: string = body.prompt || `futuristic drone and avionics themed illustration, embedded systems, ${slug}`;
				const img = await generateImageViaReplicate(prompt);
				if (!img) return NextResponse.json({ error: "Generation échouée" }, { status: 500 });
				const res = await fetch(img);
				const arr = await res.arrayBuffer();
				imageBuffer = Buffer.from(arr);
				contentTypeOut = res.headers.get("content-type") || "image/png";
			} else {
				// Fallback: simple SVG
				const svg = basicSvgPlaceholder(slug);
				imageBuffer = Buffer.from(svg);
				contentTypeOut = "image/svg+xml";
			}
		}

		const path = `${slug}/${randomUUID()}` + (contentTypeOut.includes("svg") ? ".svg" : ".png");
		const { error: upErr } = await supabase.storage.from(BUCKET).upload(path, imageBuffer!, { contentType: contentTypeOut, upsert: true });
		if (upErr) return NextResponse.json({ error: upErr.message }, { status: 500 });
		const { data: publicUrl } = supabase.storage.from(BUCKET).getPublicUrl(path);

		const { error: insertErr } = await supabase.from("project_images").insert({ project_id: project.id, url: publicUrl.publicUrl, alt: slug, position: 0 });
		if (insertErr) return NextResponse.json({ error: insertErr.message }, { status: 500 });
		return NextResponse.json({ url: publicUrl.publicUrl });
	} catch (e: any) {
		return NextResponse.json({ error: e.message || "Erreur" }, { status: 500 });
	}
}

async function generateImageViaReplicate(prompt: string): Promise<string | null> {
	const token = process.env.REPLICATE_API_TOKEN;
	if (!token) return null;
	const resp = await fetch("https://api.replicate.com/v1/predictions", {
		method: "POST",
		headers: {
			"Authorization": `Token ${token}`,
			"Content-Type": "application/json",
		},
		body: JSON.stringify({
			version: "a4e2b8b1c0ed2d2c42a5a7b2e3d2f8b7b2a6c1f8f0e1d2c3b4a5a6b7c8d9e0f1", // placeholder version
			input: { prompt, steps: 24, guidance: 3.5, width: 1024, height: 576 }
		}),
	});
	if (!resp.ok) return null;
	const pred = await resp.json();
	// Poll until completed
	let status = pred.status as string;
	let output = pred.output as string[] | null;
	let url = pred.urls?.get as string;
	let tries = 0;
	while (status !== "succeeded" && status !== "failed" && tries < 30) {
		await new Promise((r) => setTimeout(r, 1500));
		const r = await fetch(url, { headers: { Authorization: `Token ${token}` } });
		const j = await r.json();
		status = j.status;
		output = j.output;
		tries++;
	}
	if (status === "succeeded" && output && output.length > 0) return output[0];
	return null;
}

function basicSvgPlaceholder(text: string): string {
	return `<?xml version="1.0" encoding="UTF-8"?>
<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="630">
  <defs>
    <linearGradient id="g" x1="0" x2="1" y1="0" y2="1">
      <stop stop-color="#38bdf8" offset="0%"/>
      <stop stop-color="#22d3ee" offset="100%"/>
    </linearGradient>
  </defs>
  <rect width="1200" height="630" fill="url(#g)"/>
  <text x="50%" y="50%" dominant-baseline="middle" text-anchor="middle" font-family="system-ui,Segoe UI,Roboto" font-weight="700" font-size="64" fill="rgba(255,255,255,.9)">${text}</text>
</svg>`;
}

function dataUrlToBuffer(dataUrl: string): { buffer: Buffer; contentType?: string } {
	const [meta, b64] = dataUrl.split(",");
	const match = meta.match(/^data:(.*?);base64$/);
	const contentType = match?.[1];
	return { buffer: Buffer.from(b64, "base64"), contentType };
}


