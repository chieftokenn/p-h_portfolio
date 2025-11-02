export type ProjectRecord = {
	id: string;
	slug: string;
	title: string;
	summary: string | null;
	description_md: string | null; // markdown from Notion
	notion_page_id: string | null;
	tech_stack: string[]; // array of tags
	github_url: string | null;
	demo_url: string | null;
	created_at: string;
	updated_at: string;
};


