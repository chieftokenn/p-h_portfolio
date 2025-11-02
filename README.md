# Portfolio Systèmes Embarqués (Next.js + Supabase + Notion)

## Démarrage

1. Créez un projet Supabase et récupérez `URL` et `anon key`.
2. Créez un fichier `.env.local` à la racine avec:

```
NEXT_PUBLIC_SUPABASE_URL=...
NEXT_PUBLIC_SUPABASE_ANON_KEY=...
NOTION_TOKEN=... # token d'intégration Notion (optionnel)
NEXT_PUBLIC_SITE_URL=http://localhost:3000
ADMIN_EMAILS=you@example.com
```

3. Appliquez le schéma SQL dans Supabase (onglet SQL): `supabase/schema.sql`.
4. Lancez le projet:

```
npm run dev
```

## Flux d'édition
- Connectez-vous via `/login` (GitHub ou email).
- Ajoutez un projet via `/admin/onboarding`.
- Optionnel: importez le contenu d'une page Notion (URL ou ID) -> stocké en Markdown.

## Structure
- `src/app` pages et routes
- `src/lib/supabase` clients SSR/CSR
- `src/lib/notion.ts` import Notion -> Markdown
- `src/types/project.ts` types

## Personnalisation
- UI basée sur shadcn/ui + Tailwind v4
- Ajoutez d'autres champs ou étapes dans `admin/onboarding/page.tsx`

This is a [Next.js](https://nextjs.org) project bootstrapped with [`create-next-app`](https://nextjs.org/docs/app/api-reference/cli/create-next-app).

## Getting Started

First, run the development server:

```bash
npm run dev
# or
yarn dev
# or
pnpm dev
# or
bun dev
```

Open [http://localhost:3000](http://localhost:3000) with your browser to see the result.

You can start editing the page by modifying `app/page.tsx`. The page auto-updates as you edit the file.

This project uses [`next/font`](https://nextjs.org/docs/app/building-your-application/optimizing/fonts) to automatically optimize and load [Geist](https://vercel.com/font), a new font family for Vercel.

## Learn More

To learn more about Next.js, take a look at the following resources:

- [Next.js Documentation](https://nextjs.org/docs) - learn about Next.js features and API.
- [Learn Next.js](https://nextjs.org/learn) - an interactive Next.js tutorial.

You can check out [the Next.js GitHub repository](https://github.com/vercel/next.js) - your feedback and contributions are welcome!

## Deploy on Vercel

The easiest way to deploy your Next.js app is to use the [Vercel Platform](https://vercel.com/new?utm_medium=default-template&filter=next.js&utm_source=create-next-app&utm_campaign=create-next-app-readme) from the creators of Next.js.

Check out our [Next.js deployment documentation](https://nextjs.org/docs/app/building-your-application/deploying) for more details.
