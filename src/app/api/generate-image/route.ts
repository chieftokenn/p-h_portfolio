import { NextResponse } from "next/server";
import OpenAI from "openai";

export async function POST(request: Request) {
	try {
		const { prompt, width = 1200, height = 630 } = await request.json();
		if (!prompt) return NextResponse.json({ error: "prompt requis" }, { status: 400 });
		const key = process.env.OPENAI_API_KEY;
		if (!key) return NextResponse.json({ error: "OPENAI_API_KEY manquant" }, { status: 400 });
		const client = new OpenAI({ apiKey: key });
		const res = await client.images.generate({
			model: "gpt-image-1",
			prompt,
			size: `${width}x${height}`,
			quality: "high",
		});
		const b64 = res.data?.[0]?.b64_json;
		if (!b64) return NextResponse.json({ error: "Generation failed" }, { status: 500 });
		const dataUrl = `data:image/png;base64,${b64}`;
		return NextResponse.json({ dataUrl });
	} catch (e: any) {
		return NextResponse.json({ error: e.message || "Erreur" }, { status: 500 });
	}
}


