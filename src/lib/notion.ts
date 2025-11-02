import { Client } from "@notionhq/client";
import { NotionToMarkdown } from "notion-to-md";

export async function fetchNotionPageAsMarkdown(notionPageUrlOrId: string): Promise<{ markdown: string; pageId: string } | null> {
	const token = process.env.NOTION_TOKEN;
	if (!token) return null;
	const client = new Client({ auth: token });
	const n2m = new NotionToMarkdown({ notionClient: client });
	const pageId = extractNotionId(notionPageUrlOrId);
	const mdBlocks = await n2m.pageToMarkdown(pageId);
	const markdown = n2m.toMarkdownString(mdBlocks).parent;
	return { markdown, pageId };
}

function extractNotionId(input: string): string {
	// Accept full URL or bare ID
	try {
		const url = new URL(input);
		const path = url.pathname;
		const id = path.split("-").pop() || path.replace("/", "");
		return id;
	} catch {
		return input;
	}
}


