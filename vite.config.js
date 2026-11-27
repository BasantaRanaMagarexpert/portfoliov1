import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// The site is served from the root of a custom domain (basantaranamagar.com.np),
// so the base path is "/". If you ever host it at username.github.io/<repo>/
// instead, change this to '/<repo>/'.
export default defineConfig({
  base: '/',
  plugins: [react()],
  build: {
    outDir: 'dist',
    chunkSizeWarningLimit: 900,
    rollupOptions: {
      output: {
        manualChunks: {
          three: ['three'],
          react: ['react', 'react-dom'],
        },
      },
    },
  },
});
