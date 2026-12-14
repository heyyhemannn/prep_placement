import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
const here = path.dirname(fileURLToPath(import.meta.url));

// Relative base so the same build works at a domain root or under /prep_placement/ on GitHub Pages.
export default defineConfig({
  base: './',
  plugins: [react()],
  resolve: { alias: { '@': path.resolve(here, 'src'), '@shared': path.resolve(here, '..') } },
  server: { port: 4190, strictPort: true, fs: { allow: [path.resolve(here, '..')] } },
  preview: { port: 4191 },
  build: { outDir: 'dist', chunkSizeWarningLimit: 2500 },
});
