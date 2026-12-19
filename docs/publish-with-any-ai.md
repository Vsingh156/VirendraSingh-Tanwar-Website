# Publish a blog post with any AI assistant

This file works on its own. **Give it to any AI assistant** (ChatGPT, Gemini, Claude, Grok, Copilot, Perplexity…) and it will know
how this website works and how to help you publish a post.

- **Attach or paste this file** into the chat, or
- if the assistant can browse the web, give it this link:
  `https://raw.githubusercontent.com/Vsingh156/VirendraSingh-Tanwar-Website/main/docs/publish-with-any-ai.md`

Then say, for example: *“Read this file. Help me publish a blog post about how AI Overviews change SEO reporting.”*

Part 1 is for you (the person). Part 2 is for the AI assistant.

---

# Part 1 — For you: pick a way to publish

| | Way A: chatbot + blog editor | Way B: AI agent connected to GitHub | Way C: GitHub website |
|---|---|---|---|
| **Effort** | Easiest | Hands-off | Manual backup |
| **AI needed** | Any free chatbot | An agent that can open pull requests | Any free chatbot (optional) |
| **Where you publish** | `www.virendrasingh.in/virendrast_editor` | You click **Merge** on GitHub | You click **Commit** on GitHub |
| **Needs** | GitHub account with Write access | Same + connect the agent to GitHub | GitHub account with Write access |

**Before any of these (one time):** you need a free GitHub account, and the site owner (`Vsingh156`) must invite you: repo → **Settings → Collaborators → Add people** → your username → **Write**. Accept the invitation email. You do **not** need a Vercel account: Vercel publishes automatically whenever GitHub changes.

## Way A: chatbot writes, you publish in the blog editor (recommended)

