import { existsSync, readdirSync } from 'node:fs';
import { resolve } from 'node:path';
import { defineConfig, type Plugin } from 'vite';
import react from '@vitejs/plugin-react';

function discoverShowcaseInputs(): Record<string, string> {
  const showcaseDir = resolve(import.meta.dirname, 'showcase');
  if (!existsSync(showcaseDir)) {
    return {};
  }

  const inputs: Record<string, string> = {};
  for (const entry of readdirSync(showcaseDir, { withFileTypes: true })) {
    if (!entry.isDirectory()) {
      continue;
    }
    const htmlPath = resolve(showcaseDir, entry.name, 'index.html');
    if (existsSync(htmlPath)) {
      inputs[`showcase-${entry.name}`] = htmlPath;
    }
  }

  return inputs;
}

// Social crawlers need absolute image URLs. Set SITE_URL (for example
// https://example.com) in the build environment; without it the tags fall back
// to root-relative paths.
const siteUrl = (process.env.SITE_URL ?? '').replace(/\/+$/, '');

function injectSiteUrl(): Plugin {
  return {
    name: 'inject-site-url',
    transformIndexHtml: (html) => html.replaceAll('%SITE_URL%', siteUrl),
  };
}

export default defineConfig({
  plugins: [react(), injectSiteUrl()],
  build: {
    rollupOptions: {
      input: {
        main: resolve(import.meta.dirname, 'index.html'),
        ...discoverShowcaseInputs(),
      },
    },
  },
});
