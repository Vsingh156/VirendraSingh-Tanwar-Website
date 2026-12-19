import { getCollection, type CollectionEntry } from 'astro:content';

export type Post = CollectionEntry<'blog'>;

export async function getPosts(): Promise<Post[]> {
  const posts = await getCollection('blog', ({ data }) => import.meta.env.DEV || !data.draft);
  // Featured posts first (ticked "Featured" in the editor), then newest first
  return posts.sort(
    (a, b) => Number(b.data.featured) - Number(a.data.featured) || b.data.pubDate.valueOf() - a.data.pubDate.valueOf(),
  );
}

export const fmtDate = (d: Date) =>
  d.toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' });

export function readingTime(body = ''): number {
  return Math.max(1, Math.round(body.split(/\s+/).length / 220));
}

export const slugify = (s: string) =>
  s.toLowerCase().replace(/&/g, 'and').replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '');

/** Real pixel size of an image in /public, so it can be shown at its own shape (no cropping). */
export async function imageSize(src: string): Promise<{ width: number; height: number }> {
  try {
    const { readFile } = await import('node:fs/promises');
    const { imageMetadata } = await import('astro/assets/utils');
    const { join } = await import('node:path');
    const data = await readFile(join(process.cwd(), 'public', decodeURI(src)));
    const { width, height } = await imageMetadata(data, src);
    return { width, height };
  } catch {
    return { width: 1200, height: 630 };
  }
}
