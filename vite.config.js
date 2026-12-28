// vite.config.js
import { defineConfig } from 'vite';
import preact from '@preact/preset-vite';
import pkg from './package.json' with { type: 'json' };

export default defineConfig({
  base: './',
  plugins: [preact()],
  define: { __APP_VERSION__: JSON.stringify(pkg.version) },
  build: { outDir: 'dist', target: 'es2019', chunkSizeWarningLimit: 1500 },
  server: { host: '127.0.0.1', port: 5173 }
});
