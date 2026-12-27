import { defineConfig } from 'astro/config';
import node from '@astrojs/node';

export default defineConfig({
  site: process.env.SITE_URL ?? 'https://makerspace.purduehackers.com',
  output: 'server',
  redirects: {
    '/assets/hive-hero.webp': { status: 308, destination: '/assets/bhee-280n.webp' },
  },
  adapter: node({ mode: 'standalone' }),
  build: { inlineStylesheets: 'always' },
});
