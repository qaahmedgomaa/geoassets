/// <reference types="vitest/config" />
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { cpSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

const outDir = fileURLToPath(new URL('../src/GeoAssets.Api/wwwroot', import.meta.url));
const arcgisAssets = fileURLToPath(new URL('../node_modules/@arcgis/core/assets', import.meta.url));

// The built SPA goes into the API's wwwroot: one process serves both (ADR-01, ADR-13).
export default defineConfig({
  plugins: [
    react(),
    // ArcGIS SDK assets served from our own origin (/arcgis/assets): no Esri CDN in the CSP (ADR-02 E11, D-81).
    { name: 'copy-arcgis-assets', apply: 'build', closeBundle() { cpSync(arcgisAssets, `${outDir}/arcgis/assets`, { recursive: true }); } },
  ],
  build: {
    outDir,
    emptyOutDir: true,
  },
  server: {
    proxy: { '/api': 'http://localhost:5000' },
  },
  test: {
    // Front-end unit tests live in tests/web (technical-spec section 3).
    root: fileURLToPath(new URL('..', import.meta.url)),
    include: ['tests/web/**/*.test.{ts,tsx}'],
    environment: 'jsdom',
  },
});
