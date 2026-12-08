import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import stylex from '@stylexjs/unplugin';

// Builds the dashboard into ../docs, which GitHub Pages serves.
export default defineConfig({
  base: './',
  plugins: [stylex.vite({ useCSSLayers: true }), react()],
  build: { outDir: '../docs', emptyOutDir: true },
});
