/**
 * Blog editor (Keystatic) — the visual editor at /virendrast_editor (alias of /keystatic).
 *
 * - Locally (`npm run dev`) it saves straight to the files on disk.
 * - On the live site it signs in with GitHub and commits to the repo, so Vercel redeploys.
 *
 * Every custom block below is rendered on the site by a matching component in
 * src/components/blocks/ and registered in markdoc.config.mjs. If you add a block here,
 * add it there too, or the build will fail.
 */
import { useEffect, useMemo, type ReactNode } from 'react';
import { config, collection, fields } from '@keystatic/core';
import { block, wrapper, repeating, mark } from '@keystatic/core/content-components';
import { Icon } from '@keystar/ui/icon';
import { highlighterIcon } from '@keystar/ui/icon/icons/highlighterIcon';
import { imageIcon } from '@keystar/ui/icon/icons/imageIcon';
import { galleryHorizontalIcon } from '@keystar/ui/icon/icons/galleryHorizontalIcon';
import { youtubeIcon } from '@keystar/ui/icon/icons/youtubeIcon';
import { videoIcon } from '@keystar/ui/icon/icons/videoIcon';
import { globeIcon } from '@keystar/ui/icon/icons/globeIcon';
import { infoIcon } from '@keystar/ui/icon/icons/infoIcon';
import { mousePointerClickIcon } from '@keystar/ui/icon/icons/mousePointerClickIcon';
import { megaphoneIcon } from '@keystar/ui/icon/icons/megaphoneIcon';
import { quoteIcon } from '@keystar/ui/icon/icons/quoteIcon';
import { barChartIcon } from '@keystar/ui/icon/icons/barChartIcon';
import { columnsIcon } from '@keystar/ui/icon/icons/columnsIcon';
import { chevronsUpDownIcon } from '@keystar/ui/icon/icons/chevronsUpDownIcon';

const repo = (import.meta.env.PUBLIC_KEYSTATIC_REPO as string | undefined) ?? 'Vsingh156/VirendraSingh-Tanwar-Website';
const [owner, name] = repo.split('/');

const IMG_DIR = 'public/images/blog';
const IMG_PATH = '/images/blog/';
const VIDEO_DIR = 'public/videos/blog';
const VIDEO_PATH = '/videos/blog/';

/** "My Photo (1).JPG" -> "my-photo-1.jpg" so URLs stay clean. */
const cleanName = (original: string) => {
  const dot = original.lastIndexOf('.');
  const base = dot > 0 ? original.slice(0, dot) : original;
  const ext = dot > 0 ? original.slice(dot + 1).toLowerCase() : '';
  const slug = base.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '') || 'file';
  return ext ? `${slug}.${ext}` : slug;
};

const img = (label: string, description?: string) =>
  fields.image({ label, description, directory: IMG_DIR, publicPath: IMG_PATH, transformFilename: cleanName });

/* ---------- Small previews shown inside the editor for each block ---------- */
type Asset = { data: Uint8Array; filename: string; extension: string } | null | undefined;
function Thumb({ asset, height = 140 }: { asset: Asset; height?: number }) {
  const url = useMemo(() => (asset?.data ? URL.createObjectURL(new Blob([asset.data as BlobPart])) : null), [asset]);
  useEffect(() => () => { if (url) URL.revokeObjectURL(url); }, [url]);
  if (!url) return <Muted>No image chosen yet — click Edit</Muted>;
  return <img src={url} alt="" style={{ height, maxWidth: '100%', objectFit: 'cover', borderRadius: 6, display: 'block' }} />;
}
const Muted = ({ children }: { children: ReactNode }) => <div style={{ color: '#6b6b80', fontSize: 14 }}>{children}</div>;
const Line = ({ children }: { children: ReactNode }) => <div style={{ fontSize: 14, wordBreak: 'break-all' }}>{children}</div>;
const ytId = (url = '') => url.match(/(?:youtu\.be\/|v=|\/embed\/|\/shorts\/|\/live\/)([\w-]{11})/)?.[1];

