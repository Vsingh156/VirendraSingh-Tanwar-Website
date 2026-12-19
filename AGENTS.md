# AGENTS.md: instructions for AI assistants

This file is for any AI agent working in this repo (Claude, ChatGPT/Codex, Gemini/Jules, Antigravity, Cursor, Copilot and others).
Read all of it before you change anything.

This is the personal website of **Virendra Singh Tanwar** (https://virendrasingh.in), built with **Astro** and deployed on **Vercel**.
The site owner is not a developer. Your main job is to **publish and update blog posts** (called "Write Up" on the site)
and **glossary terms** when he asks in plain language. The design is finished and approved. Your job is content, not redesign.

Posts can also be written by hand in the **blog editor at `/virendrast_editor`** (Keystatic, see section 10). The editor and you write
the **same files in the same format**, so follow this file exactly and the editor keeps working with your posts.

---

## 1. Guardrails (read first)

**You may change, without asking:**

- `src/content/blog/*.mdoc` (blog posts; older posts may be `.md`)
- `src/content/glossary/*.md` (glossary terms)
- `public/images/blog/<slug>/*` (images for one post, in a folder named after the post)
- `public/videos/blog/*` (short video files uploaded for posts)

**You must ask Virendra first, and get a clear "yes", before you change anything else.** That includes:

| Area | Files | Why it is protected |
|---|---|---|
| Layout and pages | `src/layouts/`, `src/pages/`, `src/components/` | The page structure, sections and SEO schema are final. |
| Design tokens and styles | `src/styles/global.css`, every `<style>` block in `.astro` files | Colours, fonts, spacing and type scale are the brand. |
| Motion | `src/scripts/motion.ts`, any `data-split`, `data-scrub`, `data-line`, `data-parallax`, `data-slide`, `data-magnetic`, `data-cursor`, `data-accordion` attributes, `.reveal` classes | Animations are tuned together; small changes break the feel. |
| Site identity | `src/site.config.ts` | Name, bio, email, socials and nav. Change only the exact value he asks for. |
| Home page videos | `src/data/videos.ts` | Change only when he asks to add or remove a video. |
| Config and deploy | `astro.config.mjs`, `vercel.json`, `tsconfig.json`, `package.json`, `package-lock.json`, `src/content.config.ts` | A wrong change takes the live site down or hurts SEO. |
| Blog editor and content blocks | `keystatic.config.tsx`, `markdoc.config.mjs`, `src/components/blocks/` | The editor form, the block list and how each block looks. These three must stay in sync with `src/content.config.ts`. |
| Other public files | `public/` outside `public/images/blog/`, `robots.txt`, `favicon.svg`, `og-default.png`, logos, portrait | Used by layout and search engines. |

**Never:**

- Never add, remove or upgrade npm packages.
- Never add new fonts, colours, CSS frameworks (Tailwind etc.), UI libraries or tracking scripts.
- Never delete a post or rename a post's file (it changes its URL and breaks links and rankings). To hide a post, set `draft: true`.
- Never invent statistics, quotes, studies, client names or results.
- Never commit secrets, API keys, `.env` files or passwords.
- Never force-push, rewrite git history, or push to `main` unless Virendra said "publish" and you are working locally (see section 7).
- Never link to a page on this site that does not exist.

If a request seems to need a design or code change (for example "make the blog images bigger"), explain in plain words what would change and ask before doing it.

---

## 2. Tech stack

| Part | What is used |
|---|---|
| Framework | [Astro](https://astro.build) 7, static output (`build.format: 'directory'`, `trailingSlash: 'always'`) |
| Content | Astro content collections. Posts are [Markdoc](https://markdoc.dev) (`.mdoc` = Markdown + `{% block %}` tags), glossary terms are Markdown. Validated by a Zod schema in `src/content.config.ts` |
| Blog editor (CMS) | [Keystatic](https://keystatic.com) at `/virendrast_editor` (alias of `/keystatic`). Config: `keystatic.config.tsx`. Saves to local files in `npm run dev`; on the live site it signs in with GitHub and commits to `main`. |
| Server code | `@astrojs/vercel` adapter. Every page is still prerendered static HTML; only `/keystatic/*` and `/api/keystatic/*` run as a Vercel function. |
| Styling | Plain CSS: global tokens in `src/styles/global.css`, plus scoped `<style>` blocks inside each `.astro` component. No Tailwind. |
| Fonts | Self-hosted via `@fontsource`: Archivo Variable (display), Space Grotesk Variable (body), Fraunces Variable italic (accent), JetBrains Mono (labels) |
| Motion | [GSAP](https://gsap.com) 3 + ScrollTrigger, [Lenis](https://lenis.darkroom.engineering) smooth scroll, all in `src/scripts/motion.ts` |
| SEO | `src/components/SEO.astro` (title, meta, canonical, Open Graph, Twitter, JSON-LD), `@astrojs/sitemap`, `@astrojs/rss`, `/llms.txt` |
| Hosting | Vercel (auto-deploys from GitHub) |
| Node | 22.23.4 or newer (see `engines` in `package.json`) |

---

## 3. Project structure

```
.
├── AGENTS.md              ← this file (rules for all AI agents)
├── CLAUDE.md, GEMINI.md   ← point to this file
├── astro.config.mjs       ← site URL, sitemap, trailing slash, integrations, /virendrast_editor redirect (protected)
├── keystatic.config.tsx   ← blog editor: form fields + content blocks (protected)
├── markdoc.config.mjs     ← maps each content block to its component (protected)
├── vercel.json            ← keeps *.vercel.app previews out of Google (protected)
├── public/
│   ├── images/blog/<slug>/ ← all images for one post go in its own folder ✅
│   ├── videos/blog/       ← short video files for posts ✅
│   ├── images/logos/      ← company logos on About/Home (protected)
│   ├── images/virendra.webp, og-default.png, favicon.svg, robots.txt (protected)
└── src/
    ├── content/
    │   ├── blog/          ← one .mdoc file per blog post ✅
    │   └── glossary/      ← one .md file per glossary term ✅
    ├── content.config.ts  ← frontmatter schema for blog + glossary (protected)
    ├── site.config.ts     ← name, bio, email, socials, nav (protected)
    ├── lib.ts             ← getPosts(), date format, reading time (protected)
    ├── data/videos.ts     ← YouTube videos on the home page
    ├── layouts/Base.astro ← <html> shell: SEO, loader, header, footer, motion
    ├── components/        ← Header, Footer, SEO, PostCard, Videos, illus/*
    │   └── blocks/        ← how each content block looks on the site (protected)
    ├── pages/
    │   ├── index.astro            → /
    │   ├── about.astro            → /about/
    │   ├── contact.astro          → /contact/
    │   ├── write-up/index.astro   → /write-up/ (all posts, category filter)
    │   ├── write-up/[slug].astro  → /write-up/<slug>/ (single post)
    │   ├── glossary/index.astro   → /glossary/
    │   ├── glossary/[slug].astro  → /glossary/<id>/
    │   ├── rss.xml.ts, llms.txt.ts, 404.astro
    ├── scripts/motion.ts  ← all animation (protected)
    └── styles/global.css  ← design tokens + shared classes (protected)
```

**What happens automatically when you add a post** (you do not need to touch any of these):

- A page is built at `/write-up/<slug>/` with breadcrumbs, table of contents (from `##` headings), share buttons, FAQ accordion, author box and related posts.
- It appears on `/write-up/`, in the "latest" section of the home page (newest 3), in `/rss.xml`, `/sitemap-index.xml` and `/llms.txt`. Posts with `featured: true` are listed first.
- JSON-LD is generated: `BlogPosting`, `BreadcrumbList`, and `FAQPage` when `faq` is filled.
- Reading time is calculated from the word count (220 words per minute).

---

## 4. Build and deploy

```bash
npm install        # first time only (or after package-lock.json changes)
npm run dev        # local preview at http://localhost:4321 (drafts are visible here)
npm run build      # production build into dist/ — must finish with no errors
npm run preview    # serve the built dist/ locally
```

- `npm run build` also **validates every post's frontmatter**. If a field is missing or too long, the build fails and names the file and field. Fix it and build again.
- **Vercel** is connected to the GitHub repo:
  - Every pull request gets a **preview deployment** on a `*.vercel.app` URL. Vercel posts the link as a comment on the PR.
  - Merging into `main` deploys the live site at https://virendrasingh.in in about a minute.
- `vercel.json` adds `X-Robots-Tag: noindex, nofollow` on any `*.vercel.app` host, so previews never get indexed by Google. Do not remove it.
- There is no database. Every page is a static file built from this repo. The only server code is the blog editor (`/keystatic`, `/api/keystatic`), which runs as a Vercel function and needs the environment variables listed in `docs/blog-editor-setup.md`.
- `npm run dev` relaxes trailing slashes (the editor needs that locally). Production keeps `trailingSlash: 'always'`.

---

## 5. Design system (reference only, do not change)

You should not need these to publish a post. They are here so you understand the look and **reuse** what exists instead of inventing new styles.

### Colours (`:root` in `src/styles/global.css`)

| Token | Value | Use |
|---|---|---|
| `--paper` | `#f7f3ec` | Cream page background |
| `--paper-2` | `#dce8df` | Sage band, blockquote and code background |
| `--card` | `#fffdf8` | Card background |
| `--ink` | `#1a1a2e` | Deep ink: main text, dark sections, buttons |
| `--ink-2` | `#3a3a52` | Body copy in articles |
| `--muted` | `#5d5d70` | Secondary text, meta lines |
| `--line` | `rgba(26,26,46,.13)` | Hairline borders |
| `--accent` | `#d4a843` | Gold, used on dark backgrounds |
| `--accent-ink` | `#9a7a24` | Gold that is readable on cream |
| `--hot` / `--sage` | `#8fb7a0` | Sage green highlight |
| `--butter` | `#d4a843` | Same gold, alias |

### Typography

| Token | Font | Use |
|---|---|---|
| `--display` (and `--serif`) | Archivo Variable, condensed (`font-stretch: 68%`), weight 850, uppercase | `h1`, `h2` on pages |
| `--sans` | Space Grotesk Variable | Body text, `h3`, `h4`, article `h2` |
| `--italic` | Fraunces Variable italic | Accent words (`em.accent`, `.accent`), blockquotes |
| `--mono` | JetBrains Mono, uppercase, small | Labels, eyebrows, tags, buttons, meta |

Sizes use `clamp()`: `h1` 3.2–8.5rem, `h2` 2.4–5rem, `h3` 1.25–1.5rem, body 1.0625rem / line-height 1.65, article body (`.prose`) 1.12rem / 1.8.

### Spacing and layout

- `--wrap: 1320px` page width, `.wrap` container; `.narrow` is a 740px reading column.
- `.section` vertical padding `clamp(4rem, 9vw, 8rem)`.
- `--radius: 6px`; buttons and tags are pills (`999px`).

### Shared classes to reuse

`.wrap`, `.narrow`, `.section`, `.eyebrow`, `.lede`, `.btn` + `.btn-primary` / `.btn-ghost`, `.dark`, `.tag`, `.mono`, `.accent`, `.outline`, `.prose` (article typography for headings, links, blockquotes, tables, code, images).

### Components

| Component | What it does |
|---|---|
| `layouts/Base.astro` | Wraps every page: `<head>` + `SEO`, page loader, skip link, `Header`, `<main>`, `Footer`, motion script. Every page must use it. |
| `components/SEO.astro` | Title (`<title> \| Virendra Singh`), description, canonical, OG/Twitter, Person + WebSite JSON-LD, extra schema per page |
| `components/Header.astro`, `Footer.astro` | Navigation (from `SITE.nav`) and footer links (from `SITE.socials`) |
| `components/PostCard.astro` | Blog card used on Home, Write Up and related posts. Shows `heroImage`, or a coloured tile with the category's first letter when there is no image. |
| `components/Videos.astro` | "On camera" YouTube grid, data from `src/data/videos.ts` |
| `components/illus/*` | Hand-drawn SVG illustrations (People, Products, Megaphone) |

### Motion

All animation lives in `src/scripts/motion.ts` and is switched on with HTML attributes: page loader, Lenis smooth scroll, `data-split="chars|words"` text reveals, `.reveal` fade-ups, `data-scrub`, `data-line`, `data-slide`, `data-parallax`, magnetic `.btn` / `data-magnetic`, custom cursor (`data-cursor="Label"`), and `details[data-accordion]`. Main easing is `expo.out`, durations about 1.1–1.4s. Everything is disabled for `prefers-reduced-motion`.

Blog posts get all of this from the post template automatically. **Do not put HTML, `<script>`, `<style>` or `data-*` motion attributes inside posts.** Use the content blocks in section 6 instead.

---

## 6. Publishing a new blog post (step by step)

### Step 1: Pick the slug

- The slug is the file name and the URL: `src/content/blog/<slug>.mdoc` → `https://virendrasingh.in/write-up/<slug>/`.
- Lowercase words joined by hyphens, 3–6 words, containing the main keyword. Only `a–z`, `0–9` and `-`.
  Good: `ai-overviews-seo-strategy`. Bad: `My_New_Post`, `post-1`, `the-ultimate-complete-guide-to-everything-about-seo`.
- Check `src/content/blog/` first. Never reuse an existing slug.

### Step 2: Create the file with this frontmatter

Field names must match exactly. The build checks them against `src/content.config.ts`.

```md
---
title: "Main keyword early, 50–60 characters"
description: "Meta description, 140–160 characters. Include the main keyword and a clear reason to click."
pubDate: 2026-12-11
category: "SEO"
tags: ["keyword", "topic"]
heroImage: "/images/blog/<slug>/cover.webp"
heroAlt: "Plain description of what the image shows"
featured: false
draft: false
seo:
  noindex: false
faq:
  - question: "A real question people ask?"
    answer: "A direct 40–60 word answer."
---
```

| Field | Required | Rules (build fails if broken) | SEO guidance |
|---|---|---|---|
| `title` | Yes | Text, **max 70 characters** | 50–60 characters, main keyword near the start. Becomes the H1 and `<title>` (the site adds ` \| Virendra Singh`). |
| `description` | Yes | Text, **70–160 characters** | 140–160 characters. Meta description, the lede under the title, and the RSS/card summary. |
| `pubDate` | Yes | Date `YYYY-MM-DD` | Today's date. Posts are sorted newest first by this. |
| `updatedDate` | No | Date `YYYY-MM-DD` | Only when updating an existing post. |
| `category` | Yes | **Exactly one of:** `SEO`, `AI Search`, `Learning & Development`, `Marketing Strategy`, `Career` | Do not invent new categories (ask first; it needs a schema change). |
| `tags` | No | List of text | 2–5 short tags. Shared tags drive "related posts". |
| `heroImage` | No | Path `/images/blog/<slug>/<file>` | Must be inside the post's own folder, or the editor drops it on the next save. Leave the line out if there is no image; the card shows a styled placeholder. |
| `heroAlt` | If `heroImage` set | Text | Describe the image for screen readers and Google Images. |
| `faq` | No | List of `question` + `answer` | 3–5 real questions. Creates the FAQ accordion and `FAQPage` schema. |
| `featured` | No | `true` / `false` (default `false`) | `true` pins the post to the top of `/write-up/` and the home page. Only when he asks. |
| `draft` | No | `true` / `false` (default `false`) | `true` = built only in `npm run dev`, hidden from the live site, RSS and sitemap. |
| `seo.metaTitle` | No | Text, max 60 | Overrides `<title>` only (the H1 stays `title`). Leave out unless he asks. |
| `seo.ogImage` | No | Path `/images/blog/<slug>/<file>` | Social share image if different from `heroImage`. |
| `seo.canonical` | No | Full URL | Only if the article was first published on another site. |
| `seo.noindex` | No | `true` / `false` | `true` keeps the post live but adds `noindex` and leaves it out of the sitemap. |

Quote every text value with double quotes. If a value contains a double quote, use single quotes around it or use `’`/`“ ”` typographic quotes inside.

### Step 3: Write the body (Markdown + content blocks)

- **No H1** (`#`). The title is already the H1. Use `##` for sections and `###` for sub-sections. Each `##` becomes an entry in the "On this page" table of contents.
- Open with a 2–3 sentence intro that answers the main question directly.
- Under each `##`, start with a 40–80 word self-contained answer paragraph (good for featured snippets and AI citations), then the detail.
- Short paragraphs (2–4 sentences). Use lists, tables and `>` blockquotes where they help; they are already styled.
- Add 2–3 **internal links** to existing posts (`/write-up/<slug>/`) or glossary terms (`/glossary/<id>/`). Check the folders first. Always include the trailing slash.
- Link to authoritative external sources for any statistic. Never invent numbers, quotes or case studies.
- Length 1,000–1,800 words unless he asks otherwise. **Indian English** spelling (optimise, organisation, behaviour).
- Markdown plus the **content blocks** below. No HTML tags or scripts. Use embeds, buttons and other blocks only when they help the reader or he asks.

#### Content blocks (Markdoc tags)

These are the same blocks the editor offers. Each one is styled to match the site (components in `src/components/blocks/`).
Write them exactly like this, on their own lines with a blank line before and after. Attribute values are in double quotes; `true`/`false` have no quotes.
Unknown tags or attributes make the build fail.

| Block | Syntax |
|---|---|
| Image with caption | `{% figure src="/images/blog/<slug>/chart.webp" alt="…" caption="…" size="full" /%}` (`size`: `full` or `small`; optional `link="https://…"`) |
| Image gallery | `{% gallery images=[{src: "/images/blog/<slug>/a.webp", alt: "…", caption: "…"}, {src: "/images/blog/<slug>/b.webp", alt: "…"}] columns="2" caption="…" /%}` (`columns`: `2` or `3`) |
| YouTube | `{% youtube url="https://www.youtube.com/watch?v=…" title="…" caption="…" /%}` (Shorts links work too) |
| Video file | `{% video file="/videos/blog/<file>.mp4" poster="/images/blog/<slug>/poster.webp" caption="…" loop=false /%}` (or `url="https://…mp4"` instead of `file`) |
| Embed | `{% embed url="https://player.vimeo.com/video/…" title="…" shape="16/9" caption="…" /%}` (`shape`: `16/9`, `4/3`, `1/1`, `9/16`, `strip`; https only) |
| Callout box | `{% callout tone="tip" title="Optional heading" %}` Markdown inside `{% /callout %}` (`tone`: `note`, `tip`, `takeaway`, `warning`) |
| Button | `{% button label="Get in touch" href="/contact/" style="primary" align="left" newTab=false /%}` (`style`: `primary`, `ghost`; `align`: `left`, `center`) |
| CTA banner | `{% cta heading="…" buttonLabel="…" buttonHref="/contact/" %}` Markdown inside `{% /cta %}` |
| Pull quote | `{% pullQuote quote="…" name="…" role="…" /%}` (real quotes only) |
| Key numbers | `{% stats items=[{value: "58%", label: "…"}, {value: "3x", label: "…"}] source="…" sourceUrl="https://…" /%}` (always cite a real source) |
| Columns | `{% columns %}` then 2–3 × `{% column %}` Markdown `{% /column %}` then `{% /columns %}` |
| Expandable section | `{% accordion title="…" %}` Markdown inside `{% /accordion %}` |
| Highlight (inline) | `{% highlight %}words{% /highlight %}` |
| Table | Markdown pipe tables work. The editor saves tables as `{% table %}` … `{% /table %}`; both render the same. |

Plain Markdown is still the default: `##`/`###`/`####` headings, lists, `>` quotes, links, `**bold**`, `---` dividers, fenced code blocks and `![alt](/images/blog/<slug>/file.webp)` images.

**Voice:** write as Virendra, first person, warm, practical, plain words. His theme is *"connecting people, products & marketing"*: start with people (what they need, how they decide, what they say). Readers are marketers, SEO folks and team leads. He is an Ahmedabad-based SEO Manager at The Crypto Times; engineer by degree, psychology by choice (M.A. Industrial-Organisational Psychology), 7+ years across IT, news and media, finance and business consulting.

### Step 4: Images

- Every image for a post lives in **its own folder**: `public/images/blog/<slug>/`. Save the hero image as `public/images/blog/<slug>/cover.webp` and reference it as `heroImage: "/images/blog/<slug>/cover.webp"` (no `public/` in the path). The editor names uploaded covers `heroImage.webp`; either name is fine.
- Why the folder matters: the blog editor only "sees" images inside the post's folder. An image elsewhere is dropped from the post the next time someone saves it in the editor.
- **Format:** `.webp` preferred (the rest of the site uses WebP). `.jpg` is fine too. `.png` only for screenshots or graphics with text. No `.avif`, `.gif` or `.svg` for hero images.
- **Size:** 1200 × 630 px (1.91:1, the same ratio used for social share cards), **under 200 KB** (hard limit 300 KB). Images are served as-is with no automatic compression, so compress before committing.
- The hero image is also the post's social share image (Open Graph / X card). If Virendra wants the best compatibility on LinkedIn and WhatsApp, use `.jpg`.
- Images inside the article body: save as `public/images/blog/<slug>/1.webp`, `2.webp` (or descriptive names), and use the `figure` block or `![Alt text](/images/blog/<slug>/1.webp)`. Max width 1200 px, under 200 KB each.
- Videos: prefer YouTube. Short clips (under 20 MB) go in `public/videos/blog/`.
- File names: lowercase, hyphens, no spaces.
- If he gives no image, leave `heroImage` and `heroAlt` out. Do not use stock or AI images unless he asks.

### Step 5: Check, build and commit

1. Re-read the frontmatter against the table above (character counts, category spelling, date format).
2. Check every internal link points to a file that exists in `src/content/blog/` or `src/content/glossary/`.
3. Run:
   ```bash
   npm install   # first time only
   npm run build
   ```
   It must end with `Complete!` and no errors. If it fails, read the message, fix the field it names, and run it again.
4. Optional: `npm run dev` and open `http://localhost:4321/write-up/<slug>/` to look at it.
5. Commit only the post file and its image folder, with a clear message, e.g. `Add post: <title>`.

---

## 7. Publishing it live

- **If you can open a pull request** (Claude Code on the web, Codex, Jules, GitHub Copilot agent): push a branch and open a PR to `main` titled `New post: <title>`. Vercel comments a **preview link** on the PR. Tell Virendra to open the preview and, when he is happy, click **Merge**. The post goes live in about a minute.
- **If you are working locally** (Antigravity, Claude Code desktop, Cursor) and he said "publish": push the commit to `main` directly. Vercel deploys automatically. If he did not say "publish", push a branch and open a PR instead.

Then reply to him with:

- the post title,
- its URL: `https://virendrasingh.in/write-up/<slug>/`,
- the meta description,
- the preview or PR link (or "live on main" if you pushed directly).

---

## 8. Updating, unpublishing and glossary terms

### Updating an existing post

- Edit the file in `src/content/blog/`. **Keep the file name and `pubDate`.**
- Add or change `updatedDate: YYYY-MM-DD` to today (shown as "Updated …" on the post and used as `dateModified` in schema).
- To unpublish, set `draft: true`. Do not delete files unless he clearly says "delete".
- `src/content/blog/seo-vs-geo-vs-aeo-for-seo-teams.mdoc` is a sample post. Remove or replace it only when he asks.
- Posts edited in `/virendrast_editor` are saved by the editor in its own YAML style (unquoted strings, folded long lines, `tags:` as a list). That is normal; keep that style when you edit such a file.

### Glossary terms

Create `src/content/glossary/<id>.md`. The `<id>` (file name) is the URL: `/glossary/<id>/`. Lowercase, hyphens.

```md
---
term: "Term (Full Name)"
shortDefinition: "One-sentence definition, under 200 characters."
aka: ["Other names"]
related: ["other-glossary-id"]
---
2–4 paragraphs explaining the term in plain English.
```

| Field | Required | Rules |
|---|---|---|
| `term` | Yes | Display name |
| `shortDefinition` | Yes | Max 200 characters |
| `aka` | No | Other names, list of text |
| `related` | No | IDs (file names without `.md`) of **existing** glossary files only |

Existing glossary IDs at the time of writing: `aeo`, `geo`, `e-e-a-t`, `addie`, `training-needs-analysis`. Always check the folder for the current list.

---

## 9. Final checklist before you finish

- [ ] Only files in `src/content/`, `public/images/blog/` and `public/videos/blog/` changed (`git status` to confirm).
- [ ] Slug is new, lowercase, hyphenated, and the post's images are in `public/images/blog/<slug>/`.
- [ ] Frontmatter passes the rules in section 6.
- [ ] No H1 in the body; internal links exist; no invented facts.
- [ ] Hero image is 1200 × 630, WebP or JPG, under 200 KB.
- [ ] `npm run build` finished with no errors.
- [ ] PR opened (or pushed to `main` if told to publish locally) and Virendra got the title, URL, description and link.

---

## 10. The blog editor (`/virendrast_editor`)

- **What it is:** [Keystatic](https://keystatic.com), a free, open-source, Git-based editor. Config in `keystatic.config.tsx`. Client guide: `docs/blog-editor-guide.md`. One-time setup: `docs/blog-editor-setup.md`.
- **How publishing works:** the person signs in with GitHub at `https://virendrasingh.in/virendrast_editor`, writes the post in a form, and clicks Save/Create. Keystatic commits the `.mdoc` file and images to `main`, and Vercel deploys in about a minute. Anyone who signs in needs **write access** to the GitHub repo.
- **Same files as you:** posts from the editor are ordinary files in `src/content/blog/` and `public/images/blog/<slug>/`. You can edit them, and the editor can edit yours, as long as you follow sections 6 and 8.
- **Adding a new block or field** is a code change (ask first). It needs four edits that match: the field/block in `keystatic.config.tsx`, the tag in `markdoc.config.mjs`, a component in `src/components/blocks/`, and (for frontmatter fields) the Zod schema in `src/content.config.ts`. Run `npm run build` and open `/keystatic` in `npm run dev` to check.
- **Locally:** `npm run dev`, then open `http://127.0.0.1:4321/virendrast_editor`. It saves straight to your files (no GitHub sign-in).

