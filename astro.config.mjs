import { defineConfig } from 'astro/config';
import tailwindcss from '@tailwindcss/vite';
import { normalizeBase } from './scripts/metadata.mjs';

export default defineConfig({
  output: 'static',
  outDir: './_site',
  base: normalizeBase(process.env.BASEURL),
  trailingSlash: 'always',
  vite: { plugins: [tailwindcss()] },
});
