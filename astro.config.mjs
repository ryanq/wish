// @ts-check
import { defineConfig } from 'astro/config';

// SITE and BASE_PATH are set by the GitHub Pages workflow (from
// actions/configure-pages) so asset URLs work under /<repo>/.
export default defineConfig({
  site: process.env.SITE,
  base: process.env.BASE_PATH || '/',
});
