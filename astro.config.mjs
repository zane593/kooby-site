import { defineConfig } from 'astro/config';
import tailwindcss from '@tailwindcss/vite';

// Defaults serve the free GitHub Pages project URL. For a custom domain build with
// SITE_URL=https://kooby.me BASE_PATH=/ (see README, "Moving to kooby.me").
export default defineConfig({
  site: process.env.SITE_URL || 'https://zane593.github.io',
  base: process.env.BASE_PATH || '/kooby-site',
  output: 'static',
  vite: {
    plugins: [tailwindcss()],
  },
});
