import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';

// Blog posts live in src/content/blog/<slug>.mdoc (Markdoc = Markdown + content blocks).
// They are written either in the blog editor at /virendrast_editor (keystatic.config.tsx) or by an AI agent (AGENTS.md).
// Older plain .md posts still work. Keep this schema in sync with keystatic.config.tsx.
const blog = defineCollection({
  loader: glob({ pattern: '**/*.{md,mdoc}', base: './src/content/blog' }),
  schema: z.object({
    title: z.string().max(70),
    description: z.string().min(70).max(160),
    pubDate: z.coerce.date(),
    updatedDate: z.preprocess((v) => (v === '' || v === null ? undefined : v), z.coerce.date().optional()),
    category: z.enum(['SEO', 'AI Search', 'Learning & Development', 'Marketing Strategy', 'Career']),
    tags: z.array(z.string()).default([]),
    heroImage: z.string().nullish().transform((v) => v || undefined),
    heroAlt: z.string().nullish().transform((v) => v || undefined),
    featured: z.boolean().default(false),
    faq: z
      .array(z.object({ question: z.string(), answer: z.string() }))
      .optional(),
    draft: z.boolean().default(false),
    // Optional SEO overrides (the "SEO settings" group in the editor)
    seo: z
      .object({
        metaTitle: z.string().max(60).nullish().transform((v) => v || undefined),
        ogImage: z.string().nullish().transform((v) => v || undefined),
        canonical: z.string().url().nullish().or(z.literal('')).transform((v) => v || undefined),
        noindex: z.boolean().default(false),
      })
      .default({ noindex: false }),
  }),
});

const glossary = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/glossary' }),
  schema: z.object({
    term: z.string(),
    shortDefinition: z.string().max(200),
    aka: z.array(z.string()).default([]),
    related: z.array(z.string()).default([]),
  }),
});

export const collections = { blog, glossary };
