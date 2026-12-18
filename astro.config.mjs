import { defineConfig } from 'astro/config';
import tailwindcss from '@tailwindcss/vite';

export default defineConfig({
  site: 'https://kooby.me',
  output: 'static',
  vite: {
    plugins: [tailwindcss()],
  },
});
