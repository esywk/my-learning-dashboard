import { defineConfig } from 'vite';
import vue from '@vitejs/plugin-vue';

export default defineConfig({
  // Relative asset paths so the same build works on GitHub Pages project sites.
  base: './',
  plugins: [vue()],
  server: {
    port: 5173,
  },
});
