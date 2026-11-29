import { defineConfig } from 'astro/config';

export default defineConfig({
  site: 'https://example.com', // concept build — replace when CSG approves a domain
  trailingSlash: 'always',
  build: { inlineStylesheets: 'auto' },
});
