// How blog content blocks render on the site.
// Each tag here matches a block in keystatic.config.tsx (the /virendrast_editor editor) and
// uses a component in src/components/blocks/ styled with the site's design tokens.
import { defineMarkdocConfig, component } from '@astrojs/markdoc/config';

const str = { type: String };
const bool = { type: Boolean };
const b = (name) => component(`./src/components/blocks/${name}.astro`);

export default defineMarkdocConfig({
  tags: {
    figure: { render: b('Figure'), attributes: { src: str, alt: str, caption: str, size: str, link: str } },
    gallery: { render: b('Gallery'), attributes: { images: { type: Array }, columns: str, caption: str } },
    youtube: { render: b('YouTube'), attributes: { url: str, title: str, caption: str } },
    video: { render: b('Video'), attributes: { file: str, url: str, poster: str, caption: str, loop: bool } },
    embed: { render: b('Embed'), attributes: { url: str, title: str, shape: str, caption: str } },
    callout: { render: b('Callout'), attributes: { tone: str, title: str } },
    button: { render: b('Button'), attributes: { label: str, href: str, style: str, align: str, newTab: bool } },
    cta: { render: b('Cta'), attributes: { heading: str, buttonLabel: str, buttonHref: str } },
    pullQuote: { render: b('PullQuote'), attributes: { quote: str, name: str, role: str } },
    stats: { render: b('Stats'), attributes: { items: { type: Array }, source: str, sourceUrl: str } },
    columns: { render: b('Columns'), attributes: {} },
    column: { render: b('Column'), attributes: {} },
    accordion: { render: b('Accordion'), attributes: { title: str } },
    highlight: { render: 'mark', inline: true, attributes: {} },
  },
});
