import { defineConfig } from 'vite';
import { cpSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

const assets = fileURLToPath(new URL('../../../node_modules/@arcgis/core/assets', import.meta.url));
const out = fileURLToPath(new URL('./dist', import.meta.url));

// T-20 check page build; SDK assets copied so they are served from our own origin.
export default defineConfig({
  root: fileURLToPath(new URL('.', import.meta.url)),
  build: { outDir: out, emptyOutDir: true },
  plugins: [{ name: 'copy-arcgis-assets', closeBundle() { cpSync(assets, `${out}/arcgis/assets`, { recursive: true }); } }],
});
