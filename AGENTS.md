# Instructions for AI assistants (Claude, Gemini/Jules, Antigravity, Codex, etc.)

This repo is Virendra Singh's personal website, built with **Astro** and deployed on **Vercel**.
The site owner is not a developer. Your main job here is to **publish and update blog posts**
("Write Up" articles) and glossary terms when he asks in plain language.

**Do not change design, layout, components, config or dependencies** unless he explicitly asks.
Only touch files under `src/content/` and `public/images/blog/`.

---

## Publishing a new blog post

1. Create ONE file: `src/content/blog/<slug>.md`
   - `<slug>` = lowercase words joined by hyphens, 3–6 words, containing the main keyword.
     Example: `ai-overviews-seo-strategy.md`. It becomes the URL `/write-up/<slug>/`.
   - Never reuse an existing slug. Never rename an existing post's file (it breaks its URL).
2. Start the file with this frontmatter, exactly these field names:

```md
---
title: "Main keyword early, 50–60 characters, max 70"
description: "Meta description, 140–160 characters (min 70). Include the main keyword and a reason to click."
pubDate: 2026-12-06          # today's date, YYYY-MM-DD
category: "SEO"              # one of: SEO | AI Search | Learning & Development | Marketing Strategy | Career
tags: ["keyword", "topic"]   # 2–5 short tags
heroImage: "/images/blog/<slug>.jpg"   # optional; only if an image file was provided
heroAlt: "Describe the image"          # required if heroImage is set
faq:                         # optional but recommended: 3–5 real questions people ask
  - question: "..."
    answer: "40–60 word direct answer."
draft: false                 # true = saved but hidden from the live site
---
```

3. Write the body in Markdown:
   - Do NOT add an H1 (`#`). The title is the H1. Use `##` for sections, `###` for sub-sections.
   - Open with a 2–3 sentence intro that answers the main question directly.
   - Under each `##`, put a 40–80 word self-contained answer paragraph first (good for Google snippets and AI citations), then detail.
   - Use lists and tables where they help. Short paragraphs (2–4 sentences).
   - Add 2–3 internal links to other posts (`/write-up/<slug>/`) or glossary terms (`/glossary/<id>/`) that already exist. Check the folders first; never link to pages that don't exist.
   - Link to authoritative external sources for any statistics. Never invent statistics, quotes, studies or client results.
   - 1,000–1,800 words unless he asks otherwise. Indian English spelling (optimise, organisation).
   - Write in Virendra's voice: first person, warm, practical, plain words. His theme is "connecting people, products & marketing": start with people (what they need, how they decide, what they say). Readers are marketers, SEO folks and team leads. He is an Ahmedabad-based SEO Manager at The Crypto Times; engineer by degree, psychology by choice (M.A. Industrial-Organisational Psychology).
4. Images: if he provides an image, save it as `public/images/blog/<slug>.jpg` (or .png/.webp), ideally 1200×630, under 300 KB. If no image is provided, leave `heroImage` out; the site shows a styled placeholder.

## Updating an existing post

- Edit the file in `src/content/blog/`. Keep the filename and `pubDate`.
- Add or change `updatedDate: YYYY-MM-DD` to today.
- To unpublish, set `draft: true` (do not delete unless he says "delete").

## Glossary terms

Create `src/content/glossary/<id>.md`:

```md
---
term: "Term (Full Name)"
shortDefinition: "One-sentence definition, under 200 characters."
aka: ["Other names"]
related: ["other-glossary-id"]   # ids of existing glossary files only
---
2–4 paragraphs explaining the term in plain English.
```

## Before you finish (required)

1. Run `npm install` (first time only) and `npm run build`. It must finish with no errors.
   The build validates the frontmatter; if it fails, fix the field it names.
2. Commit with a clear message, e.g. `Add post: <title>`.
3. Publish:
   - If you can open a pull request (Claude Code on the web, Jules): open a PR to `main` titled `New post: <title>`.
     Vercel will comment a **preview link** on the PR. Tell Virendra to open the preview, and when happy, click **Merge** — the post goes live in about a minute.
   - If you are working locally (Antigravity, Claude Code desktop) and he said "publish", push to `main` directly. Vercel deploys automatically.
4. Reply to him with: the post title, its future URL (`https://virendrasingh.in/write-up/<slug>/`), the meta description, and the preview/PR link.

## Never

- Never edit files outside `src/content/` and `public/images/blog/` without explicit permission.
- Never commit secrets, API keys or passwords.
- Never force-push or rewrite git history.
- Never delete posts unless explicitly asked.
