import path from 'node:path';
import { fileURLToPath } from 'node:url';
const here = path.dirname(fileURLToPath(import.meta.url));

/** Static export: the app runs fully in the browser, so it can be hosted anywhere and opened on any device. */
export default {
  output: 'export',
  trailingSlash: true,
  images: { unoptimized: true },
  reactStrictMode: true,
  // Lesson content and the sync merge rules live one folder up and are shared with the classic edition.
  experimental: { externalDir: true },
  webpack(config) {
    config.resolve.alias['@shared'] = path.resolve(here, '..');
    return config;
  },
};
