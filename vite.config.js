import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [react()],
  // Relative base keeps the build portable for GitHub Pages project sites
  // (served from /<repository>/) as well as root-domain deployments.
  base: './',
  server: {
    host: '127.0.0.1',
    port: 5173,
    strictPort: false,
    watch: {
      // Ignore generated / temporary folders so atomic-save temp dirs never trip the watcher.
      ignored: [
        '**/node_modules/**',
        '**/.git/**',
        '**/dist/**',
        '**/.preview/**',
        '**/.*.tmpdir/**',
      ],
    },
  },
  preview: {
    host: '127.0.0.1',
    port: 4173,
    // Allow the temporary HTTPS preview tunnels used for remote review.
    allowedHosts: ['.serveousercontent.com', '.lhr.life'],
  },
});