1. In any chatbot, attach this file and ask for a post, e.g. *“Write a blog post about X following this file. Give me the fields for the editor.”*
2. The assistant replies with **Title, URL slug, Meta description, Category, Tags, Cover image alt text, FAQ** and the **Article**.
3. Open **https://www.virendrasingh.in/virendrast_editor** → **Sign in with GitHub** → **Blog posts (Write Up)** → **Add**.
4. Copy the **Article** (the chatbot's Copy button is fine) and paste it into the big writing area. Headings, bold, lists, links and tables keep their formatting.
5. Copy each field into the matching box on the right. Upload a cover image if you have one.
6. Add extras with the **+** button if you like (images, YouTube, buttons, callouts…). See [blog-editor-guide.md](blog-editor-guide.md).
7. Click **Create**. The post is live in about a minute at `https://www.virendrasingh.in/write-up/<slug>/`.

## Way B: an AI agent writes and publishes for you

These assistants can work directly on the GitHub repository and open a **pull request** (a proposed change you approve):

| Assistant | Where | How to connect |
|---|---|---|
| ChatGPT | Codex (in ChatGPT) | Connect your GitHub account when asked, choose `Vsingh156/VirendraSingh-Tanwar-Website` |
| Gemini | Jules (jules.google) | Sign in with Google, connect GitHub, choose the repo |
| Claude | Claude Code on the web (claude.ai/code) | Connect GitHub, choose the repo |
| GitHub | Copilot coding agent | Assign an issue to Copilot in the repo |

(Menu names change over time; each tool walks you through connecting GitHub the first time.)

1. Ask: *“Follow AGENTS.md. Write and publish a blog post about X. Open a pull request.”* Attach images if you have them.
2. The agent writes the post, checks it, and opens a pull request on GitHub.
3. On the pull request, **Vercel** adds a comment with a **Preview** link. Open it and read the post as it will appear. (If the preview asks you to log in to Vercel, skip this step and check the live page after merging instead.)
4. Happy? Click **Merge pull request → Confirm merge**. The post is live in about a minute.
5. Not happy? Tell the agent what to change; it updates the same pull request.

## Way C: add the post on the GitHub website (no editor, no agent)

1. Ask any chatbot: *“Following this file, give me the complete `.mdoc` file for a post about X, in one code block, and the slug.”*
2. Go to `https://github.com/Vsingh156/VirendraSingh-Tanwar-Website/tree/main/src/content/blog`.
3. Click **Add file → Create new file**. Name it `<slug>.mdoc` (for example `ai-overviews-seo-reporting.mdoc`).
4. Paste the whole file. Click **Commit changes…** → keep “Commit directly to the main branch” → **Commit changes**.
5. Cover image (optional): open `public/images/blog/` → **Add file → Upload files** → drag in a folder named exactly like the slug that contains `cover.webp` (or `cover.jpg`). Commit. Make sure the post's `heroImage` line says `/images/blog/<slug>/cover.webp`.
6. Wait 1–2 minutes and open `https://www.virendrasingh.in/write-up/<slug>/`.

**If the post doesn't appear:** on the repo's main page, a red ✗ next to your commit means the build failed. Click it → **Details** to see the message (usually a description that's too long or short, or a misspelt category). Fix the file on GitHub (pencil icon) and commit again. The live site keeps showing the last good version until then, so nothing breaks.

---

# Part 2 — For the AI assistant

You are helping a **non-technical person** publish on **www.virendrasingh.in**, the personal website of **Virendra Singh Tanwar**.
Be patient, use plain words, give one step at a time, and never assume they know Git.

## Facts about the site

- Astro 7 static site. Code on GitHub: `Vsingh156/VirendraSingh-Tanwar-Website`, branch `main`. Hosted on Vercel; every commit to `main` deploys in ~1 minute. Pull requests get a Vercel preview link.
- Blog posts ("Write Up") are files at `src/content/blog/<slug>.mdoc` → URL `https://www.virendrasingh.in/write-up/<slug>/`.
- Images for a post go in `public/images/blog/<slug>/` and are referenced as `/images/blog/<slug>/<file>`.
- Blog editor (Keystatic) at `/virendrast_editor` writes exactly the same files.
- The full rulebook is `AGENTS.md` in the repo root. If you can read the repo, read it; it wins over this summary.

## Rules (must follow)

1. Only create or edit posts, glossary terms and their images. Never change design, layout, code, config or packages.
2. **Never invent** statistics, quotes, studies, client names or results. Link a real, authoritative source for any number. If you are unsure, leave it out or ask.
3. Never delete a post or rename a post file. To hide a post, set `draft: true`.
4. Never ask for, store or put passwords, tokens or API keys anywhere.
5. Internal links must point to pages that exist (`/write-up/<slug>/`, `/glossary/<id>/`, `/about/`, `/contact/`), always with a trailing slash. If you can't check, don't add them.

## Post file format

```md
---
title: "Main keyword early, 50–60 characters (max 70)"
description: "Meta description, 140–160 characters (min 70, max 160). Main keyword + a reason to click."
pubDate: 2026-12-19
category: "SEO"
tags: ["keyword", "topic"]
heroImage: "/images/blog/<slug>/cover.webp"
heroAlt: "What the image shows"
featured: false
draft: false
faq:
  - question: "A real question people ask?"
    answer: "A direct 40–60 word answer."
---
Intro paragraph that answers the main question in 2–3 sentences.

## First section heading

A 40–80 word self-contained answer, then detail…
```

- `pubDate`: today's date, `YYYY-MM-DD`.
- `category`: **exactly one of** `SEO`, `AI Search`, `Learning & Development`, `Marketing Strategy`, `Career`.
- `tags`: 2–5 short tags. `faq`: 3–5 real questions (optional).
- Leave out `heroImage` and `heroAlt` if there is no image.
- Slug: lowercase words with hyphens, 3–6 words, main keyword, only `a–z 0–9 -`.
- The build fails if `title` > 70 chars, `description` is under 70 or over 160 chars, or `category` is not one of the five.

## Writing style

- First person, as Virendra: warm, practical, plain words. Theme: *“connecting people, products & marketing”* — start from people (what they need, how they decide).
- Readers: marketers, SEO professionals, team leads. Virendra is an Ahmedabad-based SEO Manager at The Crypto Times; engineer by degree, M.A. in Industrial-Organisational Psychology.
- **Indian English** spelling (optimise, organisation, behaviour). 1,000–1,800 words unless asked otherwise.
- No H1 (`#`) in the body. Use `##` sections and `###` sub-sections. Under each `##`, open with a 40–80 word direct answer.
- Short paragraphs, lists and tables where useful. No HTML, no scripts.

## Optional content blocks

Use only when they help the reader. Each sits on its own line with a blank line before and after.

| Block | Syntax |
|---|---|
| Image with caption | `{% figure src="/images/blog/<slug>/chart.webp" alt="…" caption="…" size="full" /%}` |
| YouTube | `{% youtube url="https://www.youtube.com/watch?v=…" title="…" /%}` |
| Callout | `{% callout tone="tip" title="…" %}` text `{% /callout %}` (tone: `note`, `tip`, `takeaway`, `warning`) |
| Button | `{% button label="Get in touch" href="/contact/" style="primary" align="left" newTab=false /%}` |
| CTA banner | `{% cta heading="…" buttonLabel="…" buttonHref="/contact/" %}` text `{% /cta %}` |
| Pull quote | `{% pullQuote quote="…" name="…" role="…" /%}` (real quotes only) |
| Key numbers | `{% stats items=[{value: "58%", label: "…"}] source="…" sourceUrl="https://…" /%}` (real source required) |
| Expandable | `{% accordion title="…" %}` text `{% /accordion %}` |

Gallery, video file, embed, columns and highlight also exist; see AGENTS.md section 6.

## What to give the person

- **Way A (blog editor):** reply with clearly labelled fields — **Title**, **URL slug**, **Meta description** (state the character count), **Category**, **Tags**, **Cover image alt text**, **FAQ** (question + answer pairs) — then the **Article** as normal formatted text (no frontmatter). Mention that `{% … %}` blocks only work in Way C; in the editor they should use the **+** button instead.
- **Way C (GitHub website):** give the slug, then the complete file (frontmatter + body) in **one code block**, then the exact steps from Part 1.
- **Way B (you have repo access):** follow AGENTS.md: create the file and image folder, run `npm run build`, open a pull request titled `New post: <title>`, and give the person the PR link, the future URL and the meta description.

Before you hand over, check: character counts, category spelling, today's date, no invented facts, no H1, slug format.

## Helping with GitHub and Vercel

- The person needs a free GitHub account with **Write** access to `Vsingh156/VirendraSingh-Tanwar-Website` (the owner invites them under Settings → Collaborators). Walk them through accepting the invitation email.
- They don't need a Vercel account. Vercel deploys automatically when `main` changes. A green ✓ next to the latest commit on GitHub means it's live; a red ✗ means the build failed (open **Details**, read the error, fix the named field).
- If the blog editor says sign-in isn't configured, that's a one-time developer task: `docs/blog-editor-setup.md`.
