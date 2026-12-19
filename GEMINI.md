# Gemini / Jules / Antigravity instructions

Read and follow [AGENTS.md](AGENTS.md) in the repository root before doing anything in this repo. For an overview of the ways to publish, see [START-HERE.md](START-HERE.md).

It covers the tech stack, project structure, build and Vercel deploy, design tokens, and the
step-by-step guide to publishing blog posts and glossary terms.

Short version:
- Only change `src/content/` and `public/images/blog/<slug>/` unless Virendra explicitly asks for more.
- Never change layout, components, design tokens (`src/styles/global.css`), motion (`src/scripts/motion.ts`),
  config (`astro.config.mjs`, `vercel.json`, `src/content.config.ts`) or dependencies without asking.
- Run `npm run build` before every commit. It must pass.
