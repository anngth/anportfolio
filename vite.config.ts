import { existsSync, readdirSync } from 'node:fs';
import { resolve } from 'node:path';
import { defineConfig } from 'vite';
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

export default defineConfig({
  plugins: [react()],
  build: {
    rollupOptions: {
      input: {
        main: resolve(import.meta.dirname, 'index.html'),
        ...discoverShowcaseInputs(),
      },
    },
  },
});
