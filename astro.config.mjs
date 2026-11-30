// @ts-check
import { defineConfig } from 'astro/config';
import sitemap from '@astrojs/sitemap';

export default defineConfig({
  site: 'https://ullumi.com',
  output: 'static',
  trailingSlash: 'ignore',
  integrations: [sitemap({ filter: (page) => !page.includes('/demos/') && !page.includes('/maquette-refonte') })],
  build: {
    // Tout le CSS dans des fichiers externes : la CSP peut rester à style-src 'self'.
    inlineStylesheets: 'never',
  },
  devToolbar: { enabled: false },
  vite: {
    // Pas de polices ni d'images en data: URI : la CSP garde font-src 'self'.
    build: { assetsInlineLimit: 0 },
  },
});
