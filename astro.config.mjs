// @ts-check
import { defineConfig } from 'astro/config';
import sitemap from '@astrojs/sitemap';
import react from '@astrojs/react';
import markdoc from '@astrojs/markdoc';
import keystatic from '@keystatic/astro';
import vercel from '@astrojs/vercel';
import { readdirSync, readFileSync } from 'node:fs';
import assistantIndex from './src/integrations/assistant-index.ts';

// Old WordPress URLs live in vercel.json. They are copied into Astro's redirects too,
// because with the Vercel adapter Astro writes the routing config itself, and this makes
// sure they keep working either way.
const legacyRedirects = Object.fromEntries(
  (JSON.parse(readFileSync(new URL('./vercel.json', import.meta.url), 'utf8')).redirects ?? []).map(
    (/** @type {{ source: string, destination: string }} */ r) => [r.source.replace(/\/?$/, '/'), r.destination],
  ),
);

// Posts with "Hide from Google (noindex)" ticked in the editor are left out of the sitemap.
const blogDir = new URL('./src/content/blog/', import.meta.url);
const noindexPosts = readdirSync(blogDir)
  .filter((f) => /\.(md|mdoc)$/.test(f))
  .filter((f) => /^\s+noindex:\s*true\s*$/m.test(readFileSync(new URL(f, blogDir), 'utf8').split(/^---\s*$/m)[1] ?? ''))
  .map((f) => `/write-up/${f.replace(/\.(md|mdoc)$/, '')}/`);

// The site is still fully static. Only the blog editor (/keystatic and /api/keystatic)
// runs on demand as a Vercel function, so it can sign in with GitHub and save posts.
// The blog editor calls its own URLs without a trailing slash (/api/keystatic/tree).
// On Vercel those get the slash added by a redirect, which works. The local dev server
// has no such redirect, so slashes are made optional only while running `npm run dev`.
const isDev = process.argv.includes('dev');

export default defineConfig({
  site: 'https://virendrasingh.in',
  trailingSlash: isDev ? 'ignore' : 'always',
  output: 'static',
  adapter: vercel(),
  integrations: [
    sitemap({
      filter: (page) =>
        !page.includes('/keystatic') && !page.includes('/admin') && !noindexPosts.some((p) => page.endsWith(p)),
    }),
    react(),
    markdoc(),
    keystatic(),
    // Site assistant: indexes every page's text into /assistant-index.json after the build
    assistantIndex(),
  ],
  // /admin is the easy-to-remember address for the blog editor
  redirects: { ...legacyRedirects, '/admin': '/keystatic/' },
  build: { format: 'directory' },
});
