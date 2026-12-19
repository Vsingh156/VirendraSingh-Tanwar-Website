# virendrasingh.in

> **Want to publish a blog post?** Read [START-HERE.md](START-HERE.md).

Personal website of Virendra Singh Tanwar. Astro static site, deployed on Vercel.

- `npm install` then `npm run dev` for a local preview at http://localhost:4321
- `npm run build` to produce `dist/`
- Blog posts: `src/content/blog/*.mdoc` · Glossary: `src/content/glossary/*.md` · Blog editor: `/virendrast_editor`
- Site identity (name, email, socials): `src/site.config.ts`
- Rules for AI assistants (stack, design tokens, publishing guide, guardrails): [AGENTS.md](AGENTS.md)

SEO built in: per-page title/description/canonical, Open Graph + Twitter cards, JSON-LD (Person, WebSite, BlogPosting, BreadcrumbList, FAQPage, DefinedTerm), `sitemap-index.xml`, `rss.xml`, `robots.txt`, `llms.txt`.
