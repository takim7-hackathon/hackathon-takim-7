import { resolve } from 'node:path';
import { defineConfig } from 'vite';

// base './': GitHub Pages alt klasöründe ve internetsiz yedek demoda (dosyadan) göreli yollarla çalışsın.
// İki sayfa: oyun (index.html) ve model inceleme sayfası (inceleme.html, Faz 3 "bitti sayılır").
export default defineConfig({
  base: './',
  build: {
    // three.js tek başına ~650 kB (gzip ~165 kB); bilinen ve kabul edilen boyut.
    chunkSizeWarningLimit: 800,
    rollupOptions: {
      input: {
        main: resolve(import.meta.dirname, 'index.html'),
        inceleme: resolve(import.meta.dirname, 'inceleme.html'),
      },
    },
  },
});
