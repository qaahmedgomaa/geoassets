// Spike build only: own entry and output folder; nothing written outside this scratch copy.
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
export default defineConfig({ plugins: [react()], build: { outDir: 'dist-spike', emptyOutDir: true, rollupOptions: { input: 'spike.html' } } });
