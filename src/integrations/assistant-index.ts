// Builds /assistant-index.json after every build: the text of every page on the site, split into
// sections, for the site assistant (src/components/Assistant.astro) to search in the browser.
// It reads the finished HTML, so whatever visitors can read on the site is what the assistant knows.
// No AI and no API key: answers are the matching passages of the site itself.

import type { AstroIntegration } from 'astro';
import { readdir, readFile, writeFile } from 'node:fs/promises';
import { join, relative, sep } from 'node:path';
import { fileURLToPath } from 'node:url';
import { parse, type HTMLElement } from 'node-html-parser';
import { SITE } from '../site.config';

export type Chunk = {
  url: string; // page path plus #anchor when there is one
  page: string; // page title
  heading: string; // section heading (or FAQ question)
  text: string;
  full?: boolean; // the text is a complete answer on its own
};

// Parts of a page that are not its content (menus, share buttons, related posts, repeated author box).
const SKIP = 'script, style, svg, nav, aside, form, [aria-hidden="true"], .rel, .author, article.card, .skip-link, .sr-only, [data-assistant], #loader';
const BLOCKS = 'h1, h2, h3, h4, summary, p, li, blockquote, dt, dd, td, figcaption';
const HEADINGS = new Set(['H1', 'H2', 'H3', 'SUMMARY']);

const clean = (s: string) =>
  s
    .replace(/&nbsp;/g, ' ')
    .replace(/&amp;/g, '&')
    .replace(/&#39;|&apos;/g, "'")
    .replace(/&quot;/g, '"')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&#x([0-9a-f]+);/gi, (_m, h) => String.fromCodePoint(parseInt(h, 16)))
    .replace(/&#(\d+);/g, (_m, d) => String.fromCodePoint(Number(d)))
    .replace(/\s+/g, ' ')
    .trim();

/** Text of an element with spaces between child elements (so "SEO Manager" + "The Crypto Times" don't run together). */
const textOf = (el: HTMLElement) => clean(el.innerHTML.replace(/<br\s*\/?>/gi, ' ').replace(/<[^>]+>/g, ' '));

function pageUrl(file: string, distDir: string): string {
  const rel = relative(distDir, file).split(sep).join('/');
  return '/' + rel.replace(/index\.html$/, '');
}

function chunksFor(html: string, url: string): Chunk[] {
  const doc = parse(html);
  const page = clean(doc.querySelector('title')?.text ?? '').replace(/\s*\|\s*Virendra Singh.*$/i, '') || 'Virendra Singh';
  const root = doc.querySelector('main');
  const chunks: Chunk[] = [];

  if (root) {
    root.querySelectorAll(SKIP).forEach((el) => el.remove());
    let current: Chunk = { url, page, heading: page, text: '' };
    let carry = ''; // a heading with no text of its own (e.g. "Education & certifications") joins the next one
    const flush = () => {
      if (current.text.trim().length > 12) {
        chunks.push({ ...current, text: current.text.trim() });
        carry = '';
      } else carry = current.heading;
    };

    for (const el of root.querySelectorAll(BLOCKS)) {
      // A list item that holds paragraphs is read through those paragraphs instead.
      if (el.tagName === 'LI' && el.querySelector('p, li')) continue;
      if (el.tagName === 'P' && el.closest('summary')) continue;
      const text = textOf(el);
      if (!text) continue;

      if (HEADINGS.has(el.tagName)) {
        flush();
        const anchor = el.getAttribute('id') || el.closest('section')?.getAttribute('id') || '';
        const heading = carry && carry !== page && carry !== text ? `${carry}: ${text}` : text;
        current = { url: anchor ? `${url}#${anchor}` : url, page, heading, text: '' };
      } else {
        current.text += (current.text ? ' ' : '') + (/[.!?:]$/.test(text) ? text : text + '.');
      }
    }
    flush();
  }
  return chunks;
}

async function htmlFiles(dir: string): Promise<string[]> {
  const out: string[] = [];
  for (const entry of await readdir(dir, { withFileTypes: true })) {
    const p = join(dir, entry.name);
    if (entry.isDirectory()) out.push(...(await htmlFiles(p)));
    else if (entry.name.endsWith('.html')) out.push(p);
  }
  return out;
}

export default function assistantIndex(): AstroIntegration {
  return {
    name: 'assistant-index',
    hooks: {
      'astro:build:done': async ({ dir, logger }) => {
        const distDir = fileURLToPath(dir);
        const files = (await htmlFiles(distDir)).filter((f) => !/(^|[\\/])(404|keystatic|admin)(\.html|[\\/])/.test(relative(distDir, f))).sort();
        const s = SITE.socials;
        const chunks: Chunk[] = [
          {
            url: '/contact/',
            page: 'Contact',
            full: true,
            heading: `How to contact ${SITE.name}: email, LinkedIn, social media`,
            text: `You can reach ${SITE.name} by email at ${SITE.email}, or on [LinkedIn](${s.linkedin}), [X](${s.x}) and [YouTube](${s.youtube}). He is based in ${SITE.location}, ${SITE.region}, India.`,
          },
          {
            url: '/contact/',
            page: 'Contact',
            full: true,
            heading: 'Open to talks, podcasts, team training and collaborations',
            text: `${SITE.name} is open to talks and podcasts, team training and collaborations. Email ${SITE.enquiryEmail} with your idea.`,
          },
          {
            url: '/about/',
            page: 'About',
            full: true,
            heading: `Who is ${SITE.fullName}? Current job and role`,
            text: `${SITE.fullName} is the ${SITE.jobTitle} at ${SITE.worksFor}, based in ${SITE.location}. ${SITE.description.replace(/^Virendra Singh is /, 'He is ')}`,
          },
          {
            url: '/about/',
            page: 'About',
            full: true,
            heading: 'Course, YouTube channel and podcast',
            text: `He teaches SEO ABCD, an SEO course for beginners in Hindi [on Udemy](${s.udemy}), and shares videos on his YouTube channel, [Mind & Marketing with Virendra](${s.youtube}). He also appeared as a guest on [a podcast](${SITE.podcast}).`,
          },
        ];
        // What he writes about: the newest Write Up titles, in the order the Write Up page lists them.
        const listing = files.find((f) => relative(distDir, f).split(sep).join('/') === 'write-up/index.html');
        if (listing) {
          const titles = parse(await readFile(listing, 'utf8')).querySelectorAll('article.card h3').map((h) => textOf(h));
          if (titles.length) {
            chunks.push({
              url: '/write-up/',
              page: 'Write Up',
              full: true,
            heading: `What does ${SITE.name} write about? Write Up articles and blog`,
              text: `He writes the Write Up: ${titles.length} articles on SEO, AI search, analytics, and how marketing teams learn and work. Recent ones include ${titles.slice(0, 4).map((t) => `"${t}"`).join(', ')}.`,
            });
          }
        }
        for (const file of files) chunks.push(...chunksFor(await readFile(file, 'utf8'), pageUrl(file, distDir)));
        await writeFile(join(distDir, 'assistant-index.json'), JSON.stringify(chunks));
        logger.info(`assistant-index.json: ${chunks.length} sections from ${files.length} pages`);
      },
    },
  };
}
