# Start here

**Who this is for:** the site owner, anyone helping him, and any AI assistant (ChatGPT, Gemini, Claude, Grok, Copilot, Cursor and others) asked to help publish on this website.

This repository is the website **https://www.virendrasingh.in** (Virendra Singh Tanwar). It is built with Astro, stored on GitHub
(`Vsingh156/VirendraSingh-Tanwar-Website`) and hosted on Vercel. **Every change saved to the `main` branch on GitHub goes live automatically in about a minute.**

---

## The three ways to publish a blog post

| Way | Best for | What you need | Guide |
|---|---|---|---|
| **1. Blog editor at `/virendrast_editor`** (recommended) | Writing and publishing yourself, no code | A GitHub account with Write access to the repo | [docs/blog-editor-guide.md](docs/blog-editor-guide.md) |
| **2. An AI assistant** | “Write and publish a post about X for me” | A free chatbot (any), or an AI agent connected to GitHub | [docs/publish-with-any-ai.md](docs/publish-with-any-ai.md) |
| **3. GitHub website** | Backup when the editor is unavailable | A GitHub account with Write access | [docs/publish-with-any-ai.md](docs/publish-with-any-ai.md#way-c-add-the-post-on-the-github-website-no-editor-no-agent) |

All three create the same thing: one file in `src/content/blog/` and, if there are images, a folder in `public/images/blog/<slug>/`.

## One-time setup (done once by the developer or owner)

1. **GitHub:** the owner (`Vsingh156`) adds each person who will publish as a collaborator with **Write** access: repo → Settings → Collaborators → Add people.
2. **Vercel:** the project is already connected to this GitHub repo. Nothing to do per post.
3. **Blog editor sign-in:** create a GitHub App and add four environment variables in Vercel. Steps: [docs/blog-editor-setup.md](docs/blog-editor-setup.md).

## Files an AI assistant should read

| File | What it is |
|---|---|
| [AGENTS.md](AGENTS.md) | **The rulebook.** Tech stack, what may and may not be changed, the exact post format, content blocks, images, build and publish steps. Read it fully before changing anything. |
| [docs/publish-with-any-ai.md](docs/publish-with-any-ai.md) | Self-contained brief to paste into any chatbot, plus how to guide a non-technical person through GitHub and Vercel. |
| [docs/blog-editor-guide.md](docs/blog-editor-guide.md) | Plain-English guide to the `/virendrast_editor` editor. |
| [docs/blog-editor-setup.md](docs/blog-editor-setup.md) | One-time GitHub App and Vercel setup for the editor. |
| [CLAUDE.md](CLAUDE.md), [GEMINI.md](GEMINI.md), [.github/copilot-instructions.md](.github/copilot-instructions.md) | Short pointers to AGENTS.md for those tools. |

## Golden rules (short version of AGENTS.md)

- Only add or edit posts (`src/content/blog/`), glossary terms (`src/content/glossary/`) and their images (`public/images/blog/<slug>/`). The design, layout and code are finished; don't change them without the owner's clear “yes”.
- Never invent statistics, quotes, studies or client results.
- Never delete a post or rename its file (it breaks its URL). To hide a post, set `draft: true`.
- Never put passwords, API keys or tokens in any file.
