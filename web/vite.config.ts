/// <reference types="vitest/config" />
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { fileURLToPath } from 'node:url';

// The built SPA goes into the API's wwwroot: one process serves both (ADR-01, ADR-13).
export default defineConfig({
  plugins: [react()],
  build: {
    outDir: '../src/GeoAssets.Api/wwwroot',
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
