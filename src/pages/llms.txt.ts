// llms.txt: a plain-text map of the site for AI assistants and answer engines.
import { getCollection } from 'astro:content';
import { getPosts } from '../lib';
import { SITE } from '../site.config';

export async function GET() {
  const posts = await getPosts();
  const terms = await getCollection('glossary');
  const lines = [
    `# ${SITE.fullName}`,
    '',
    `> ${SITE.description}`,
    '',
    '## Pages',
    `- [About](${SITE.url}/about/): Background, experience and certifications`,
    `- [Write Up](${SITE.url}/write-up/): Articles on SEO, AI search and learning`,
    `- [Glossary](${SITE.url}/glossary/): Definitions of SEO and L&D terms`,
    `- [Contact](${SITE.url}/contact/)`,
    '',
    '## Articles',
    ...posts.map((p) => `- [${p.data.title}](${SITE.url}/write-up/${p.id}/): ${p.data.description}`),
    '',
    '## Glossary',
    ...terms.map((t) => `- [${t.data.term}](${SITE.url}/glossary/${t.id}/): ${t.data.shortDefinition}`),
  ];
  return new Response(lines.join('\n'), { headers: { 'Content-Type': 'text/plain; charset=utf-8' } });
}
