// The Cloud Cookbook: site build settings.
// SITE_URL and BASE_PATH come from the environment so the same code builds for
// GitHub Pages (https://manish50.github.io + /data_centers_cookbook) and, later,
// your own domain (https://example.com + /).
import { defineConfig } from 'astro/config';

const site = process.env.SITE_URL || 'https://manish50.github.io';
const base = process.env.BASE_PATH ?? '/data_centers_cookbook';

export default defineConfig({
  site,
  base: base || '/',
  trailingSlash: 'always',
  build: { format: 'directory' },
  devToolbar: { enabled: false }
});
