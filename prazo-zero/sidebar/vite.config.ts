import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react-swc';
import path from 'path';
import tailwindcss from '@tailwindcss/vite';

export default defineConfig({
  plugins: [react(), tailwindcss()],
  resolve: {
    alias: {
      '@': path.resolve(__dirname, './src'),
    },
  },
  build: {
    target: 'esnext',
    modulePreload: false,
    minify: false,
    cssCodeSplit: false,
    lib: {
      entry: './src/single-spa-application.tsx',
      name: 'sidebar',
      formats: ['umd'],
    },
    rollupOptions: {
      external: ['single-spa'],
      output: {
        globals: {
          'single-spa': 'singleSpa',
        },
        entryFileNames: (chunkInfo) => {
          if (chunkInfo.name === 'sidebar') {
            return 'sidebar.js';
          }
          return '[name].[hash].js';
        },
      },
    },
  },
  server: {
    cors: {
      origin: '*',
      credentials: true,
      methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
      allowedHeaders: ['Content-Type', 'Authorization', 'X-Requested-With'],
    },
    host: '0.0.0.0',
    port: 4002,
    strictPort: false,
  },
  preview: {
    cors: {
      origin: '*',
      credentials: true,
      methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
      allowedHeaders: ['Content-Type', 'Authorization', 'X-Requested-With'],
    },
    host: '0.0.0.0',
    port: 4002,
  },
});
