// @ts-check
import { defineConfig } from 'astro/config';
import sitemap from '@astrojs/sitemap';
import assistantIndex from './src/integrations/assistant-index.ts';

export default defineConfig({
  site: 'https://virendrasingh.in',
  trailingSlash: 'always',
  integrations: [sitemap(), assistantIndex()],
  build: { format: 'directory' },
});
