import { defineConfig } from 'vite';
import { resolve } from 'path';
import { fileURLToPath, URL } from 'node:url';

export default defineConfig({
  plugins: [],
  root: 'src-modern',
  publicDir: '../public-assets',
  base: './',
  build: {
    outDir: '../dist',
    emptyOutDir: true,
    rollupOptions: {
      input: {
        main: resolve(fileURLToPath(new URL('.', import.meta.url)), 'src-modern/index.html'),
        analytics: resolve(fileURLToPath(new URL('.', import.meta.url)), 'src-modern/analytics.html'),
        help: resolve(fileURLToPath(new URL('.', import.meta.url)), 'src-modern/help.html'),
        orders: resolve(fileURLToPath(new URL('.', import.meta.url)), 'src-modern/orders.html'),
        products: resolve(fileURLToPath(new URL('.', import.meta.url)), 'src-modern/products.html'),
        reports: resolve(fileURLToPath(new URL('.', import.meta.url)), 'src-modern/reports.html'),
        security: resolve(fileURLToPath(new URL('.', import.meta.url)), 'src-modern/security.html'),
        settings: resolve(fileURLToPath(new URL('.', import.meta.url)), 'src-modern/settings.html'),
        users: resolve(fileURLToPath(new URL('.', import.meta.url)), 'src-modern/users.html')
      },
      output: {
        manualChunks: {
          vendor: ['bootstrap', '@popperjs/core'],
          charts: ['apexcharts', 'chart.js'],
          alpine: ['alpinejs']
        }
      }
    },
    target: 'esnext',
    minify: 'esbuild',
    sourcemap: false,
    chunkSizeWarningLimit: 1000
  },
  server: {
    port: 3000,
    open: true,
    hmr: {
      overlay: false,
      port: 3001
    },
    fs: {
      strict: false
    },
    middlewareMode: false,
    force: true
  },
  optimizeDeps: {
    include: ['bootstrap', '@popperjs/core', 'alpinejs', 'apexcharts'],
    exclude: [],
    force: true
  },
  esbuild: {
    target: 'esnext',
    platform: 'browser'
  },
  css: {
    preprocessorOptions: {
      scss: {
        api: 'modern-compiler',
        silenceDeprecations: ['legacy-js-api', 'import', 'global-builtin', 'color-functions']
      }
    }
  },
  resolve: {
    alias: {
      '@': resolve(fileURLToPath(new URL('.', import.meta.url)), 'src-modern'),
      '~bootstrap': resolve(fileURLToPath(new URL('.', import.meta.url)), 'node_modules/bootstrap'),
    }
  }
}); 