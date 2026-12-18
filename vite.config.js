import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { viteSingleFile } from 'vite-plugin-singlefile';

// The build is ONE html file (dist/index.html) with all JS and CSS inlined,
// so it opens by double-click in Chrome without a server.
export default defineConfig({
  plugins: [react(), viteSingleFile()],
  base: './',
  build: { outDir: 'dist', target: 'es2020', rollupOptions: { input: 'app.html' } },
  server: { open: '/app.html' },
});
