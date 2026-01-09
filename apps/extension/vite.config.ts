import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { resolve } from 'path';
import { copyFileSync, cpSync } from 'fs';
import { fileURLToPath } from 'url';
import { dirname } from 'path';

const __dirname = dirname(fileURLToPath(import.meta.url));

export default defineConfig({
  plugins: [
    react(),
    {
      name: 'copy-assets',
      apply: 'build',
      writeBundle() {
        copyFileSync(
          resolve(__dirname, 'manifest.json'),
          resolve(__dirname, 'dist/manifest.json')
        );
        cpSync(
          resolve(__dirname, 'icons'),
          resolve(__dirname, 'dist/icons'),
          { recursive: true }
        );
      },
    },
  ],
  resolve: {
    alias: {
      '@rivex/types': resolve(__dirname, '../../packages/types/src'),
      '@rivex/ui': resolve(__dirname, '../../packages/ui/src'),
      '@rivex/chain': resolve(__dirname, '../../packages/chain/src'),
      '@rivex/crypto': resolve(__dirname, '../../packages/crypto/src'),
      '@rivex/portfolio': resolve(__dirname, '../../packages/portfolio/src'),
    },
  },
  build: {
    outDir: 'dist',
    rollupOptions: {
      input: {
        sidepanel: resolve(__dirname, 'sidepanel.html'),
        background: resolve(__dirname, 'src/background/service-worker.ts'),
        injector: resolve(__dirname, 'src/content/injector.ts'),
        provider: resolve(__dirname, 'src/content/provider.ts'),
      },
      output: {
        entryFileNames: 'src/[name].js',
        chunkFileNames: 'chunks/[name].[hash].js',
        assetFileNames: 'assets/[name].[ext]',
      },
    },
  },
});