const CATEGORIES = ['SEO', 'AI Search', 'Learning & Development', 'Marketing Strategy', 'Career'] as const;

export default config({
  // Local files while running `npm run dev`, GitHub on the live site.
  // Set PUBLIC_KEYSTATIC_STORAGE=github in .env to use GitHub locally (needed once for the setup wizard).
  storage:
    import.meta.env.DEV && import.meta.env.PUBLIC_KEYSTATIC_STORAGE !== 'github'
      ? { kind: 'local' }
      : { kind: 'github', repo: { owner, name } },
  ui: {
    brand: { name: 'Virendra Singh · Write Up' },
    navigation: { Content: ['posts', 'glossary'] },
  },
  collections: {
    posts: collection({
      label: 'Blog posts (Write Up)',
      path: 'src/content/blog/*',
      slugField: 'title',
      entryLayout: 'content',
      columns: ['title', 'pubDate', 'category', 'draft'],
      format: { contentField: 'body' },
      schema: {
        title: fields.slug({
          name: {
            label: 'Title',
            description: 'The headline (H1). Put the main keyword early. Aim for 50–60 characters, max 70.',
            validation: { length: { min: 10, max: 70 } },
          },
          slug: {
            label: 'URL slug',
            description: 'Becomes virendrasingh.in/write-up/<slug>/. Lowercase words with hyphens. Do not change it after publishing.',
          },
        }),
        description: fields.text({
          label: 'Meta description',
          description: 'Shown in Google, on cards and under the title. 140–160 characters is ideal (70–160 allowed).',
          multiline: true,
          validation: { length: { min: 70, max: 160 } },
        }),
        pubDate: fields.date({ label: 'Publish date', defaultValue: { kind: 'today' }, validation: { isRequired: true } }),
        updatedDate: fields.date({ label: 'Last updated', description: 'Only fill this when you update an old post.' }),
        category: fields.select({
          label: 'Category',
          options: CATEGORIES.map((c) => ({ label: c, value: c })),
          defaultValue: 'SEO',
        }),
        tags: fields.array(fields.text({ label: 'Tag', validation: { length: { min: 1, max: 40 } } }), {
          label: 'Tags',
          description: '2–5 short topics. Posts that share tags are shown as related.',
          itemLabel: (p) => p.value,
        }),
        heroImage: img('Cover image', 'Best size 1200 × 630 px, WebP or JPG, under 200 KB. Also used when the post is shared on social media.'),
        heroAlt: fields.text({ label: 'Cover image description (alt text)', description: 'Describe what the image shows. Needed if you add a cover image.' }),
        featured: fields.checkbox({ label: 'Featured', description: 'Pin this post to the top of the Write Up page and the home page.' }),
        draft: fields.checkbox({ label: 'Draft (hide from the live site)', description: 'Tick to save without publishing. Untick to make it live.', defaultValue: false }),
        seo: fields.object(
          {
            metaTitle: fields.text({
              label: 'SEO title (optional)',
              description: 'Overrides the title in Google results only. Leave empty to use the headline. Max 60 characters.',
              validation: { length: { max: 60 } },
            }),
            ogImage: img('Social share image (optional)', 'Overrides the cover image on LinkedIn, X and WhatsApp. 1200 × 630 px.'),
            canonical: fields.url({
              label: 'Canonical URL (optional)',
              description: 'Only if this article was first published on another website. Otherwise leave empty.',
            }),
            noindex: fields.checkbox({ label: 'Hide from Google (noindex)', description: 'The post stays live but asks search engines not to index it.' }),
          },
          { label: 'SEO settings', layout: [12, 12, 12, 12] },
        ),
        faq: fields.array(
          fields.object({
            question: fields.text({ label: 'Question', validation: { length: { min: 5 } } }),
            answer: fields.text({ label: 'Answer', description: 'A direct 40–60 word answer.', multiline: true, validation: { length: { min: 5 } } }),
          }),
          {
            label: 'FAQ',
            description: '3–5 real questions people ask. Shown as an accordion at the end and as FAQ rich results in Google.',
            itemLabel: (p) => p.fields.question.value || 'New question',
          },
        ),
        body: fields.markdoc({
          label: 'Article',
          extension: 'mdoc',
          options: {
            heading: [2, 3, 4],
            image: { directory: IMG_DIR, publicPath: IMG_PATH, transformFilename: cleanName },
          },
          components: {
            figure: block({
              label: 'Image with caption',
              description: 'A single image with an optional caption and size.',
              icon: <Icon src={imageIcon} />,
              schema: {
                src: img('Image'),
                alt: fields.text({ label: 'Alt text', description: 'Describe the image for Google and screen readers.' }),
                caption: fields.text({ label: 'Caption (optional)' }),
                size: fields.select({
                  label: 'Size',
                  options: [
                    { label: 'Full column width', value: 'full' },
                    { label: 'Smaller, centred', value: 'small' },
                  ],
                  defaultValue: 'full',
                }),
                link: fields.url({ label: 'Link the image to (optional)' }),
              },
              ContentView: ({ value }) => (
                <div style={{ display: 'grid', gap: 6 }}>
                  <Thumb asset={value.src as Asset} />
                  {value.caption && <Muted>{value.caption}</Muted>}
                </div>
              ),
            }),
            gallery: block({
              label: 'Image gallery',
              description: 'Two or more images in a grid.',
              icon: <Icon src={galleryHorizontalIcon} />,
              schema: {
                images: fields.array(
                  fields.object({
                    src: img('Image'),
                    alt: fields.text({ label: 'Alt text' }),
                    caption: fields.text({ label: 'Caption (optional)' }),
                  }),
                  { label: 'Images', itemLabel: (p) => p.fields.alt.value || p.fields.caption.value || 'Image' },
                ),
                columns: fields.select({
                  label: 'Columns',
                  options: [
                    { label: '2 columns', value: '2' },
                    { label: '3 columns', value: '3' },
                  ],
                  defaultValue: '2',
                }),
                caption: fields.text({ label: 'Gallery caption (optional)' }),
              },
              ContentView: ({ value }) => (
                <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
                  {value.images.length === 0 && <Muted>No images yet — click Edit to add some</Muted>}
                  {value.images.map((i, n) => <Thumb key={n} asset={i.src as Asset} height={80} />)}
                </div>
              ),
            }),
            youtube: block({
              label: 'YouTube video',
              description: 'Paste any YouTube link (video or Short).',
              icon: <Icon src={youtubeIcon} />,
              schema: {
                url: fields.url({ label: 'YouTube link', validation: { isRequired: true } }),
                title: fields.text({ label: 'Video title', description: 'For accessibility. Not shown on the page.' }),
                caption: fields.text({ label: 'Caption (optional)' }),
              },
              ContentView: ({ value }) => {
                const id = ytId(value.url ?? '');
                return id
                  ? <img src={`https://i.ytimg.com/vi/${id}/hqdefault.jpg`} alt="" style={{ height: 140, borderRadius: 6, display: 'block' }} />
                  : <Muted>{value.url ? 'This does not look like a YouTube link' : 'Paste a YouTube link — click Edit'}</Muted>;
              },
            }),
            video: block({
              label: 'Video file',
              description: 'Upload a short MP4 (under 20 MB) or paste a link to one. For longer videos, use YouTube.',
              icon: <Icon src={videoIcon} />,
              schema: {
                file: fields.file({ label: 'Upload MP4 / WebM', directory: VIDEO_DIR, publicPath: VIDEO_PATH, transformFilename: cleanName }),
                url: fields.url({ label: '…or video link (.mp4)' }),
                poster: img('Poster image (optional)', 'Shown before the video plays.'),
                caption: fields.text({ label: 'Caption (optional)' }),
                loop: fields.checkbox({ label: 'Play silently on a loop, like a GIF' }),
              },
              ContentView: ({ value }) => (
                <Line>{(value.file as Asset)?.filename || value.url || <Muted>No video chosen yet — click Edit</Muted>}</Line>
              ),
            }),
            embed: block({
              label: 'Embed (Vimeo, Loom, Spotify, Maps, Canva…)',
              description: 'Paste the embed link (the src="…" URL from the site’s “Embed” code). Must start with https://',
              icon: <Icon src={globeIcon} />,
              schema: {
                url: fields.url({ label: 'Embed link', validation: { isRequired: true } }),
                title: fields.text({ label: 'What is it?', description: 'For accessibility, e.g. “Podcast episode on Spotify”.' }),
                shape: fields.select({
                  label: 'Shape',
                  options: [
                    { label: 'Wide video (16:9)', value: '16/9' },
                    { label: 'Classic (4:3)', value: '4/3' },
                    { label: 'Square (1:1)', value: '1/1' },
                    { label: 'Tall / vertical (9:16)', value: '9/16' },
                    { label: 'Short strip (e.g. Spotify player)', value: 'strip' },
                  ],
                  defaultValue: '16/9',
                }),
                caption: fields.text({ label: 'Caption (optional)' }),
              },
              ContentView: ({ value }) => <Line>{value.url || <Muted>Paste an embed link — click Edit</Muted>}</Line>,
            }),
            callout: wrapper({
              label: 'Callout box',
              description: 'Highlight a tip, note, warning or key takeaway. Type any content inside.',
              icon: <Icon src={infoIcon} />,
              schema: {
                tone: fields.select({
                  label: 'Type',
                  options: [
                    { label: 'Note', value: 'note' },
                    { label: 'Tip', value: 'tip' },
                    { label: 'Key takeaway', value: 'takeaway' },
                    { label: 'Warning', value: 'warning' },
                  ],
                  defaultValue: 'note',
                }),
                title: fields.text({ label: 'Heading (optional)' }),
              },
            }),
            button: block({
              label: 'Button',
              description: 'A call-to-action button that links anywhere.',
              icon: <Icon src={mousePointerClickIcon} />,
              schema: {
                label: fields.text({ label: 'Button text', validation: { length: { min: 1, max: 60 } } }),
                href: fields.text({ label: 'Link', description: 'A full URL (https://…) or a page on this site, e.g. /contact/', validation: { length: { min: 1 } } }),
                style: fields.select({
                  label: 'Style',
                  options: [
                    { label: 'Solid (dark)', value: 'primary' },
                    { label: 'Outline', value: 'ghost' },
                  ],
                  defaultValue: 'primary',
                }),
                align: fields.select({
                  label: 'Position',
                  options: [
                    { label: 'Left', value: 'left' },
                    { label: 'Centre', value: 'center' },
                  ],
                  defaultValue: 'left',
                }),
                newTab: fields.checkbox({ label: 'Open in a new tab' }),
              },
              ContentView: ({ value }) => (
                <div style={{ textAlign: value.align === 'center' ? 'center' : 'left' }}>
                  <span style={{ display: 'inline-block', padding: '8px 16px', borderRadius: 999, border: '1.5px solid #1a1a2e', background: value.style === 'ghost' ? 'transparent' : '#1a1a2e', color: value.style === 'ghost' ? '#1a1a2e' : '#f7f3ec', fontSize: 13, letterSpacing: '.05em', textTransform: 'uppercase' }}>
                    {value.label || 'Button text'} →
                  </span>
                  <Muted>{value.href}</Muted>
                </div>
              ),
            }),
            cta: wrapper({
              label: 'Call-to-action banner',
              description: 'A dark banner with a heading, your text inside and a button.',
              icon: <Icon src={megaphoneIcon} />,
              schema: {
                heading: fields.text({ label: 'Heading', validation: { length: { min: 1 } } }),
                buttonLabel: fields.text({ label: 'Button text (optional)' }),
                buttonHref: fields.text({ label: 'Button link (optional)', description: 'https://… or /contact/' }),
              },
            }),
            pullQuote: block({
              label: 'Pull quote',
              description: 'A large quote with the person’s name. Only use real quotes.',
              icon: <Icon src={quoteIcon} />,
              schema: {
                quote: fields.text({ label: 'Quote', multiline: true, validation: { length: { min: 1 } } }),
                name: fields.text({ label: 'Who said it (optional)' }),
                role: fields.text({ label: 'Their role or company (optional)' }),
              },
              ContentView: ({ value }) => (
                <div>
                  <div style={{ fontStyle: 'italic', fontSize: 18 }}>“{value.quote}”</div>
                  {value.name && <Muted>— {value.name}{value.role ? `, ${value.role}` : ''}</Muted>}
                </div>
              ),
            }),
            stats: block({
              label: 'Key numbers',
              description: '2–4 big numbers with labels. Always add the source.',
              icon: <Icon src={barChartIcon} />,
              schema: {
                items: fields.array(
                  fields.object({
                    value: fields.text({ label: 'Number', description: 'e.g. 58% or 3.2x' }),
                    label: fields.text({ label: 'What it means' }),
                  }),
                  { label: 'Numbers', itemLabel: (p) => `${p.fields.value.value} ${p.fields.label.value}`.trim() || 'Number' },
                ),
                source: fields.text({ label: 'Source name' }),
                sourceUrl: fields.url({ label: 'Source link' }),
              },
              ContentView: ({ value }) => (
                <div style={{ display: 'flex', gap: 24, flexWrap: 'wrap' }}>
                  {value.items.length === 0 && <Muted>No numbers yet — click Edit</Muted>}
                  {value.items.map((i, n) => (
                    <div key={n}><div style={{ fontSize: 26, fontWeight: 800 }}>{i.value}</div><Muted>{i.label}</Muted></div>
                  ))}
                </div>
              ),
            }),
            columns: repeating({
              label: 'Columns',
              description: 'Put content side by side (2 or 3 columns). Stacks on phones.',
              icon: <Icon src={columnsIcon} />,
              children: ['column'],
              validation: { children: { min: 2, max: 3 } },
              schema: {},
            }),
            column: wrapper({
              label: 'Column',
              forSpecificLocations: true,
              schema: {},
            }),
            accordion: wrapper({
              label: 'Expandable section',
              description: 'A “click to open” section. Good for extra detail.',
              icon: <Icon src={chevronsUpDownIcon} />,
              schema: {
                title: fields.text({ label: 'Title', validation: { length: { min: 1 } } }),
              },
            }),
            highlight: mark({
              label: 'Highlight',
              icon: <Icon src={highlighterIcon} />,
              tag: 'mark',
              schema: {},
            }),
          },
        }),
      },
    }),
    glossary: collection({
      label: 'Glossary terms',
      path: 'src/content/glossary/*',
      slugField: 'term',
      format: { contentField: 'body' },
      columns: ['term'],
      schema: {
        term: fields.slug({
          name: { label: 'Term', description: 'e.g. “GEO (Generative Engine Optimisation)”' },
          slug: { label: 'URL id', description: 'Becomes virendrasingh.in/glossary/<id>/. Do not change it after publishing.' },
        }),
        shortDefinition: fields.text({
          label: 'Short definition',
          description: 'One sentence, under 200 characters.',
          multiline: true,
          validation: { length: { min: 10, max: 200 } },
        }),
        aka: fields.array(fields.text({ label: 'Other name' }), { label: 'Also known as', itemLabel: (p) => p.value }),
        related: fields.multiRelationship({ label: 'Related terms', collection: 'glossary' }),
        body: fields.markdoc({
          label: 'Explanation',
          extension: 'md',
          description: '2–4 short paragraphs in plain English.',
          options: { heading: [2, 3], image: false, table: false, codeBlock: false },
        }),
      },
    }),
  },
});
